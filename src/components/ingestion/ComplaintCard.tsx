import { useState } from 'react'
import { ThumbsUp, MessageCircle, Repeat2, Eye, Ban, Star, MapPin, User } from 'lucide-react'
import type { Complaint } from '@/types'
import { PLATFORM_CONFIG, SENTIMENT_CONFIG } from '@/store'
import { cn } from '@/lib/utils'

function formatRelativeTime(date: Date): string {
  const now = Date.now()
  const time = new Date(date).getTime()
  const diffMs = now - time
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  if (diffDays < 30) return `${diffDays}天前`
  return new Date(date).toLocaleDateString('zh-CN')
}

interface ComplaintCardProps {
  complaint: Complaint
  selected: boolean
  onSelect: (id: string) => void
  onExclude: (id: string) => void
  onViewDetail: (id: string) => void
  isWatched?: boolean
  isProcessed?: boolean
  isRepresentativePost?: boolean
  onToggleWatch?: (id: string) => void
}

export default function ComplaintCard({
  complaint,
  selected,
  onSelect,
  onExclude,
  onViewDetail,
  isWatched = false,
  isProcessed = false,
  isRepresentativePost = false,
  onToggleWatch,
}: ComplaintCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const platformCfg = PLATFORM_CONFIG[complaint.platform] || PLATFORM_CONFIG.hotline
  const sentimentCfg = SENTIMENT_CONFIG[complaint.sentiment] || SENTIMENT_CONFIG.neutral
  const totalInteraction = complaint.interactions.likes + complaint.interactions.comments + complaint.interactions.shares

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onSelect(complaint.id)}
      className={cn(
        'relative rounded-md border px-4 py-3 cursor-pointer transition-all duration-200',
        selected ? 'ring-2 ring-government-500 border-government-500/50 bg-government-50/30' : 'border-slate-200 hover:border-government-200 hover:bg-slate-50/50',
        complaint.isExcluded && 'opacity-50 grayscale-[30%] pointer-events-none'
      )}
    >
      {isWatched && (
        <div className="absolute -top-px -left-px w-0 h-0 border-t-[14px] border-t-amber-400 border-r-[14px] border-r-transparent rounded-tl-md">
          <Star className="absolute -top-[12px] -left-[11px] w-3 h-3 text-white fill-white" />
        </div>
      )}

      {isProcessed && (
        <div className="absolute top-2 right-2 z-10">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-700">
            已处理
          </span>
        </div>
      )}

      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              'inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium',
              platformCfg.bg,
              platformCfg.text
            )}
          >
            <span className={cn('w-1.5 h-1.5 rounded-full', platformCfg.dot)} />
            {complaint.platformName || platformCfg.label}
          </span>
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {formatRelativeTime(complaint.publishTime)}
          </span>
          {isRepresentativePost && complaint.clusterId && (
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-violet-100 text-violet-700">
              代表帖
            </span>
          )}
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-1">
            <span className={cn('w-2 h-2 rounded-full', sentimentCfg.color)} />
            <span className="text-xs text-slate-600 font-medium">{sentimentCfg.label}</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="flex items-center gap-1" title="点赞">
              <ThumbsUp className="w-3 h-3" />
              <span className="tabular-nums">{complaint.interactions.likes}</span>
            </span>
            <span className="flex items-center gap-1" title="评论">
              <MessageCircle className="w-3 h-3" />
              <span className="tabular-nums">{complaint.interactions.comments}</span>
            </span>
            <span className="flex items-center gap-1" title="转发">
              <Repeat2 className="w-3 h-3" />
              <span className="tabular-nums">{complaint.interactions.shares}</span>
            </span>
            <span
              className={cn(
                'ml-1 px-1.5 py-0.5 rounded font-semibold tabular-nums',
                totalInteraction >= 2000
                  ? 'bg-red-100 text-red-700'
                  : totalInteraction >= 1000
                  ? 'bg-orange-100 text-orange-700'
                  : 'bg-slate-100 text-slate-600'
              )}
              title="总互动量"
            >
              {totalInteraction.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      <p
        className="text-[13px] leading-relaxed text-slate-700 mb-3"
        style={{
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {complaint.content}
      </p>

      {complaint.isExcluded && complaint.excludeReason && (
        <div className="mb-2">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-200 text-slate-600">
            <Ban className="w-3 h-3" />
            已排除：{
              complaint.excludeReason === 'ad' ? '广告' :
              complaint.excludeReason === 'spam' ? '垃圾信息' : '无关内容'
            }
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-[11px] text-slate-500">
          <span className="flex items-center gap-1" title="区域">
            <MapPin className="w-3 h-3 text-slate-400" />
            {complaint.district}-{complaint.street}
          </span>
          <span className="flex items-center gap-1" title="发布者">
            <User className="w-3 h-3 text-slate-400" />
            {complaint.author}
          </span>
        </div>

        <div
          className={cn(
            'flex items-center gap-1 transition-all duration-300',
            isHovered && !complaint.isExcluded ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2'
          )}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onViewDetail(complaint.id)
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-government-700 bg-government-50 rounded hover:bg-government-100 transition-colors"
          >
            <Eye className="w-3 h-3" />
            详情
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onExclude(complaint.id)
            }}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-red-700 bg-red-50 rounded hover:bg-red-100 transition-colors"
          >
            <Ban className="w-3 h-3" />
            排除
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onToggleWatch?.(complaint.id)
            }}
            className={cn(
              'inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded transition-colors',
              isWatched
                ? 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
            )}
          >
            <Star className={cn('w-3 h-3', isWatched && 'fill-current')} />
            {isWatched ? '已关注' : '关注'}
          </button>
        </div>
      </div>
    </div>
  )
}
