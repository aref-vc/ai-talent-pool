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

    const margin = { top: 10, right: 50, bottom: 10, left: 100 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const maxValue = d3.max(data, d => d.value) || 0;

    const xScale = d3.scaleLinear().domain([0, maxValue]).range([0, innerWidth]);
    const yScale = d3.scaleBand().domain(data.map(d => d.name)).range([0, innerHeight]).padding(0.35);

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // Bars with lime color
    g.selectAll('rect')
      .data(data)
      .join('rect')
      .attr('x', 0)
      .attr('y', d => yScale(d.name) || 0)
      .attr('width', d => xScale(d.value))
      .attr('height', yScale.bandwidth())
      .attr('fill', '#BEFF00')
      .attr('rx', 3)
      .attr('opacity', 0.9);

    // Labels (left side)
    g.selectAll('.label')
      .data(data)
      .join('text')
      .attr('class', 'label')
      .attr('x', -8)
      .attr('y', d => (yScale(d.name) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'end')
      .attr('fill', '#E6E6CE')
      .attr('font-size', '11px')
      .attr('font-family', 'Urbanist, sans-serif')
      .text(d => d.name);

    // Values (right side of bar)
    g.selectAll('.value')
      .data(data)
      .join('text')
      .attr('class', 'value')
      .attr('x', d => xScale(d.value) + 6)
      .attr('y', d => (yScale(d.name) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('fill', '#B3B3A3')
      .attr('font-size', '10px')
      .attr('font-family', 'Berkeley Mono, JetBrains Mono, monospace')
      .text(d => `${d.value}%`);
  }, [data, width, height]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <svg ref={svgRef} width={width} height={height} />
    </div>
  );
}
