'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  HeartHandshake,
  CheckCircle,
  BookOpen,
  Award,
  Video,
  ArrowRight,
  Clock,
  Calendar,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';

export default function ParentDashboardPage() {
  const [profile, setParentProfile] = useState<any>(null);
  const [attendance, setAttendance] = useState<any>(null);
  const [activeChild, setActiveChild] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const parentProf = await apiRequest('/parents/me');
        setParentProfile(parentProf);

        const savedChildId = localStorage.getItem('school_parent_selected_child');
        const childLink = parentProf.children?.find((c: any) => c.student.id === savedChildId) || parentProf.children?.[0];

        if (childLink) {
          setActiveChild(childLink.student);
          const att = await apiRequest(`/attendance/student/${childLink.student.id}`);
          setAttendance(att);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  const overallPercentage = attendance?.summary?.percentage ?? 100;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Monitoring Dashboard</span>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Child Overview: {activeChild?.user ? `${activeChild.user.firstName} ${activeChild.user.lastName}` : 'Rahul Kumar'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Grade: {activeChild?.class?.name} - Section {activeChild?.section?.name} • Roll: {activeChild?.rollNumber} • Class Teacher: Mr. Raj Kumar
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/dashboard/communication"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold shadow-lg shadow-orange-600/20 transition-all active:scale-95"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Inquire with Teacher</span>
          </a>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Percentage */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Attendance Rate</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{overallPercentage}%</span>
            <span className="text-xs font-semibold text-emerald-400">Present</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Verified & signed by Class Teacher</p>
        </div>

        {/* Academic Marks */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Academic Average</span>
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">88.5%</span>
            <span className="text-xs font-semibold text-sky-400">Grade A</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Consistently above class average</p>
        </div>

        {/* Homework Tasks */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Homework Status</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-black text-white tracking-tight">1 Active</span>
            <span className="text-xs font-semibold text-amber-400">Due 19-Oct</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Mathematics Ex 4.2</p>
        </div>

        {/* Live Classes Access */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Online Classroom</span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
              <Video className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-black text-white tracking-tight">Google Meet</span>
            <span className="text-xs font-semibold text-emerald-400">Resilient</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Active during weather closures</p>
        </div>
      </div>

      {/* Homework Monitoring List (Section 37) */}
      <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">Homework & Tasks Tracker</h3>
            <p className="text-xs text-slate-400">Monitor deadlines, submission status, and teacher remarks (read-only monitoring)</p>
          </div>
        </div>

        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-orange-400">Mathematics</span>
                <span className="text-xs text-slate-500">• Due: 19-Oct-2026</span>
              </div>
              <h4 className="text-sm font-bold text-white">Quadratic Equations Exercise 4.2</h4>
              <p className="text-xs text-slate-400">Teacher: Mr. Raj Kumar</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold">
              Submitted ✓
            </span>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-sky-400">Physics</span>
                <span className="text-xs text-slate-500">• Due: 20-Oct-2026</span>
              </div>
              <h4 className="text-sm font-bold text-white">Light Reflection Lab Report</h4>
              <p className="text-xs text-slate-400">Teacher: Dr. Neha Sharma</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-bold">
              Pending ⚠
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
