'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function ControlChart({ data, xKey, actualKey, expectedKey, uclKey, lclKey, xLabel, yLabel }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 20, right: 140, bottom: 80, left: 70 };
    const width = 900 - margin.left - margin.right;
    const height = 450 - margin.top - margin.bottom;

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
      d3.max(data, d => d[uclKey]),
      d3.max(data, d => d[actualKey])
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

    const uclLine = d3.line()
      .x(d => xScale(d[xKey]))
      .y(d => yScale(d[uclKey]))
      .curve(d3.curveMonotoneX);

    const lclLine = d3.line()
      .x(d => xScale(d[xKey]))
      .y(d => yScale(d[lclKey]))
      .curve(d3.curveMonotoneX);

    // Add UCL line (dashed)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5,3')
      .attr('d', uclLine);

    // Add LCL line (dashed)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#f59e0b')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', '5,3')
      .attr('d', lclLine);

    // Add expected/center line (solid)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#6b7280')
      .attr('stroke-width', 2)
      .attr('d', expectedLine);

    // Add actual sales line
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#2563eb')
      .attr('stroke-width', 3)
      .attr('d', actualLine);

    // Add dots for actual sales with color coding
    svg.selectAll('.dot-actual')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot-actual')
      .attr('cx', d => xScale(d[xKey]))
      .attr('cy', d => yScale(d[actualKey]))
      .attr('r', 5)
      .attr('fill', d => {
        // Red if out of bounds
        if (d[actualKey] > d[uclKey] || d[actualKey] < d[lclKey]) {
          return '#dc2626';
        }
        return '#2563eb';
      })
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this).attr('r', 8);
        
        const isOutOfBounds = d[actualKey] > d[uclKey] || d[actualKey] < d[lclKey];
        const status = isOutOfBounds ? ' (OUT OF BOUNDS)' : '';
        
        svg.append('text')
          .attr('class', 'tooltip-control')
          .attr('x', xScale(d[xKey]))
          .attr('y', yScale(d[actualKey]) - 15)
          .attr('text-anchor', 'middle')
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .attr('fill', isOutOfBounds ? '#dc2626' : '#2563eb')
          .text(`${d[xKey]}: ${d[actualKey].toLocaleString()}${status}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('r', 5);
        svg.selectAll('.tooltip-control').remove();
      });

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('font-size', '10px')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end');

    // Y axis
    svg.append('g')
      .call(d3.axisLeft(yScale).ticks(8).tickFormat(d => d.toLocaleString()))
      .selectAll('text')
      .style('font-size', '11px');

    // X axis label
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height + 70)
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

    const legendItems = [
      { label: 'Actual Sales', color: '#2563eb', dash: false },
      { label: 'Expected Sales', color: '#6b7280', dash: false },
      { label: 'Control Limits', color: '#f59e0b', dash: true },
      { label: 'Out of Bounds', color: '#dc2626', dash: false, isCircle: true }
    ];

    legendItems.forEach((item, i) => {
      const yPos = i * 25;
      
      if (item.isCircle) {
        legend.append('circle')
          .attr('cx', 15)
          .attr('cy', yPos)
          .attr('r', 5)
          .attr('fill', item.color)
          .attr('stroke', 'white')
          .attr('stroke-width', 2);
      } else {
        legend.append('line')
          .attr('x1', 0)
          .attr('x2', 30)
          .attr('y1', yPos)
          .attr('y2', yPos)
          .attr('stroke', item.color)
          .attr('stroke-width', item.label === 'Actual Sales' ? 3 : 2)
          .attr('stroke-dasharray', item.dash ? '5,3' : '0');
      }

      legend.append('text')
        .attr('x', 35)
        .attr('y', yPos + 4)
        .style('font-size', '11px')
        .style('fill', '#333')
        .text(item.label);
    });

  }, [data, xKey, actualKey, expectedKey, uclKey, lclKey, xLabel, yLabel]);

  return <svg ref={svgRef}></svg>;
}
