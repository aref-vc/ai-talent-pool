import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

interface StackedBarChartProps {
  data: {
    company: string;
    categories: { name: string; value: number }[];
  }[];
  width?: number;
  height?: number;
}

// Electric Dark palette
const COLORS: Record<string, string> = {
  Engineering: '#BEFF00',
  Research: '#00BAFE',
  Product: '#00DE71',
  Operations: '#FFC000',
  Sales: '#F04E50',
  Other: '#B3B3A3',
};

export function StackedBarChart({ data, width = 500, height = 350 }: StackedBarChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 120, bottom: 40, left: 100 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Get all unique categories
    const allCategories = [...new Set(data.flatMap(d => d.categories.map(c => c.name)))];

    // Prepare stacked data
    const stackedData = data.map(d => {
      const row: Record<string, number | string> = { company: d.company };
      allCategories.forEach(cat => {
        const found = d.categories.find(c => c.name === cat);
        row[cat] = found ? found.value : 0;
      });
      return row;
    });

    const stack = d3.stack<Record<string, number | string>>()
      .keys(allCategories)
      .value((d, key) => (d[key] as number) || 0);

    const series = stack(stackedData);

    // Scales
    const yScale = d3.scaleBand()
      .domain(data.map(d => d.company))
      .range([0, innerHeight])
      .padding(0.25);

    const maxTotal = d3.max(data, d => d3.sum(d.categories, c => c.value)) || 100;
    const xScale = d3.scaleLinear()
      .domain([0, maxTotal])
      .range([0, innerWidth]);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Draw stacked bars
    series.forEach(s => {
      g.selectAll(`.bar-${s.key}`)
        .data(s)
        .join('rect')
        .attr('class', `bar-${s.key}`)
        .attr('y', d => yScale(d.data.company as string) || 0)
        .attr('x', d => xScale(d[0]))
        .attr('width', d => xScale(d[1]) - xScale(d[0]))
        .attr('height', yScale.bandwidth())
        .attr('fill', COLORS[s.key] || '#B3B3A3')
        .attr('rx', 2);
    });

    // Y axis labels (company names)
    g.selectAll('.company-label')
      .data(data)
      .join('text')
      .attr('class', 'company-label')
      .attr('x', -10)
      .attr('y', d => (yScale(d.company) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', 'end')
      .attr('fill', '#E6E6CE')
      .attr('font-size', '11px')
      .attr('font-family', 'Urbanist, sans-serif')
      .text(d => d.company);

    // Total labels on the right
    g.selectAll('.total-label')
      .data(data)
      .join('text')
      .attr('class', 'total-label')
      .attr('x', d => xScale(d3.sum(d.categories, c => c.value)) + 8)
      .attr('y', d => (yScale(d.company) || 0) + yScale.bandwidth() / 2)
      .attr('dy', '0.35em')
      .attr('fill', '#B3B3A3')
      .attr('font-size', '10px')
      .attr('font-family', 'Berkeley Mono, JetBrains Mono, monospace')
      .text(d => d3.sum(d.categories, c => c.value));

  }, [data, width, height]);

  // Get unique categories for legend
  const categories = [...new Set(data.flatMap(d => d.categories.map(c => c.name)))];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg ref={svgRef} width={width} height={height} />
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
        {categories.map(cat => (
          <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[cat] || '#B3B3A3' }} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{cat}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
