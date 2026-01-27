import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface RadarChartProps {
  data: { axis: string; value: number }[][];
  labels: string[];
  width?: number;
  height?: number;
}

// Electric Dark palette
const COLORS = ['#BEFF00', '#00BAFE', '#00DE71', '#FFC000'];

export function RadarChart({ data, labels, width = 300, height = 300 }: RadarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const radius = Math.min(width, height) / 2 - 40;
    const g = svg.append('g').attr('transform', `translate(${width / 2},${height / 2})`);

    const axes = data[0].map(d => d.axis);
    const angleSlice = (Math.PI * 2) / axes.length;

    const maxValue = d3.max(data.flat(), d => d.value) || 100;
    const rScale = d3.scaleLinear().domain([0, maxValue]).range([0, radius]);

    // Grid circles
    const levels = 4;
    for (let i = 1; i <= levels; i++) {
      g.append('circle')
        .attr('r', (radius / levels) * i)
        .attr('fill', 'none')
        .attr('stroke', 'var(--border-color)')
        .attr('stroke-dasharray', '2,2');
    }

    // Axis lines and labels
    axes.forEach((axis, i) => {
      const angle = angleSlice * i - Math.PI / 2;
      g.append('line')
        .attr('x1', 0).attr('y1', 0)
        .attr('x2', Math.cos(angle) * radius)
        .attr('y2', Math.sin(angle) * radius)
        .attr('stroke', 'var(--border-color)');

      g.append('text')
        .attr('x', Math.cos(angle) * (radius + 20))
        .attr('y', Math.sin(angle) * (radius + 20))
        .attr('text-anchor', 'middle')
        .attr('fill', 'var(--text-secondary)')
        .attr('font-size', '11px')
        .text(axis);
    });

    // Data polygons
    const line = d3.lineRadial<{ axis: string; value: number }>()
      .radius(d => rScale(d.value))
      .angle((_, i) => i * angleSlice)
      .curve(d3.curveLinearClosed);

    data.forEach((series, idx) => {
      g.append('path')
        .datum(series)
        .attr('d', line)
        .attr('fill', COLORS[idx % COLORS.length])
        .attr('fill-opacity', 0.15)
        .attr('stroke', COLORS[idx % COLORS.length])
        .attr('stroke-width', 2);
    });
  }, [data, labels, width, height]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg ref={svgRef} width={width} height={height} />
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginTop: '0.5rem' }}>
        {labels.map((label, i) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length] }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
