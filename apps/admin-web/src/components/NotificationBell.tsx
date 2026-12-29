'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import {
  Bell,
  CheckCheck,
  BookOpen,
  Calendar,
  Award,
  Video,
  AlertTriangle,
  Megaphone,
  CheckSquare,
  Clock,
  X,
  ExternalLink,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  referenceType: string | null;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
}

interface NotificationBellProps {
  tokenKey: string;
  accentColor?: 'sky' | 'purple' | 'emerald' | 'orange';
}

export default function NotificationBell({
  tokenKey,
  accentColor = 'sky',
}: NotificationBellProps) {
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const token = localStorage.getItem(tokenKey);
      if (!token) return;
      const res = await apiRequest('/notifications/unread-count', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUnreadCount(res.count || 0);
    } catch {
      // Ignore background poll errors
    }
  };

  // Fetch notifications list when opened
  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem(tokenKey);
      if (!token) return;
      const res = await apiRequest('/notifications?limit=10', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications(res.notifications || []);
      setUnreadCount(
        res.notifications.filter((n: NotificationItem) => !n.isRead).length,
      );
    } catch {
      // Ignore error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 15000);
    return () => clearInterval(interval);
  }, [tokenKey]);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Mark single as read and navigate
  const handleItemClick = async (notif: NotificationItem) => {
    try {
      const token = localStorage.getItem(tokenKey);
      if (!notif.isRead && token) {
        await apiRequest(`/notifications/${notif.id}/read`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications((prev) =>
          prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n)),
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch {
      // Silent error
    }

    setIsOpen(false);

    // Route based on reference
    if (notif.referenceType === 'HOMEWORK') {
      router.push('/dashboard/homework');
    } else if (notif.referenceType === 'ASSIGNMENT') {
      router.push('/dashboard/assignments');
    } else if (
      notif.referenceType === 'NOTICE' ||
      notif.type === 'SCHOOL_ANNOUNCEMENT' ||
      notif.type === 'SCHOOL_CLOSURE'
    ) {
      router.push('/dashboard/notices');
    } else if (notif.referenceType === 'ASSESSMENT' || notif.type === 'MARKS') {
      router.push('/dashboard/assessments');
    } else if (notif.referenceType === 'LIVE_CLASS') {
      router.push('/dashboard/live-classes');
    } else if (
      notif.referenceType === 'LEAVE' ||
      notif.type === 'LEAVE_REQUEST'
    ) {
      router.push('/dashboard/leave-requests');
    } else if (
      notif.referenceType === 'ATTENDANCE' ||
      notif.type === 'ATTENDANCE'
    ) {
      router.push('/dashboard/attendance');
    }
  };

  // Mark all as read
  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem(tokenKey);
      if (!token) return;
      await apiRequest('/notifications/read-all', {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Silent error
    }
  };

  // Icon mapping
  const getIcon = (type: string) => {
    switch (type) {
      case 'HOMEWORK':
      case 'ASSIGNMENT':
        return <BookOpen className="w-4 h-4 text-emerald-400" />;
      case 'MARKS':
        return <Award className="w-4 h-4 text-amber-400" />;
      case 'LIVE_CLASS':
        return <Video className="w-4 h-4 text-sky-400" />;
      case 'SCHOOL_CLOSURE':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'SCHOOL_ANNOUNCEMENT':
      case 'NOTICE':
        return <Megaphone className="w-4 h-4 text-indigo-400" />;
      case 'LEAVE_REQUEST':
        return <Calendar className="w-4 h-4 text-purple-400" />;
      case 'ATTENDANCE':
        return <CheckSquare className="w-4 h-4 text-orange-400" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  // Accent badge style
  const badgeColor = {
    sky: 'bg-sky-500',
    purple: 'bg-purple-600',
    emerald: 'bg-emerald-500',
    orange: 'bg-orange-500',
  }[accentColor];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/70 text-slate-200 transition-all active:scale-95 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-sky-500"
        title="Notifications"
        aria-label="View notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            className={`absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full ${badgeColor} text-[10px] font-black text-white flex items-center justify-center shadow-lg animate-pulse`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2.5 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/70 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white tracking-tight">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                  {unreadCount} unread
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-[11px] font-semibold text-sky-400 hover:text-sky-300 flex items-center gap-1 transition"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[380px] overflow-y-auto divide-y divide-slate-800/60">
            {isLoading ? (
              <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
                <div className="w-5 h-5 border-2 border-slate-700 border-t-sky-400 rounded-full animate-spin" />
                <span>Loading alerts...</span>
              </div>
            ) : notifications.length === 0 ? (
              <div className="py-10 text-center px-4">
                <Bell className="w-8 h-8 text-slate-700 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-semibold text-slate-300">
                  No notifications yet
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  You're all caught up! Updates will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleItemClick(notif)}
                  className={`p-3.5 hover:bg-slate-800/60 transition-all cursor-pointer flex gap-3 items-start ${
                    !notif.isRead ? 'bg-slate-800/30' : 'opacity-75'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-slate-800 border border-slate-700/60 shrink-0 mt-0.5">
                    {getIcon(notif.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={`text-xs truncate ${
                          !notif.isRead
                            ? 'font-bold text-white'
                            : 'font-medium text-slate-300'
                        }`}
                      >
                        {notif.title}
                      </p>
                      {!notif.isRead && (
                        <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                      {notif.message}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-500">
                      <Clock className="w-3 h-3" />
                      <span>
                        {new Date(notif.createdAt).toLocaleDateString([], {
                          month: 'short',
                          day: 'numeric',
                        })}{' '}
                        •{' '}
                        {new Date(notif.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
