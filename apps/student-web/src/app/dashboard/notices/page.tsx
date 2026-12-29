'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Megaphone,
  Pin,
  Calendar,
  Clock,
  Paperclip,
  ExternalLink,
  Search,
  Filter,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface NoticeItem {
  id: string;
  title: string;
  description: string;
  noticeType: 'GENERAL' | 'ACADEMIC' | 'EXAM' | 'EVENT' | 'HOLIDAY' | 'EMERGENCY';
  audience: string;
  isPinned: boolean;
  publishedAt: string;
  expiresAt?: string | null;
  attachmentUrl?: string | null;
  createdByUser?: {
    firstName: string;
    lastName: string;
    role: string;
  };
}

export default function StudentNoticeBoardPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function loadFeed() {
      try {
        setIsLoading(true);
        const data = await apiRequest<NoticeItem[]>('/notices/feed');
        setNotices(data || []);
      } catch (err) {
        console.error('Failed to load notices', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadFeed();
  }, []);

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'EMERGENCY':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case 'EXAM':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'HOLIDAY':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'ACADEMIC':
        return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      case 'EVENT':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    }
  };

  const filteredNotices = notices.filter((n) => {
    if (filterType !== 'ALL' && n.noticeType !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return n.title.toLowerCase().includes(q) || n.description.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Official Circulars</span>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-emerald-400" />
            <span>Notice Board</span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Verified official communications, circulars, exam dates, and announcements from school administration.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search circulars by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {(['ALL', 'ACADEMIC', 'EXAM', 'EVENT', 'HOLIDAY', 'EMERGENCY'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterType(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                filterType === tab
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800/60'
              }`}
            >
              {tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Notices List */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading official notices...</div>
      ) : filteredNotices.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/40 rounded-2xl border border-dashed border-slate-800 space-y-2">
          <Megaphone className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-300">No notices posted</p>
          <p className="text-xs text-slate-500">There are currently no active announcements for you.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className={`p-6 rounded-2xl border transition-all ${
                notice.isPinned
                  ? 'bg-slate-900/90 border-emerald-500/40 shadow-xl shadow-emerald-500/5'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  {notice.isPinned && (
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      <Pin className="w-3 h-3 fill-emerald-400" />
                      PINNED ANNOUNCEMENT
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getTypeBadge(
                      notice.noticeType
                    )}`}
                  >
                    {notice.noticeType}
                  </span>
                  <span className="text-[11px] text-slate-500 flex items-center gap-1 ml-auto">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(notice.publishedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-bold text-white tracking-tight">{notice.title}</h2>
                  <p className="mt-1.5 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                    {notice.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800/80 text-[11px]">
                  {notice.attachmentUrl ? (
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 font-bold transition-all"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>View Official Circular (PDF / Document)</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span />
                  )}

                  {notice.createdByUser && (
                    <span className="text-slate-500">
                      Issued by: School Administration ({notice.createdByUser.firstName} {notice.createdByUser.lastName})
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
