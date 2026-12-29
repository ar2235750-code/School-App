'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Clock,
  CheckCircle,
  BookOpen,
  Video,
  Award,
  ArrowRight,
  TrendingUp,
  Radio,
  FileText,
  AlertTriangle,
} from 'lucide-react';

export default function StudentDashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [attendance, setAttendance] = useState<any>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [homework, setHomework] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [profData, attData, schedData] = await Promise.all([
          apiRequest('/students/me').catch(() => null),
          apiRequest('/attendance/my-attendance').catch(() => null),
          apiRequest('/timetable/my-student-schedule').catch(() => []),
        ]);

        setProfile(profData);
        setAttendance(attData);
        setSchedule(schedData);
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
      {/* Top Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Student Portal</span>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Hi, {profile?.user ? `${profile.user.firstName} ${profile.user.lastName}` : 'Rahul'}! 👋
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {profile?.class?.name} - Section {profile?.section?.name} • Roll Number: {profile?.rollNumber} • ID: {profile?.studentIdCode}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/dashboard/homework"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
          >
            <BookOpen className="w-4 h-4" />
            <span>Submit Homework</span>
          </a>
        </div>
      </div>

      {/* Live Class Emergency / Resilient Hero (Section 44) */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/70 via-slate-900 to-slate-900 border border-emerald-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-black uppercase tracking-wider flex items-center gap-1">
              <Radio className="w-3 h-3 animate-ping" /> Live Google Meet Available
            </span>
            <span className="text-xs text-slate-400">Host: Mr. Raj Kumar (Mathematics)</span>
          </div>

          <h2 className="text-2xl font-black text-white">Mathematics • Chapter 4: Quadratic Equations</h2>
          <p className="text-xs text-slate-300">
            School closure online session. Interactive problem solving exercise 4.2.
          </p>
        </div>

        <a
          href="https://meet.google.com/abc-demo-live"
          target="_blank"
          rel="noopener noreferrer"
          className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-emerald-500/25 transition-all active:scale-95 shrink-0"
        >
          <Video className="w-4 h-4" />
          <span>JOIN CLASS ON GOOGLE MEET</span>
        </a>
      </div>

      {/* Primary KPI Grid */}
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
            <span className="text-xs font-semibold text-emerald-400">In Good Standing</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Marked PRESENT today by Mr. Raj Kumar</p>
        </div>

        {/* Academic Average */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Average Marks</span>
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">88.5%</span>
            <span className="text-xs font-semibold text-sky-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> Grade A
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across Mathematics, Physics, CS</p>
        </div>

        {/* Pending Homework */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Homework</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <BookOpen className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">1</span>
            <span className="text-xs font-semibold text-amber-400">Due in 2 days</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Mathematics Exercise 4.2</p>
        </div>

        {/* Next Class */}
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Next Period</span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-black text-white tracking-tight">09:00 AM</span>
            <span className="text-xs font-semibold text-purple-400">Room 201</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Mathematics (Mr. Raj Kumar)</p>
        </div>
      </div>

      {/* Grid: Schedule & Homework Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">Class Timetable (10-A)</h3>
              <p className="text-xs text-slate-400">Centralized academic schedule for your grade</p>
            </div>
            <a href="/dashboard/schedule" className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-2.5">
            <div className="p-4 rounded-xl bg-slate-950 border border-emerald-500/30 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1.5 rounded-lg border border-emerald-900">
                  09:00 - 09:50
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">Mathematics</h4>
                  <p className="text-xs text-slate-400">Teacher: Mr. Raj Kumar • Room 201</p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold">
                Class 1
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800">
                  10:00 - 10:50
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">Physics</h4>
                  <p className="text-xs text-slate-400">Teacher: Dr. Neha Sharma • Room 201</p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 font-medium">
                Class 2
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800">
                  11:00 - 11:50
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">Computer Science</h4>
                  <p className="text-xs text-slate-400">Teacher: Mr. Amit Singh • Computer Lab</p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 font-medium">
                Class 3
              </span>
            </div>
          </div>
        </div>

        {/* Pending Homework Panel */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-base font-bold text-white">Active Tasks</h3>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400">Mathematics</span>
                <span className="text-[10px] text-amber-400 font-semibold">Due in 2 days</span>
              </div>
              <h4 className="text-xs font-bold text-white">Quadratic Equations Exercise 4.2</h4>
              <p className="text-[11px] text-slate-400">
                Solve questions 1 to 10 from NCERT Chapter 4 on Quadratic Equations.
              </p>
              <a
                href="/dashboard/homework"
                className="mt-2 block w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-center text-xs font-bold transition-all"
              >
                Upload & Submit
              </a>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
            Parent Monitoring: Your mother Sunita Kumar has access to track your attendance and submitted work.
          </div>
        </div>
      </div>
    </div>
  );
}
