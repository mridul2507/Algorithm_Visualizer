import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep } from '../../types';

interface StackQueueVisualizerProps {
  step: AlgorithmStep;
  width: number;
  height: number;
  theme: 'light' | 'dark';
  type: 'stack' | 'queue';
}

export function StackQueueVisualizer({ step, width, height, theme, type }: StackQueueVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const data = type === 'stack' ? step.stack : step.queue;
    if (!data) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const margin = { top: 60, right: 20, bottom: 60, left: 20 };
    const bgColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
    
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', bgColor);

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    if (type === 'stack') {
      // Stack visualization (vertical)
      const boxWidth = 120;
      const boxHeight = 50;
      const maxItems = 8;
      const displayData = data.slice(-maxItems);

      displayData.forEach((value: any, i: number) => {
        const y = height - margin.bottom - margin.top - (i + 1) * (boxHeight + 5);
        const isHighlighted = step.highlights?.includes(displayData.length - 1 - i);

        // Box
        g.append('rect')
          .attr('x', width / 2 - boxWidth / 2)
          .attr('y', y)
          .attr('width', boxWidth)
          .attr('height', boxHeight)
          .attr('fill', isHighlighted ? '#3b82f6' : (theme === 'dark' ? '#374151' : '#f3f4f6'))
          .attr('stroke', theme === 'dark' ? '#6b7280' : '#d1d5db')
          .attr('stroke-width', isHighlighted ? 3 : 2)
          .attr('rx', 5)
          .transition()
          .duration(300);

        // Value
        g.append('text')
          .attr('x', width / 2)
          .attr('y', y + boxHeight / 2)
          .attr('text-anchor', 'middle')
          .attr('dy', '0.35em')
          .attr('fill', isHighlighted ? '#ffffff' : (theme === 'dark' ? '#f3f4f6' : '#1f2937'))
          .style('font-size', '18px')
          .style('font-weight', 'bold')
          .text(value);

        // Index
        g.append('text')
          .attr('x', width / 2 - boxWidth / 2 - 15)
          .attr('y', y + boxHeight / 2)
          .attr('text-anchor', 'end')
          .attr('dy', '0.35em')
          .attr('fill', theme === 'dark' ? '#9ca3af' : '#6b7280')
          .style('font-size', '12px')
          .text(`[${data.length - displayData.length + i}]`);
      });

      // Top indicator
      if (displayData.length > 0) {
        const topY = height - margin.bottom - margin.top - displayData.length * (boxHeight + 5);
        
        g.append('text')
          .attr('x', width / 2 + boxWidth / 2 + 20)
          .attr('y', topY + boxHeight / 2)
          .attr('dy', '0.35em')
          .attr('fill', '#10b981')
          .style('font-size', '14px')
          .style('font-weight', 'bold')
          .text('← TOP');

        // Arrow
        g.append('line')
          .attr('x1', width / 2 + boxWidth / 2 + 5)
          .attr('y1', topY + boxHeight / 2)
          .attr('x2', width / 2 + boxWidth / 2 + 15)
          .attr('y2', topY + boxHeight / 2)
          .attr('stroke', '#10b981')
          .attr('stroke-width', 2);
      }

      // Stack label
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', margin.top / 2)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#9ca3af' : '#6b7280')
        .style('font-size', '16px')
        .style('font-weight', 'bold')
        .text(`STACK (LIFO) - Size: ${data.length}`);

    } else {
      // Queue visualization (horizontal)
      const boxWidth = 70;
      const boxHeight = 70;
      const maxItems = 8;
      const displayData = data.slice(0, maxItems);

      displayData.forEach((value: any, i: number) => {
        const x = i * (boxWidth + 10);
        const y = height / 2 - boxHeight / 2 - margin.top / 2;
        const isHighlighted = step.highlights?.includes(i);

        // Box
        g.append('rect')
          .attr('x', x)
          .attr('y', y)
          .attr('width', boxWidth)
          .attr('height', boxHeight)
          .attr('fill', isHighlighted ? '#3b82f6' : (theme === 'dark' ? '#374151' : '#f3f4f6'))
          .attr('stroke', theme === 'dark' ? '#6b7280' : '#d1d5db')
          .attr('stroke-width', isHighlighted ? 3 : 2)
          .attr('rx', 5)
          .transition()
          .duration(300);

        // Value
        g.append('text')
          .attr('x', x + boxWidth / 2)
          .attr('y', y + boxHeight / 2)
          .attr('text-anchor', 'middle')
          .attr('dy', '0.35em')
          .attr('fill', isHighlighted ? '#ffffff' : (theme === 'dark' ? '#f3f4f6' : '#1f2937'))
          .style('font-size', '18px')
          .style('font-weight', 'bold')
          .text(value);

        // Index
        g.append('text')
          .attr('x', x + boxWidth / 2)
          .attr('y', y + boxHeight + 20)
          .attr('text-anchor', 'middle')
          .attr('fill', theme === 'dark' ? '#9ca3af' : '#6b7280')
          .style('font-size', '12px')
          .text(`[${i}]`);
      });

      // Front indicator
      if (displayData.length > 0) {
        g.append('text')
          .attr('x', boxWidth / 2)
          .attr('y', height / 2 - boxHeight / 2 - margin.top / 2 - 15)
          .attr('text-anchor', 'middle')
          .attr('fill', '#10b981')
          .style('font-size', '14px')
          .style('font-weight', 'bold')
          .text('FRONT ↓');
      }

      // Rear indicator
      if (displayData.length > 0) {
        const lastX = (displayData.length - 1) * (boxWidth + 10);
        g.append('text')
          .attr('x', lastX + boxWidth / 2)
          .attr('y', height / 2 + boxHeight / 2 + 50)
          .attr('text-anchor', 'middle')
          .attr('fill', '#ef4444')
          .style('font-size', '14px')
          .style('font-weight', 'bold')
          .text('↑ REAR');
      }

      // Queue label
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', margin.top / 2)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#9ca3af' : '#6b7280')
        .style('font-size', '16px')
        .style('font-weight', 'bold')
        .text(`QUEUE (FIFO) - Size: ${data.length}`);
    }

    // Message
    if (step.message) {
      svg.append('text')
        .attr('x', width / 2)
        .attr('y', height - 20)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#f3f4f6' : '#111827')
        .style('font-size', '14px')
        .text(step.message);
    }
  }, [step, width, height, theme, type]);

  return <svg ref={svgRef} width={width} height={height} />;
}
