import { useEffect, useRef, useState, useMemo } from 'react'
import {
  X,
  MapPin,
  User,
  Calendar,
  Globe,
  Heart,
  ThumbsUp,
  MessageCircle,
  Repeat2,
  Ban,
  Search,
  CheckCircle2,
  Hash,
  Sparkles,
  Link2,
} from 'lucide-react'
import { useStore } from '@/store/useStore'
import type { Complaint } from '@/types'
import { PLATFORM_CONFIG, SENTIMENT_CONFIG } from '@/store'
import { cn } from '@/lib/utils'

function Sparkline({
  data,
  color,
  height = 60,
}: {
  data: number[]
  color: string
  height?: number
}) {
  if (!data || data.length === 0) return null

  const width = 240
  const max = Math.max(...data, 1)
  const min = Math.min(...data, 0)
  const range = max - min || 1
  const stepX = width / (data.length - 1)

  const points = data.map((v, i) => {
    const x = i * stepX
    const y = height - ((v - min) / range) * (height - 8) - 4
    return `${x},${y}`
  })

  const areaPath = `M0,${height} L${points.join(' L')} L${width},${height} Z`
  const linePath = `M${points.join(' L')}`

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" preserveAspectRatio="none">
      <defs>
        <linearGradient id={`grad-${color.replace('#', '')}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#grad-${color.replace('#', '')})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((_, i) => {
        const x = i * stepX
        const y = height - ((data[i] - min) / range) * (height - 8) - 4
        if (i === data.length - 1 || i % 3 === 0) {
          return <circle key={i} cx={x} cy={y} r={i === data.length - 1 ? 3.5 : 2} fill={color} />
        }
        return null
      })}
    </svg>
  )
}

function HotWordCloud({ words }: { words: { word: string; weight: number }[] }) {
  if (!words || words.length === 0) return null

  const sorted = [...words].sort((a, b) => b.weight - a.weight)
  const maxWeight = sorted[0]?.weight || 100

  return (
    <div className="flex flex-wrap gap-2 items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-white rounded-md border border-slate-100 min-h-[120px]">
      {sorted.map((item, index) => {
        const ratio = item.weight / maxWeight
        const fontSize = 12 + ratio * 20
        const opacity = 0.5 + ratio * 0.5
        const colors = [
          'text-government-700',
          'text-government-600',
          'text-indigo-600',
          'text-blue-600',
          'text-violet-600',
          'text-slate-600',
        ]
        const colorClass = colors[index % colors.length]

        return (
          <span
            key={item.word}
            className={cn('inline-block font-medium transition-transform hover:scale-110 cursor-default', colorClass)}
            style={{
              fontSize: `${fontSize}px`,
              opacity,
              transform: `rotate(${(index % 2 === 0 ? 1 : -1) * (index % 3) * 1.5}deg)`,
            }}
            title={`权重: ${item.weight}`}
          >
            {item.word}
          </span>
        )
      })}
    </div>
  )
}

function formatDateTime(date: Date): string {
  return new Date(date).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function SectionTitle({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2 mb-3">
      <Icon className="w-4 h-4 text-government-600" />
      {children}
    </h3>
  )
}

export default function ComplaintDrawer() {
  const selectedComplaintId = useStore((s) => s.selectedComplaintId)
  const showComplaintDrawer = useStore((s) => s.showComplaintDrawer)
  const complaints = useStore((s) => s.complaints)
  const setSelectedComplaintId = useStore((s) => s.setSelectedComplaintId)

  const [isRendered, setIsRendered] = useState(false)
  const [isWatched, setIsWatched] = useState(false)
  const [isProcessed, setIsProcessed] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  const complaint = complaints.find((c) => c.id === selectedComplaintId) || null

  const similarComplaints = useMemo(() => {
    if (!complaint?.clusterId) return []
    return complaints
      .filter((c) => c.clusterId === complaint.clusterId && c.id !== complaint.id)
      .slice(0, 3)
  }, [complaint, complaints])

  const hotWords = useMemo(() => {
    if (!complaint) return null
    return complaint.keywords.map((kw, i) => ({
      word: kw,
      weight: 95 - i * 15,
    }))
  }, [complaint])

  const trendData = useMemo(() => {
    if (!complaint) return null
    const baseLikes = complaint.interactions.likes || 100
    const baseComments = complaint.interactions.comments || 30
    return {
      likes: Array.from({ length: 12 }, (_, i) =>
        Math.max(0, Math.round(baseLikes / 12 * (0.5 + Math.random() + (i / 12) * 0.5)))
      ),
      comments: Array.from({ length: 12 }, (_, i) =>
        Math.max(0, Math.round(baseComments / 12 * (0.5 + Math.random() + (i / 12) * 0.5)))
      ),
    }
  }, [complaint])

  useEffect(() => {
    if (showComplaintDrawer && selectedComplaintId) {
      setIsRendered(true)
      document.body.style.overflow = 'hidden'
      if (scrollRef.current) scrollRef.current.scrollTop = 0
      setIsWatched(false)
      setIsProcessed(false)
    } else {
      document.body.style.overflow = ''
      const timer = setTimeout(() => setIsRendered(false), 300)
      return () => clearTimeout(timer)
    }
  }, [showComplaintDrawer, selectedComplaintId])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showComplaintDrawer) {
        setSelectedComplaintId(null)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [showComplaintDrawer, setSelectedComplaintId])

  if (!isRendered) return null

  const platformCfg = complaint ? PLATFORM_CONFIG[complaint.platform] || PLATFORM_CONFIG.hotline : null
  const sentimentCfg = complaint ? SENTIMENT_CONFIG[complaint.sentiment] || SENTIMENT_CONFIG.neutral : null
  const totalInteraction = complaint
    ? complaint.interactions.likes + complaint.interactions.comments + complaint.interactions.shares
    : 0

  const handleExclude = () => {
    if (complaint && confirm('确定要排除这条诉求吗？')) {
      complaint.isExcluded = true
      complaint.excludeReason = 'irrelevant'
      setSelectedComplaintId(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div
        className={cn(
          'absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300',
          showComplaintDrawer ? 'opacity-100' : 'opacity-0'
        )}
        onClick={() => setSelectedComplaintId(null)}
      />

      <div
        className={cn(
          'absolute top-0 right-0 h-full w-full max-w-[520px] bg-white shadow-2xl flex flex-col transition-transform duration-300 ease-out',
          showComplaintDrawer ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {complaint && platformCfg && sentimentCfg ? (
          <>
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white flex-shrink-0">
              <div className="flex items-center gap-3 flex-wrap">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold',
                    platformCfg.bg,
                    platformCfg.text
                  )}
                >
                  <span className={cn('w-2 h-2 rounded-full', platformCfg.dot)} />
                  {complaint.platformName || platformCfg.label}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDateTime(complaint.publishTime)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedComplaintId(null)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                title="关闭 (ESC)"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="p-6 space-y-6">
                <section>
                  <SectionTitle icon={Search}>诉求全文</SectionTitle>
                  <div className="bg-slate-50/50 rounded-lg p-4 border border-slate-100">
                    <p className="text-sm leading-[1.85] text-slate-700 whitespace-pre-wrap">
                      {complaint.content}
                    </p>
                  </div>
                </section>

                <section>
                  <SectionTitle icon={Hash}>基础信息</SectionTitle>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-slate-100 p-3 bg-white hover:border-slate-200 transition-colors">
                      <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                        <User className="w-3 h-3" />
                        发布者
                      </div>
                      <div className="text-sm font-medium text-slate-700">{complaint.author}</div>
                    </div>
                    <div className="rounded-lg border border-slate-100 p-3 bg-white hover:border-slate-200 transition-colors">
                      <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        发布时间
                      </div>
                      <div className="text-sm font-medium text-slate-700">
                        {formatDateTime(complaint.publishTime)}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-100 p-3 bg-white hover:border-slate-200 transition-colors">
                      <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        所属区域
                      </div>
                      <div className="text-sm font-medium text-slate-700">
                        {complaint.district} - {complaint.street}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-100 p-3 bg-white hover:border-slate-200 transition-colors">
                      <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        来源平台
                      </div>
                      <div className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                        <span className={cn('w-2 h-2 rounded-full', platformCfg.dot)} />
                        {complaint.platformName || platformCfg.label}
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-100 p-3 bg-white hover:border-slate-200 transition-colors">
                      <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        情绪倾向
                      </div>
                      <div className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                        <span className={cn('w-2.5 h-2.5 rounded-full', sentimentCfg.color)} />
                        {sentimentCfg.label}
                        <span className="text-[10px] text-slate-400 ml-1 tabular-nums">
                          (分{complaint.sentimentScore.toFixed(2)})
                        </span>
                      </div>
                    </div>
                    <div className="rounded-lg border border-slate-100 p-3 bg-white hover:border-slate-200 transition-colors">
                      <div className="text-[11px] text-slate-400 mb-1 flex items-center gap-1">
                        <ThumbsUp className="w-3 h-3" />
                        总互动量
                      </div>
                      <div
                        className={cn(
                          'text-sm font-semibold tabular-nums',
                          totalInteraction >= 2000
                            ? 'text-red-600'
                            : totalInteraction >= 1000
                            ? 'text-orange-600'
                            : 'text-slate-700'
                        )}
                      >
                        {totalInteraction.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <SectionTitle icon={ThumbsUp}>互动趋势（近12小时）</SectionTitle>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="rounded-lg border border-slate-100 p-4 bg-white">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <ThumbsUp className="w-3.5 h-3.5 text-blue-500" />
                          <span className="text-xs font-medium text-slate-600">点赞趋势</span>
                        </div>
                        <span className="text-xs text-slate-400 tabular-nums">
                          峰值: {trendData ? Math.max(...trendData.likes) : 0}
                        </span>
                      </div>
                      {trendData && <Sparkline data={trendData.likes} color="#3b82f6" height={50} />}
                    </div>
                    <div className="rounded-lg border border-slate-100 p-4 bg-white">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-xs font-medium text-slate-600">评论趋势</span>
                        </div>
                        <span className="text-xs text-slate-400 tabular-nums">
                          峰值: {trendData ? Math.max(...trendData.comments) : 0}
                        </span>
                      </div>
                      {trendData && <Sparkline data={trendData.comments} color="#10b981" height={50} />}
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-md bg-blue-50 py-2 px-3">
                      <div className="text-[10px] text-blue-600 mb-0.5">点赞</div>
                      <div className="text-sm font-semibold text-blue-700 tabular-nums">
                        {complaint.interactions.likes.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-md bg-emerald-50 py-2 px-3">
                      <div className="text-[10px] text-emerald-600 mb-0.5">评论</div>
                      <div className="text-sm font-semibold text-emerald-700 tabular-nums">
                        {complaint.interactions.comments.toLocaleString()}
                      </div>
                    </div>
                    <div className="rounded-md bg-violet-50 py-2 px-3">
                      <div className="text-[10px] text-violet-600 mb-0.5">转发</div>
                      <div className="text-sm font-semibold text-violet-700 tabular-nums">
                        {complaint.interactions.shares.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </section>

                <section>
                  <SectionTitle icon={Hash}>关键词热词</SectionTitle>
                  <div className="flex flex-wrap gap-2">
                    {complaint.keywords.map((kw, i) => (
                      <span
                        key={`${kw}-${i}`}
                        className="inline-flex items-center px-3 py-1 rounded-md text-xs font-medium bg-government-50 text-government-700 border border-government-100 hover:bg-government-100 transition-colors"
                      >
                        # {kw}
                      </span>
                    ))}
                  </div>
                </section>

                {complaint.clusterId && hotWords && hotWords.length > 0 && (
                  <section>
                    <SectionTitle icon={Sparkles}>热词云（聚类主题）</SectionTitle>
                    <HotWordCloud words={hotWords} />
                  </section>
                )}

                {similarComplaints.length > 0 && (
                  <section>
                    <SectionTitle icon={Link2}>相似诉求（同聚类）</SectionTitle>
                    <div className="space-y-2">
                      {similarComplaints.map((sim) => {
                        const simCfg = PLATFORM_CONFIG[sim.platform] || PLATFORM_CONFIG.hotline
                        const simSentCfg = SENTIMENT_CONFIG[sim.sentiment] || SENTIMENT_CONFIG.neutral
                        return (
                          <div
                            key={sim.id}
                            onClick={() => setSelectedComplaintId(sim.id)}
                            className="rounded-lg border border-slate-100 p-3 bg-white hover:border-government-200 hover:bg-government-50/30 cursor-pointer transition-all group"
                          >
                            <div className="flex items-center gap-2 mb-1.5">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium',
                                  simCfg.bg,
                                  simCfg.text
                                )}
                              >
                                {simCfg.label}
                              </span>
                              <span className={cn('w-1.5 h-1.5 rounded-full', simSentCfg.color)} />
                              <span className="text-[11px] text-slate-400 ml-auto">
                                {formatDateTime(sim.publishTime)}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 group-hover:text-slate-800">
                              {sim.content}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </section>
                )}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/80 flex-shrink-0 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleExclude}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-700 bg-white border border-red-200 rounded-md hover:bg-red-50 hover:border-red-300 active:scale-[0.98] transition-all"
              >
                <Ban className="w-4 h-4" />
                排除
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsWatched((v) => !v)}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md active:scale-[0.98] transition-all border',
                    isWatched
                      ? 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100'
                      : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                  )}
                >
                  <Repeat2 className="w-4 h-4" />
                  {isWatched ? '已加入研判' : '加入研判'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsProcessed(true)}
                  disabled={isProcessed}
                  className={cn(
                    'inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md active:scale-[0.98] transition-all',
                    isProcessed
                      ? 'text-emerald-700 bg-emerald-50 border border-emerald-200 cursor-default'
                      : 'text-white bg-government-600 hover:bg-government-700 shadow-sm hover:shadow-md'
                  )}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isProcessed ? '已处理' : '标记已处理'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400">
            未找到诉求信息
          </div>
        )}
      </div>
    </div>
  )
}
