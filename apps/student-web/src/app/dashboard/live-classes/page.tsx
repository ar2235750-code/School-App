'use client';

import React from 'react';
import { Video, Calendar, Clock, Radio, CheckCircle, ExternalLink, ShieldAlert } from 'lucide-react';

export default function StudentLiveClassesPage() {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="pb-6 border-b border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Emergency Learning Hub</span>
        <h1 className="text-2xl font-black text-white tracking-tight">Live Online Classrooms</h1>
        <p className="text-xs text-slate-400 mt-1">
          Direct Google Meet integration for seamless academic continuity during weather disruptions and school closures.
        </p>
      </div>

      {/* Emergency Notice */}
      <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-300">
        <ShieldAlert className="w-5 h-5 shrink-0 text-amber-400 mt-0.5" />
        <div>
          <span className="font-bold">Heavy Rain Contingency Active:</span> In-person classes are suspended as per Institutional Emergency Notice. All periods are conducted via Google Meet live sessions.
        </div>
      </div>

      {/* Active Live Class Card */}
      <div className="p-6 rounded-3xl bg-slate-950 border border-emerald-500/40 space-y-4 shadow-xl">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 border border-rose-500/30 text-rose-400 text-xs font-black uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> LIVE NOW
            </span>
            <h2 className="text-2xl font-black text-white pt-2">Mathematics • Quadratic Equations (Ex 4.2)</h2>
            <p className="text-xs text-slate-400">Host: Mr. Raj Kumar • Class 10-A</p>
          </div>

          <div className="text-right text-xs">
            <span className="text-slate-400 block font-medium">Period 1</span>
            <span className="text-emerald-400 font-mono font-bold">10:00 AM – 10:50 AM</span>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">
          Join the interactive session covering roots of quadratic equations, formula derivation, and homework questions. Keep your notebook and textbook ready.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80">
          <span className="text-xs text-slate-400 font-mono">
            Platform: Google Meet • Room ID: abc-live-10a
          </span>

          <a
            href="https://meet.google.com/abc-demo-live"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-8 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
          >
            <Video className="w-4 h-4" />
            <span>JOIN GOOGLE MEET</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
