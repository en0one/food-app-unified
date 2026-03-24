'use client';

import { useState, useCallback } from 'react';

export interface Notification {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
  duration?: number;
}

export function useNotification() {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const id = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const newNotification: Notification = {
      ...notification,
      id,
      duration: notification.duration || 5000,
    };
    
    setNotifications((prev) => [...prev, newNotification]);
    
    // Auto-remove after duration
    setTimeout(() => {
      removeNotification(id);
    }, newNotification.duration);
    
    return id;
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const notify = {
    success: (message: string, duration?: number) => 
      addNotification({ message, type: 'success', duration }),
    error: (message: string, duration?: number) => 
      addNotification({ message, type: 'error', duration }),
    info: (message: string, duration?: number) => 
      addNotification({ message, type: 'info', duration }),
    warning: (message: string, duration?: number) => 
      addNotification({ message, type: 'warning', duration }),
  };

  return {
    notifications,
    addNotification,
    removeNotification,
    notify,
  };
}
