'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Megaphone,
  Plus,
  Search,
  Pin,
  Calendar,
  Clock,
  Users,
  Layers,
  Paperclip,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  Trash2,
  ExternalLink,
  ChevronRight,
  Filter,
} from 'lucide-react';

interface NoticeItem {
  id: string;
  title: string;
  description: string;
  noticeType: 'GENERAL' | 'ACADEMIC' | 'EXAM' | 'EVENT' | 'HOLIDAY' | 'EMERGENCY';
  audience: 'EVERYONE' | 'TEACHERS' | 'STUDENTS' | 'PARENTS' | 'SPECIFIC_CLASSES' | 'SPECIFIC_SECTIONS';
  status: 'DRAFT' | 'SCHEDULED' | 'PUBLISHED' | 'EXPIRED' | 'ARCHIVED';
  isPinned: boolean;
  publishedAt: string;
  expiresAt?: string | null;
  attachmentUrl?: string | null;
  createdAt: string;
  createdByUser?: {
    firstName: string;
    lastName: string;
    role: string;
  };
  classes?: { class: { id: string; name: string } }[];
  sections?: { section: { id: string; name: string; class: { name: string } } }[];
}

export default function AdminNoticesPage() {
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PUBLISHED' | 'SCHEDULED' | 'EXPIRED' | 'DRAFT'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterAudience, setFilterAudience] = useState('ALL');

  // Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    noticeType: 'GENERAL',
    audience: 'EVERYONE',
    isPinned: false,
    publishMode: 'IMMEDIATE', // 'IMMEDIATE' | 'SCHEDULED' | 'DRAFT'
    publishedAt: '',
    expiresAt: '',
    attachmentUrl: '',
    classIds: [] as string[],
  });

  useEffect(() => {
    fetchNotices();
    fetchClasses();
  }, []);

  const fetchNotices = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest<NoticeItem[]>('/notices');
      setNotices(data || []);
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to load notices' });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const data = await apiRequest<any[]>('/classes');
      setClasses(data || []);
    } catch (err) {
      console.error('Failed to load classes', err);
    }
  };

  const handleTogglePin = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const updated = await apiRequest(`/notices/${id}/pin`, { method: 'PATCH' });
      setNotices((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isPinned: updated.isPinned } : n))
      );
      setNotificationMsg({
        type: 'success',
        text: updated.isPinned ? 'Notice pinned to top' : 'Notice unpinned',
      });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to update pin' });
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await apiRequest(`/notices/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setNotices((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: newStatus as any } : n))
      );
      setNotificationMsg({ type: 'success', text: `Notice marked as ${newStatus}` });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to update status' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this notice?')) return;
    try {
      await apiRequest(`/notices/${id}`, { method: 'DELETE' });
      setNotices((prev) => prev.filter((n) => n.id !== id));
      setNotificationMsg({ type: 'success', text: 'Notice deleted successfully' });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to delete notice' });
    }
  };

  const handleCreateNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      setNotificationMsg({ type: 'error', text: 'Title and content description are required' });
      return;
    }

    try {
      setIsSubmitting(true);

      let status = 'PUBLISHED';
      let publishTime: string | undefined = undefined;

      if (formData.publishMode === 'DRAFT') {
        status = 'DRAFT';
      } else if (formData.publishMode === 'SCHEDULED' && formData.publishedAt) {
        status = 'SCHEDULED';
        publishTime = new Date(formData.publishedAt).toISOString();
      } else {
        publishTime = new Date().toISOString();
      }

      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        noticeType: formData.noticeType,
        audience: formData.audience,
        isPinned: formData.isPinned,
        status,
        publishedAt: publishTime,
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : null,
        attachmentUrl: formData.attachmentUrl.trim() || null,
        classIds: formData.audience === 'SPECIFIC_CLASSES' ? formData.classIds : [],
      };

      await apiRequest('/notices', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setNotificationMsg({ type: 'success', text: 'Official notice published successfully!' });
      setShowCreateModal(false);
      resetForm();
      fetchNotices();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to publish notice' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      noticeType: 'GENERAL',
      audience: 'EVERYONE',
      isPinned: false,
      publishMode: 'IMMEDIATE',
      publishedAt: '',
      expiresAt: '',
      attachmentUrl: '',
      classIds: [],
    });
  };

  // Filtered Notices
  const filteredNotices = notices.filter((n) => {
    // Tab filter
    if (activeTab === 'PUBLISHED' && n.status !== 'PUBLISHED') return false;
    if (activeTab === 'SCHEDULED' && n.status !== 'SCHEDULED') return false;
    if (activeTab === 'EXPIRED' && n.status !== 'EXPIRED') return false;
    if (activeTab === 'DRAFT' && n.status !== 'DRAFT') return false;

    // Type filter
    if (filterType !== 'ALL' && n.noticeType !== filterType) return false;

    // Audience filter
    if (filterAudience !== 'ALL' && n.audience !== filterAudience) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = n.title.toLowerCase().includes(q);
      const matchDesc = n.description.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc) return false;
    }

    return true;
  });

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
        return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'SCHEDULED':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      case 'EXPIRED':
        return 'bg-slate-700/50 text-slate-400 border-slate-600/30';
      case 'DRAFT':
        return 'bg-sky-500/10 text-sky-400 border-sky-500/20';
      default:
        return 'bg-slate-800 text-slate-400 border-slate-700';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Toast Alert */}
      {notificationMsg && (
        <div
          className={`flex items-center justify-between p-4 rounded-xl border text-sm font-semibold transition-all ${
            notificationMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span>{notificationMsg.text}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
              <Megaphone className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Notices & Circulars</h1>
              <p className="text-xs text-slate-400">
                Publish and manage official school-wide and targeted circulars.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowCreateModal(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Notice</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-3 overflow-x-auto">
        {(['ALL', 'PUBLISHED', 'SCHEDULED', 'EXPIRED', 'DRAFT'] as const).map((tab) => {
          const count = notices.filter((n) => (tab === 'ALL' ? true : n.status === tab)).length;
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span>{tab === 'ALL' ? 'All Notices' : tab.charAt(0) + tab.slice(1).toLowerCase()}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-slate-950/20 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filters & Search Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-800/80">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by notice title or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        <div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="ALL">All Notice Types</option>
            <option value="GENERAL">General</option>
            <option value="ACADEMIC">Academic</option>
            <option value="EXAM">Exams & Tests</option>
            <option value="EVENT">Events & Sports</option>
            <option value="HOLIDAY">Holidays & Closures</option>
            <option value="EMERGENCY">Emergency Alerts</option>
          </select>
        </div>

        <div>
          <select
            value={filterAudience}
            onChange={(e) => setFilterAudience(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
          >
            <option value="ALL">All Target Audiences</option>
            <option value="EVERYONE">Everyone (Public)</option>
            <option value="TEACHERS">Teachers Only</option>
            <option value="STUDENTS">Students Only</option>
            <option value="PARENTS">Parents Only</option>
            <option value="SPECIFIC_CLASSES">Specific Classes</option>
          </select>
        </div>
      </div>

      {/* Notices List */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading notices...</div>
      ) : filteredNotices.length === 0 ? (
        <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
          <Megaphone className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-400">No notices found</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery || filterType !== 'ALL' || filterAudience !== 'ALL'
              ? 'Try modifying your search filter parameters.'
              : 'Create your first official announcement or circular for students, teachers, or parents.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredNotices.map((notice) => (
            <div
              key={notice.id}
              className={`p-5 rounded-2xl border transition-all ${
                notice.isPinned
                  ? 'bg-slate-950 border-sky-500/40 shadow-lg shadow-sky-500/5'
                  : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2.5 flex-1 min-w-0">
                  {/* Badges Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    {notice.isPinned && (
                      <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">
                        <Pin className="w-3 h-3 fill-sky-400" />
                        PINNED
                      </span>
                    )}
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getTypeBadge(
                        notice.noticeType
                      )}`}
                    >
                      {notice.noticeType}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(
                        notice.status
                      )}`}
                    >
                      {notice.status}
                    </span>
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                      <Users className="w-3 h-3 text-slate-400" />
                      {notice.audience === 'SPECIFIC_CLASSES' && notice.classes && notice.classes.length > 0
                        ? `Classes: ${notice.classes.map((c) => c.class.name).join(', ')}`
                        : notice.audience}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="text-base font-bold text-white tracking-tight">{notice.title}</h3>
                    <p className="mt-1 text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                      {notice.description}
                    </p>
                  </div>

                  {/* Meta Bar */}
                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-500" />
                      Published: {new Date(notice.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    {notice.expiresAt && (
                      <span className="flex items-center gap-1.5 text-amber-400/80">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        Expires: {new Date(notice.expiresAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                    {notice.attachmentUrl && (
                      <a
                        href={notice.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1 text-sky-400 hover:underline font-semibold"
                      >
                        <Paperclip className="w-3.5 h-3.5" />
                        Attachment Document
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {notice.createdByUser && (
                      <span className="text-slate-500">
                        By: {notice.createdByUser.firstName} {notice.createdByUser.lastName}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800">
                  <button
                    onClick={(e) => handleTogglePin(notice.id, e)}
                    title={notice.isPinned ? 'Unpin Notice' : 'Pin to Top'}
                    className={`p-2 rounded-xl border text-xs font-semibold transition-all ${
                      notice.isPinned
                        ? 'bg-sky-500/20 border-sky-500/30 text-sky-400 hover:bg-sky-500/30'
                        : 'border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <Pin className={`w-4 h-4 ${notice.isPinned ? 'fill-sky-400' : ''}`} />
                  </button>

                  {notice.status === 'DRAFT' && (
                    <button
                      onClick={() => handleStatusChange(notice.id, 'PUBLISHED')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-xs font-bold transition-all"
                    >
                      Publish
                    </button>
                  )}

                  {notice.status === 'PUBLISHED' && (
                    <button
                      onClick={() => handleStatusChange(notice.id, 'EXPIRED')}
                      className="px-3 py-1.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 text-xs font-semibold transition-all"
                    >
                      Expire
                    </button>
                  )}

                  <button
                    onClick={() => handleDelete(notice.id)}
                    title="Delete Notice"
                    className="p-2 rounded-xl border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Notice Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
                  <Megaphone className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Create Official Notice / Circular</h2>
                  <p className="text-xs text-slate-400">Broadcast official school communications</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Notice Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Schedule for Mid-Term Examination 2026-27"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Type and Audience Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Notice Category *</label>
                  <select
                    value={formData.noticeType}
                    onChange={(e) => setFormData({ ...formData, noticeType: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="GENERAL">📢 General Announcement</option>
                    <option value="ACADEMIC">📚 Academic Notice</option>
                    <option value="EXAM">📝 Exams & Tests</option>
                    <option value="EVENT">🏆 Events & Sports</option>
                    <option value="HOLIDAY">🏖️ Holidays & Closures</option>
                    <option value="EMERGENCY">🚨 Emergency Alert</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Target Audience *</label>
                  <select
                    value={formData.audience}
                    onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="EVERYONE">👥 Everyone (School-Wide)</option>
                    <option value="TEACHERS">👨‍🏫 Teachers Only</option>
                    <option value="STUDENTS">🎓 Students Only</option>
                    <option value="PARENTS">👪 Parents Only</option>
                    <option value="SPECIFIC_CLASSES">🏫 Specific Classes</option>
                  </select>
                </div>
              </div>

              {/* Specific Classes Selector if selected */}
              {formData.audience === 'SPECIFIC_CLASSES' && (
                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                  <label className="block text-xs font-bold text-slate-300">Select Classes</label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {classes.map((c) => {
                      const isSelected = formData.classIds.includes(c.id);
                      return (
                        <button
                          type="button"
                          key={c.id}
                          onClick={() => {
                            if (isSelected) {
                              setFormData({
                                ...formData,
                                classIds: formData.classIds.filter((id) => id !== c.id),
                              });
                            } else {
                              setFormData({
                                ...formData,
                                classIds: [...formData.classIds, c.id],
                              });
                            }
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border text-left transition-all flex items-center justify-between ${
                            isSelected
                              ? 'bg-sky-500/20 border-sky-500/40 text-sky-400'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <span>{c.name}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                      );
                    })}
                  </div>
                  {formData.classIds.length === 0 && (
                    <p className="text-[11px] text-amber-400">Please select at least one class.</p>
                  )}
                </div>
              )}

              {/* Publishing Mode */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Publishing Mode</label>
                  <select
                    value={formData.publishMode}
                    onChange={(e) => setFormData({ ...formData, publishMode: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="IMMEDIATE">🚀 Publish Immediately</option>
                    <option value="SCHEDULED">⏰ Schedule for Later</option>
                    <option value="DRAFT">📝 Save as Draft</option>
                  </select>
                </div>

                {formData.publishMode === 'SCHEDULED' && (
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1">Scheduled Date & Time *</label>
                    <input
                      type="datetime-local"
                      required
                      value={formData.publishedAt}
                      onChange={(e) => setFormData({ ...formData, publishedAt: e.target.value })}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">
                    Expiration Date <span className="text-slate-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    type="date"
                    value={formData.expiresAt}
                    onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              {/* Attachment URL */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Attachment Link / File URL <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/circulars/exam-routine.pdf"
                  value={formData.attachmentUrl}
                  onChange={(e) => setFormData({ ...formData, attachmentUrl: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                />
              </div>

              {/* Pin to Top Checkbox */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isPinnedCheck"
                  checked={formData.isPinned}
                  onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                  className="w-4 h-4 rounded bg-slate-950 border-slate-800 text-sky-500 focus:ring-0 focus:ring-offset-0"
                />
                <label htmlFor="isPinnedCheck" className="text-xs font-semibold text-slate-300 cursor-pointer">
                  Pin to top of notice feeds for high priority
                </label>
              </div>

              {/* Description / Content Textarea */}
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Notice Content *</label>
                <textarea
                  required
                  rows={5}
                  placeholder="Type the full announcement, guidelines, instructions, or agenda..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 leading-relaxed"
                />
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition-all disabled:opacity-50"
                >
                  {isSubmitting ? (
                    'Saving...'
                  ) : formData.publishMode === 'DRAFT' ? (
                    'Save as Draft'
                  ) : (
                    'Broadcast Notice'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
