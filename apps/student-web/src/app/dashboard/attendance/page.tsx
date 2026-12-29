'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  CheckSquare,
  CheckCircle,
  XCircle,
  Calendar,
  AlertCircle,
  Clock,
} from 'lucide-react';

export default function StudentAttendancePage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadAttendance() {
      try {
        const res = await apiRequest('/attendance/my-attendance');
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadAttendance();
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 text-center text-xs text-slate-400">
        Loading attendance records...
      </div>
    );
  }

  const summary = data?.summary || {
    totalWorkingDays: 1,
    presentDays: 1,
    absentDays: 0,
    leaveDays: 0,
    percentage: 100,
    isLowAttendance: false,
  };

  const records = data?.records || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="pb-6 border-b border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Academic Records</span>
        <h1 className="text-2xl font-black text-white tracking-tight">Student Attendance</h1>
        <p className="text-xs text-slate-400 mt-1">
          Official attendance records recorded by your assigned Class Teacher.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500">Overall Attendance</span>
          <p className="text-2xl font-black text-emerald-400">{summary.percentage}%</p>
          <span className="text-[10px] text-slate-400">Minimum 75% required</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500">Working Days</span>
          <p className="text-2xl font-black text-white">{summary.totalWorkingDays}</p>
          <span className="text-[10px] text-slate-400">Total institutional days</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-emerald-500/20">
          <span className="text-[10px] uppercase font-bold text-emerald-400">Present</span>
          <p className="text-2xl font-black text-emerald-400">{summary.presentDays}</p>
          <span className="text-[10px] text-emerald-500">Days attended</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/60 border border-rose-500/20">
          <span className="text-[10px] uppercase font-bold text-rose-400">Absent</span>
          <p className="text-2xl font-black text-rose-400">{summary.absentDays}</p>
          <span className="text-[10px] text-rose-500">Unexcused days</span>
        </div>
      </div>

      {/* Daily Records List */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <span>Attendance History Log</span>
          </h3>
          <span className="text-xs text-slate-500">Session 2026-27</span>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3 px-4 font-bold">Date</th>
              <th className="py-3 px-4 font-bold">Status</th>
              <th className="py-3 px-4 font-bold">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {records.length > 0 ? (
              records.map((r: any) => (
                <tr key={r.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-white">
                    {new Date(r.date).toISOString().split('T')[0]}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        r.status === 'PRESENT'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : r.status === 'ABSENT'
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {r.status === 'PRESENT' ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                      <span>{r.status}</span>
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-xs">
                    Marked by Class Teacher {r.markedAsSubstitute ? '(Substitute)' : '(Authorized)'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="py-8 text-center text-slate-500">
                  No attendance records recorded yet for this session.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
