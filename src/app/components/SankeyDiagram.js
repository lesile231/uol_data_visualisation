'use client';

import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { sankey, sankeyLinkHorizontal } from 'd3-sankey';

export default function SankeyDiagram({ data, title }) {
  const svgRef = useRef();

  useEffect(() => {
    if (!data || data.length === 0) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    const width = 800;
    const height = 500;
    const margin = { top: 10, right: 10, bottom: 10, left: 10 };

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Prepare nodes and links
    const nodes = [];
    const nodeMap = new Map();

    try {
      data.forEach(d => {
        if (!d.from_status || !d.to_status) return;
        
        if (!nodeMap.has(d.from_status)) {
          nodeMap.set(d.from_status, nodes.length);
          nodes.push({ name: d.from_status });
        }
        if (!nodeMap.has(d.to_status)) {
          nodeMap.set(d.to_status, nodes.length);
          nodes.push({ name: d.to_status });
        }
      });

      if (nodes.length === 0) {
        console.warn('No valid nodes found in Sankey data');
        return;
      }

      const links = data
        .filter(d => d.from_status && d.to_status && d.flow_count)
        .map(d => ({
          source: nodeMap.get(d.from_status),
          target: nodeMap.get(d.to_status),
          value: d.flow_count
        }));

      if (links.length === 0) {
        console.warn('No valid links found in Sankey data');
        return;
      }

      const graph = {
        nodes: nodes.map(d => ({ ...d })),
        links: links.map(d => ({ ...d }))
      };

      const sankeyGenerator = sankey()
        .nodeWidth(20)
        .nodePadding(20)
        .extent([[0, 0], [width - margin.left - margin.right, height - margin.top - margin.bottom]]);

      sankeyGenerator(graph);

    // Color scale
    const color = d3.scaleOrdinal()
      .domain(nodes.map(d => d.name))
      .range(d3.schemeCategory10);

    // Tooltip
    const tooltip = d3.select('body').append('div')
      .attr('class', 'tooltip')
      .style('position', 'absolute')
      .style('background', 'rgba(0, 0, 0, 0.8)')
      .style('color', 'white')
      .style('padding', '10px 15px')
      .style('border-radius', '4px')
      .style('font-size', '12px')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', 1000);

    // Draw links
    svg.append('g')
      .selectAll('path')
      .data(graph.links)
      .enter()
      .append('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', d => color(d.source.name))
      .attr('stroke-width', d => Math.max(1, d.width))
      .attr('fill', 'none')
      .attr('opacity', 0.5)
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('opacity', 0.8);

        tooltip
          .style('opacity', 1)
          .html(`
            <strong>${d.source.name} → ${d.target.name}</strong><br/>
            Orders: ${d.value.toLocaleString()}
          `)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mousemove', function(event) {
        tooltip
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('opacity', 0.5);

        tooltip.style('opacity', 0);
      });

    // Draw nodes
    const node = svg.append('g')
      .selectAll('rect')
      .data(graph.nodes)
      .enter()
      .append('g');

    node.append('rect')
      .attr('x', d => d.x0)
      .attr('y', d => d.y0)
      .attr('height', d => d.y1 - d.y0)
      .attr('width', d => d.x1 - d.x0)
      .attr('fill', d => color(d.name))
      .attr('stroke', '#000')
      .style('cursor', 'pointer')
      .on('mouseover', function(event, d) {
        tooltip
          .style('opacity', 1)
          .html(`
            <strong>${d.name}</strong><br/>
            Total Flow: ${d.value.toLocaleString()}
          `)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mousemove', function(event) {
        tooltip
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mouseout', function() {
        tooltip.style('opacity', 0);
      });

    // Add labels
    node.append('text')
      .attr('x', d => d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6)
      .attr('y', d => (d.y1 + d.y0) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', d => d.x0 < width / 2 ? 'start' : 'end')
      .attr('font-size', '12px')
      .attr('font-weight', 'bold')
      .text(d => d.name);

      // Cleanup
      return () => {
        tooltip.remove();
      };
    } catch (error) {
      console.error('Error rendering Sankey diagram:', error);
    }
  }, [data]);

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4 text-gray-800">{title}</h3>
      <div className="flex justify-center">
        <svg ref={svgRef}></svg>
      </div>
    </div>
  );
}
