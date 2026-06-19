import { useState } from 'react';
import type { TopicCluster } from '@/types';
import { DISTRICTS } from '@/data/dictionaries';
import { cn } from '@/lib/utils';

interface HeatMapProps {
  clusters: TopicCluster[];
  width?: number;
  height?: number;
}

const COLOR_SCALE = [
  { threshold: 0, bg: '#f1f5f9', text: '#64748b' },
  { threshold: 5, bg: '#dbeafe', text: '#1e40af' },
  { threshold: 15, bg: '#bfdbfe', text: '#1e40af' },
  { threshold: 30, bg: '#93c5fd', text: '#1e3a8a' },
  { threshold: 50, bg: '#fecaca', text: '#991b1b' },
  { threshold: 80, bg: '#fca5a5', text: '#991b1b' },
  { threshold: 120, bg: '#f87171', text: '#7f1d1d' },
  { threshold: 200, bg: '#ef4444', text: '#ffffff' },
];

function getColor(count: number) {
  let color = COLOR_SCALE[0];
  for (const c of COLOR_SCALE) {
    if (count >= c.threshold) color = c;
  }
  return color;
}

export default function HeatMap({
  clusters,
  width = 400,
  height = 320,
}: HeatMapProps) {
  const [hoverDistrict, setHoverDistrict] = useState<string | null>(null);

  const districtData = DISTRICTS.map((district) => {
    const relatedClusters = clusters.filter((c) => c.districtInvolved.includes(district));
    const total = relatedClusters.reduce((sum, c) => sum + c.newCount, 0);
    return {
      name: district,
      count: total,
      clusters: relatedClusters.map((c) => ({ name: c.name, count: c.newCount })),
    };
  });

  const maxCount = Math.max(...districtData.map((d) => d.count), 1);

  const cols = 3;
  const rows = Math.ceil(districtData.length / cols);
  const cellW = (width - 40) / cols;
  const cellH = (height - 80) / rows;

  const legendItems = [
    { threshold: 0, label: '0-4' },
    { threshold: 5, label: '5-14' },
    { threshold: 15, label: '15-29' },
    { threshold: 30, label: '30-49' },
    { threshold: 50, label: '50-79' },
    { threshold: 80, label: '80-119' },
    { threshold: 120, label: '120+' },
  ];

  const hoveredData = hoverDistrict
    ? districtData.find((d) => d.name === hoverDistrict)
    : null;

  return (
    <div className="w-full bg-white rounded-lg border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-800">区域诉求分布热力图</h3>
        <span className="text-[11px] text-slate-500">单位：新增诉求数</span>
      </div>

      <div className="relative" style={{ minHeight: height }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto"
          preserveAspectRatio="xMidYMid meet"
        >
          {districtData.map((d, idx) => {
            const col = idx % cols;
            const row = Math.floor(idx / cols);
            const x = 10 + col * cellW;
            const y = 10 + row * cellH;
            const color = getColor(d.count);
            const intensity = Math.min(d.count / maxCount, 1);

            return (
              <g
                key={d.name}
                onMouseEnter={() => setHoverDistrict(d.name)}
                onMouseLeave={() => setHoverDistrict(null)}
                className="cursor-pointer"
              >
                <rect
                  x={x + 4}
                  y={y + 4}
                  width={cellW - 8}
                  height={cellH - 8}
                  rx={6}
                  fill={color.bg}
                  stroke={hoverDistrict === d.name ? '#1e3a8a' : 'transparent'}
                  strokeWidth={hoverDistrict === d.name ? 2 : 0}
                  className="transition-all duration-200"
                  opacity={hoverDistrict && hoverDistrict !== d.name ? 0.55 : 1}
                />
                <text
                  x={x + cellW / 2}
                  y={y + cellH / 2 - 6}
                  textAnchor="middle"
                  fontSize="12"
                  fontWeight="600"
                  fill={color.text}
                  className="pointer-events-none select-none"
                >
                  {d.name}
                </text>
                <text
                  x={x + cellW / 2}
                  y={y + cellH / 2 + 14}
                  textAnchor="middle"
                  fontSize="16"
                  fontWeight="700"
                  fill={color.text}
                  className="pointer-events-none select-none tabular-nums"
                >
                  {d.count}
                </text>
                {intensity > 0.7 && (
                  <circle
                    cx={x + cellW - 16}
                    cy={y + 14}
                    r="4"
                    fill="#ef4444"
                    className="animate-pulse"
                  />
                )}
              </g>
            );
          })}

          <g transform={`translate(10, ${height - 40})`}>
            <text x="0" y="-4" fontSize="10" fill="#94a3b8">
              密度图例：
            </text>
            {legendItems.map((item, i) => {
              const color = getColor(item.threshold);
              return (
                <g key={i} transform={`translate(${i * 50 + 6}, 0)`}>
                  <rect
                    width="40"
                    height="12"
                    rx={2}
                    fill={color.bg}
                    stroke="#cbd5e1"
                    strokeWidth="0.5"
                  />
                  <text x="20" y="26" textAnchor="middle" fontSize="9" fill="#64748b">
                    {item.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {hoveredData && (
          <div
            className="absolute top-2 right-2 w-[180px] bg-slate-900/90 text-white rounded-lg p-3 shadow-xl pointer-events-none z-10 animate-in fade-in"
          >
            <div className="text-sm font-semibold mb-2 flex items-center justify-between">
              <span>{hoveredData.name}</span>
              <span className="text-amber-300 tabular-nums">{hoveredData.count}</span>
            </div>
            {hoveredData.clusters.length > 0 ? (
              <div className="space-y-1">
                {hoveredData.clusters.slice(0, 4).map((c) => (
                  <div
                    key={c.name}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="text-slate-300 max-w-[110px] truncate">{c.name}</span>
                    <span className="text-white font-medium tabular-nums">{c.count}</span>
                  </div>
                ))}
                {hoveredData.clusters.length > 4 && (
                  <div className="text-[10px] text-slate-400 pt-0.5 border-t border-slate-700/50">
                    还有 {hoveredData.clusters.length - 4} 个主题...
                  </div>
                )}
              </div>
            ) : (
              <div className="text-[11px] text-slate-400">暂无活跃主题</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
