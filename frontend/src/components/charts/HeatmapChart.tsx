import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface HeatmapChartProps {
  data: { company: string; skill: string; count: number }[];
  width?: number;
  height?: number;
}

export function HeatmapChart({ data, width = 600, height = 400 }: HeatmapChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 60, right: 20, bottom: 20, left: 100 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const companies = [...new Set(data.map(d => d.company))];
    const skills = [...new Set(data.map(d => d.skill))].slice(0, 10);

    const xScale = d3.scaleBand().domain(skills).range([0, innerWidth]).padding(0.05);
    const yScale = d3.scaleBand().domain(companies).range([0, innerHeight]).padding(0.05);

    const maxCount = d3.max(data, d => d.count) || 1;
    // Electric Dark lime gradient
    const colorScale = d3.scaleLinear<string>()
      .domain([0, maxCount])
      .range(['#1A1A18', '#BEFF00']);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Cells
    data.filter(d => skills.includes(d.skill)).forEach(d => {
      g.append('rect')
        .attr('x', xScale(d.skill) || 0)
        .attr('y', yScale(d.company) || 0)
        .attr('width', xScale.bandwidth())
        .attr('height', yScale.bandwidth())
        .attr('fill', colorScale(d.count))
        .attr('rx', 2);
    });

    // X axis labels
    g.selectAll('.x-label')
      .data(skills)
      .join('text')
      .attr('class', 'x-label')
      .attr('x', d => (xScale(d) || 0) + xScale.bandwidth() / 2)
      .attr('y', -10)
      .attr('text-anchor', 'middle')
      .attr('fill', 'var(--text-secondary)')
      .attr('font-size', '10px')
      .attr('transform', d => `rotate(-45, ${(xScale(d) || 0) + xScale.bandwidth() / 2}, -10)`)
      .text(d => d);

    // Y axis labels
    g.selectAll('.y-label')
      .data(companies)
      .join('text')
      .attr('class', 'y-label')
      .attr('x', -10)
      .attr('y', d => (yScale(d) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'end')
      .attr('fill', 'var(--text-secondary)')
      .attr('font-size', '11px')
      .text(d => d);
  }, [data, width, height]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <svg ref={svgRef} width={width} height={height} />
    </div>
  );
}
