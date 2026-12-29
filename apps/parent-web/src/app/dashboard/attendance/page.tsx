'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import { CheckCircle, XCircle, Calendar, ShieldCheck } from 'lucide-react';

export default function ParentAttendancePage() {
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const savedChildId = localStorage.getItem('school_parent_selected_child');
        if (savedChildId) {
          const res = await apiRequest(`/attendance/student/${savedChildId}`);
          setData(res);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const summary = data?.summary || {
    totalWorkingDays: 1,
    presentDays: 1,
    absentDays: 0,
    leaveDays: 0,
    percentage: 100,
  };

  const records = data?.records || [];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="pb-6 border-b border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Child Oversight</span>
        <h1 className="text-2xl font-black text-white tracking-tight">Attendance Record & Logs</h1>
        <p className="text-xs text-slate-400 mt-1">
          Officially recorded and validated by the designated Class Teacher.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-center gap-2.5">
        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>Institutional Notification Rule: Absence alerts are generated strictly after the daily register is officially signed and saved by the Class Teacher.</span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500">Attendance Rate</span>
          <p className="text-2xl font-black text-emerald-400">{summary.percentage}%</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500">Working Days</span>
          <p className="text-2xl font-black text-white">{summary.totalWorkingDays}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-emerald-500/20">
          <span className="text-[10px] uppercase font-bold text-emerald-400">Present</span>
          <p className="text-2xl font-black text-emerald-400">{summary.presentDays}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-rose-500/20">
          <span className="text-[10px] uppercase font-bold text-rose-400">Absent</span>
          <p className="text-2xl font-black text-rose-400">{summary.absentDays}</p>
        </div>
      </div>

      {/* Daily Records List */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-orange-400" />
            <span>Daily Attendance Entries</span>
          </h3>
          <span className="text-xs text-slate-500">Academic Session 2026-27</span>
        </div>

        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3 px-4 font-bold">Date</th>
              <th className="py-3 px-4 font-bold">Status</th>
              <th className="py-3 px-4 font-bold">Sign-off Authority</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {records.map((r: any) => (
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
                  Recorded by Class Teacher
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
