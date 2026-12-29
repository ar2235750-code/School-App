'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  CheckSquare,
  Search,
  Calendar,
  Layers,
  Users,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Save,
  ShieldCheck,
} from 'lucide-react';

export default function AdminAttendanceAuditPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function loadMeta() {
      try {
        const clsData = await apiRequest('/classes').catch(() => []);
        setClasses(clsData || []);
        if (clsData && clsData.length > 0) {
          setSelectedClassId(clsData[0].id);
          if (clsData[0].sections && clsData[0].sections.length > 0) {
            setSelectedSectionId(clsData[0].sections[0].id);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
    loadMeta();
  }, []);

  useEffect(() => {
    if (selectedClassId && selectedSectionId) {
      fetchAttendance();
    }
  }, [selectedClassId, selectedSectionId, selectedDate]);

  const fetchAttendance = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest(
        `/attendance/class/${selectedClassId}/section/${selectedSectionId}?date=${selectedDate}`
      );
      setAttendanceRecords(data || []);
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

  const activeClass = classes.find((c) => c.id === selectedClassId);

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
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{notificationMsg.text}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="p-1 hover:opacity-75">
            X
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <CheckSquare className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Attendance Register & Audit</h1>
              <p className="text-xs text-slate-400">
                Institutional attendance auditing, teacher-marked registers, substitute logging, and leave sync.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 p-4 bg-slate-950 rounded-2xl border border-slate-800">
        <span className="text-xs font-bold text-slate-400">Class:</span>
        <select
          value={selectedClassId}
          onChange={(e) => handleClassChange(e.target.value)}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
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
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
        >
          {activeClass?.sections?.map((s: any) => (
            <option key={s.id} value={s.id}>
              Section {s.name}
            </option>
          ))}
        </select>

        <span className="text-xs font-bold text-slate-400 ml-2">Date:</span>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Register Table */}
      <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white">Daily Attendance Register</h2>
          <span className="text-xs text-slate-400">
            {attendanceRecords.length} Student Records on {new Date(selectedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        {isLoading ? (
          <div className="text-center py-16 text-slate-500 text-xs">Loading register records...</div>
        ) : attendanceRecords.length === 0 ? (
          <div className="text-center py-12 text-slate-500 text-xs">
            No attendance marked for this class on {selectedDate}.
          </div>
        ) : (
          <div className="border border-slate-800 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-2.5 px-3">Roll #</th>
                  <th className="py-2.5 px-3">Student Name</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Marked By</th>
                  <th className="py-2.5 px-3">Substitute Flag</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-950">
                {attendanceRecords.map((att) => (
                  <tr key={att.id} className="hover:bg-slate-900/40">
                    <td className="py-2.5 px-3 font-mono font-bold text-white">{att.student?.rollNumber}</td>
                    <td className="py-2.5 px-3 font-semibold text-white">
                      {att.student?.user?.firstName} {att.student?.user?.lastName}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          att.status === 'PRESENT'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : att.status === 'APPROVED_LEAVE'
                            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {att.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">
                      {att.markedByUser?.firstName} {att.markedByUser?.lastName} ({att.markedByUser?.role})
                    </td>
                    <td className="py-2.5 px-3">
                      {att.markedAsSubstitute ? (
                        <span className="text-[10px] font-bold text-amber-400">Yes (Substitute)</span>
                      ) : (
                        <span className="text-[10px] text-slate-600">No (Class Teacher)</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
