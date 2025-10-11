'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

export default function BarLineChart({ data, xKey, actualKey, expectedKey, xLabel, yLabel, revenueKey, expectedRevenueKey }) {
  const svgRef = useRef();
  const containerRef = useRef();
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    const resizeObserver = new ResizeObserver(entries => {
      if (!entries || entries.length === 0) return;
      const { width } = entries[0].contentRect;
      setDimensions({
        width: width,
        height: 450
      });
    });

    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    if (!data || data.length === 0 || dimensions.width === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 20, right: 150, bottom: 80, left: 80 };
    const width = dimensions.width - margin.left - margin.right;
    const height = dimensions.height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleBand()
      .domain(data.map(d => d[xKey]))
      .range([0, width])
      .padding(0.3);

    const yMax = Math.max(
      d3.max(data, d => d[actualKey]),
      d3.max(data, d => d[expectedKey])
    );

    const yScale = d3.scaleLinear()
      .domain([0, yMax * 1.15])
      .range([height, 0]);

    // Add bars for actual sales
    svg.selectAll('.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d[xKey]))
      .attr('y', d => yScale(d[actualKey]))
      .attr('width', xScale.bandwidth())
      .attr('height', d => height - yScale(d[actualKey]))
      .attr('fill', '#3b82f6')
      .attr('opacity', 0.8)
      .on('mouseover', function(event, d) {
        d3.select(this)
          .attr('opacity', 1)
          .attr('fill', '#2563eb');

        const tooltipText = revenueKey 
          ? `${d[actualKey]} books ($${d[revenueKey].toLocaleString()})`
          : `Actual: ${d[actualKey].toLocaleString()}`;

        svg.append('text')
          .attr('class', 'tooltip-bar')
          .attr('x', xScale(d[xKey]) + xScale.bandwidth() / 2)
          .attr('y', yScale(d[actualKey]) - 10)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('font-weight', 'bold')
          .attr('fill', '#2563eb')
          .text(tooltipText);
      })
      .on('mouseout', function() {
        d3.select(this)
          .attr('opacity', 0.8)
          .attr('fill', '#3b82f6');
        svg.selectAll('.tooltip-bar').remove();
      });

    // Line generator for expected sales
    const line = d3.line()
      .x(d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .y(d => yScale(d[expectedKey]))
      .curve(d3.curveMonotoneX);

    // Add expected sales line (dashed)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#dc2626')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '8,4')
      .attr('d', line);

    // Add dots for expected sales
    svg.selectAll('.dot-expected')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot-expected')
      .attr('cx', d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .attr('cy', d => yScale(d[expectedKey]))
      .attr('r', 6)
      .attr('fill', '#dc2626')
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this).attr('r', 9);
        
        const expectedText = expectedRevenueKey
          ? `${d[expectedKey]} books ($${d[expectedRevenueKey].toLocaleString()})`
          : `Expected: ${d[expectedKey].toLocaleString()}`;

        svg.append('text')
          .attr('class', 'tooltip-expected')
          .attr('x', xScale(d[xKey]) + xScale.bandwidth() / 2)
          .attr('y', yScale(d[expectedKey]) - 15)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('font-weight', 'bold')
          .attr('fill', '#dc2626')
          .text(expectedText);
      })
      .on('mouseout', function() {
        d3.select(this).attr('r', 6);
        svg.selectAll('.tooltip-expected').remove();
      });

    // Add value labels on bars
    svg.selectAll('.bar-label')
      .data(data)
      .enter()
      .append('text')
      .attr('class', 'bar-label')
      .attr('x', d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d[actualKey]) - 5)
      .attr('text-anchor', 'middle')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('fill', '#1e40af')
      .text(d => {
        if (revenueKey) {
          return `${d[actualKey]} ($${d[revenueKey].toLocaleString()})`;
        }
        return d[actualKey].toLocaleString();
      });

    // Add difference indicators
    svg.selectAll('.diff-indicator')
      .data(data)
      .enter()
      .append('text')
      .attr('class', 'diff-indicator')
      .attr('x', d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .attr('y', height + 35)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .attr('fill', d => {
        const diff = d[actualKey] - d[expectedKey];
        return diff >= 0 ? '#10b981' : '#dc2626';
      })
      .text(d => {
        const diff = d[actualKey] - d[expectedKey];
        const percent = ((diff / d[expectedKey]) * 100).toFixed(1);
        return diff >= 0 ? `+${percent}%` : `${percent}%`;
      });

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('font-size', '12px')
      .style('font-weight', '500');

    // Y axis
    svg.append('g')
      .call(d3.axisLeft(yScale).ticks(6).tickFormat(d => d.toLocaleString()))
      .selectAll('text')
      .style('font-size', '11px');

    // X axis label
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height + 65)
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

    // Actual Sales legend (bar)
    legend.append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', 30)
      .attr('height', 15)
      .attr('fill', '#3b82f6')
      .attr('opacity', 0.8);

    legend.append('text')
      .attr('x', 35)
      .attr('y', 12)
      .style('font-size', '12px')
      .style('fill', '#333')
      .text('Actual Sales');

    // Expected Sales legend (line)
    legend.append('line')
      .attr('x1', 0)
      .attr('x2', 30)
      .attr('y1', 35)
      .attr('y2', 35)
      .attr('stroke', '#dc2626')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '8,4');

    legend.append('circle')
      .attr('cx', 15)
      .attr('cy', 35)
      .attr('r', 5)
      .attr('fill', '#dc2626')
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    legend.append('text')
      .attr('x', 35)
      .attr('y', 39)
      .style('font-size', '12px')
      .style('fill', '#333')
      .text('Expected Sales');

  }, [data, xKey, actualKey, expectedKey, xLabel, yLabel, dimensions]);

  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      <svg ref={svgRef}></svg>
    </div>
  );
}
