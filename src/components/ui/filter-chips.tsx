'use client';

import { cn } from "@/lib/utils";

interface FilterOption {
  key: string;
  label: string;
  icon?: string;
  count?: number;
}

interface FilterChipsProps {
  filters: FilterOption[];
  activeFilter: string;
  onFilterChange: (filterKey: string) => void;
  variant?: 'default' | 'outline';
  size?: 'sm' | 'md';
  showCounts?: boolean;
  className?: string;
}

export function FilterChips({
  filters,
  activeFilter,
  onFilterChange,
  variant = 'default',
  size = 'md',
  showCounts = false,
  className,
}: FilterChipsProps) {
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1.5 text-sm',
  };

  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {filters.map((filter) => {
        const isActive = activeFilter === filter.key;
        
        return (
          <button
            key={filter.key}
            onClick={() => onFilterChange(filter.key)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border transition-colors',
              sizeClasses[size],
              isActive
                ? 'bg-primary text-primary-foreground border-primary hover:bg-primary/90'
                : 'bg-background text-foreground border-input hover:bg-accent hover:text-accent-foreground',
            )}
          >
            {filter.icon && <span>{filter.icon}</span>}
            <span>{filter.label}</span>
            {showCounts && filter.count !== undefined && (
              <span className="text-muted-foreground">({filter.count})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
