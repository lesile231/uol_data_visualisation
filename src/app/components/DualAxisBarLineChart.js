'use client';

import { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

export default function DualAxisBarLineChart({ data, xKey, salesKey, revenueKey, expectedSalesKey, expectedRevenueKey, xLabel }) {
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

    const margin = { top: 20, right: 100, bottom: 80, left: 80 };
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

    // Left Y-axis: Sales (quantity)
    const yScaleSales = d3.scaleLinear()
      .domain([0, Math.max(
        d3.max(data, d => d[salesKey]),
        d3.max(data, d => d[expectedSalesKey])
      ) * 1.15])
      .range([height, 0]);

    // Right Y-axis: Revenue
    const yScaleRevenue = d3.scaleLinear()
      .domain([0, Math.max(
        d3.max(data, d => d[revenueKey]),
        d3.max(data, d => d[expectedRevenueKey])
      ) * 1.15])
      .range([height, 0]);

    // Add bars for actual sales (quantity)
    svg.selectAll('.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d[xKey]))
      .attr('y', d => yScaleSales(d[salesKey]))
      .attr('width', xScale.bandwidth())
      .attr('height', d => height - yScaleSales(d[salesKey]))
      .attr('fill', '#3b82f6')
      .attr('opacity', 0.7)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .attr('opacity', 1)
          .attr('fill', '#2563eb');

        svg.append('text')
          .attr('class', 'tooltip-bar')
          .attr('x', xScale(d[xKey]) + xScale.bandwidth() / 2)
          .attr('y', yScaleSales(d[salesKey]) - 10)
          .attr('text-anchor', 'middle')
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .attr('fill', '#2563eb')
          .text(`Sales: ${d[salesKey]} books`);
      })
      .on('mouseout', function() {
        d3.select(this)
          .attr('opacity', 0.7)
          .attr('fill', '#3b82f6');
        svg.selectAll('.tooltip-bar').remove();
      });

    // Line generator for expected sales
    const lineSales = d3.line()
      .x(d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .y(d => yScaleSales(d[expectedSalesKey]))
      .curve(d3.curveMonotoneX);

    // Add expected sales line (dashed blue)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#1e40af')
      .attr('stroke-width', 2.5)
      .attr('stroke-dasharray', '8,4')
      .attr('d', lineSales);

    // Add dots for expected sales
    svg.selectAll('.dot-expected-sales')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot-expected-sales')
      .attr('cx', d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .attr('cy', d => yScaleSales(d[expectedSalesKey]))
      .attr('r', 5)
      .attr('fill', '#1e40af')
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    // Line generator for actual revenue
    const lineRevenue = d3.line()
      .x(d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .y(d => yScaleRevenue(d[revenueKey]))
      .curve(d3.curveMonotoneX);

    // Add actual revenue line (solid green)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 3)
      .attr('d', lineRevenue);

    // Add dots for actual revenue
    svg.selectAll('.dot-revenue')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot-revenue')
      .attr('cx', d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .attr('cy', d => yScaleRevenue(d[revenueKey]))
      .attr('r', 5)
      .attr('fill', '#10b981')
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this).attr('r', 8);
        
        svg.append('text')
          .attr('class', 'tooltip-revenue')
          .attr('x', xScale(d[xKey]) + xScale.bandwidth() / 2)
          .attr('y', yScaleRevenue(d[revenueKey]) - 12)
          .attr('text-anchor', 'middle')
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .attr('fill', '#10b981')
          .text(`Revenue: $${d[revenueKey].toLocaleString()}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('r', 5);
        svg.selectAll('.tooltip-revenue').remove();
      });

    // Line generator for expected revenue
    const lineExpectedRevenue = d3.line()
      .x(d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .y(d => yScaleRevenue(d[expectedRevenueKey]))
      .curve(d3.curveMonotoneX);

    // Add expected revenue line (dashed green)
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', '#059669')
      .attr('stroke-width', 2.5)
      .attr('stroke-dasharray', '8,4')
      .attr('d', lineExpectedRevenue);

    // Add dots for expected revenue
    svg.selectAll('.dot-expected-revenue')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'dot-expected-revenue')
      .attr('cx', d => xScale(d[xKey]) + xScale.bandwidth() / 2)
      .attr('cy', d => yScaleRevenue(d[expectedRevenueKey]))
      .attr('r', 5)
      .attr('fill', '#059669')
      .attr('stroke', 'white')
      .attr('stroke-width', 2);

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('font-size', '12px')
      .style('font-weight', '500');

    // Left Y axis (Sales)
    svg.append('g')
      .call(d3.axisLeft(yScaleSales).ticks(6))
      .selectAll('text')
      .style('font-size', '11px')
      .style('fill', '#3b82f6');

    // Right Y axis (Revenue)
    svg.append('g')
      .attr('transform', `translate(${width},0)`)
      .call(d3.axisRight(yScaleRevenue).ticks(6).tickFormat(d => `$${d.toLocaleString()}`))
      .selectAll('text')
      .style('font-size', '11px')
      .style('fill', '#10b981');

    // X axis label
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height + 65)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', '#666')
      .style('font-weight', '500')
      .text(xLabel);

    // Left Y axis label (Sales)
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -55)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', '#3b82f6')
      .style('font-weight', '600')
      .text('Books Sold (Quantity)');

    // Right Y axis label (Revenue)
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', width + 85)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', '#10b981')
      .style('font-weight', '600')
      .text('Revenue ($)');

    // Legend
    const legend = svg.append('g')
      .attr('transform', `translate(${width / 2 - 200}, ${height + 40})`);

    const legendItems = [
      { label: 'Actual Sales', color: '#3b82f6', type: 'bar' },
      { label: 'Expected Sales', color: '#1e40af', type: 'dashed' },
      { label: 'Actual Revenue', color: '#10b981', type: 'solid' },
      { label: 'Expected Revenue', color: '#059669', type: 'dashed' }
    ];

    legendItems.forEach((item, i) => {
      const xPos = (i % 2) * 220;
      const yPos = Math.floor(i / 2) * 20;

      if (item.type === 'bar') {
        legend.append('rect')
          .attr('x', xPos)
          .attr('y', yPos - 8)
          .attr('width', 20)
          .attr('height', 12)
          .attr('fill', item.color)
          .attr('opacity', 0.7);
      } else {
        legend.append('line')
          .attr('x1', xPos)
          .attr('x2', xPos + 20)
          .attr('y1', yPos)
          .attr('y2', yPos)
          .attr('stroke', item.color)
          .attr('stroke-width', 2.5)
          .attr('stroke-dasharray', item.type === 'dashed' ? '6,3' : '0');

        legend.append('circle')
          .attr('cx', xPos + 10)
          .attr('cy', yPos)
          .attr('r', 4)
          .attr('fill', item.color)
          .attr('stroke', 'white')
          .attr('stroke-width', 1.5);
      }

      legend.append('text')
        .attr('x', xPos + 25)
        .attr('y', yPos + 4)
        .style('font-size', '11px')
        .style('fill', '#333')
        .text(item.label);
    });

  }, [data, xKey, salesKey, revenueKey, expectedSalesKey, expectedRevenueKey, xLabel, dimensions]);

  return (
    <div ref={containerRef} style={{ width: '100%' }}>
      <svg ref={svgRef}></svg>
    </div>
  );
}
