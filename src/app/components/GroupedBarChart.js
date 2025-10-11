'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function GroupedBarChart({ data, title }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 120, bottom: 80, left: 80 };
    const width = 1000 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current)
      .attr('width', width + margin.left + margin.right)
      .attr('height', height + margin.top + margin.bottom)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Group data by country
    const countries = [...new Set(data.map(d => d.country_name))];
    const languages = [...new Set(data.map(d => d.language_code))];

    // Create color scale for languages
    const colorScale = d3.scaleOrdinal()
      .domain(languages)
      .range(['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444']);

    // X scale for countries
    const x0 = d3.scaleBand()
      .domain(countries)
      .range([0, width])
      .padding(0.2);

    // X scale for languages within each country
    const x1 = d3.scaleBand()
      .domain(languages)
      .range([0, x0.bandwidth()])
      .padding(0.05);

    // Y scale
    const maxValue = d3.max(data, d => d.total_books_sold);
    const y = d3.scaleLinear()
      .domain([0, maxValue * 1.1])
      .range([height, 0]);

    // Add title
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', -15)
      .attr('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', 'bold')
      .style('fill', '#333')
      .text(title);

    // Add bars
    const countryGroups = svg.selectAll('.country-group')
      .data(countries)
      .enter()
      .append('g')
      .attr('class', 'country-group')
      .attr('transform', d => `translate(${x0(d)},0)`);

    countryGroups.selectAll('rect')
      .data(country => {
        return data.filter(d => d.country_name === country);
      })
      .enter()
      .append('rect')
      .attr('x', d => x1(d.language_code))
      .attr('y', d => y(d.total_books_sold))
      .attr('width', x1.bandwidth())
      .attr('height', d => height - y(d.total_books_sold))
      .attr('fill', d => colorScale(d.language_code))
      .attr('rx', 2)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('opacity', 0.7);

        // Show tooltip
        svg.append('text')
          .attr('class', 'tooltip-text')
          .attr('x', x0(d.country_name) + x1(d.language_code) + x1.bandwidth() / 2)
          .attr('y', y(d.total_books_sold) - 5)
          .attr('text-anchor', 'middle')
          .attr('font-size', '11px')
          .attr('font-weight', 'bold')
          .attr('fill', '#333')
          .text(`${d.language_code}: ${d.total_books_sold}`);
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('opacity', 1);
        svg.selectAll('.tooltip-text').remove();
      });

    // X axis
    svg.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(x0))
      .selectAll('text')
      .style('font-size', '10px')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end');

    // Y axis
    svg.append('g')
      .call(d3.axisLeft(y).ticks(5))
      .selectAll('text')
      .style('font-size', '11px');

    // Y axis label
    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -height / 2)
      .attr('y', -60)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', '#666')
      .text('Books Sold');

    // Legend
    const legend = svg.append('g')
      .attr('transform', `translate(${width + 10}, 0)`);

    languages.forEach((lang, i) => {
      const legendRow = legend.append('g')
        .attr('transform', `translate(0, ${i * 20})`);

      legendRow.append('rect')
        .attr('width', 12)
        .attr('height', 12)
        .attr('fill', colorScale(lang))
        .attr('rx', 2);

      legendRow.append('text')
        .attr('x', 18)
        .attr('y', 10)
        .attr('font-size', '11px')
        .attr('fill', '#333')
        .text(lang);
    });

  }, [data, title]);

  return (
    <div className="flex justify-center">
      <svg ref={svgRef}></svg>
    </div>
  );
}
