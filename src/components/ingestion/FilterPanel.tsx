import { Filter, RefreshCw, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import Button from '@/components/common/Button';
import Tag from '@/components/common/Tag';
import { useStore } from '@/store/useStore';
import { DISTRICTS, PLATFORM_MAP } from '@/data/dictionaries';
import { cn } from '@/lib/utils';
import type { Platform, Sentiment } from '@/types';

const timeRanges: { value: '1h' | '6h' | '12h' | '24h' | 'custom'; label: string }[] = [
  { value: '1h', label: '近1小时' },
  { value: '6h', label: '近6小时' },
  { value: '12h', label: '近12小时' },
  { value: '24h', label: '近24小时' },
  { value: 'custom', label: '自定义' },
];

const sentimentOptions: { value: Sentiment; label: string; color: string }[] = [
  { value: 'positive', label: '正面', color: 'bg-green-500' },
  { value: 'neutral', label: '中性', color: 'bg-yellow-500' },
  { value: 'negative', label: '负面', color: 'bg-red-500' },
];

export default function FilterPanel() {
  const filter = useStore((s) => s.filterCriteria);
  const setFilter = useStore((s) => s.setFilterCriteria);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    time: true,
    district: true,
    platform: true,
    sentiment: false,
    keyword: true,
  });

  const toggleSection = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleDistrict = (d: string) => {
    const next = filter.districts.includes(d)
      ? filter.districts.filter((x) => x !== d)
      : [...filter.districts, d];
    setFilter({ districts: next });
  };

  const togglePlatform = (p: Platform) => {
    const next = filter.platforms.includes(p)
      ? filter.platforms.filter((x) => x !== p)
      : [...filter.platforms, p];
    setFilter({ platforms: next });
  };

  const toggleSentiment = (s: Sentiment) => {
    const next = filter.sentiment.includes(s)
      ? filter.sentiment.filter((x) => x !== s)
      : [...filter.sentiment, s];
    setFilter({ sentiment: next });
  };

  const hasActiveFilters =
    filter.districts.length > 0 ||
    filter.platforms.length > 0 ||
    filter.sentiment.length > 0 ||
    filter.minInteractions > 0 ||
    filter.keyword ||
    filter.timeRange !== '24h';

  const resetFilters = () => {
    setFilter({
      timeRange: '24h',
      districts: [],
      platforms: [],
      sentiment: [],
      keyword: '',
      minInteractions: 0,
      showExcluded: false,
    });
  };

  const renderSection = (key: string, label: string, content: React.ReactNode) => (
    <div className="border-b border-slate-100 last:border-b-0">
      <button
        onClick={() => toggleSection(key)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
      >
        <span className="text-sm font-medium text-slate-700">{label}</span>
        {expanded[key] ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {expanded[key] && <div className="px-4 pb-3">{content}</div>}
    </div>
  );

  return (
    <aside className="w-72 shrink-0 bg-white border-r border-slate-200 overflow-y-auto">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
        <div className="flex items-center gap-2 text-slate-700">
          <Filter className="w-4 h-4" />
          <span className="text-sm font-semibold">筛选条件</span>
        </div>
        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="text-xs text-government-600 hover:text-government-700 flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" />
            重置
          </button>
        )}
      </div>

      {renderSection(
        'time',
        '时间范围',
        <div className="flex flex-wrap gap-1.5">
          {timeRanges.map((t) => (
            <button
              key={t.value}
              onClick={() => setFilter({ timeRange: t.value })}
              className={cn(
                'px-3 py-1 text-xs rounded-md transition-colors',
                filter.timeRange === t.value
                  ? 'bg-government-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>,
      )}

      {renderSection(
        'district',
        '区域筛选',
        <div className="flex flex-wrap gap-1.5">
          {DISTRICTS.map((d) => (
            <button
              key={d}
              onClick={() => toggleDistrict(d)}
              className={cn(
                'px-2.5 py-1 text-xs rounded transition-colors',
                filter.districts.includes(d)
                  ? 'bg-government-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
              )}
            >
              {d}
            </button>
          ))}
        </div>,
      )}

      {renderSection(
        'platform',
        '来源平台',
        <div className="flex flex-col gap-1.5">
          {(Object.keys(PLATFORM_MAP) as Platform[]).map((p) => (
            <label key={p} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={filter.platforms.includes(p)}
                onChange={() => togglePlatform(p)}
                className="w-3.5 h-3.5 rounded border-slate-300 text-government-600 focus:ring-government-500"
              />
              <span className={cn('w-2 h-2 rounded-full', PLATFORM_MAP[p].color)} />
              <span className="text-sm text-slate-600 group-hover:text-slate-800">
                {PLATFORM_MAP[p].name}
              </span>
            </label>
          ))}
        </div>,
      )}

      {renderSection(
        'sentiment',
        '情绪筛选',
        <div className="flex flex-col gap-1.5">
          {sentimentOptions.map((opt) => (
            <label key={opt.value} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="checkbox"
                checked={filter.sentiment.includes(opt.value)}
                onChange={() => toggleSentiment(opt.value)}
                className="w-3.5 h-3.5 rounded border-slate-300 text-government-600 focus:ring-government-500"
              />
              <span className={cn('w-2 h-2 rounded-full', opt.color)} />
              <span className="text-sm text-slate-600 group-hover:text-slate-800">{opt.label}</span>
            </label>
          ))}
        </div>,
      )}

      {renderSection(
        'keyword',
        '关键词搜索',
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={filter.keyword}
              onChange={(e) => setFilter({ keyword: e.target.value })}
              placeholder="输入关键词..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-government-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">最低互动量</label>
            <input
              type="number"
              value={filter.minInteractions}
              onChange={(e) => setFilter({ minInteractions: Number(e.target.value) })}
              min={0}
              className="w-full px-3 py-1.5 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-government-500"
            />
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filter.showExcluded}
              onChange={(e) => setFilter({ showExcluded: e.target.checked })}
              className="w-3.5 h-3.5 rounded border-slate-300 text-government-600 focus:ring-government-500"
            />
            <span className="text-sm text-slate-600">显示已排除内容</span>
          </label>
        </div>,
      )}

      <div className="p-4 border-t border-slate-200">
        <Button className="w-full" size="md">
          应用筛选
          {hasActiveFilters && (
            <Tag variant="danger" className="ml-1 bg-white/20 border-0 text-white">
              {filter.districts.length + filter.platforms.length + filter.sentiment.length +
                (filter.keyword ? 1 : 0) + (filter.minInteractions > 0 ? 1 : 0)}
            </Tag>
          )}
        </Button>
      </div>
    </aside>
  );
}
