import { useEffect, useRef } from 'react';
import * as d3 from 'd3';

export interface TreemapData {
  name: string;
  value?: number;
  children?: TreemapData[];
}

interface TreemapChartProps {
  data: TreemapData;
  width?: number;
  height?: number;
}

// Electric Dark palette by category
const COLORS: Record<string, string> = {
  languages: '#BEFF00',
  ml_frameworks: '#00BAFE',
  cloud_infra: '#00DE71',
  databases: '#FFC000',
  tools: '#F04E50',
  ai_concepts: '#00BAFE',
  frameworks: '#BEFF00',
};

export function TreemapChart({ data, width = 500, height = 300 }: TreemapChartProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.children?.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const root = d3.hierarchy(data)
      .sum(d => (d as unknown as { value?: number }).value || 0)
      .sort((a, b) => (b.value || 0) - (a.value || 0));

    d3.treemap<TreemapData>()
      .size([width, height])
      .padding(2)
      .round(true)(root);

    const cell = svg.selectAll('g')
      .data(root.leaves())
      .join('g')
      .attr('transform', d => `translate(${(d as unknown as { x0: number }).x0},${(d as unknown as { y0: number }).y0})`);

    cell.append('rect')
      .attr('width', d => (d as unknown as { x1: number; x0: number }).x1 - (d as unknown as { x0: number }).x0)
      .attr('height', d => (d as unknown as { y1: number; y0: number }).y1 - (d as unknown as { y0: number }).y0)
      .attr('fill', d => {
        const parent = d.parent?.data.name || '';
        return COLORS[parent] || '#4a4a5a';
      })
      .attr('rx', 4)
      .attr('opacity', 0.8);

    cell.append('text')
      .attr('x', 6)
      .attr('y', 18)
      .attr('fill', '#ffffff')
      .attr('font-size', '11px')
      .attr('font-weight', 500)
      .text(d => {
        const w = (d as unknown as { x1: number; x0: number }).x1 - (d as unknown as { x0: number }).x0;
        return w > 50 ? d.data.name : '';
      });

    cell.append('text')
      .attr('x', 6)
      .attr('y', 32)
      .attr('fill', 'rgba(255,255,255,0.7)')
      .attr('font-size', '10px')
      .attr('font-family', 'var(--font-mono)')
      .text(d => {
        const w = (d as unknown as { x1: number; x0: number }).x1 - (d as unknown as { x0: number }).x0;
        return w > 50 ? d.value?.toString() || '' : '';
      });
  }, [data, width, height]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center' }}>
      <svg ref={svgRef} width={width} height={height} />
    </div>
  );
}
