import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep } from '../../types';

interface HashTableVisualizerProps {
  step: AlgorithmStep;
  width: number;
  height: number;
  theme: 'light' | 'dark';
}

export function HashTableVisualizer({ step, width, height, theme }: HashTableVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !step.hashTable) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const hashTable = step.hashTable;
    const margin = { top: 60, right: 40, bottom: 40, left: 100 };
    const bucketWidth = 120;
    const bucketHeight = Math.min(45, (height - margin.top - margin.bottom) / hashTable.length);

    const bgColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', bgColor);

    // Calculate vertical centering
    const totalHeight = hashTable.length * bucketHeight;
    const startY = Math.max((height - totalHeight) / 2, margin.top);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${startY})`);

    // Draw buckets
    hashTable.forEach((bucket, i) => {
      const y = i * bucketHeight;
      const isHighlighted = step.highlights?.includes(i);

      // Bucket container
      g.append('rect')
        .attr('x', 0)
        .attr('y', y)
        .attr('width', bucketWidth)
        .attr('height', bucketHeight - 2)
        .attr('fill', isHighlighted ? '#3b82f6' : (theme === 'dark' ? '#374151' : '#f3f4f6'))
        .attr('stroke', theme === 'dark' ? '#6b7280' : '#d1d5db')
        .attr('stroke-width', isHighlighted ? 3 : 1)
        .transition()
        .duration(300);

      // Index label
      g.append('text')
        .attr('x', -10)
        .attr('y', y + bucketHeight / 2)
        .attr('text-anchor', 'end')
        .attr('dy', '0.35em')
        .attr('fill', theme === 'dark' ? '#9ca3af' : '#6b7280')
        .style('font-size', '12px')
        .text(i);

      // Keys in bucket
      if (bucket.keys && bucket.keys.length > 0) {
        const keyText = bucket.keys.map(k => `${k.key}:${k.value}`).join(', ');
        
        g.append('text')
          .attr('x', bucketWidth / 2)
          .attr('y', y + bucketHeight / 2)
          .attr('text-anchor', 'middle')
          .attr('dy', '0.35em')
          .attr('fill', theme === 'dark' ? '#f3f4f6' : '#1f2937')
          .style('font-size', '11px')
          .text(keyText.length > 15 ? keyText.substring(0, 15) + '...' : keyText);
      }

      // Draw chains for separate chaining
      if (bucket.keys && bucket.keys.length > 1) {
        const chainX = bucketWidth + 20;
        bucket.keys.forEach((key, ki) => {
          const chainY = y + (ki * 20);
          
          // Chain node
          g.append('rect')
            .attr('x', chainX + ki * 60)
            .attr('y', chainY)
            .attr('width', 55)
            .attr('height', 18)
            .attr('fill', theme === 'dark' ? '#4b5563' : '#e5e7eb')
            .attr('stroke', theme === 'dark' ? '#6b7280' : '#9ca3af')
            .attr('rx', 3);

          g.append('text')
            .attr('x', chainX + ki * 60 + 27.5)
            .attr('y', chainY + 9)
            .attr('text-anchor', 'middle')
            .attr('dy', '0.35em')
            .attr('fill', theme === 'dark' ? '#f3f4f6' : '#1f2937')
            .style('font-size', '10px')
            .text(`${key.key}:${key.value}`);

          // Arrow
          if (ki > 0) {
            g.append('line')
              .attr('x1', chainX + (ki - 1) * 60 + 55)
              .attr('y1', chainY + 9)
              .attr('x2', chainX + ki * 60)
              .attr('y2', chainY + 9)
              .attr('stroke', theme === 'dark' ? '#6b7280' : '#9ca3af')
              .attr('stroke-width', 2)
              .attr('marker-end', 'url(#arrowhead)');
          }
        });
      }
    });

    // Arrow marker
    svg.append('defs').append('marker')
      .attr('id', 'arrowhead')
      .attr('markerWidth', 10)
      .attr('markerHeight', 10)
      .attr('refX', 9)
      .attr('refY', 3)
      .attr('orient', 'auto')
      .append('polygon')
      .attr('points', '0 0, 10 3, 0 6')
      .attr('fill', theme === 'dark' ? '#6b7280' : '#9ca3af');

    // Message
    if (step.message) {
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', 20)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#f3f4f6' : '#111827')
        .style('font-size', '14px')
        .text(step.message);
    }
  }, [step, width, height, theme]);

  return <svg ref={svgRef} width={width} height={height} />;
}