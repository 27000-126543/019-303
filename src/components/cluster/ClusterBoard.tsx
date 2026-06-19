import { useState, useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { URGENCY_CONFIG } from '@/data/dictionaries';
import { cn } from '@/lib/utils';
import Badge from '@/components/common/Badge';
import StatCard from '@/components/common/StatCard';
import TrendChart from '@/components/cluster/TrendChart';
import HeatMap from '@/components/cluster/HeatMap';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  MessageSquare,
  MapPin,
  Flame,
  LayoutGrid,
  AlertTriangle,
  Users,
  FileText,
} from 'lucide-react';
import type { TopicCluster, UrgencyLevel } from '@/types';

type SortKey = 'newCount' | 'spreadSpeed' | 'totalCount';

const urgencyBar: Record<string, string> = {
  normal: 'bg-slate-400',
  attention: 'bg-amber-500',
  urgent: 'bg-orange-500',
  critical: 'bg-red-500',
};

function renderTrend(trend: string) {
  if (trend === 'rising') return <TrendingUp className="w-4 h-4 text-red-500" />;
  if (trend === 'falling') return <TrendingDown className="w-4 h-4 text-green-500" />;
  return <Minus className="w-4 h-4 text-slate-400" />;
}

function TopicCard({
  cluster,
  selected,
  onClick,
}: {
  cluster: TopicCluster;
  selected: boolean;
  onClick: () => void;
}) {
  const isCritical = cluster.urgencyLevel === 'critical';
  const complaints = useStore((s) => s.complaints);

  const representativeContent = useMemo(() => {
    const repId = cluster.representativePosts[0];
    const rep = complaints.find((c) => c.id === repId);
    if (rep) return rep.content;
    return '暂无代表性原帖内容...';
  }, [cluster.representativePosts, complaints]);

  return (
    <div
      key={cluster.id}
      onClick={onClick}
      className={cn(
        'relative bg-white rounded-lg shadow-sm cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md overflow-hidden',
        selected && 'ring-2 ring-government-500 ring-offset-1',
        isCritical && 'animate-pulse-border',
      )}
    >
      <div className={cn('h-1.5 w-full', urgencyBar[cluster.urgencyLevel])} />

      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-slate-800 leading-snug flex-1 line-clamp-2">
            {cluster.name}
          </h3>
          {renderTrend(cluster.spreadTrend)}
        </div>

        <div className="grid grid-cols-3 gap-2 mb-3">
          <div className="text-center p-2 bg-slate-50 rounded">
            <p className="text-[11px] text-slate-500 mb-0.5">今日新增</p>
            <p className="text-lg font-bold text-government-600 tabular-nums">
              {cluster.newCount}
            </p>
          </div>
          <div className="text-center p-2 bg-slate-50 rounded">
            <p className="text-[11px] text-slate-500 mb-0.5">总讨论</p>
            <p className="text-lg font-bold text-slate-700 tabular-nums">
              {cluster.totalCount}
            </p>
          </div>
          <div className="text-center p-2 bg-slate-50 rounded">
            <p className="text-[11px] text-slate-500 mb-0.5">扩散速度</p>
            <p
              className={cn(
                'text-lg font-bold tabular-nums',
                cluster.spreadSpeed >= 7
                  ? 'text-red-600'
                  : cluster.spreadSpeed >= 4
                    ? 'text-amber-600'
                    : 'text-green-600',
              )}
            >
              {cluster.spreadSpeed}
              {cluster.spreadSpeed >= 7 && <Flame className="w-3 h-3 inline ml-0.5" />}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
          <Badge variant="urgency" urgency={cluster.urgencyLevel as UrgencyLevel} />
          {cluster.judgment && <Badge variant="success">已研判</Badge>}
        </div>

        <div className="mb-3">
          <div className="flex items-end gap-0.5 h-10">
            {cluster.hourlyTrend.slice(-12).map((v, i) => (
              <div
                key={i}
                className="flex-1 bg-government-200 rounded-t transition-all hover:bg-government-400"
                style={{ height: `${Math.max(8, (v / 30) * 100)}%` }}
              />
            ))}
          </div>
        </div>

        <div className="mb-3 p-2.5 bg-slate-50 rounded-md border-l-4 border-government-400">
          <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
            {representativeContent}
          </p>
        </div>

        <div className="flex items-center gap-1 mb-2 text-xs text-slate-500">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">
            {cluster.streetsInvolved.slice(0, 3).join('、')}
            {cluster.streetsInvolved.length > 3 &&
              ` 等${cluster.streetsInvolved.length}个街道`}
          </span>
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          <MessageSquare className="w-3 h-3 shrink-0" />
          <span className="line-clamp-1">
            热词：{cluster.hotWords.slice(0, 4).join('、')}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function ClusterBoard() {
  const clusters = useStore((s) => s.clusters);
  const complaints = useStore((s) => s.complaints);
  const selectedId = useStore((s) => s.selectedClusterId);
  const setSelectedId = useStore((s) => s.setSelectedClusterId);

  const [sortKey, setSortKey] = useState<SortKey>('newCount');
  const [urgencyFilter, setUrgencyFilter] = useState<UrgencyLevel | 'all'>('all');

  const stats = useMemo(() => {
    const activeTopics = clusters.length;
    const risingTopics = clusters.filter((c) => c.spreadTrend === 'rising').length;
    const totalComplaints = complaints.filter((c) => !c.isExcluded).length;
    const streetsCount = new Set(clusters.flatMap((c) => c.streetsInvolved)).size;
    return { activeTopics, risingTopics, totalComplaints, streetsCount };
  }, [clusters, complaints]);

  const displayedClusters = useMemo(() => {
    let list = [...clusters];
    if (urgencyFilter !== 'all') {
      list = list.filter((c) => c.urgencyLevel === urgencyFilter);
    }
    list.sort((a, b) => b[sortKey] - a[sortKey]);
    return list;
  }, [clusters, sortKey, urgencyFilter]);

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'newCount', label: '新增量' },
    { key: 'spreadSpeed', label: '扩散速度' },
    { key: 'totalCount', label: '讨论总量' },
  ];

  const urgencyOptions: { value: UrgencyLevel | 'all'; label: string }[] = [
    { value: 'all', label: '全部' },
    { value: 'critical', label: URGENCY_CONFIG.critical?.label || '特急' },
    { value: 'urgent', label: URGENCY_CONFIG.urgent?.label || '紧急' },
    { value: 'attention', label: URGENCY_CONFIG.attention?.label || '关注' },
    { value: 'normal', label: URGENCY_CONFIG.normal?.label || '一般' },
  ];

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
      <div className="px-6 py-3 border-b border-slate-200 bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-government-600" />
            聚类看板
          </h2>
          <span className="px-2 py-0.5 bg-government-50 text-government-700 text-xs font-medium rounded">
            {clusters.length} 个活跃主题
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              title="活跃主题数"
              value={stats.activeTopics}
              icon={FileText}
              color="primary"
              delta={2}
              trend="up"
            />
            <StatCard
              title="升温议题数"
              value={stats.risingTopics}
              icon={AlertTriangle}
              color="danger"
              delta={1}
              trend="up"
            />
            <StatCard
              title="总诉求量"
              value={stats.totalComplaints}
              icon={MessageSquare}
              color="info"
              delta={8}
              trend="up"
            />
            <StatCard
              title="涉及街道数"
              value={stats.streetsCount}
              icon={Users}
              color="success"
              trend="flat"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="xl:col-span-2">
              <TrendChart clusters={clusters} maxLines={4} />
            </div>
            <div>
              <HeatMap clusters={clusters} />
            </div>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="text-sm font-medium text-slate-700">主题卡片列表</div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <span>排序：</span>
                  <div className="flex items-center rounded-md border border-slate-200 overflow-hidden">
                    {sortOptions.map((opt) => (
                      <button
                        key={opt.key}
                        onClick={() => setSortKey(opt.key)}
                        className={cn(
                          'px-3 py-1.5 text-xs font-medium transition-colors',
                          sortKey === opt.key
                            ? 'bg-government-600 text-white'
                            : 'bg-white text-slate-600 hover:bg-slate-50',
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500">
                  <span>紧急度：</span>
                  <select
                    value={urgencyFilter}
                    onChange={(e) => setUrgencyFilter(e.target.value as UrgencyLevel | 'all')}
                    className="px-2 py-1.5 text-xs border border-slate-200 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-government-400"
                  >
                    {urgencyOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {displayedClusters.length === 0 ? (
              <div className="py-16 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                  <LayoutGrid className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-sm text-slate-600">暂无符合筛选条件的主题</p>
                <button
                  onClick={() => setUrgencyFilter('all')}
                  className="mt-2 text-xs text-government-600 hover:text-government-700"
                >
                  查看全部主题
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4">
                {displayedClusters.map((cluster) => (
                  <TopicCard
                    key={cluster.id}
                    cluster={cluster}
                    selected={cluster.id === selectedId}
                    onClick={() => setSelectedId(cluster.id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
