'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function MultiLineChart({ data, countries }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0 || !countries) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 20, right: 150, bottom: 80, left: 70 };
    const width = 1000 - margin.left - margin.right;
    const height = 500 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Country name mapping
    const countryNameMap = {
      'USA': 'United States of America',
      'UK': 'United Kingdom',
      'Germany': 'Germany',
      'France': 'France',
      'Canada': 'Canada',
      'China': 'China',
      'Indonesia': 'Indonesia',
      'Russia': 'Russia'
    };

    // Transform data: group by month and country
    const monthlyData = {};
    data.forEach(d => {
      if (!monthlyData[d.month]) {
        monthlyData[d.month] = { month: d.month };
      }
      // Find matching country
      const matchingCountry = countries.find(c => 
        countryNameMap[c] === d.country_name || c === d.country_name
      );
      if (matchingCountry) {
        monthlyData[d.month][matchingCountry] = d.books_sold;
      }
    });

    const transformedData = Object.values(monthlyData).sort((a, b) => 
      a.month.localeCompare(b.month)
    );

    // Color scale for countries
    const colorScale = d3.scaleOrdinal()
      .domain(countries)
      .range(['#2563eb', '#dc2626', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']);

    // Line styles
    const lineStyles = {
      'USA': { dash: '0', width: 3 },
      'UK': { dash: '8,4', width: 3 },
      'Germany': { dash: '2,2', width: 3 },
      'France': { dash: '8,4,2,4', width: 3 },
      'Canada': { dash: '12,3', width: 3 },
      'China': { dash: '0', width: 3 },
      'Indonesia': { dash: '8,4', width: 3 },
      'Russia': { dash: '2,2', width: 3 }
    };

    // Scales
    const xScale = d3.scalePoint()
      .domain(transformedData.map(d => d.month))
      .range([0, width])
      .padding(0.5);

    const allValues = countries.flatMap(country => 
      transformedData.map(d => d[country]).filter(v => v !== undefined)
    );
    const yScale = d3.scaleLinear()
      .domain([0, d3.max(allValues) * 1.1])
      .range([height, 0]);

    // Line generator
    const line = d3.line()
      .x(d => xScale(d.month))
      .y((d, i, country) => yScale(d[country]))
      .curve(d3.curveMonotoneX);

    // Draw lines for each country
    countries.forEach(country => {
      const countryData = transformedData.filter(d => d[country] !== undefined);
      
      if (countryData.length === 0) return;

      const countryLine = d3.line()
        .x(d => xScale(d.month))
        .y(d => yScale(d[country]))
        .curve(d3.curveMonotoneX);

      svg.append('path')
        .datum(countryData)
        .attr('fill', 'none')
        .attr('stroke', colorScale(country))
        .attr('stroke-width', lineStyles[country]?.width || 3)
        .attr('stroke-dasharray', lineStyles[country]?.dash || '0')
        .attr('d', countryLine);

      // Add dots
      svg.selectAll(`.dot-${country}`)
        .data(countryData)
        .enter()
        .append('circle')
        .attr('class', `dot-${country}`)
        .attr('cx', d => xScale(d.month))
        .attr('cy', d => yScale(d[country]))
        .attr('r', 3)
        .attr('fill', colorScale(country))
        .attr('stroke', 'white')
        .attr('stroke-width', 1.5)
        .style('cursor', 'pointer')
        .on('mouseover', function(event, d) {
          d3.select(this).attr('r', 6);
          
          svg.append('text')
            .attr('class', `tooltip-${country}`)
            .attr('x', xScale(d.month))
            .attr('y', yScale(d[country]) - 12)
            .attr('text-anchor', 'middle')
            .attr('font-size', '11px')
            .attr('font-weight', 'bold')
            .attr('fill', colorScale(country))
            .text(`${country}: ${d[country].toLocaleString()}`);
        })
        .on('mouseout', function() {
          d3.select(this).attr('r', 3);
          svg.selectAll(`.tooltip-${country}`).remove();
        });
    });

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale).tickValues(
        transformedData.filter((d, i) => i % 3 === 0).map(d => d.month)
      ))
      .selectAll('text')
      .style('font-size', '10px')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end');

    // Y axis
    svg.append('g')
      .call(d3.axisLeft(yScale).ticks(6).tickFormat(d => d.toLocaleString()))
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
      .text('Time (Month)');

    // Y axis label
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -50)
      .attr('text-anchor', 'middle')
      .style('font-size', '13px')
      .style('fill', '#666')
      .style('font-weight', '500')
      .text('Sales');

    // Legend
    const legend = svg.append('g')
      .attr('transform', `translate(${width + 20}, 20)`);

    countries.forEach((country, i) => {
      const yPos = i * 25;

      legend.append('line')
        .attr('x1', 0)
        .attr('x2', 30)
        .attr('y1', yPos)
        .attr('y2', yPos)
        .attr('stroke', colorScale(country))
        .attr('stroke-width', 3)
        .attr('stroke-dasharray', lineStyles[country]?.dash || '0');

      legend.append('text')
        .attr('x', 35)
        .attr('y', yPos + 4)
        .style('font-size', '12px')
        .style('fill', '#333')
        .text(country);

      // Add trend indicator
      const countryData = transformedData.filter(d => d[country] !== undefined);
      if (countryData.length === 0) return;
      
      const firstValue = countryData[0][country];
      const lastValue = countryData[countryData.length - 1][country];
      const trend = lastValue > firstValue ? '↑' : lastValue < firstValue ? '↓' : '→';
      const trendColor = lastValue > firstValue ? '#10b981' : lastValue < firstValue ? '#dc2626' : '#6b7280';

      legend.append('text')
        .attr('x', 95)
        .attr('y', yPos + 4)
        .style('font-size', '14px')
        .style('fill', trendColor)
        .style('font-weight', 'bold')
        .text(trend);
    });

  }, [data, countries]);

  return <svg ref={svgRef}></svg>;
}
