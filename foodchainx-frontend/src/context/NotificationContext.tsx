import React, { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { notificationService } from '../api/notificationService';
import type { BackendNotification } from '../api/notificationService';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'error';
  timestamp: Date;
  isRead: boolean;
  source: 'local' | 'backend';
}

type NotifPayload = Omit<Notification, 'id' | 'timestamp' | 'isRead' | 'source'>;

interface NotificationContextType {
  /** Persistent DB notifications from other users — shown in the bell */
  notifications: Notification[];
  /** Ephemeral local toasts — shown briefly as popups, NOT in the bell */
  toasts: Notification[];
  unreadCount: number;
  /** Local toast only — shown to the current user as a popup, NOT saved to DB */
  addNotification: (notif: NotifPayload) => void;
  /** Dismiss a specific local toast manually */
  dismissToast: (id: string) => void;
  /** Cross-user — saves to DB for a specific other user */
  notifyUser: (targetUserId: string, notif: NotifPayload) => void;
  /** Cross-role — saves to DB for every user with the given role (e.g. all REGULATORs) */
  notifyRole: (role: string, notif: NotifPayload) => void;
  markAsRead: (id: string) => void;
  clearAll: () => void;
  refreshFromBackend: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

/** Map backend category (now the notification title) to frontend notification type */
const categoryToType = (category: string): Notification['type'] => {
  const lower = category?.toLowerCase() ?? '';
  if (lower.includes('error') || lower.includes('recall') || lower.includes('reject') || lower.includes('fail')) return 'error';
  if (lower.includes('warn') || lower.includes('compliance') || lower.includes('delay')) return 'warning';
  if (lower.includes('success') || lower.includes('delivery') || lower.includes('production') || lower.includes('approv') || lower.includes('pass')) return 'success';
  return 'info';
};

/** Convert backend notification to frontend format */
const fromBackend = (n: BackendNotification): Notification => ({
  id: n.notificationId,
  title: n.category ?? 'Notification',
  message: n.message,
  type: categoryToType(n.category),
  timestamp: new Date(n.createdDate),
  isRead: n.status === 'READ',
  source: 'backend',
});

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
  /** Backend (bell) notifications — persisted in DB, cross-role */
  const [notifications, setNotifications] = useState<Notification[]>([]);
  /** Local ephemeral toasts — shown as brief popups, never in the bell */
  const [toasts, setToasts] = useState<Notification[]>([]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  /** Fetch notifications from the backend for the logged-in user */
  const refreshFromBackend = useCallback(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) return;
    notificationService.getForUser(userId)
      .then((data) => {
        const backendNotifs = data.map(fromBackend);
        setNotifications(backendNotifs.sort(
          (a, b) => b.timestamp.getTime() - a.timestamp.getTime()
        ));
      })
      .catch((err) => console.warn('Could not fetch notifications:', err.message));
  }, []);

  // Fetch on mount + poll every 30 seconds
  useEffect(() => {
    refreshFromBackend();
    const interval = setInterval(refreshFromBackend, 30000);
    return () => clearInterval(interval);
  }, [refreshFromBackend]);

  /** Local toast only — shown as a brief popup, NOT in the bell, NOT saved to DB. */
  const addNotification = (notif: Omit<Notification, 'id' | 'timestamp' | 'isRead' | 'source'>) => {
    const id = Math.random().toString(36).substring(2, 11);
    const newToast: Notification = {
      ...notif,
      id,
      timestamp: new Date(),
      isRead: false,
      source: 'local',
    };
    setToasts(prev => [newToast, ...prev]);
    // Auto-dismiss after 4 seconds
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000);
  };

  const dismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  /** Saves a notification to DB for a specific other user. */
  const notifyUser = (targetUserId: string, notif: NotifPayload) => {
    notificationService.create({
      userId: targetUserId,
      entityId: null,
      message: notif.message,
      category: notif.title,   // title becomes the category so the bell shows it as-is
    }).catch(() => {});
  };

  /** Saves a notification to DB for every user with the given role (deduplicated). */
  const notifyRole = (role: string, notif: NotifPayload) => {
    notificationService.getUsersByRole(role).then((users) => {
      const seen = new Set<string>();
      users.forEach((u: any) => {
        const userId = u.userId || u.id || u.uid;
        if (userId && !seen.has(userId)) {
          seen.add(userId);
          notifyUser(userId, notif);
        }
      });
    }).catch(() => {});
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    notificationService.markAsRead(id).catch(() => {});
  };

  const clearAll = () => {
    const backendIds = notifications.map(n => n.id);
    if (backendIds.length > 0) {
      Promise.all(backendIds.map(id => notificationService.deleteNotification(id).catch(() => {})));
    }
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider value={{ notifications, toasts, unreadCount, addNotification, dismissToast, notifyUser, notifyRole, markAsRead, clearAll, refreshFromBackend }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) throw new Error("useNotifications must be used within NotificationProvider");
  return context;
};
