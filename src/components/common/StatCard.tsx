import { useEffect, useState, useRef } from 'react';
import type { LucideIcon } from 'lucide-react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

type StatCardColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'slate';

interface StatCardProps {
  title: string;
  value: number;
  delta?: number;
  trend?: 'up' | 'down' | 'flat';
  icon?: LucideIcon;
  color?: StatCardColor;
  suffix?: string;
  animate?: boolean;
}

const colorMap: Record<StatCardColor, { bg: string; iconBg: string; iconText: string; border: string; valueText: string; titleText: string }> = {
  primary: {
    bg: 'bg-white',
    iconBg: 'bg-government-50',
    iconText: 'text-government-600',
    border: 'border-slate-200',
    valueText: 'text-government-700',
    titleText: 'text-slate-500',
  },
  success: {
    bg: 'bg-white',
    iconBg: 'bg-emerald-50',
    iconText: 'text-emerald-600',
    border: 'border-slate-200',
    valueText: 'text-emerald-700',
    titleText: 'text-slate-500',
  },
  warning: {
    bg: 'bg-white',
    iconBg: 'bg-amber-50',
    iconText: 'text-amber-600',
    border: 'border-slate-200',
    valueText: 'text-amber-700',
    titleText: 'text-slate-500',
  },
  danger: {
    bg: 'bg-white',
    iconBg: 'bg-red-50',
    iconText: 'text-red-600',
    border: 'border-slate-200',
    valueText: 'text-red-700',
    titleText: 'text-slate-500',
  },
  info: {
    bg: 'bg-white',
    iconBg: 'bg-blue-50',
    iconText: 'text-blue-600',
    border: 'border-slate-200',
    valueText: 'text-blue-700',
    titleText: 'text-slate-500',
  },
  slate: {
    bg: 'bg-white',
    iconBg: 'bg-slate-100',
    iconText: 'text-slate-600',
    border: 'border-slate-200',
    valueText: 'text-slate-800',
    titleText: 'text-slate-500',
  },
};

function formatValue(n: number): string {
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return n.toLocaleString();
}

function useAnimatedNumber(target: number, duration = 600): number {
  const [display, setDisplay] = useState(0);
  const rafRef = useRef<number>();
  const startTimeRef = useRef<number>();
  const startValueRef = useRef(0);

  useEffect(() => {
    startValueRef.current = display;
    startTimeRef.current = undefined;

    const animate = (ts: number) => {
      if (!startTimeRef.current) startTimeRef.current = ts;
      const elapsed = ts - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startValueRef.current + (target - startValueRef.current) * easeOut);
      setDisplay(current);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [target, duration]);

  return display;
}

function TrendIndicator({ trend, delta }: { trend?: 'up' | 'down' | 'flat'; delta?: number }) {
  if (trend === 'up') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-red-600">
        <TrendingUp className="w-3 h-3" />
        {delta !== undefined ? `+${delta}%` : '上升'}
      </span>
    );
  }
  if (trend === 'down') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-emerald-600">
        <TrendingDown className="w-3 h-3" />
        {delta !== undefined ? `-${delta}%` : '下降'}
      </span>
    );
  }
  if (delta !== undefined || trend === 'flat') {
    return (
      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-slate-500">
        <Minus className="w-3 h-3" />
        持平
      </span>
    );
  }
  return null;
}

export default function StatCard({
  title,
  value,
  delta,
  trend,
  icon: Icon,
  color = 'primary',
  suffix,
  animate = true,
}: StatCardProps) {
  const displayValue = animate ? useAnimatedNumber(value) : value;
  const colors = colorMap[color];

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg border bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md',
        colors.border,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className={cn('text-xs font-medium mb-2', colors.titleText)}>{title}</p>
          <div className="flex items-baseline gap-1">
            <span className={cn('text-2xl font-bold tabular-nums animate-count-up', colors.valueText)}>
              {formatValue(displayValue)}
            </span>
            {suffix && <span className="text-xs text-slate-400">{suffix}</span>}
          </div>
          {(trend || delta !== undefined) && (
            <div className="mt-2">
              <TrendIndicator trend={trend} delta={delta} />
            </div>
          )}
        </div>
        {Icon && (
          <div className={cn('shrink-0 w-11 h-11 rounded-lg flex items-center justify-center', colors.iconBg)}>
            <Icon className={cn('w-5 h-5', colors.iconText)} />
          </div>
        )}
      </div>
    </div>
  );
}
