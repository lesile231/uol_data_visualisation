'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export default function SmallMultiplesScatter({ data, languageData, publisherData }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 20, bottom: 50, left: 60 };
    const plotWidth = 280;
    const plotHeight = 280;
    const gap = 60;

    const totalWidth = (plotWidth + margin.left + margin.right) * 2 + gap;
    const totalHeight = (plotHeight + margin.top + margin.bottom) * 2 + gap;

    const svg = d3.select(svgRef.current)
      .attr('width', totalWidth)
      .attr('height', totalHeight);

    // Define scatter plots (top row)
    const scatterPlots = [
      { xKey: 'publication_year', yKey: 'books_sold', title: 'Publication Year vs Sales', xLabel: 'Publication Year', color: '#3b82f6', row: 0, col: 0 },
      { xKey: 'author_count', yKey: 'books_sold', title: 'Author Count vs Sales', xLabel: 'Number of Authors', color: '#10b981', row: 0, col: 1 }
    ];

    // Draw scatter plots
    scatterPlots.forEach(comp => {
      const xOffset = comp.col * (plotWidth + margin.left + margin.right + gap) + margin.left;
      const yOffset = comp.row * (plotHeight + margin.top + margin.bottom + gap) + margin.top;

      const g = svg.append('g')
        .attr('transform', `translate(${xOffset},${yOffset})`);

      // Scales
      let xMin = 0;
      let xMax = d3.max(data, d => d[comp.xKey]);
      
      if (comp.xKey === 'publication_year') {
        const minYear = d3.min(data, d => d[comp.xKey]);
        const maxYear = d3.max(data, d => d[comp.xKey]);
        const range = maxYear - minYear;
        xMin = minYear - range * 0.05; // 5% padding on left
        xMax = maxYear + range * 0.05; // 5% padding on right
      } else {
        xMax = xMax * 1.1;
      }
      
      const xScale = d3.scaleLinear()
        .domain([xMin, xMax])
        .range([0, plotWidth]);

      const yScale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d[comp.yKey]) * 1.1])
        .range([plotHeight, 0]);

      // Add title
      g.append('text')
        .attr('x', plotWidth / 2)
        .attr('y', -15)
        .attr('text-anchor', 'middle')
        .style('font-size', '14px')
        .style('font-weight', 'bold')
        .style('fill', '#333')
        .text(comp.title);

      // Add dots
      g.selectAll('.dot')
        .data(data)
        .enter()
        .append('circle')
        .attr('class', 'dot')
        .attr('cx', d => xScale(d[comp.xKey]))
        .attr('cy', d => yScale(d[comp.yKey]))
        .attr('r', 4)
        .attr('fill', comp.color)
        .attr('opacity', 0.6)
        .attr('stroke', 'white')
        .attr('stroke-width', 1)
        .style('cursor', 'pointer')
        .on('mouseover', function(event, d) {
          d3.select(this)
            .attr('r', 7)
            .attr('opacity', 1);

          g.append('text')
            .attr('class', 'tooltip-small')
            .attr('x', xScale(d[comp.xKey]))
            .attr('y', yScale(d[comp.yKey]) - 12)
            .attr('text-anchor', 'middle')
            .attr('font-size', '10px')
            .attr('font-weight', 'bold')
            .attr('fill', comp.color)
            .text(`${d[comp.xKey].toFixed(1)}, ${d[comp.yKey]}`);
        })
        .on('mouseout', function() {
          d3.select(this)
            .attr('r', 4)
            .attr('opacity', 0.6);
          g.selectAll('.tooltip-small').remove();
        });

      // Add trend line
      const xValues = data.map(d => d[comp.xKey]);
      const yValues = data.map(d => d[comp.yKey]);
      const n = xValues.length;
      const sumX = d3.sum(xValues);
      const sumY = d3.sum(yValues);
      const sumXY = d3.sum(xValues.map((x, i) => x * yValues[i]));
      const sumX2 = d3.sum(xValues.map(x => x * x));
      
      const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;

      const trendLine = d3.line()
        .x(d => xScale(d))
        .y(d => yScale(slope * d + intercept));

      const xDomain = [d3.min(xValues), d3.max(xValues)];

      g.append('path')
        .datum(xDomain)
        .attr('fill', 'none')
        .attr('stroke', comp.color)
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '4,2')
        .attr('opacity', 0.5)
        .attr('d', trendLine);

      // X axis
      g.append('g')
        .attr('transform', `translate(0,${plotHeight})`)
        .call(d3.axisBottom(xScale).ticks(5))
        .selectAll('text')
        .style('font-size', '10px');

      // Y axis
      g.append('g')
        .call(d3.axisLeft(yScale).ticks(5))
        .selectAll('text')
        .style('font-size', '10px');

      // X axis label
      g.append('text')
        .attr('x', plotWidth / 2)
        .attr('y', plotHeight + 40)
        .attr('text-anchor', 'middle')
        .style('font-size', '11px')
        .style('fill', '#666')
        .text(comp.xLabel);

      // Y axis label (only for left column)
      if (comp.col === 0) {
        g.append('text')
          .attr('transform', 'rotate(-90)')
          .attr('x', -plotHeight / 2)
          .attr('y', -45)
          .attr('text-anchor', 'middle')
          .style('font-size', '11px')
          .style('fill', '#666')
          .text('Books Sold');
      }
    });

    // Draw bar charts (bottom row)
    if (languageData && languageData.length > 0) {
      const xOffset = 0 * (plotWidth + margin.left + margin.right + gap) + margin.left;
      const yOffset = 1 * (plotHeight + margin.top + margin.bottom + gap) + margin.top;

      const g = svg.append('g')
        .attr('transform', `translate(${xOffset},${yOffset})`);

      // Sort and take top 10
      const topLanguages = [...languageData]
        .sort((a, b) => b.total_books_sold - a.total_books_sold)
        .slice(0, 10);

      // Scales
      const xScale = d3.scaleLinear()
        .domain([0, d3.max(topLanguages, d => d.total_books_sold) * 1.1])
        .range([0, plotWidth]);

      const yScale = d3.scaleBand()
        .domain(topLanguages.map(d => d.language_name))
        .range([0, plotHeight])
        .padding(0.2);

      // Title
      g.append('text')
        .attr('x', plotWidth / 2)
        .attr('y', -15)
        .attr('text-anchor', 'middle')
        .style('font-size', '14px')
        .style('font-weight', 'bold')
        .style('fill', '#333')
        .text('Top 10 Languages by Total Sales');

      // Bars
      g.selectAll('.bar')
        .data(topLanguages)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', 0)
        .attr('y', d => yScale(d.language_name))
        .attr('width', d => xScale(d.total_books_sold))
        .attr('height', yScale.bandwidth())
        .attr('fill', '#f59e0b')
        .attr('rx', 2);

      // Value labels
      g.selectAll('.label')
        .data(topLanguages)
        .enter()
        .append('text')
        .attr('class', 'label')
        .attr('x', d => xScale(d.total_books_sold) + 5)
        .attr('y', d => yScale(d.language_name) + yScale.bandwidth() / 2)
        .attr('dy', '0.35em')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .attr('fill', '#333')
        .text(d => d.total_books_sold);

      // Y axis
      g.append('g')
        .call(d3.axisLeft(yScale))
        .selectAll('text')
        .style('font-size', '10px');

      // X axis
      g.append('g')
        .attr('transform', `translate(0,${plotHeight})`)
        .call(d3.axisBottom(xScale).ticks(5))
        .selectAll('text')
        .style('font-size', '10px');

      // X axis label
      g.append('text')
        .attr('x', plotWidth / 2)
        .attr('y', plotHeight + 40)
        .attr('text-anchor', 'middle')
        .style('font-size', '11px')
        .style('fill', '#666')
        .text('Total Books Sold');
    }

    // Publisher bar chart (bottom right)
    if (publisherData && publisherData.length > 0) {
      const xOffset = 1 * (plotWidth + margin.left + margin.right + gap) + margin.left;
      const yOffset = 1 * (plotHeight + margin.top + margin.bottom + gap) + margin.top;

      const g = svg.append('g')
        .attr('transform', `translate(${xOffset},${yOffset})`);

      // Sort and take top 10
      const topPublishers = [...publisherData]
        .sort((a, b) => b.total_books_sold - a.total_books_sold)
        .slice(0, 10);

      // Scales
      const xScale = d3.scaleLinear()
        .domain([0, d3.max(topPublishers, d => d.total_books_sold) * 1.1])
        .range([0, plotWidth]);

      const yScale = d3.scaleBand()
        .domain(topPublishers.map(d => d.publisher_name))
        .range([0, plotHeight])
        .padding(0.2);

      // Title
      g.append('text')
        .attr('x', plotWidth / 2)
        .attr('y', -15)
        .attr('text-anchor', 'middle')
        .style('font-size', '14px')
        .style('font-weight', 'bold')
        .style('fill', '#333')
        .text('Top 10 Publishers by Total Sales');

      // Bars
      g.selectAll('.bar')
        .data(topPublishers)
        .enter()
        .append('rect')
        .attr('class', 'bar')
        .attr('x', 0)
        .attr('y', d => yScale(d.publisher_name))
        .attr('width', d => xScale(d.total_books_sold))
        .attr('height', yScale.bandwidth())
        .attr('fill', '#8b5cf6')
        .attr('rx', 2);

      // Value labels
      g.selectAll('.label')
        .data(topPublishers)
        .enter()
        .append('text')
        .attr('class', 'label')
        .attr('x', d => xScale(d.total_books_sold) + 5)
        .attr('y', d => yScale(d.publisher_name) + yScale.bandwidth() / 2)
        .attr('dy', '0.35em')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .attr('fill', '#333')
        .text(d => d.total_books_sold);

      // Y axis
      g.append('g')
        .call(d3.axisLeft(yScale))
        .selectAll('text')
        .style('font-size', '9px')
        .call(wrap, 120); // Wrap long publisher names

      // X axis
      g.append('g')
        .attr('transform', `translate(0,${plotHeight})`)
        .call(d3.axisBottom(xScale).ticks(5))
        .selectAll('text')
        .style('font-size', '10px');

      // X axis label
      g.append('text')
        .attr('x', plotWidth / 2)
        .attr('y', plotHeight + 40)
        .attr('text-anchor', 'middle')
        .style('font-size', '11px')
        .style('fill', '#666')
        .text('Total Books Sold');
    }

    // Text wrapping function for long labels
    function wrap(text, width) {
      text.each(function() {
        const text = d3.select(this);
        const words = text.text().split(/\s+/).reverse();
        let word;
        let line = [];
        let lineNumber = 0;
        const lineHeight = 1.1;
        const y = text.attr('y');
        const dy = parseFloat(text.attr('dy') || 0);
        let tspan = text.text(null).append('tspan').attr('x', -10).attr('y', y).attr('dy', dy + 'em');
        
        while (word = words.pop()) {
          line.push(word);
          tspan.text(line.join(' '));
          if (tspan.node().getComputedTextLength() > width) {
            line.pop();
            tspan.text(line.join(' '));
            line = [word];
            tspan = text.append('tspan').attr('x', -10).attr('y', y).attr('dy', ++lineNumber * lineHeight + dy + 'em').text(word);
          }
        }
      });
    }

  }, [data, languageData, publisherData]);

  return <svg ref={svgRef}></svg>;
}
