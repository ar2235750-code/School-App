'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Video,
  Plus,
  Search,
  Calendar,
  Clock,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Radio,
  Trash2,
  X,
  Users,
  Layers,
  Sparkles,
} from 'lucide-react';

export default function AdminLiveClassesPage() {
  const [liveClasses, setLiveClasses] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'ALL' | 'LIVE' | 'SCHEDULED' | 'COMPLETED'>('ALL');
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    topic: '',
    description: '',
    classId: '',
    subjectId: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '10:00',
    endTime: '10:50',
    meetUrl: 'https://meet.google.com/abc-school-meet',
  });

  useEffect(() => {
    fetchMetadata();
    fetchLiveClasses();
  }, []);

  const fetchMetadata = async () => {
    try {
      const [clsData, subjData] = await Promise.all([
        apiRequest<any[]>('/classes').catch(() => []),
        apiRequest<any[]>('/subjects').catch(() => []),
      ]);
      setClasses(clsData || []);
      setSubjects(subjData || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchLiveClasses = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest<any[]>('/live-classes');
      setLiveClasses(data || []);
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to load live classes' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await apiRequest(`/live-classes/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      setLiveClasses((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
      );
      setNotificationMsg({ type: 'success', text: `Session marked as ${newStatus}` });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to update status' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel and remove this live session?')) return;
    try {
      await apiRequest(`/live-classes/${id}`, { method: 'DELETE' });
      setLiveClasses((prev) => prev.filter((c) => c.id !== id));
      setNotificationMsg({ type: 'success', text: 'Live session cancelled successfully' });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to delete live class' });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/live-classes', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setNotificationMsg({ type: 'success', text: 'Live class session scheduled successfully!' });
      setShowCreateModal(false);
      fetchLiveClasses();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to schedule live class' });
    }
  };

  const filteredClasses = liveClasses.filter((c) => {
    if (activeTab === 'LIVE' && c.status !== 'LIVE') return false;
    if (activeTab === 'SCHEDULED' && c.status !== 'SCHEDULED') return false;
    if (activeTab === 'COMPLETED' && c.status !== 'COMPLETED') return false;
    if (selectedClassId !== 'ALL' && c.class.id !== selectedClassId) return false;
    return true;
  });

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
            <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl">
              <Video className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Live Classes & Meet Oversight</h1>
              <p className="text-xs text-slate-400">
                Monitor live virtual instruction, Google Meet links, teacher schedules, and student participation.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            if (classes.length > 0 && !formData.classId) setFormData((f) => ({ ...f, classId: classes[0].id }));
            if (subjects.length > 0 && !formData.subjectId) setFormData((f) => ({ ...f, subjectId: subjects[0].id }));
            setShowCreateModal(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-lg shadow-rose-600/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Live Class</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          {(['ALL', 'LIVE', 'SCHEDULED', 'COMPLETED'] as const).map((tab) => {
            const count = liveClasses.filter((c) => (tab === 'ALL' ? true : c.status === tab)).length;
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-rose-600 text-white font-bold shadow-md shadow-rose-600/20'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                {tab === 'LIVE' && <Radio className="w-3 h-3 text-rose-300 animate-pulse" />}
                <span>{tab === 'ALL' ? 'All Sessions' : tab.charAt(0) + tab.slice(1).toLowerCase()}</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-950/30 text-white">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
          >
            <option value="ALL">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Live Classes Grid */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading live class schedules...</div>
      ) : filteredClasses.length === 0 ? (
        <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
          <Video className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-400">No live sessions found</p>
          <p className="text-xs text-slate-500">Scheduled Google Meet classes will appear here with live monitoring links.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredClasses.map((item) => {
            const isCurrentlyLive = item.status === 'LIVE';
            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl border transition-all space-y-4 ${
                  isCurrentlyLive
                    ? 'bg-slate-950 border-rose-500/40 shadow-xl shadow-rose-500/5'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {isCurrentlyLive ? (
                        <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                          <Radio className="w-3 h-3 animate-ping" />
                          HAPPENING NOW
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                          {item.status}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {item.class.name}
                      </span>
                      <span className="text-xs font-semibold text-rose-400">{item.subject.name}</span>
                    </div>

                    <h3 className="text-base font-bold text-white tracking-tight">{item.topic}</h3>
                    {item.description && <p className="text-xs text-slate-300">{item.description}</p>}
                  </div>

                  <button
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded-lg border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-500 hover:text-rose-400 transition-all shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Timing & Meet Link */}
                <div className="grid grid-cols-2 gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Date & Time</span>
                    <span className="font-bold text-white flex items-center gap-1 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {item.startTime} - {item.endTime}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(item.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 block">Host Teacher</span>
                    <span className="font-bold text-white block mt-0.5">
                      {item.teacher?.user?.firstName} {item.teacher?.user?.lastName}
                    </span>
                    <span className="text-[10px] text-emerald-400">Google Meet Secured</span>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <div className="flex items-center gap-1.5">
                    {item.status === 'SCHEDULED' && (
                      <button
                        onClick={() => handleStatusChange(item.id, 'LIVE')}
                        className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/30 text-[11px] font-bold"
                      >
                        Start Stream
                      </button>
                    )}
                    {item.status === 'LIVE' && (
                      <button
                        onClick={() => handleStatusChange(item.id, 'COMPLETED')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 text-[11px] font-bold"
                      >
                        Mark Completed
                      </button>
                    )}
                  </div>

                  <a
                    href={item.meetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 transition-all"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Join Session (Meet)</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Live Class Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white">Schedule Live Class</h2>
              <button onClick={() => setShowCreateModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Session Topic *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 4 Board Revision & Doubt Clearing"
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Class *</label>
                  <select
                    required
                    value={formData.classId}
                    onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="">Select Class</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Subject *</label>
                  <select
                    required
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">End Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Google Meet URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://meet.google.com/xxx-yyyy-zzz"
                  value={formData.meetUrl}
                  onChange={(e) => setFormData({ ...formData, meetUrl: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                >
                  Schedule Stream
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
