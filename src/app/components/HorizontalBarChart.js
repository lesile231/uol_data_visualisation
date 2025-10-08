'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function HorizontalBarChart({ data, valueKey, labelKey, title, color = '#10b981' }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 20, right: 30, bottom: 40, left: 150 };
    const width = 500 - margin.left - margin.right;
    const height = 350 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Sort data by value
    const sortedData = [...data].sort((a, b) => b[valueKey] - a[valueKey]);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(sortedData, d => d[valueKey])])
      .range([0, width]);

    const yScale = d3.scaleBand()
      .domain(sortedData.map(d => d[labelKey]))
      .range([0, height])
      .padding(0.2);

    // Bars
    svg.selectAll('.bar')
      .data(sortedData)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', 0)
      .attr('y', d => yScale(d[labelKey]))
      .attr('width', d => xScale(d[valueKey]))
      .attr('height', yScale.bandwidth())
      .attr('fill', color)
      .attr('rx', 4)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('fill', d3.color(color).darker(0.5));
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('fill', color);
      });

    // Value labels
    svg.selectAll('.label')
      .data(sortedData)
      .enter()
      .append('text')
      .attr('class', 'label')
      .attr('x', d => xScale(d[valueKey]) + 5)
      .attr('y', d => yScale(d[labelKey]) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('fill', '#333')
      .text(d => d[valueKey].toLocaleString());

    // Y axis (categories)
    svg.append('g')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('font-size', '12px')
      .style('font-weight', '500');

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale).ticks(5))
      .selectAll('text')
      .style('font-size', '11px');

    // X axis label
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height + 35)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', '#666')
      .text('Books Sold');

  }, [data, valueKey, labelKey, color]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>
      <div className="flex justify-center">
        <svg ref={svgRef}></svg>
      </div>
    </div>
  );
}
