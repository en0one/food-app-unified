'use client';

import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: number;
  message?: string;
  variant?: 'spinner' | 'skeleton' | 'card';
  fullScreen?: boolean;
  className?: string;
}

export function LoadingSpinner({
  size = 40,
  message = 'Cargando...',
  variant = 'spinner',
  fullScreen = false,
  className,
}: LoadingSpinnerProps) {
  const containerClasses = fullScreen
    ? 'fixed inset-0 flex items-center justify-center bg-background/80 z-50'
    : 'flex items-center justify-center py-8';

  if (variant === 'skeleton') {
    return (
      <div className={cn('w-full space-y-3', className)}>
        <Skeleton className="h-[200px] w-full rounded-md" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-5 w-3/5" />
        <Skeleton className="h-5 w-2/5" />
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <Card className={className}>
        <CardContent className="flex flex-col items-center gap-4 py-6">
          <Loader2 className="h-10 w-10 animate-spin text-primary" style={{ width: size, height: size }} />
          <p className="text-sm text-muted-foreground">{message}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={cn(containerClasses, className)}>
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="animate-spin text-primary" style={{ width: size, height: size }} />
        {message && <p className="text-sm text-muted-foreground">{message}</p>}
      </div>
    </div>
  );
}

// Recipe Card Skeleton for loading states
export function RecipeCardSkeleton() {
  return (
    <Card className="h-full">
      <CardContent className="space-y-4 pt-6">
        <div className="flex justify-between items-start">
          <Skeleton className="h-7 w-[70%]" />
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>

        <div className="flex gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>

        <Skeleton className="h-5 w-2/5" />

        <div className="flex gap-1">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-6 w-6 rounded-full" />
          ))}
        </div>

        <Skeleton className="h-4 w-3/5" />
      </CardContent>

      <div className="p-4 pt-0">
        <Skeleton className="h-8 w-24 rounded-md" />
      </div>
    </Card>
  );
}

// Ingredient Card Skeleton
export function IngredientCardSkeleton() {
  return <Skeleton className="h-10 w-[120px] rounded-md" />;
}

// Pantry Item Skeleton
export function PantryItemSkeleton() {
  return (
    <div className="flex items-center gap-3 p-3 border rounded-lg">
      <Skeleton className="h-10 w-10 rounded-full" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="h-8 w-8 rounded-md" />
    </div>
  );
}
