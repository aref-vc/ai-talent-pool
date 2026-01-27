import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface DonutChartProps {
  data: { name: string; value: number }[];
  width?: number;
  height?: number;
}

// Using the Electric Dark color palette
const COLORS = ['#BEFF00', '#00BAFE', '#00DE71', '#FFC000', '#F04E50', '#B3B3A3'];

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
      .attr('stroke', '#1A1A18')
      .attr('stroke-width', 2);

    // Center text
    const total = d3.sum(data, d => d.value);
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.25em')
      .attr('fill', '#FFFFE3')
      .attr('font-size', '1.5rem')
      .attr('font-weight', '600')
      .attr('font-family', 'Berkeley Mono, JetBrains Mono, monospace')
      .text(total);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1.25em')
      .attr('fill', '#B3B3A3')
      .attr('font-size', '0.75rem')
      .text('Total');
  }, [data, width, height]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
      <svg ref={svgRef} width={width} height={height} />
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
        {data.slice(0, 6).map((d, i) => (
          <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{d.name}</span>
            <span className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)' }}>{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
