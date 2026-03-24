'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from "@/lib/utils";
import { ChefHat, BookOpen, Bookmark, Home } from "lucide-react";

interface NavItem {
  label: string;
  value: string;
  icon: React.ReactNode;
  activeIcon?: React.ReactNode;
}

const navigationItems: NavItem[] = [
  {
    label: 'Despensa',
    value: '/pantry',
    icon: <ChefHat className="h-5 w-5" />,
  },
  {
    label: 'Recetas',
    value: '/recipes',
    icon: <BookOpen className="h-5 w-5" />,
  },
  {
    label: 'Guardadas',
    value: '/saved',
    icon: <Bookmark className="h-5 w-5" />,
  },
];

interface BottomNavigationProps {
  items?: NavItem[];
  className?: string;
}

export function BottomNavigation({
  items = navigationItems,
  className,
}: BottomNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [value, setValue] = useState<string>('');

  useEffect(() => {
    // Set the current value based on pathname
    const currentItem = items.find((item) => pathname.startsWith(item.value));
    if (currentItem) {
      setValue(currentItem.value);
    }
  }, [pathname, items]);

  const handleChange = (newValue: string) => {
    setValue(newValue);
    router.push(newValue);
  };

  return (
    <div
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50 bg-background border-t shadow-lg',
        className
      )}
    >
      <nav className="flex justify-around items-center h-16 max-w-md mx-auto">
        {items.map((item) => {
          const isActive = value === item.value;
          
          return (
            <button
              key={item.value}
              onClick={() => handleChange(item.value)}
              className={cn(
                'flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div className={cn(
                'transition-transform',
                isActive && 'scale-110'
              )}>
                {item.icon}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
