import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface DonutChartProps {
  data: { name: string; value: number }[];
  width?: number;
  height?: number;
}

const COLORS = ['#00d4ff', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899'];

export function DonutChart({ data, width = 250, height = 250 }: DonutChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const radius = Math.min(width, height) / 2;
    const innerRadius = radius * 0.6;

    const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);

    const pie = d3.pie<{ name: string; value: number }>().value(d => d.value).sort(null);
    const arc = d3.arc<d3.PieArcDatum<{ name: string; value: number }>>()
      .innerRadius(innerRadius)
      .outerRadius(radius - 4);

    const arcs = g.selectAll('arc')
      .data(pie(data))
      .join('g')
      .attr('class', 'arc');

    arcs.append('path')
      .attr('d', arc)
      .attr('fill', (_, i) => COLORS[i % COLORS.length])
      .attr('stroke', 'var(--bg-card)')
      .attr('stroke-width', 2);

    // Center text
    const total = d3.sum(data, d => d.value);
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.25em')
      .attr('fill', '#ffffff')
      .attr('font-size', '1.5rem')
      .attr('font-weight', '700')
      .attr('font-family', 'var(--font-mono)')
      .text(total);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.25em')
      .attr('fill', '#a0a0b0')
      .attr('font-size', '0.75rem')
      .text('Total');
  }, [data, width, height]);

  return (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
      <svg ref={svgRef} width={width} height={height} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {data.slice(0, 5).map((d, i) => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 12, height: 12, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{d.name}</span>
            <span className="mono" style={{ fontSize: '0.875rem', marginLeft: 'auto' }}>{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
