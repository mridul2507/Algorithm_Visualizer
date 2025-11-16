import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep } from '../../types';

interface LinkedListVisualizerProps {
  step: AlgorithmStep;
  width: number;
  height: number;
  theme: 'light' | 'dark';
}

export function LinkedListVisualizer({ step, width, height, theme }: LinkedListVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !step.linkedList) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const linkedList = step.linkedList;
    const margin = { top: 80, right: 40, bottom: 60, left: 40 };
    const nodeWidth = 80;
    const nodeHeight = 50;
    const spacing = 40;

    const bgColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
    svg.append('rect')
      .attr('width', width)
      .attr('height', height)
      .attr('fill', bgColor);

    // Calculate total width needed for all nodes
    const totalWidth = linkedList.length * (nodeWidth + spacing) - spacing;
    // Center the linked list horizontally
    const startX = Math.max((width - totalWidth) / 2, margin.left);
    // Center vertically
    const centerY = height / 2;

    const g = svg.append('g');

    // Arrow marker for next pointers
    const defs = svg.append('defs');
    
    defs.append('marker')
      .attr('id', 'arrow-next')
      .attr('markerWidth', 10)
      .attr('markerHeight', 10)
      .attr('refX', 9)
      .attr('refY', 3)
      .attr('orient', 'auto')
      .append('polygon')
      .attr('points', '0 0, 10 3, 0 6')
      .attr('fill', '#3b82f6');

    // Arrow marker for prev pointers
    defs.append('marker')
      .attr('id', 'arrow-prev')
      .attr('markerWidth', 10)
      .attr('markerHeight', 10)
      .attr('refX', 9)
      .attr('refY', 3)
      .attr('orient', 'auto')
      .append('polygon')
      .attr('points', '0 0, 10 3, 0 6')
      .attr('fill', '#8b5cf6');

    linkedList.forEach((node, i) => {
      const x = startX + i * (nodeWidth + spacing);
      const y = centerY - nodeHeight / 2;
      const isHighlighted = step.highlights?.includes(i);

      // Node container
      const nodeGroup = g.append('g')
        .attr('transform', `translate(${x}, ${y})`);

      // Node rectangle
      nodeGroup.append('rect')
        .attr('width', nodeWidth)
        .attr('height', nodeHeight)
        .attr('fill', isHighlighted ? '#3b82f6' : (theme === 'dark' ? '#374151' : '#f3f4f6'))
        .attr('stroke', theme === 'dark' ? '#6b7280' : '#d1d5db')
        .attr('stroke-width', isHighlighted ? 3 : 2)
        .attr('rx', 5)
        .transition()
        .duration(300);

      // Value
      nodeGroup.append('text')
        .attr('x', nodeWidth / 2)
        .attr('y', nodeHeight / 2)
        .attr('text-anchor', 'middle')
        .attr('dy', '0.35em')
        .attr('fill', isHighlighted ? '#ffffff' : (theme === 'dark' ? '#f3f4f6' : '#1f2937'))
        .style('font-size', '16px')
        .style('font-weight', 'bold')
        .text(node.value);

      // Index label
      nodeGroup.append('text')
        .attr('x', nodeWidth / 2)
        .attr('y', -10)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#9ca3af' : '#6b7280')
        .style('font-size', '11px')
        .text(`[${i}]`);

      // Next pointer arrow
      if (node.next !== null) {
        const targetIndex = node.next as number;
        const targetX = startX + targetIndex * (nodeWidth + spacing);
        
        if (targetIndex === i + 1) {
          // Normal forward arrow
          g.append('line')
            .attr('x1', x + nodeWidth)
            .attr('y1', y + nodeHeight / 2)
            .attr('x2', targetX - 5)
            .attr('y2', y + nodeHeight / 2)
            .attr('stroke', '#3b82f6')
            .attr('stroke-width', 2)
            .attr('marker-end', 'url(#arrow-next)')
            .transition()
            .duration(300);
        } else {
          // Curved arrow for circular or non-sequential
          const midX = (x + nodeWidth + targetX) / 2;
          const midY = y - 40;
          
          const path = d3.path();
          path.moveTo(x + nodeWidth, y + nodeHeight / 2);
          path.quadraticCurveTo(midX, midY, targetX, y + nodeHeight / 2);
          
          g.append('path')
            .attr('d', path.toString())
            .attr('fill', 'none')
            .attr('stroke', '#3b82f6')
            .attr('stroke-width', 2)
            .attr('marker-end', 'url(#arrow-next)');
        }
        
        // "next" label
        g.append('text')
          .attr('x', x + nodeWidth + 10)
          .attr('y', y + nodeHeight / 2 - 10)
          .attr('fill', '#3b82f6')
          .style('font-size', '10px')
          .text('next');
      } else {
        // Null indicator
        g.append('text')
          .attr('x', x + nodeWidth + 10)
          .attr('y', y + nodeHeight / 2)
          .attr('fill', theme === 'dark' ? '#6b7280' : '#9ca3af')
          .style('font-size', '12px')
          .text('null');
      }

      // Previous pointer arrow (for doubly linked list)
      if (node.prev !== null && node.prev !== undefined) {
        const targetIndex = node.prev as number;
        const targetX = startX + targetIndex * (nodeWidth + spacing);
        
        if (targetIndex === i - 1) {
          // Normal backward arrow - points left to previous node
          g.append('line')
            .attr('x1', x)
            .attr('y1', y + nodeHeight / 2 + 15)
            .attr('x2', targetX + nodeWidth + 5)
            .attr('y2', y + nodeHeight / 2 + 15)
            .attr('stroke', '#8b5cf6')
            .attr('stroke-width', 2)
            .attr('marker-end', 'url(#arrow-prev)')
            .transition()
            .duration(300);
          
          // "prev" label
          g.append('text')
            .attr('x', x - 10)
            .attr('y', y + nodeHeight / 2 + 25)
            .attr('fill', '#8b5cf6')
            .style('font-size', '10px')
            .text('prev');
        }
      }
    });

    // Head indicator
    if (linkedList.length > 0) {
      svg.append('text')
        .attr('x', startX)
        .attr('y', centerY - nodeHeight / 2 - 20)
        .attr('fill', '#10b981')
        .style('font-size', '12px')
        .style('font-weight', 'bold')
        .text('HEAD →');
    }

    // Tail indicator
    if (linkedList.length > 0) {
      const lastX = startX + (linkedList.length - 1) * (nodeWidth + spacing);
      svg.append('text')
        .attr('x', lastX + nodeWidth - 30)
        .attr('y', centerY + nodeHeight / 2 + 25)
        .attr('fill', '#ef4444')
        .style('font-size', '12px')
        .style('font-weight', 'bold')
        .text('← TAIL');
    }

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