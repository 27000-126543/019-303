import { useState, useMemo } from 'react';
import type { TopicCluster } from '@/types';
import { cn } from '@/lib/utils';

interface TrendChartProps {
  clusters: TopicCluster[];
  width?: number;
  height?: number;
  maxLines?: number;
}

const LINE_COLORS = [
  { stroke: '#1e40af', fill: 'rgba(30, 64, 175, 0.15)' },
  { stroke: '#dc2626', fill: 'rgba(220, 38, 38, 0.15)' },
  { stroke: '#ea580c', fill: 'rgba(234, 88, 12, 0.15)' },
  { stroke: '#0891b2', fill: 'rgba(8, 145, 178, 0.15)' },
  { stroke: '#7c3aed', fill: 'rgba(124, 58, 237, 0.15)' },
  { stroke: '#059669', fill: 'rgba(5, 150, 105, 0.15)' },
];

export default function TrendChart({
  clusters,
  width = 600,
  height = 260,
  maxLines = 4,
}: TrendChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const padding = { top: 20, right: 20, bottom: 36, left: 46 };

  const topClusters = useMemo(() => {
    return [...clusters]
      .sort((a, b) => b.totalCount - a.totalCount)
      .slice(0, maxLines);
  }, [clusters, maxLines]);

  const maxValue = useMemo(() => {
    let max = 0;
    topClusters.forEach((c) => {
      c.hourlyTrend.forEach((v) => {
        if (v > max) max = v;
      });
    });
    return Math.max(max * 1.15, 10);
  }, [topClusters]);

  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const hours = 24;
  const stepX = chartW / (hours - 1);

  const yTicks = useMemo(() => {
    const count = 4;
    const ticks: number[] = [];
    for (let i = 0; i <= count; i++) {
      ticks.push(Math.round((maxValue / count) * i));
    }
    return ticks;
  }, [maxValue]);

  function buildPath(trend: number[]): string {
    if (trend.length === 0) return '';
    const pts = trend.map((v, i) => {
      const x = padding.left + i * stepX;
      const y = padding.top + chartH - (v / maxValue) * chartH;
      return `${x},${y}`;
    });
    return `M${pts.join(' L')}`;
  }

  function buildAreaPath(trend: number[]): string {
    if (trend.length === 0) return '';
    const line = buildPath(trend);
    const lastX = padding.left + (trend.length - 1) * stepX;
    const bottomY = padding.top + chartH;
    return `${line} L${lastX},${bottomY} L${padding.left},${bottomY} Z`;
  }

  const hoverValues = useMemo(() => {
    if (hoverIdx === null) return null;
    return topClusters.map((c) => ({
      name: c.name,
      value: c.hourlyTrend[hoverIdx] || 0,
    }));
  }, [hoverIdx, topClusters]);

  return (
    <div className="w-full bg-white rounded-lg border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800">24小时讨论趋势</h3>
        <div className="flex flex-wrap gap-2 items-center max-w-[60%] justify-end">
          {topClusters.map((c, i) => (
            <div key={c.id} className="flex items-center gap-1.5">
              <span
                className="w-3 h-0.5 rounded-full"
                style={{ backgroundColor: LINE_COLORS[i % LINE_COLORS.length].stroke }}
              />
              <span className="text-[11px] text-slate-600 max-w-[100px] truncate" title={c.name}>
                {c.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          preserveAspectRatio="none"
        >
          <defs>
            {topClusters.map((_, i) => (
              <linearGradient
                key={`grad-${i}`}
                id={`area-grad-${i}`}
                x1="0%" y1="0%" x2="0%" y2="100%"
              >
                <stop
                  offset="0%"
                  stopColor={LINE_COLORS[i % LINE_COLORS.length].stroke}
                  stopOpacity="0.25"
                />
                <stop
                  offset="100%"
                  stopColor={LINE_COLORS[i % LINE_COLORS.length].stroke}
                  stopOpacity="0"
                />
              </linearGradient>
            ))}
          </defs>

          {yTicks.map((tick, i) => {
            const y = padding.top + chartH - (tick / maxValue) * chartH;
            return (
              <g key={i}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={width - padding.right}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding.left - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fill="#94a3b8"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {Array.from({ length: hours }).map((_, i) => {
            if (i % 4 !== 0) return null;
            const x = padding.left + i * stepX;
            return (
              <text
                key={i}
                x={x}
                y={height - 14}
                textAnchor="middle"
                fontSize="10"
                fill="#94a3b8"
              >
                {String(i).padStart(2, '0')}:00
              </text>
            );
          })}

          {topClusters.map((c, i) => (
            <path
              key={`area-${c.id}`}
              d={buildAreaPath(c.hourlyTrend)}
              fill={`url(#area-grad-${i})`}
              className="transition-opacity"
              style={{ opacity: hoverIdx !== null ? 0.5 : 1 }}
            />
          ))}

          {topClusters.map((c, i) => (
            <path
              key={`line-${c.id}`}
              d={buildPath(c.hourlyTrend)}
              fill="none"
              stroke={LINE_COLORS[i % LINE_COLORS.length].stroke}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-opacity"
              style={{ opacity: hoverIdx !== null ? 0.6 : 1 }}
            />
          ))}

          {Array.from({ length: hours }).map((_, i) => (
            <rect
              key={`hover-${i}`}
              x={padding.left + i * stepX - stepX / 2}
              y={padding.top}
              width={stepX}
              height={chartH}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          ))}

          {hoverIdx !== null && (
            <g>
              <line
                x1={padding.left + hoverIdx * stepX}
                y1={padding.top}
                x2={padding.left + hoverIdx * stepX}
                y2={padding.top + chartH}
                stroke="#94a3b8"
                strokeDasharray="3 3"
              />
              {topClusters.map((c, i) => {
                const v = c.hourlyTrend[hoverIdx] || 0;
                const x = padding.left + hoverIdx * stepX;
                const y = padding.top + chartH - (v / maxValue) * chartH;
                return (
                  <circle
                    key={`pt-${c.id}`}
                    cx={x}
                    cy={y}
                    r="4"
                    fill="white"
                    stroke={LINE_COLORS[i % LINE_COLORS.length].stroke}
                    strokeWidth="2"
                  />
                );
              })}
            </g>
          )}
        </svg>

        {hoverValues && hoverIdx !== null && (
          <div
            className={cn(
              'absolute top-2 bg-slate-900/90 text-white rounded-lg px-3 py-2 shadow-xl pointer-events-none z-10',
              'animate-in fade-in',
            )}
            style={{
              left: Math.min(padding.left + hoverIdx * stepX + 12, width - 180),
            }}
          >
            <div className="text-[11px] text-slate-300 mb-1.5">
              {String(hoverIdx).padStart(2, '0')}:00 - {String(hoverIdx + 1).padStart(2, '0')}:00
            </div>
            <div className="space-y-1">
              {hoverValues.map((v, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: LINE_COLORS[i % LINE_COLORS.length].stroke }}
                  />
                  <span className="text-slate-200 max-w-[100px] truncate">{v.name}</span>
                  <span className="text-white font-semibold ml-auto tabular-nums">{v.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
