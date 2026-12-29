'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Clock,
  Plus,
  Calendar,
  Layers,
  BookOpen,
  GraduationCap,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const DAYS = [
  { id: 1, name: 'Monday' },
  { id: 2, name: 'Tuesday' },
  { id: 3, name: 'Wednesday' },
  { id: 4, name: 'Thursday' },
  { id: 5, name: 'Friday' },
  { id: 6, name: 'Saturday' },
];

export default function AdminTimetablePage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [timetable, setTimetable] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    subjectId: '',
    teacherId: '',
    dayOfWeek: 1,
    startTime: '09:00',
    endTime: '09:50',
    roomNumber: 'Room 204',
  });

  useEffect(() => {
    async function loadMeta() {
      try {
        const [clsData, subjData, tchData] = await Promise.all([
          apiRequest('/classes').catch(() => []),
          apiRequest('/subjects').catch(() => []),
          apiRequest('/teachers').catch(() => []),
        ]);
        setClasses(clsData || []);
        setSubjects(subjData || []);
        setTeachers(tchData || []);

        if (clsData && clsData.length > 0) {
          setSelectedClassId(clsData[0].id);
          if (clsData[0].sections && clsData[0].sections.length > 0) {
            setSelectedSectionId(clsData[0].sections[0].id);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadMeta();
  }, []);

  useEffect(() => {
    if (selectedClassId && selectedSectionId) {
      fetchTimetable();
    }
  }, [selectedClassId, selectedSectionId]);

  const fetchTimetable = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest(`/timetable/class/${selectedClassId}/section/${selectedSectionId}`);
      setTimetable(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClassChange = (classId: string) => {
    setSelectedClassId(classId);
    const cls = classes.find((c) => c.id === classId);
    if (cls && cls.sections && cls.sections.length > 0) {
      setSelectedSectionId(cls.sections[0].id);
    } else {
      setSelectedSectionId('');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subjectId || !formData.teacherId) return;

    try {
      await apiRequest('/timetable', {
        method: 'POST',
        body: JSON.stringify({
          classId: selectedClassId,
          sectionId: selectedSectionId,
          subjectId: formData.subjectId,
          teacherId: formData.teacherId,
          dayOfWeek: Number(formData.dayOfWeek),
          startTime: formData.startTime,
          endTime: formData.endTime,
          roomNumber: formData.roomNumber,
        }),
      });

      setNotificationMsg({ type: 'success', text: 'Timetable period scheduled successfully!' });
      setShowAddModal(false);
      fetchTimetable();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to add timetable period' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this timetable period?')) return;
    try {
      await apiRequest(`/timetable/${id}`, { method: 'DELETE' });
      setTimetable((prev) => prev.filter((t) => t.id !== id));
      setNotificationMsg({ type: 'success', text: 'Period removed from schedule' });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to delete period' });
    }
  };

  const activeClass = classes.find((c) => c.id === selectedClassId);
  const activeSection = activeClass?.sections?.find((s: any) => s.id === selectedSectionId);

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Timetable Matrix</h1>
              <p className="text-xs text-slate-400">
                Weekly instructional timetable schedule, teacher allocations, and period rooms.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            if (subjects.length > 0 && !formData.subjectId) setFormData((f) => ({ ...f, subjectId: subjects[0].id }));
            if (teachers.length > 0 && !formData.teacherId) setFormData((f) => ({ ...f, teacherId: teachers[0].id }));
            setShowAddModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition-all self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Schedule Period</span>
        </button>
      </div>

      {/* Class & Section Switcher */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-slate-950 rounded-2xl border border-slate-800">
        <span className="text-xs font-bold text-slate-400">Class:</span>
        <select
          value={selectedClassId}
          onChange={(e) => handleClassChange(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
        >
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <span className="text-xs font-bold text-slate-400 ml-2">Section:</span>
        <select
          value={selectedSectionId}
          onChange={(e) => setSelectedSectionId(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
        >
          {activeClass?.sections?.map((s: any) => (
            <option key={s.id} value={s.id}>
              Section {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Days Grid */}
      <div className="space-y-4">
        {DAYS.map((day) => {
          const periods = timetable.filter((t) => t.dayOfWeek === day.id);
          return (
            <div key={day.id} className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-sky-400" />
                <span>{day.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                  {periods.length} Periods
                </span>
              </h2>

              {periods.length === 0 ? (
                <p className="text-xs text-slate-500 italic py-2">No periods scheduled for {day.name}.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {periods.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2 hover:border-slate-700 transition-all flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-bold text-sky-400 mb-1">
                          <span>
                            {p.startTime} - {p.endTime}
                          </span>
                          <span className="text-slate-500 font-normal">{p.roomNumber}</span>
                        </div>
                        <h4 className="text-xs font-bold text-white">{p.subject?.name}</h4>
                        <p className="text-[11px] text-slate-400">
                          {p.teacher?.user?.firstName} {p.teacher?.user?.lastName}
                        </p>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          onClick={() => handleDelete(p.id)}
                          className="p-1 text-slate-500 hover:text-rose-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Period Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Add Schedule Period</h2>
              <button onClick={() => setShowAddModal(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Day of Week *</label>
                <select
                  value={formData.dayOfWeek}
                  onChange={(e) => setFormData({ ...formData, dayOfWeek: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  {DAYS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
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
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Teacher *</label>
                <select
                  required
                  value={formData.teacherId}
                  onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.user?.firstName} {t.user?.lastName} ({t.teacherIdCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">End Time *</label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Room / Hall *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Room 204"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-500 text-slate-950 font-bold text-xs"
                >
                  Schedule Period
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
