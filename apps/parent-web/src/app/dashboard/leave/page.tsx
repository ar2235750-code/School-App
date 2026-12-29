'use client';

import React, { useState } from 'react';
import { Calendar, Send, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export default function ParentLeavePage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('Medical treatment / Doctor appointment');
  const [notes, setNotes] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    setIsSubmitted(true);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Top Banner */}
      <div className="pb-6 border-b border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Institutional Requests</span>
        <h1 className="text-2xl font-black text-white tracking-tight">Apply for Student Leave</h1>
        <p className="text-xs text-slate-400 mt-1">
          Submit formal leave requests directly to the designated Class Teacher (Mr. Raj Kumar).
        </p>
      </div>

      {isSubmitted && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>✓ Leave application submitted to Class Teacher for review. Once approved, the days will be marked as APPROVED_LEAVE in attendance.</span>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">End Date</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Reason for Absence</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="Medical treatment / Doctor appointment">Medical treatment / Doctor appointment</option>
              <option value="Family emergency / Bereavement">Family emergency / Bereavement</option>
              <option value="Unavoidable travel / Urgent family obligation">Unavoidable travel / Urgent family obligation</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Detailed Explanation / Doctor Notes</label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Provide context or medical certificate references for the Class Teacher..."
              className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-500">
              Only the authorized Class Teacher can approve this request.
            </span>
            <button
              type="submit"
              disabled={isSubmitted || !startDate || !endDate}
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-600/20 transition-all active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Submit Leave Application</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
