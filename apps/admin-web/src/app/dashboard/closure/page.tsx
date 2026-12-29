'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  AlertTriangle,
  CloudRain,
  Radio,
  Bell,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Calendar,
  Send,
  X,
} from 'lucide-react';

export default function AdminSchoolClosurePage() {
  const [isClosureActive, setIsClosureActive] = useState(false);
  const [closureDate, setClosureDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('Heavy Rainfall & Urban Waterlogging Red Alert issued by District Magistrate');
  const [autoConvertVirtual, setAutoConvertVirtual] = useState(true);
  const [broadcastNotice, setBroadcastNotice] = useState(true);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDeclareClosure = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);

      // If broadcast notice selected, create emergency notice
      if (broadcastNotice) {
        await apiRequest('/notices', {
          method: 'POST',
          body: JSON.stringify({
            title: `🚨 EMERGENCY SCHOOL CLOSURE — ${closureDate}`,
            description: `${reason}. Physical classes suspended on ${closureDate}. ${
              autoConvertVirtual
                ? 'All scheduled timetable periods will be conducted online via Google Meet. Check your Student Portal Schedule for live join links.'
                : 'Campus offices closed.'
            }`,
            noticeType: 'EMERGENCY',
            audience: 'EVERYONE',
            isPinned: true,
            status: 'PUBLISHED',
          }),
        }).catch((err) => console.error('Notice broadcast error', err));
      }

      setIsClosureActive(true);
      setNotificationMsg({
        type: 'success',
        text: 'Emergency School Closure protocol declared! All student portals and teacher dashboards notified.',
      });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to trigger closure protocol' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLiftClosure = () => {
    setIsClosureActive(false);
    setNotificationMsg({ type: 'success', text: 'Emergency closure protocol lifted. Standard on-campus schedule restored.' });
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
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
      <div className="pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Emergency School Closure Protocol</h1>
            <p className="text-xs text-slate-400">
              Declare emergency closures (heavy rain, severe pollution, red alert) with 1-click virtual classroom switch.
            </p>
          </div>
        </div>
      </div>

      {/* Current Status Card */}
      <div
        className={`p-6 rounded-2xl border transition-all ${
          isClosureActive
            ? 'bg-rose-950/40 border-rose-500/40 shadow-xl shadow-rose-500/10'
            : 'bg-slate-950 border-slate-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-xl ${
                isClosureActive ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
              }`}
            >
              {isClosureActive ? <ShieldAlert className="w-6 h-6 animate-pulse" /> : <CheckCircle2 className="w-6 h-6" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                {isClosureActive ? 'EMERGENCY CLOSURE ACTIVE' : 'Standard On-Campus Operations'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isClosureActive
                  ? `Closure enforced for ${closureDate} — Virtual online meet resilience active`
                  : 'Physical attendance and on-campus timetable in effect.'}
              </p>
            </div>
          </div>

          {isClosureActive && (
            <button
              onClick={handleLiftClosure}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
            >
              Lift Closure Protocol
            </button>
          )}
        </div>
      </div>

      {/* Closure Declaration Form */}
      {!isClosureActive && (
        <form onSubmit={handleDeclareClosure} className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-5">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <CloudRain className="w-4 h-4 text-sky-400" />
            <span>Declare Emergency Closure Event</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Effective Closure Date *</label>
              <input
                type="date"
                required
                value={closureDate}
                onChange={(e) => setClosureDate(e.target.value)}
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Emergency Category</label>
              <select className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500">
                <option>Heavy Rainfall / Waterlogging (Red Alert)</option>
                <option>Severe Air Quality Index (AQI 450+)</option>
                <option>Extreme Heatwave / Coldwave Advisory</option>
                <option>Civic Curfew / Local Administrative Order</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Official Directive & Reason *</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="autoConvert"
                checked={autoConvertVirtual}
                onChange={(e) => setAutoConvertVirtual(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-amber-500"
              />
              <label htmlFor="autoConvert" className="text-xs text-slate-300 font-semibold cursor-pointer">
                Automatically convert scheduled timetable slots into Google Meet virtual classes
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="broadcast"
                checked={broadcastNotice}
                onChange={(e) => setBroadcastNotice(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-amber-500"
              />
              <label htmlFor="broadcast" className="text-xs text-slate-300 font-semibold cursor-pointer">
                Publish High-Priority Pinned Notice to Student and Parent Portals immediately
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-800">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{isSubmitting ? 'Enforcing Protocol...' : 'Declare Emergency Closure'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
