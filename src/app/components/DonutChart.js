'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function DonutChart({ data, title, valueKey = 'order_count', labelKey = 'status_value' }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const width = 400;
    const height = 400;
    const margin = 40;
    const radius = Math.min(width, height) / 2 - margin;

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    // Color scale
    const color = d3.scaleOrdinal()
      .domain(data.map(d => d[labelKey]))
      .range(d3.schemeSet3);

    // Pie generator
    const pie = d3.pie()
      .value(d => d[valueKey])
      .sort(null);

    // Arc generator
    const arc = d3.arc()
      .innerRadius(radius * 0.5)  // Donut hole
      .outerRadius(radius);

    const arcHover = d3.arc()
      .innerRadius(radius * 0.5)
      .outerRadius(radius * 1.1);

    // Tooltip
    const tooltip = d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('position', 'absolute')
      .style('background', 'rgba(0, 0, 0, 0.8)')
      .style('color', 'white')
      .style('padding', '8px 12px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 1000);

    // Draw arcs
    const arcs = svg.selectAll('path')
      .data(pie(data))
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('fill', d => color(d.data[labelKey]))
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('d', arcHover);

        const total = d3.sum(data, d => d[valueKey]);
        const percentage = ((d.data[valueKey] / total) * 100).toFixed(1);

        tooltip
          .style('opacity', 1)
          .html(`
            <strong>${d.data[labelKey]}</strong><br/>
            Count: ${d.data[valueKey].toLocaleString()}<br/>
            Percentage: ${percentage}%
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
          .attr('d', arc);

        tooltip.style('opacity', 0);
      });

    // Add labels
    const labelArc = d3.arc()
      .innerRadius(radius * 0.7)
      .outerRadius(radius * 0.7);

    svg.selectAll('text')
      .data(pie(data))
      .enter()
      .append('text')
      .attr('transform', d => `translate(${labelArc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', '#333')
      .attr('font-weight', 'bold')
      .text(d => {
        const total = d3.sum(data, d => d[valueKey]);
        const percentage = ((d.data[valueKey] / total) * 100);
        return percentage > 5 ? `${percentage.toFixed(1)}%` : '';
      });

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
      
      {/* Legend */}
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {data && data.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <div 
              className="w-4 h-4 rounded"
              style={{ backgroundColor: d3.schemeSet3[i % d3.schemeSet3.length] }}
            ></div>
            <span className="text-sm text-gray-700">{item[labelKey]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
