import { cn } from '@/lib/utils';
import { URGENCY_CONFIG } from '@/data/dictionaries';
import type { UrgencyLevel } from '@/types';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'urgency';

interface BadgeProps {
  children?: React.ReactNode;
  variant?: BadgeVariant;
  urgency?: UrgencyLevel;
  className?: string;
}

export default function Badge({
  children,
  variant = 'default',
  urgency,
  className,
}: BadgeProps) {
  if (variant === 'urgency' && urgency) {
    const config = URGENCY_CONFIG[urgency];
    return (
      <span
        className={cn(
          'inline-flex items-center px-2 py-0.5 text-xs font-medium rounded',
          config.bg,
          config.text,
          className,
        )}
      >
        {children || config.label}
      </span>
    );
  }

  const variantClasses: Record<BadgeVariant, string> = {
    default: 'bg-slate-100 text-slate-700',
    success: 'bg-green-100 text-green-700',
    warning: 'bg-amber-100 text-amber-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    urgency: 'bg-slate-100 text-slate-700',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-medium rounded',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
