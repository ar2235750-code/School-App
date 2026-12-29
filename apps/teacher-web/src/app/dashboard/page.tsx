'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Clock,
  Layers,
  CheckSquare,
  BookOpen,
  Video,
  ArrowRight,
  Calendar,
  Sparkles,
  Award,
  AlertCircle,
} from 'lucide-react';

export default function TeacherDashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadTeacherData() {
      try {
        const [profData, schedData] = await Promise.all([
          apiRequest('/teachers/me').catch(() => null),
          apiRequest('/timetable/my-schedule').catch(() => []),
        ]);
        setProfile(profData);
        setSchedule(schedData);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }

    loadTeacherData();
  }, []);

  const isClassTeacher = profile?.classTeacherAssignments && profile.classTeacherAssignments.length > 0;
  const assignedClass = profile?.classTeacherAssignments?.[0];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner / Educator Greeting */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Educator Workspace</span>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Welcome, {profile?.user ? `${profile.user.firstName} ${profile.user.lastName}` : 'Teacher'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Department: {profile?.department || 'Mathematics'} • Experience: {profile?.experienceYears || 10} Years
          </p>
        </div>

        {isClassTeacher && (
          <div className="flex items-center gap-3">
            <a
              href="/dashboard/attendance"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/20 transition-all active:scale-95"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Take Daily Attendance ({assignedClass?.class.name}-{assignedClass?.section.name})</span>
            </a>
          </div>
        )}
      </div>

      {/* Hero: Next Class Priority Card (Section 15) */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-purple-900/60 via-slate-900 to-slate-900 border border-purple-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-500/30 text-purple-300 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Next Scheduled Class
            </span>
            <span className="text-xs text-slate-400">Today, 09:00 AM – 09:50 AM</span>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white">Mathematics • Class 10-A</h2>
            <p className="text-xs text-slate-300 mt-1">Room 201 • Quadratic Equations & Polynomials</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/dashboard/attendance"
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold transition-all border border-slate-700 flex items-center gap-2"
          >
            <CheckSquare className="w-4 h-4 text-emerald-400" />
            <span>Mark Attendance</span>
          </a>

          <a
            href="/dashboard/live-classes"
            className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-lg shadow-purple-600/30 flex items-center gap-2"
          >
            <Video className="w-4 h-4 text-white" />
            <span>Start Live Google Meet</span>
          </a>
        </div>
      </div>

      {/* Grid: Schedule & Class Teacher Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-bold text-white">Today's Class Schedule</h3>
              <p className="text-xs text-slate-400">Automatically synchronized with Central Timetable</p>
            </div>
            <a href="/dashboard/schedule" className="text-xs text-purple-400 font-semibold flex items-center gap-1">
              Full Week <ArrowRight className="w-3 h-3" />
            </a>
          </div>

          <div className="space-y-2.5">
            <div className="p-4 rounded-xl bg-slate-950 border border-purple-500/30 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono font-bold text-purple-400 bg-purple-950/60 px-2.5 py-1.5 rounded-lg border border-purple-900">
                  09:00 - 09:50
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">Class 10-A • Mathematics</h4>
                  <p className="text-xs text-slate-400">Room 201 • 42 Enrolled Students</p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold">
                Upcoming
              </span>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono font-bold text-slate-400 bg-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-800">
                  11:00 - 11:50
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">Class 9-A • Mathematics</h4>
                  <p className="text-xs text-slate-400">Room 102 • 38 Enrolled Students</p>
                </div>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-400 font-medium">
                Scheduled
              </span>
            </div>
          </div>
        </div>

        {/* Class Teacher Duties Panel */}
        <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-400" />
              <h3 className="text-base font-bold text-white">Class Teacher Status</h3>
            </div>

            {isClassTeacher ? (
              <div className="p-4 rounded-xl bg-purple-950/40 border border-purple-800/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-300">Designated Section:</span>
                  <span className="text-xs font-bold text-white bg-purple-900 px-2 py-0.5 rounded-md">
                    {assignedClass.class.name} - {assignedClass.section.name}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  You are the authorized Class Teacher. You have full authority to mark daily attendance, review parental leave requests, and broadcast class announcements.
                </p>
                <a
                  href="/dashboard/attendance"
                  className="mt-2 block w-full py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-center text-xs font-bold transition-all"
                >
                  Open Attendance Register
                </a>
              </div>
            ) : (
              <p className="text-xs text-slate-400">You are currently assigned as Subject Teacher.</p>
            )}

            <div className="space-y-2 pt-2">
              <a
                href="/dashboard/homework"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 hover:text-white transition-all"
              >
                <span>Create Homework</span>
                <BookOpen className="w-4 h-4 text-purple-400" />
              </a>

              <a
                href="/dashboard/live-classes"
                className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-purple-300 hover:text-purple-200 transition-all"
              >
                <span>Launch Google Meet Live Class</span>
                <Video className="w-4 h-4 text-purple-400" />
              </a>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
            Emergency School Closure: Online classes automatically notify all students and parents.
          </div>
        </div>
      </div>
    </div>
  );
}
