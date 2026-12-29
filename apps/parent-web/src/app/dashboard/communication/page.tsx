'use client';

import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ParentCommunicationPage() {
  const [selectedTeacher, setSelectedTeacher] = useState('Raj Kumar (Mathematics / Class Teacher)');
  const [reason, setReason] = useState('Academic Concern');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);

  const reasons = [
    'Attendance Concern',
    'Academic Concern',
    'Homework Question',
    'General Query',
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setIsSent(true);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Top Banner */}
      <div className="pb-6 border-b border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Controlled Communication</span>
        <h1 className="text-2xl font-black text-white tracking-tight">Parent-Teacher Inquiry</h1>
        <p className="text-xs text-slate-400 mt-1">
          Direct, structured inquiries to your child's teachers with categorized reasons.
        </p>
      </div>

      {isSent && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>✓ Inquiry message delivered to {selectedTeacher}! You will receive a notification when the teacher replies.</span>
        </div>
      )}

      <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <form onSubmit={handleSend} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Select Teacher</label>
            <select
              value={selectedTeacher}
              onChange={(e) => setSelectedTeacher(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              <option value="Raj Kumar (Mathematics / Class Teacher)">Mr. Raj Kumar — Mathematics & Class Teacher (10-A)</option>
              <option value="Neha Sharma (Physics & Chemistry)">Dr. Neha Sharma — Physics & Chemistry</option>
              <option value="Amit Singh (Computer Science)">Mr. Amit Singh — Computer Science & English</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Reason for Inquiry</label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              {reasons.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Your Message / Query</label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Please describe your question or concern clearly..."
              className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-500">
              Structured correspondence is recorded in institutional logs.
            </span>
            <button
              type="submit"
              disabled={isSent || !message.trim()}
              className="px-6 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-600/20 transition-all active:scale-95 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
