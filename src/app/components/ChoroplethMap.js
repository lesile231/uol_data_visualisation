'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function ChoroplethMap({ data }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const width = 1000;
    const height = 500;
    const margin = { top: 20, right: 20, bottom: 80, left: 60 };

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create a simple bar chart representation (since we don't have actual map data)
    // This is a simplified visualization showing country sales
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Shorten country names
    const shortenCountryName = (name) => {
      const nameMap = {
        'United States of America': 'USA',
        'United Kingdom': 'UK',
        'Democratic Republic of the Congo': 'DR Congo',
        'Russian Federation': 'Russia'
      };
      return nameMap[name] || name;
    };

    // Sort data by sales (take top 20 for visibility)
    const sortedData = [...data]
      .sort((a, b) => b.total_books_sold - a.total_books_sold)
      .slice(0, 20)
      .map(d => ({
        ...d,
        display_name: shortenCountryName(d.country_name)
      }));

    // Scales
    const xScale = d3.scaleBand()
      .domain(sortedData.map(d => d.display_name))
      .range([0, chartWidth])
      .padding(0.2);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(sortedData, d => d.total_books_sold)])
      .range([chartHeight, 0]);

    // Color scale
    const colorScale = d3.scaleSequential()
      .domain([0, d3.max(sortedData, d => d.total_books_sold)])
      .interpolator(d3.interpolateBlues);

    // Add bars
    g.selectAll('.bar')
      .data(sortedData)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.display_name))
      .attr('y', d => yScale(d.total_books_sold))
      .attr('width', xScale.bandwidth())
      .attr('height', d => chartHeight - yScale(d.total_books_sold))
      .attr('fill', d => colorScale(d.total_books_sold))
      .attr('stroke', '#1e40af')
      .attr('stroke-width', 1)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .attr('opacity', 0.7);

        g.append('text')
          .attr('class', 'tooltip-map')
          .attr('x', xScale(d.display_name) + xScale.bandwidth() / 2)
          .attr('y', yScale(d.total_books_sold) - 10)
          .attr('text-anchor', 'middle')
          .attr('font-size', '12px')
          .attr('font-weight', 'bold')
          .attr('fill', '#1e40af')
          .text(`${d.country_name}: ${d.total_books_sold.toLocaleString()}`);
      })
      .on('mouseout', function() {
        d3.select(this).attr('opacity', 1);
        g.selectAll('.tooltip-map').remove();
      });

    // X axis
    g.append('g')
      .attr('transform', `translate(0,${chartHeight})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('font-size', '11px')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end');

    // Y axis
    g.append('g')
      .call(d3.axisLeft(yScale).ticks(6).tickFormat(d => d.toLocaleString()))
      .selectAll('text')
      .style('font-size', '11px');

    // Title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', 15)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('font-weight', 'bold')
      .style('fill', '#333')
      .text('Sales Distribution by Country');

    // Y axis label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -chartHeight / 2)
      .attr('y', -50)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', '#666')
      .text('Total Sales');

    // Legend
    const legendWidth = 200;
    const legendHeight = 10;
    const legendX = width - legendWidth - 40;
    const legendY = 40;

    const legendScale = d3.scaleLinear()
      .domain([0, d3.max(sortedData, d => d.total_books_sold)])
      .range([0, legendWidth]);

    const legendAxis = d3.axisBottom(legendScale)
      .ticks(4)
      .tickFormat(d => d.toLocaleString());

    const defs = svg.append('defs');
    const linearGradient = defs.append('linearGradient')
      .attr('id', 'legend-gradient');

    linearGradient.selectAll('stop')
      .data(d3.range(0, 1.1, 0.1))
      .enter()
      .append('stop')
      .attr('offset', d => `${d * 100}%`)
      .attr('stop-color', d => colorScale(d * d3.max(sortedData, dt => dt.total_books_sold)));

    svg.append('rect')
      .attr('x', legendX)
      .attr('y', legendY)
      .attr('width', legendWidth)
      .attr('height', legendHeight)
      .style('fill', 'url(#legend-gradient)');

    svg.append('g')
      .attr('transform', `translate(${legendX},${legendY + legendHeight})`)
      .call(legendAxis)
      .selectAll('text')
      .style('font-size', '10px');

    svg.append('text')
      .attr('x', legendX)
      .attr('y', legendY - 5)
      .style('font-size', '11px')
      .style('fill', '#666')
      .text('Sales Volume');

  }, [data]);

  return <svg ref={svgRef}></svg>;
}
