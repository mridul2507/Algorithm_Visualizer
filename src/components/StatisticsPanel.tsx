import { useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { AlgorithmStep } from '../types';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { BarChart3, Activity, Zap, TrendingUp } from 'lucide-react';

interface StatisticsPanelProps {
  steps: AlgorithmStep[];
  currentStep: number;
  theme: 'light' | 'dark';
  category: string;
}

export function StatisticsPanel({ steps, currentStep, theme, category }: StatisticsPanelProps) {
  const chartRef = useRef<SVGSVGElement>(null);

  const currentMetrics = steps[currentStep]?.metrics || {};
  
  // Collect all metrics up to current step for the chart
  const metricsHistory = useMemo(() => {
    const history: { step: number; value: number }[] = [];
    const key = category === 'sorting' ? 'comparisons' : 
                category === 'pathfinding' ? 'nodesVisited' : 'operations';
    
    for (let i = 0; i <= currentStep && i < steps.length; i++) {
      const metric = steps[i]?.metrics?.[key as keyof typeof steps[i]['metrics']] || 0;
      history.push({ step: i, value: metric as number });
    }
    return history;
  }, [steps, currentStep, category]);

  useEffect(() => {
    if (!chartRef.current || metricsHistory.length === 0) return;

    const svg = d3.select(chartRef.current);
    svg.selectAll('*').remove();

    const width = 300;
    const height = 100;
    const margin = { top: 10, right: 10, bottom: 20, left: 35 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const xScale = d3
      .scaleLinear()
      .domain([0, metricsHistory.length - 1])
      .range([0, chartWidth]);

    const maxValue = d3.max(metricsHistory, d => d.value) || 1;
    const yScale = d3
      .scaleLinear()
      .domain([0, maxValue])
      .range([chartHeight, 0]);

    // Area gradient
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'area-gradient')
      .attr('x1', '0%')
      .attr('x2', '0%')
      .attr('y1', '0%')
      .attr('y2', '100%');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#3b82f6')
      .attr('stop-opacity', 0.4);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#3b82f6')
      .attr('stop-opacity', 0.05);

    // Area
    const area = d3.area<{ step: number; value: number }>()
      .x(d => xScale(d.step))
      .y0(chartHeight)
      .y1(d => yScale(d.value))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(metricsHistory)
      .attr('fill', 'url(#area-gradient)')
      .attr('d', area);

    // Line
    const line = d3.line<{ step: number; value: number }>()
      .x(d => xScale(d.step))
      .y(d => yScale(d.value))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(metricsHistory)
      .attr('fill', 'none')
      .attr('stroke', '#3b82f6')
      .attr('stroke-width', 2)
      .attr('d', line);

    // Current point
    if (metricsHistory.length > 0) {
      const currentPoint = metricsHistory[metricsHistory.length - 1];
      g.append('circle')
        .attr('cx', xScale(currentPoint.step))
        .attr('cy', yScale(currentPoint.value))
        .attr('r', 4)
        .attr('fill', '#3b82f6')
        .attr('stroke', theme === 'dark' ? '#1a1a1a' : '#ffffff')
        .attr('stroke-width', 2);
    }

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(5).tickFormat(d => d.toString());
    const yAxis = d3.axisLeft(yScale).ticks(4);

    g.append('g')
      .attr('transform', `translate(0,${chartHeight})`)
      .call(xAxis)
      .attr('color', theme === 'dark' ? '#6b7280' : '#9ca3af')
      .selectAll('text')
      .style('font-size', '10px');

    g.append('g')
      .call(yAxis)
      .attr('color', theme === 'dark' ? '#6b7280' : '#9ca3af')
      .selectAll('text')
      .style('font-size', '10px');

  }, [metricsHistory, theme]);

  const getMetricCards = () => {
    if (category === 'sorting') {
      return [
        {
          icon: <BarChart3 className="size-4" />,
          label: 'Comparisons',
          value: currentMetrics.comparisons || 0,
          color: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
        },
        {
          icon: <Activity className="size-4" />,
          label: 'Swaps',
          value: currentMetrics.swaps || 0,
          color: 'bg-red-500/10 text-red-500 border-red-500/20'
        },
        {
          icon: <Zap className="size-4" />,
          label: 'Operations',
          value: currentMetrics.operations || 0,
          color: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
        }
      ];
    } else if (category === 'pathfinding') {
      return [
        {
          icon: <Activity className="size-4" />,
          label: 'Nodes Visited',
          value: currentMetrics.nodesVisited || 0,
          color: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
        },
        {
          icon: <TrendingUp className="size-4" />,
          label: 'Path Length',
          value: currentMetrics.pathLength || 0,
          color: 'bg-green-500/10 text-green-500 border-green-500/20'
        },
        {
          icon: <Zap className="size-4" />,
          label: 'Operations',
          value: currentMetrics.operations || 0,
          color: 'bg-amber-500/10 text-amber-500 border-amber-500/20'
        }
      ];
    } else {
      return [
        {
          icon: <Activity className="size-4" />,
          label: 'Operations',
          value: currentMetrics.operations || 0,
          color: 'bg-blue-500/10 text-blue-500 border-blue-500/20'
        },
        {
          icon: <BarChart3 className="size-4" />,
          label: 'Comparisons',
          value: currentMetrics.comparisons || 0,
          color: 'bg-purple-500/10 text-purple-500 border-purple-500/20'
        }
      ];
    }
  };

  return (
    <Card className="p-4">
      <div className="space-y-4">
        <div>
          <h3 className="text-sm mb-3 flex items-center gap-2">
            <BarChart3 className="size-4" />
            Real-time Metrics
          </h3>
          
          <div className="grid grid-cols-3 gap-3 mb-4">
            {getMetricCards().map((metric, idx) => (
              <div 
                key={idx}
                className={`border rounded-lg p-3 transition-all hover:scale-105 ${metric.color}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  {metric.icon}
                  <span className="text-xs opacity-80">{metric.label}</span>
                </div>
                <div className="text-2xl font-mono">{metric.value}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs text-muted-foreground">Performance Over Time</h4>
            <Badge variant="outline" className="text-xs">
              Step {currentStep + 1} / {steps.length}
            </Badge>
          </div>
          <div className="bg-muted/30 rounded-lg p-2 flex items-center justify-center">
            <svg ref={chartRef} width={300} height={100} />
          </div>
        </div>
      </div>
    </Card>
  );
}
