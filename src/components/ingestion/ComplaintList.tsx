import { useState, useMemo } from 'react'
import { ArrowUpDown, Clock, Flame, AlertTriangle, CheckSquare, Square, Ban, FileSearch } from 'lucide-react'
import { useStore } from '@/store/useStore'
import type { Complaint, Sentiment } from '@/types'
import type { SortType } from '@/store'
import ComplaintCard from './ComplaintCard'
import { cn } from '@/lib/utils'

const SORT_OPTIONS: { value: SortType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'latest', label: '最新发布', icon: Clock },
  { value: 'most_interactive', label: '互动最多', icon: Flame },
  { value: 'negative_first', label: '情绪负面优先', icon: AlertTriangle },
]

function isInTimeRange(
  date: Date,
  range: string,
  customStart?: Date,
  customEnd?: Date
): boolean {
  const now = Date.now()
  const time = new Date(date).getTime()
  const diff = now - time

  switch (range) {
    case '1h':
      return diff <= 60 * 60 * 1000
    case '6h':
      return diff <= 6 * 60 * 60 * 1000
    case '12h':
      return diff <= 12 * 60 * 60 * 1000
    case '24h':
      return diff <= 24 * 60 * 60 * 1000
    case 'custom':
      if (!customStart || !customEnd) return true
      return time >= customStart.getTime() && time <= customEnd.getTime()
    default:
      return true
  }
}

