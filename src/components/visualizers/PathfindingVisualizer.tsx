import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep } from '../../types';

interface PathfindingVisualizerProps {
  step: AlgorithmStep;
  width: number;
  height: number;
  theme: 'light' | 'dark';
  onCellClick?: (row: number, col: number) => void;
}

export function PathfindingVisualizer({ 
  step, 
  width, 
  height, 
  theme,
  onCellClick 
}: PathfindingVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const prevGridRef = useRef<any>(null);

  useEffect(() => {
    if (!svgRef.current || !step.grid) return;

    const svg = d3.select(svgRef.current);
    const grid = step.grid;
    const margin = { top: 40, right: 20, bottom: 40, left: 20 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const cellWidth = chartWidth / grid[0].length;
    const cellHeight = chartHeight / grid.length;
    const cellSize = Math.min(cellWidth, cellHeight);

    // Initial setup
    if (!prevGridRef.current) {
      svg.selectAll('*').remove();

      // Background
      const bgColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
      svg.append('rect')
        .attr('width', width)
        .attr('height', height)
        .attr('fill', bgColor);

      svg.append('g')
        .attr('class', 'grid-group')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      // Message group
      svg.append('text')
        .attr('class', 'message')
        .attr('x', width / 2)
        .attr('y', 20)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#f3f4f6' : '#111827');

      // Legend
      const legendData = [
        { label: 'Start', color: '#22c55e' },
        { label: 'End', color: '#ef4444' },
        { label: 'Wall', color: theme === 'dark' ? '#1f2937' : '#374151' },
        { label: 'Visited', color: '#93c5fd' },
        { label: 'Path', color: '#fbbf24' }
      ];

      const legend = svg.append('g')
        .attr('class', 'legend')
        .attr('transform', `translate(${margin.left}, ${height - 15})`);

      legendData.forEach((item, i) => {
        const legendItem = legend.append('g')
          .attr('transform', `translate(${i * 100}, 0)`);

        legendItem.append('rect')
          .attr('width', 12)
          .attr('height', 12)
          .attr('fill', item.color);

        legendItem.append('text')
          .attr('x', 16)
          .attr('y', 10)
          .attr('fill', theme === 'dark' ? '#d1d5db' : '#374151')
          .style('font-size', '10px')
          .text(item.label);
      });
    }

    const g = svg.select('.grid-group');

    // Update cells with transitions
    const cells = g.selectAll<SVGRectElement, any>('.cell')
      .data(
        grid.flatMap((row, rowIdx) => 
          row.map((cell, colIdx) => ({ ...cell, rowIdx, colIdx }))
        ),
        (d: any) => `${d.rowIdx}-${d.colIdx}`
      );

    // Enter new cells
    cells.enter()
      .append('rect')
      .attr('class', 'cell')
      .attr('x', (d: any) => d.colIdx * cellSize)
      .attr('y', (d: any) => d.rowIdx * cellSize)
      .attr('width', cellSize)
      .attr('height', cellSize)
      .attr('stroke', theme === 'dark' ? '#4b5563' : '#d1d5db')
      .attr('stroke-width', 0.5)
      .style('cursor', 'pointer')
      .on('click', function(event, d: any) {
        if (onCellClick && !d.isStart && !d.isEnd) {
          onCellClick(d.rowIdx, d.colIdx);
        }
      })
      .merge(cells)
      .transition()
      .duration(200)
      .attr('fill', (d: any) => {
        if (d.isStart) return '#22c55e';
        if (d.isEnd) return '#ef4444';
        if (d.isPath) return '#fbbf24';
        if (d.isWall) return theme === 'dark' ? '#1f2937' : '#374151';
        if (d.isVisited) return '#93c5fd';
        return theme === 'dark' ? '#374151' : '#f3f4f6';
      });

    cells.exit().remove();

    // Current node highlight with pulsing animation
    g.selectAll('.current-highlight').remove();
    if (step.current_node) {
      const [row, col] = step.current_node;
      g.append('rect')
        .attr('class', 'current-highlight')
        .attr('x', col * cellSize)
        .attr('y', row * cellSize)
        .attr('width', cellSize)
        .attr('height', cellSize)
        .attr('fill', 'none')
        .attr('stroke', '#8b5cf6')
        .attr('stroke-width', 0)
        .transition()
        .duration(300)
        .attr('stroke-width', 3)
        .transition()
        .duration(300)
        .attr('stroke-width', 2);
    }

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

    prevGridRef.current = grid;
  }, [step, width, height, theme, onCellClick]);

  return <svg ref={svgRef} width={width} height={height} />;
}