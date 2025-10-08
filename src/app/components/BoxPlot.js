'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function BoxPlot({ data, xKey, yKey, xLabel, yLabel }) {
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

    // Group data by price ranges
    const priceRanges = [
      { min: 0, max: 5, label: '$0-5' },
      { min: 5, max: 10, label: '$5-10' },
      { min: 10, max: 15, label: '$10-15' },
      { min: 15, max: 20, label: '$15-20' },
      { min: 20, max: 100, label: '$20+' }
    ];

    const groupedData = priceRanges.map(range => {
      const booksInRange = data
        .filter(d => d[xKey] >= range.min && d[xKey] < range.max)
        .map(d => d[yKey])
        .sort(d3.ascending);
      
      if (booksInRange.length === 0) return null;

      const q1 = d3.quantile(booksInRange, 0.25);
      const median = d3.quantile(booksInRange, 0.5);
      const q3 = d3.quantile(booksInRange, 0.75);
      const iqr = q3 - q1;
      const min = Math.max(d3.min(booksInRange), q1 - 1.5 * iqr);
      const max = Math.min(d3.max(booksInRange), q3 + 1.5 * iqr);

      return {
        label: range.label,
        min,
        q1,
        median,
        q3,
        max,
        values: booksInRange
      };
    }).filter(d => d !== null);

    // Scales
    const xScale = d3.scaleBand()
      .domain(groupedData.map(d => d.label))
      .range([0, width])
      .padding(0.3);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(groupedData, d => d.max) * 1.1])
      .range([height, 0]);

    // Draw box plots
    groupedData.forEach(d => {
      const x = xScale(d.label);
      const boxWidth = xScale.bandwidth();

      // Vertical line (min to max)
      svg.append('line')
        .attr('x1', x + boxWidth / 2)
        .attr('x2', x + boxWidth / 2)
        .attr('y1', yScale(d.min))
        .attr('y2', yScale(d.max))
        .attr('stroke', '#666')
        .attr('stroke-width', 1);

      // Box (Q1 to Q3)
      svg.append('rect')
        .attr('x', x)
        .attr('y', yScale(d.q3))
        .attr('width', boxWidth)
        .attr('height', yScale(d.q1) - yScale(d.q3))
        .attr('fill', '#3b82f6')
        .attr('fill-opacity', 0.7)
        .attr('stroke', '#1e40af')
        .attr('stroke-width', 2);

      // Median line
      svg.append('line')
        .attr('x1', x)
        .attr('x2', x + boxWidth)
        .attr('y1', yScale(d.median))
        .attr('y2', yScale(d.median))
        .attr('stroke', '#1e40af')
        .attr('stroke-width', 3);

      // Min whisker
      svg.append('line')
        .attr('x1', x + boxWidth * 0.25)
        .attr('x2', x + boxWidth * 0.75)
        .attr('y1', yScale(d.min))
        .attr('y2', yScale(d.min))
        .attr('stroke', '#666')
        .attr('stroke-width', 1);

      // Max whisker
      svg.append('line')
        .attr('x1', x + boxWidth * 0.25)
        .attr('x2', x + boxWidth * 0.75)
        .attr('y1', yScale(d.max))
        .attr('y2', yScale(d.max))
        .attr('stroke', '#666')
        .attr('stroke-width', 1);
    });

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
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

    // Add legend/explanation
    const legend = svg.append('g')
      .attr('transform', `translate(${width - 120}, 10)`);

    legend.append('text')
      .attr('x', 0)
      .attr('y', 0)
      .style('font-size', '10px')
      .style('fill', '#666')
      .text('Box: Q1-Q3');

    legend.append('text')
      .attr('x', 0)
      .attr('y', 15)
      .style('font-size', '10px')
      .style('fill', '#666')
      .text('Line: Median');

  }, [data, xKey, yKey, xLabel, yLabel]);

  return <svg ref={svgRef}></svg>;
}
