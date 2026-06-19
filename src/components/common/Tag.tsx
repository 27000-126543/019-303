import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

type TagVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
type TagSize = 'sm' | 'md';

interface TagProps {
  children: ReactNode;
  variant?: TagVariant;
  size?: TagSize;
  onClose?: () => void;
  className?: string;
}

const sizeClasses: Record<TagSize, string> = {
  sm: 'px-2 py-0.5 text-[11px] gap-1 rounded',
  md: 'px-2.5 py-1 text-xs gap-1.5 rounded-md',
};

const variantClasses: Record<TagVariant, string> = {
  default: 'bg-slate-100 text-slate-700 border border-slate-200',
  success: 'bg-green-50 text-green-700 border border-green-200',
  warning: 'bg-amber-50 text-amber-700 border border-amber-200',
  danger: 'bg-red-50 text-red-700 border border-red-200',
  info: 'bg-blue-50 text-blue-700 border border-blue-200',
  primary: 'bg-government-50 text-government-700 border border-government-200',
};

export function Tag({
  children,
  variant = 'default',
  size = 'sm',
  onClose,
  className,
}: TagProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium transition-colors',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
    >
      <span>{children}</span>
      {onClose && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className={cn(
            'inline-flex items-center justify-center rounded-sm opacity-70 hover:opacity-100 transition-opacity',
            size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'
          )}
          aria-label="移除"
        >
          <X className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
        </button>
      )}
    </span>
  );
}

export default Tag;
