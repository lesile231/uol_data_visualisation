'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function LineChart({ data, xKey, yKey, xLabel, yLabel, color = '#3b82f6' }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 20, right: 30, bottom: 60, left: 60 };
    const width = 500 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Group data by price ranges and calculate average sales (more granular)
    const priceRanges = [
      { min: 0, max: 2, label: '$0-2' },
      { min: 2, max: 4, label: '$2-4' },
      { min: 4, max: 6, label: '$4-6' },
      { min: 6, max: 8, label: '$6-8' },
      { min: 8, max: 10, label: '$8-10' },
      { min: 10, max: 12, label: '$10-12' },
      { min: 12, max: 14, label: '$12-14' },
      { min: 14, max: 16, label: '$14-16' },
      { min: 16, max: 18, label: '$16-18' },
      { min: 18, max: 20, label: '$18-20' },
      { min: 20, max: 25, label: '$20-25' },
      { min: 25, max: 100, label: '$25+' }
    ];

    const aggregatedData = priceRanges.map(range => {
      const booksInRange = data.filter(d => d[xKey] >= range.min && d[xKey] < range.max);
      const avgSales = booksInRange.length > 0
        ? booksInRange.reduce((sum, d) => sum + d[yKey], 0) / booksInRange.length
        : 0;
      return {
        priceRange: range.label,
        midPrice: (range.min + range.max) / 2,
        avgSales: avgSales,
        count: booksInRange.length
      };
    }).filter(d => d.count > 0);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([0, d3.max(aggregatedData, d => d.midPrice)])
      .range([0, width]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(aggregatedData, d => d.avgSales) * 1.1])
      .range([height, 0]);

    // Line generator
    const line = d3.line()
      .x(d => xScale(d.midPrice))
      .y(d => yScale(d.avgSales))
      .curve(d3.curveMonotoneX);

    // Add line
    svg.append('path')
      .datum(aggregatedData)
      .attr('fill', 'none')
      .attr('stroke', color)
      .attr('stroke-width', 3)
      .attr('d', line);

    // Add dots
    svg.selectAll('.dot')
      .data(aggregatedData)
      .enter()
      .append('circle')
      .attr('class', 'dot')
      .attr('cx', d => xScale(d.midPrice))
      .attr('cy', d => yScale(d.avgSales))
      .attr('r', 5)
      .attr('fill', color)
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 8);

        // Tooltip
        svg.append('text')
          .attr('class', 'tooltip-text')
          .attr('x', xScale(d.midPrice))
          .attr('y', yScale(d.avgSales) - 15)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('font-weight', 'bold')
          .attr('fill', '#333')
          .text(`${d.priceRange}: ${d.avgSales.toFixed(1)} avg sales`);
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('r', 5);

        svg.selectAll('.tooltip-text').remove();
      });

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale).ticks(5))
      .selectAll('text')
      .style('font-size', '11px');

    // Y axis
    svg.append('g')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('font-size', '11px');

    // X axis label
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height + 45)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', '#666')
      .text(xLabel);

    // Y axis label
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -45)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', '#666')
      .text(yLabel);

  }, [data, xKey, yKey, xLabel, yLabel, color]);

  return <svg ref={svgRef}></svg>;
}
