'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function TreeMap({ data, title, valueKey = 'total_revenue', labelKey = 'category_name' }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const width = 800;
    const height = 500;

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create hierarchy
    const root = d3.hierarchy({ children: data })
      .sum(d => d[valueKey])
      .sort((a, b) => b.value - a.value);

    // Treemap layout
    d3.treemap()
      .size([width, height])
      .padding(2)
      (root);

    // Color scale
    const color = d3.scaleOrdinal()
      .domain(data.map(d => d[labelKey]))
      .range(d3.schemeTableau10);

    // Tooltip
    const tooltip = d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('position', 'absolute')
      .style('background', 'rgba(0, 0, 0, 0.8)')
      .style('color', 'white')
      .style('padding', '10px 15px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 1000);

    // Draw rectangles
    const leaf = svg.selectAll('g')
      .data(root.leaves())
      .enter()
      .append('g')
      .attr('transform', d => `translate(${d.x0},${d.y0})`);

    leaf.append('rect')
      .attr('width', d => d.x1 - d.x0)
      .attr('height', d => d.y1 - d.y0)
      .attr('fill', d => color(d.data[labelKey]))
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('opacity', 0.8);

        tooltip
          .style('opacity', 1)
          .html(`
            <strong>${d.data[labelKey]}</strong><br/>
            ${valueKey === 'total_revenue' ? 'Revenue' : 'Value'}: $${d.data[valueKey].toLocaleString()}<br/>
            ${d.data.book_count ? `Books: ${d.data.book_count}` : ''}<br/>
            ${d.data.total_quantity ? `Sold: ${d.data.total_quantity}` : ''}
          `)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mousemove', function(event) {
        tooltip
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('opacity', 1);

        tooltip.style('opacity', 0);
      });

    // Add text labels
    leaf.append('text')
      .selectAll('tspan')
      .data(d => {
        const name = d.data[labelKey];
        const width = d.x1 - d.x0;
        const height = d.y1 - d.y0;
        
        // Only show text if rectangle is large enough
        if (width < 60 || height < 40) return [];
        
        return [
          name.length > 15 ? name.substring(0, 15) + '...' : name,
          `$${d.data[valueKey].toLocaleString()}`
        ];
      })
      .enter()
      .append('tspan')
      .attr('x', function() {
        const parent = d3.select(this.parentNode);
        const d = parent.datum();
        return (d.x1 - d.x0) / 2;
      })
      .attr('y', (d, i) => 20 + i * 15)
      .attr('text-anchor', 'middle')
      .attr('font-size', (d, i) => i === 0 ? '12px' : '10px')
      .attr('font-weight', (d, i) => i === 0 ? 'bold' : 'normal')
      .attr('fill', 'white')
      .text(d => d);

    // Cleanup
    return () => {
      tooltip.remove();
    };
  }, [data, valueKey, labelKey]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>
      <div className="flex justify-center">
        <svg ref={svgRef}></svg>
      </div>
    </div>
  );
}
