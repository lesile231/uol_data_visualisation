'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function DualLineChart({ data, xKey, actualKey, expectedKey, xLabel, yLabel }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 20, right: 120, bottom: 60, left: 70 };
    const width = 600 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scalePoint()
      .domain(data.map(d => d[xKey]))
      .range([0, width])
      .padding(0.5);

    const yMax = Math.max(
      d3.max(data, d => d[actualKey]),
      d3.max(data, d => d[expectedKey])
    );

    const yScale = d3.scaleLinear()
      .domain([0, yMax * 1.1])
      .range([height, 0]);

    // Line generators
    const actualLine = d3.line()
      .x(d => xScale(d[xKey]))
      .y(d => yScale(d[actualKey]))
      .curve(d3.curveMonotoneX);

    const expectedLine = d3.line()
      .x(d => xScale(d[xKey]))
      .y(d => yScale(d[expectedKey]))
      .curve(d3.curveMonotoneX);

    // Add actual sales line (solid)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#2563eb')
      .attr('stroke-width', 3)
      .attr('d', actualLine);

    // Add expected sales line (dashed)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#dc2626')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '8,4')
      .attr('d', expectedLine);

    // Add dots for actual sales
    svg.selectAll('.dot-actual')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot-actual')
      .attr('cx', d => xScale(d[xKey]))
      .attr('cy', d => yScale(d[actualKey]))
      .attr('r', 5)
      .attr('fill', '#2563eb')
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this).attr('r', 8);
        
        svg.append('text')
          .attr('class', 'tooltip-actual')
          .attr('x', xScale(d[xKey]))
          .attr('y', yScale(d[actualKey]) - 15)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('font-weight', 'bold')
          .attr('fill', '#2563eb')
          .text(`Actual: ${d[actualKey].toLocaleString()}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('r', 5);
        svg.selectAll('.tooltip-actual').remove();
      });

    // Add dots for expected sales
    svg.selectAll('.dot-expected')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot-expected')
      .attr('cx', d => xScale(d[xKey]))
      .attr('cy', d => yScale(d[expectedKey]))
      .attr('r', 5)
      .attr('fill', '#dc2626')
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this).attr('r', 8);
        
        svg.append('text')
          .attr('class', 'tooltip-expected')
          .attr('x', xScale(d[xKey]))
          .attr('y', yScale(d[expectedKey]) - 15)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('font-weight', 'bold')
          .attr('fill', '#dc2626')
          .text(`Expected: ${d[expectedKey].toLocaleString()}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('r', 5);
        svg.selectAll('.tooltip-expected').remove();
      });

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('font-size', '12px');

    // Y axis
    svg.append('g')
      .call(d3.axisLeft(yScale).ticks(6).tickFormat(d => d.toLocaleString()))
      .selectAll('text')
      .style('font-size', '11px');

    // X axis label
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height + 45)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', '#666')
      .style('font-weight', '500')
      .text(xLabel);

    // Y axis label
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -50)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', '#666')
      .style('font-weight', '500')
      .text(yLabel);

    // Legend
    const legend = svg.append('g')
      .attr('transform', `translate(${width + 20}, 20)`);

    // Actual Sales legend
    legend.append('line')
      .attr('x1', 0)
      .attr('x2', 30)
      .attr('y1', 0)
      .attr('y2', 0)
      .attr('stroke', '#2563eb')
      .attr('stroke-width', 3);

    legend.append('text')
      .attr('x', 35)
      .attr('y', 4)
      .style('font-size', '12px')
      .style('fill', '#333')
      .text('Actual Sales');

    // Expected Sales legend
    legend.append('line')
      .attr('x1', 0)
      .attr('x2', 30)
      .attr('y1', 25)
      .attr('y2', 25)
      .attr('stroke', '#dc2626')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '8,4');

    legend.append('text')
      .attr('x', 35)
      .attr('y', 29)
      .style('font-size', '12px')
      .style('fill', '#333')
      .text('Expected Sales');

  }, [data, xKey, actualKey, expectedKey, xLabel, yLabel]);

  return <svg ref={svgRef}></svg>;
}
