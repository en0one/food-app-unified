'use client';

import { cn } from "@/lib/utils";
import { ChefHat } from "lucide-react";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  className?: string;
  showLogo?: boolean;
}

export function AppHeader({
  title,
  subtitle,
  className,
  showLogo = true,
}: AppHeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60',
        className
      )}
    >
      <div className="container flex h-14 items-center gap-3">
        {showLogo && (
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ChefHat className="h-5 w-5" />
          </div>
        )}
        <div className="flex flex-col">
          <h1 className="text-lg font-semibold leading-none tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-muted-foreground mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
      </div>
    </header>
  );
}
