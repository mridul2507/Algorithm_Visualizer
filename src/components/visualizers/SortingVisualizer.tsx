import { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep } from '../../types';

interface SortingVisualizerProps {
  step: AlgorithmStep;
  width: number;
  height: number;
  theme: 'light' | 'dark';
}

export function SortingVisualizer({ step, width, height, theme }: SortingVisualizerProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const prevValuesRef = useRef<number[]>([]);

  useEffect(() => {
    if (!svgRef.current || !step.values) return;

    const svg = d3.select(svgRef.current);
    const values = step.values;
    const margin = { top: 40, right: 20, bottom: 60, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    // Only clear and redraw if array length changed
    if (prevValuesRef.current.length !== values.length) {
      svg.selectAll('*').remove();
      
      // Background
      const bgColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
      svg.append('rect')
        .attr('width', width)
        .attr('height', height)
        .attr('fill', bgColor);

      const g = svg
        .append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

      const maxValue = Math.max(...values);

      const xScale = d3
        .scaleBand()
        .domain(values.map((_, i) => i.toString()))
        .range([0, chartWidth])
        .padding(0.1);

      const yScale = d3
        .scaleLinear()
        .domain([0, maxValue])
        .range([chartHeight, 0]);

      // X-axis
      g.append('g')
        .attr('class', 'x-axis')
        .attr('transform', `translate(0,${chartHeight})`)
        .call(d3.axisBottom(xScale))
        .attr('color', theme === 'dark' ? '#9ca3af' : '#6b7280');

      // Y-axis
      g.append('g')
        .attr('class', 'y-axis')
        .call(d3.axisLeft(yScale))
        .attr('color', theme === 'dark' ? '#9ca3af' : '#6b7280');
    }

    const g = svg.select('g');
    const maxValue = Math.max(...values);

    const xScale = d3
      .scaleBand()
      .domain(values.map((_, i) => i.toString()))
      .range([0, chartWidth])
      .padding(0.1);

    const yScale = d3
      .scaleLinear()
      .domain([0, maxValue])
      .range([chartHeight, 0]);

    // Update bars with transitions
    const bars = g.selectAll<SVGRectElement, number>('.bar')
      .data(values, (d, i) => `bar-${i}`);

    // Enter new bars
    bars.enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', (_, i) => xScale(i.toString())!)
      .attr('y', chartHeight)
      .attr('width', xScale.bandwidth())
      .attr('height', 0)
      .merge(bars)
      .transition()
      .duration(300)
      .attr('x', (_, i) => xScale(i.toString())!)
      .attr('y', d => yScale(d))
      .attr('width', xScale.bandwidth())
      .attr('height', d => chartHeight - yScale(d))
      .attr('fill', (_, i) => {
        if (step.sorted?.includes(i)) {
          return '#22c55e'; // green
        }
        if (step.swapping?.includes(i)) {
          return '#ef4444'; // red
        }
        if (step.comparing?.includes(i)) {
          return '#3b82f6'; // blue
        }
        if (step.highlights?.includes(i)) {
          return '#f59e0b'; // amber
        }
        return theme === 'dark' ? '#4b5563' : '#94a3b8';
      })
      .attr('stroke', theme === 'dark' ? '#374151' : '#e2e8f0')
      .attr('stroke-width', 1);

    bars.exit().remove();

    // Update values on bars with transitions
    const valueTexts = g.selectAll<SVGTextElement, number>('.value')
      .data(values, (d, i) => `text-${i}`);

    valueTexts.enter()
      .append('text')
      .attr('class', 'value')
      .attr('x', (_, i) => xScale(i.toString())! + xScale.bandwidth() / 2)
      .attr('y', chartHeight)
      .attr('text-anchor', 'middle')
      .attr('fill', theme === 'dark' ? '#e5e7eb' : '#1f2937')
      .style('font-size', '11px')
      .merge(valueTexts)
      .transition()
      .duration(300)
      .attr('x', (_, i) => xScale(i.toString())! + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d) - 5)
      .text(d => d);

    valueTexts.exit().remove();

    // Update message
    svg.selectAll('.message').remove();
    if (step.message) {
      svg
        .append('text')
        .attr('class', 'message')
        .attr('x', width / 2)
        .attr('y', 20)
        .attr('text-anchor', 'middle')
        .attr('fill', theme === 'dark' ? '#f3f4f6' : '#111827')
        .style('opacity', 0)
        .transition()
        .duration(200)
        .style('opacity', 1)
        .text(step.message);
    }

    prevValuesRef.current = [...values];
  }, [step, width, height, theme]);

  return <svg ref={svgRef} width={width} height={height} />;
}