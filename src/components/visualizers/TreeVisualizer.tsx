import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep, TreeNode } from '../../types';

interface TreeVisualizerProps {
  step: AlgorithmStep;
  width: number;
  height: number;
  theme: 'light' | 'dark';
}

export function TreeVisualizer({ step, width, height, theme }: TreeVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const prevTreeRef = useRef<TreeNode | null>(null);

  useEffect(() => {
    if (!svgRef.current || !step.tree) return;

    const svg = d3.select(svgRef.current);
    const margin = { top: 40, right: 20, bottom: 20, left: 20 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Initial setup
    if (!prevTreeRef.current) {
      svg.selectAll('*').remove();

      // Background
      const bgColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
      svg.append('rect')
        .attr('width', width)
        .attr('height', height)
        .attr('fill', bgColor);

      svg.append('g')
        .attr('class', 'tree-group')
        .attr('transform', `translate(${width / 2},${margin.top})`);

      svg.append('text')
        .attr('class', 'message')
        .attr('x', width / 2)
        .attr('y', 20)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#f3f4f6' : '#111827');
    }

    const g = svg.select('.tree-group');

    // Convert tree to array for D3
    const nodes: Array<{ node: TreeNode; x: number; y: number; id: string }> = [];
    const links: Array<{ source: { x: number; y: number }; target: { x: number; y: number }; id: string }> = [];

    const traverse = (node: TreeNode | null, x: number, y: number, offset: number, parentId: string = '') => {
      if (!node) return;

      const nodeId = `${parentId}-${node.value}`;
      nodes.push({ node, x, y, id: nodeId });

      if (node.left) {
        const leftX = x - offset;
        const leftY = y + 80;
        const linkId = `link-${nodeId}-left`;
        links.push({
          source: { x, y },
          target: { x: leftX, y: leftY },
          id: linkId
        });
        traverse(node.left, leftX, leftY, offset / 2, nodeId);
      }

      if (node.right) {
        const rightX = x + offset;
        const rightY = y + 80;
        const linkId = `link-${nodeId}-right`;
        links.push({
          source: { x, y },
          target: { x: rightX, y: rightY },
          id: linkId
        });
        traverse(node.right, rightX, rightY, offset / 2, nodeId);
      }
    };

    traverse(step.tree, 0, 20, chartWidth / 4);

    // Draw edges with transitions
    const linkSelection = g.selectAll<SVGLineElement, any>('.link')
      .data(links, (d: any) => d.id);

    linkSelection.enter()
      .append('line')
      .attr('class', 'link')
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.source.x)
      .attr('y2', d => d.source.y)
      .attr('stroke', theme === 'dark' ? '#6b7280' : '#9ca3af')
      .attr('stroke-width', 2)
      .attr('stroke-opacity', 0)
      .merge(linkSelection)
      .transition()
      .duration(400)
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y)
      .attr('stroke-opacity', 1);

    linkSelection.exit()
      .transition()
      .duration(300)
      .attr('stroke-opacity', 0)
      .remove();

    // Draw nodes with transitions
    const nodeGroups = g.selectAll<SVGGElement, any>('.node')
      .data(nodes, (d: any) => d.id);

    const nodeEnter = nodeGroups.enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x},${d.y})`);

    nodeEnter.append('circle')
      .attr('r', 0)
      .attr('fill', d => {
        if (step.highlightNodes?.includes(d.node.value)) {
          return '#3b82f6';
        }
        return theme === 'dark' ? '#4b5563' : '#94a3b8';
      })
      .attr('stroke', theme === 'dark' ? '#9ca3af' : '#64748b')
      .attr('stroke-width', 2);

    nodeEnter.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '0.35em')
      .attr('fill', theme === 'dark' ? '#f3f4f6' : '#ffffff')
      .style('opacity', 0)
      .text(d => d.node.value);

    // Update existing and new nodes
    nodeGroups.merge(nodeEnter)
      .transition()
      .duration(400)
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .select('circle')
      .attr('r', 25)
      .attr('fill', d => {
        if (step.highlightNodes?.includes(d.node.value)) {
          return '#3b82f6';
        }
        return theme === 'dark' ? '#4b5563' : '#94a3b8';
      });

    nodeGroups.merge(nodeEnter)
      .select('text')
      .transition()
      .duration(400)
      .style('opacity', 1);

    // Add pulse effect to highlighted nodes
    if (step.highlightNodes && step.highlightNodes.length > 0) {
      nodeGroups.merge(nodeEnter)
        .filter(d => step.highlightNodes?.includes(d.node.value))
        .select('circle')
        .transition()
        .duration(300)
        .attr('r', 30)
        .transition()
        .duration(300)
        .attr('r', 25);
    }

    nodeGroups.exit()
      .transition()
      .duration(300)
      .attr('transform', d => `translate(${d.x},${d.y - 20})`)
      .style('opacity', 0)
      .remove();

    // Update message
    if (step.message) {
      svg.select('.message')
        .transition()
        .duration(200)
        .style('opacity', 0)
        .transition()
        .style('opacity', 1)
        .text(step.message);
    }

    prevTreeRef.current = step.tree;
  }, [step, width, height, theme]);

  return <svg ref={svgRef} width={width} height={height} />;
}