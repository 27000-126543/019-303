import { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  Inbox,
  LayoutGrid,
  ClipboardList,
  Calendar,
  User,
  FileDown,
  ChevronDown,
  Check,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/lib/utils';
import type { ActiveTab } from '@/types';

const TABS: { id: ActiveTab; label: string; icon: React.ElementType }[] = [
  { id: 'ingestion', label: '诉求汇入', icon: Inbox },
  { id: 'cluster', label: '聚类看板', icon: LayoutGrid },
  { id: 'judgment', label: '研判记录', icon: ClipboardList },
];

function formatDateKey(d: Date) {
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short' });
}

export default function HeaderNav() {
  const activeTab = useStore((s) => s.activeTab);
  const setActiveTab = useStore((s) => s.setActiveTab);
  const dutyDate = useStore((s) => s.dutyDate);
  const setDutyDate = useStore((s) => s.setDutyDate);
  const dutyOfficer = useStore((s) => s.dutyOfficer);
  const setShowBriefingModal = useStore((s) => s.setShowBriefingModal);

  const [clock, setClock] = useState<string>(() => {
    const now = new Date();
    return now.toLocaleTimeString('zh-CN', { hour12: false });
  });
  const [dateDropdown, setDateDropdown] = useState(false);
  const dateDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setClock(new Date().toLocaleTimeString('zh-CN', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(e.target as Node)) {
        setDateDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const dateOptions = [
    { label: '今日', date: today },
    { label: '昨日', date: yesterday },
  ];

  const handleCustomDate = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      const parts = e.target.value.split('-');
      setDutyDate(new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
      setDateDropdown(false);
    }
  };

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const formatDateInput = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  return (
    <header className="sticky top-0 z-50 h-[60px] bg-government-700 border-b border-government-800 shadow-sm">
      <div className="h-full px-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-government-600 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-government-100" />
          </div>
          <h1 className="font-semibold text-white text-lg tracking-wide whitespace-nowrap">
            市民诉求智能研判台
          </h1>
        </div>

        <nav className="flex items-center gap-1 bg-government-800/50 rounded-lg p-1">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'inline-flex items-center gap-2 px-4 py-1.5 text-sm rounded-md transition-all',
                  isActive
                    ? 'bg-government-500 text-white shadow-sm'
                    : 'text-government-200 hover:bg-government-600 hover:text-white',
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          <div ref={dateDropdownRef} className="relative">
            <button
              onClick={() => setDateDropdown((v) => !v)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-government-800/60 hover:bg-government-600 text-government-100 text-sm transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span className="whitespace-nowrap">{formatDateKey(dutyDate)}</span>
              <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', dateDropdown && 'rotate-180')} />
            </button>

            {dateDropdown && (
              <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-50 animate-in fade-in slide-in-from-top-2">
                {dateOptions.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => {
                      setDutyDate(opt.date);
                      setDateDropdown(false);
                    }}
                    className={cn(
                      'w-full px-4 py-2 text-left text-sm flex items-center justify-between hover:bg-slate-50 transition-colors',
                      isSameDay(dutyDate, opt.date)
                        ? 'text-government-700 bg-government-50'
                        : 'text-slate-700',
                    )}
                  >
                    <span>
                      <span className="font-medium">{opt.label}</span>
                      <span className="ml-2 text-xs text-slate-400">{formatDateKey(opt.date)}</span>
                    </span>
                    {isSameDay(dutyDate, opt.date) && <Check className="w-4 h-4 text-government-600" />}
                  </button>
                ))}
                <div className="border-t border-slate-100 my-1" />
                <label className="px-4 py-2 block cursor-pointer hover:bg-slate-50">
                  <div className="text-xs text-slate-500 mb-1">自定义日期</div>
                  <input
                    type="date"
                    value={formatDateInput(dutyDate)}
                    onChange={handleCustomDate}
                    className="w-full text-sm px-2 py-1.5 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-government-500"
                  />
                </label>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-government-800/60">
            <div className="w-7 h-7 rounded-full bg-government-600 flex items-center justify-center">
              <User className="w-4 h-4 text-government-100" />
            </div>
            <span className="text-sm text-government-100 whitespace-nowrap">{dutyOfficer}</span>
            <div className="flex items-center gap-1">
              <span className="relative flex w-2 h-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full w-2 h-2 bg-green-500" />
              </span>
              <span className="text-xs text-green-300 whitespace-nowrap">值班中</span>
            </div>
          </div>

          <div className="px-3 py-1.5 rounded-md bg-government-800/60 text-government-100 font-mono text-sm tabular-nums tracking-wider whitespace-nowrap">
            {clock}
          </div>

          <button
            onClick={() => setShowBriefingModal(true)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-white text-government-700 hover:bg-government-50 text-sm font-medium shadow-sm transition-colors"
          >
            <FileDown className="w-4 h-4" />
            <span className="whitespace-nowrap">值班摘要</span>
          </button>
        </div>
      </div>
    </header>
  );
}