export default function ComplaintList() {
  const complaints = useStore((s) => s.complaints)
  const filterCriteria = useStore((s) => s.filterCriteria)
  const setSelectedComplaintId = useStore((s) => s.setSelectedComplaintId)

  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [sortType, setSortType] = useState<SortType>('latest')
  const [watchedIds, setWatchedIds] = useState<Set<string>>(new Set())
  const [processedIds, setProcessedIds] = useState<Set<string>>(new Set())

  const filteredComplaints = useMemo(() => {
    return complaints.filter((c) => {
      if (!filterCriteria.showExcluded && c.isExcluded) return false

      if (
        !isInTimeRange(
          c.publishTime,
          filterCriteria.timeRange,
          filterCriteria.customStart,
          filterCriteria.customEnd
        )
      ) {
        return false
      }

      if (filterCriteria.districts.length > 0 && !filterCriteria.districts.includes(c.street)) {
        return false
      }

      if (filterCriteria.platforms.length > 0 && !filterCriteria.platforms.includes(c.platform)) {
        return false
      }

      if (filterCriteria.sentiment.length > 0 && !filterCriteria.sentiment.includes(c.sentiment as Sentiment)) {
        return false
      }

      const totalInteraction = c.interactions.likes + c.interactions.comments + c.interactions.shares
      if (totalInteraction < filterCriteria.minInteractions) {
        return false
      }

      if (filterCriteria.keyword) {
        const kw = filterCriteria.keyword.toLowerCase()
        const haystack = (c.content + ' ' + c.keywords.join(' ')).toLowerCase()
        if (!haystack.includes(kw)) return false
      }

      return true
    })
  }, [complaints, filterCriteria])

  const visibleComplaints = useMemo(() => {
    const sorted = [...filteredComplaints]

    switch (sortType) {
      case 'latest':
        sorted.sort((a, b) => new Date(b.publishTime).getTime() - new Date(a.publishTime).getTime())
        break
      case 'most_interactive':
        sorted.sort(
          (a, b) =>
            b.interactions.likes +
            b.interactions.comments +
            b.interactions.shares -
            (a.interactions.likes + a.interactions.comments + a.interactions.shares)
        )
        break
      case 'negative_first':
        const sentOrder: Record<string, number> = { very_negative: 0, negative: 1, neutral: 2, positive: 3 }
        sorted.sort(
          (a, b) => (sentOrder[a.sentiment] ?? 99) - (sentOrder[b.sentiment] ?? 99)
        )
        break
    }

    return sorted
  }, [filteredComplaints, sortType])

  const totalCount = complaints.length
  const filteredCount = filteredComplaints.length
  const avgInteraction =
    filteredCount > 0
      ? Math.round(
          filteredComplaints.reduce(
            (sum, c) => sum + c.interactions.likes + c.interactions.comments + c.interactions.shares,
            0
          ) / filteredCount
        )
      : 0

  const allSelected = visibleComplaints.length > 0 && visibleComplaints.every((c) => selectedIds.includes(c.id))

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleToggleAll = () => {
    if (allSelected) {
      setSelectedIds([])
    } else {
      setSelectedIds(visibleComplaints.map((c) => c.id))
    }
  }

  const handleToggleWatch = (id: string) => {
    setWatchedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleExclude = (id: string) => {
    useStore.getState().complaints.forEach((c) => {
      if (c.id === id) {
        c.isExcluded = true
      }
    })
  }

  const handleExcludeBatch = () => {
    if (selectedIds.length > 0) {
      if (confirm(`确定要排除选中的 ${selectedIds.length} 条诉求吗？`)) {
        useStore.getState().complaints.forEach((c) => {
          if (selectedIds.includes(c.id)) {
            c.isExcluded = true
          }
        })
        setSelectedIds([])
      }
    }
  }

  const getRepresentativePosts = () => {
    const clusterMap = new Map<string, Complaint[]>()
    visibleComplaints.forEach((c) => {
      if (c.clusterId) {
        if (!clusterMap.has(c.clusterId)) clusterMap.set(c.clusterId, [])
        clusterMap.get(c.clusterId)!.push(c)
      }
    })
    const reps = new Set<string>()
    clusterMap.forEach((arr) => {
      if (arr.length > 0) reps.add(arr[0].id)
    })
    return reps
  }

  const representativePostIds = getRepresentativePosts()

  return (
    <div className="flex-1 flex flex-col bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center gap-2">
              <FileSearch className="w-5 h-5 text-government-600" />
              诉求列表
            </h2>
            <div className="flex items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 rounded-md">
                <span className="text-slate-500">总数</span>
                <span className="font-semibold text-slate-700 tabular-nums">{totalCount}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-government-50 rounded-md">
                <span className="text-government-600">筛选</span>
                <span className="font-semibold text-government-700 tabular-nums">{filteredCount}</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 rounded-md">
                <span className="text-amber-600">平均互动</span>
                <span className="font-semibold text-amber-700 tabular-nums">{avgInteraction.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="flex items-center">
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <select
                value={sortType}
                onChange={(e) => setSortType(e.target.value as SortType)}
                className="appearance-none pl-9 pr-8 py-2 text-sm border border-slate-200 rounded-md bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-government-400 focus:border-transparent cursor-pointer hover:border-slate-300 transition-colors"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <svg
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleToggleAll}
              className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-government-700 transition-colors group"
            >
              {allSelected ? (
                <CheckSquare className="w-4 h-4 text-government-600" />
              ) : selectedIds.length > 0 ? (
                <CheckSquare className="w-4 h-4 text-government-600 opacity-70" />
              ) : (
                <Square className="w-4 h-4 text-slate-400 group-hover:text-government-500" />
              )}
              <span className="font-medium">{allSelected ? '取消全选' : '全选'}</span>
            </button>
            {selectedIds.length > 0 && (
              <span className="text-sm text-slate-500">
                已选{' '}
                <span className="text-government-700 font-semibold tabular-nums">{selectedIds.length}</span>{' '}
                条
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExcludeBatch}
              disabled={selectedIds.length === 0}
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-md transition-all duration-200',
                selectedIds.length === 0
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-red-50 text-red-700 hover:bg-red-100 active:scale-[0.98] border border-red-100'
              )}
            >
              <Ban className="w-4 h-4" />
              批量排除
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 380px)' }}>
          {visibleComplaints.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center py-16 px-4">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <FileSearch className="w-10 h-10 text-slate-400" />
              </div>
              <p className="text-base font-medium text-slate-600 mb-1">暂无符合条件的诉求</p>
              <p className="text-sm text-slate-400 text-center max-w-xs">
                请尝试调整筛选条件或重置筛选器，以查看更多诉求数据
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {visibleComplaints.map((complaint, index) => (
                <div key={complaint.id} className={cn(index % 2 === 1 && 'bg-slate-50/50')}>
                  <ComplaintCard
                    complaint={complaint}
                    selected={selectedIds.includes(complaint.id)}
                    onSelect={handleToggleSelect}
                    onExclude={handleExclude}
                    onViewDetail={setSelectedComplaintId}
                    isWatched={watchedIds.has(complaint.id)}
                    isProcessed={processedIds.has(complaint.id)}
                    isRepresentativePost={representativePostIds.has(complaint.id)}
                    onToggleWatch={handleToggleWatch}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
