import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface BarChartProps {
  data: { name: string; value: number }[];
  width?: number;
  height?: number;
}

export function BarChart({ data, width = 400, height = 300 }: BarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 20, bottom: 20, left: 100 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const maxValue = d3.max(data, d => d.value) || 0;

    const xScale = d3.scaleLinear().domain([0, maxValue]).range([0, innerWidth]);
    const yScale = d3.scaleBand().domain(data.map(d => d.name)).range([0, innerHeight]).padding(0.3);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Gradient
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'bar-gradient')
      .attr('x1', '0%').attr('x2', '100%');
    gradient.append('stop').attr('offset', '0%').attr('stop-color', '#00d4ff');
    gradient.append('stop').attr('offset', '100%').attr('stop-color', '#7c3aed');

    // Bars
    g.selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', 0)
      .attr('y', d => yScale(d.name) || 0)
      .attr('width', d => xScale(d.value))
      .attr('height', yScale.bandwidth())
      .attr('fill', 'url(#bar-gradient)')
      .attr('rx', 4);

    // Labels
    g.selectAll('.label')
      .data(data)
      .join('text')
      .attr('class', 'label')
      .attr('x', -8)
      .attr('y', d => (yScale(d.name) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'end')
      .attr('fill', '#a0a0b0')
      .attr('font-size', '12px')
      .text(d => d.name);

    // Values
    g.selectAll('.value')
      .data(data)
      .join('text')
      .attr('class', 'value')
      .attr('x', d => xScale(d.value) + 8)
      .attr('y', d => (yScale(d.name) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('fill', '#ffffff')
      .attr('font-size', '12px')
      .attr('font-family', 'var(--font-mono)')
      .text(d => `${d.value}%`);
  }, [data, width, height]);

  return <svg ref={svgRef} width={width} height={height} />;
}
