export { useStore } from './useStore'
export * from './useStore'

import type { Platform, Sentiment } from '@/types'

export type TimeRange = '1h' | '6h' | '12h' | '24h' | 'custom'
export type SortType = 'latest' | 'most_interactive' | 'negative_first'

export const PLATFORM_CONFIG: Record<Platform | 'message', { label: string; bg: string; text: string; dot: string }> = {
  hotline: { label: '热线', bg: 'bg-blue-100', text: 'text-blue-700', dot: 'bg-blue-500' },
  message: { label: '留言板', bg: 'bg-indigo-100', text: 'text-indigo-700', dot: 'bg-indigo-500' },
  message_board: { label: '留言板', bg: 'bg-indigo-100', text: 'text-indigo-700', dot: 'bg-indigo-500' },
  douyin: { label: '抖音', bg: 'bg-rose-100', text: 'text-rose-700', dot: 'bg-rose-500' },
  kuaishou: { label: '快手', bg: 'bg-orange-100', text: 'text-orange-700', dot: 'bg-orange-500' },
  forum: { label: '论坛', bg: 'bg-teal-100', text: 'text-teal-700', dot: 'bg-teal-500' },
}

export const SENTIMENT_CONFIG: Record<Sentiment | 'very_negative', { label: string; color: string }> = {
  positive: { label: '正面', color: 'bg-emerald-500' },
  neutral: { label: '中性', color: 'bg-slate-400' },
  negative: { label: '负面', color: 'bg-orange-500' },
  very_negative: { label: '极负面', color: 'bg-red-600' },
}

export interface Street {
  id: string
  name: string
}

export interface District {
  id: string
  name: string
  streets: Street[]
}

import { DISTRICTS, STREETS_BY_DISTRICT } from '@/data/dictionaries'

export const DISTRICT_DATA: District[] = DISTRICTS.map((name, i) => ({
  id: `district-${i}`,
  name,
  streets: (STREETS_BY_DISTRICT[name] || []).map((s, j) => ({
    id: `${name}-${j}`,
    name: s,
  })),
}))
