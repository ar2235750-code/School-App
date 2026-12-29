'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Users,
  GraduationCap,
  Layers,
  CheckCircle,
  AlertTriangle,
  Radio,
  Bell,
  PlusCircle,
  Megaphone,
  Award,
  Video,
  Calendar,
  BookOpen,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    attendanceRate: 98.4,
    liveClassesCount: 0,
    pendingLeavesCount: 0,
    noticesCount: 0,
    examsCount: 0,
    schoolClosureActive: false,
  });
  const [teachers, setTeachers] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [recentNotices, setRecentNotices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [teachersData, classesData, studentsData, noticesData, liveData, leaveData, asmData] = await Promise.all([
          apiRequest('/teachers').catch(() => []),
          apiRequest('/classes').catch(() => []),
          apiRequest('/students').catch(() => []),
          apiRequest('/notices').catch(() => []),
          apiRequest('/live-classes').catch(() => []),
          apiRequest('/leave-requests').catch(() => []),
          apiRequest('/assessments').catch(() => []),
        ]);

        setTeachers(teachersData);
        setClasses(classesData);
        setRecentNotices(noticesData.slice(0, 3));
        setStats({
          totalStudents: studentsData.length,
          totalTeachers: teachersData.length,
          totalClasses: classesData.length,
          attendanceRate: 98.4,
          liveClassesCount: liveData.filter((c: any) => c.status === 'LIVE' || c.status === 'SCHEDULED').length,
          pendingLeavesCount: leaveData.filter((r: any) => r.status === 'PENDING').length,
          noticesCount: noticesData.length,
          examsCount: asmData.length,
          schoolClosureActive: false,
        });
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }

    loadDashboardData();
  }, []);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner / Welcome */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Governance Console</span>
          <h1 className="text-2xl font-black text-white tracking-tight">Institutional Overview</h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time multi-tenant monitoring across classes, faculty, student attendance, and live sessions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/dashboard/closure"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 text-xs font-bold transition-all"
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Emergency School Closure</span>
          </a>
        </div>
      </div>

      {/* Primary KPI Grid (Section 9) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Students */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Students</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{stats.totalStudents}</span>
            <span className="text-xs font-semibold text-emerald-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> Enrolled
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Across 4 Class Sections</p>
        </div>

        {/* Total Teachers */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Teachers</span>
            <div className="p-2.5 rounded-xl bg-sky-500/10 text-sky-400">
              <GraduationCap className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{stats.totalTeachers}</span>
            <span className="text-xs font-semibold text-sky-400">Faculty</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Dual-responsibility assigned</p>
        </div>

        {/* Total Classes */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Classes</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{stats.totalClasses}</span>
            <span className="text-xs font-semibold text-indigo-400">Grades 9 & 10</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Sections 9-A, 9-B, 10-A, 10-B</p>
        </div>

        {/* Today's Attendance */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800/80 hover:border-slate-700 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Today's Attendance</span>
            <div className="p-2.5 rounded-xl bg-teal-500/10 text-teal-400">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-white tracking-tight">{stats.attendanceRate}%</span>
            <span className="text-xs font-semibold text-teal-400">Present</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1">Rahul Kumar marked PRESENT</p>
        </div>
      </div>

      {/* Grid: Teachers & Class Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Faculty & Roles */}
        <div className="lg:col-span-2 p-6 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-base font-bold text-white">Active Teachers & Responsibilities</h2>
              <p className="text-xs text-slate-400">Faculty holding Subject Teacher & Class Teacher duties</p>
            </div>
            <a
              href="/dashboard/teachers"
              className="text-xs text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
            >
              Manage Teachers <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="space-y-3">
            {teachers.map((t) => {
              const isClassTeacher = t.classTeacherAssignments && t.classTeacherAssignments.length > 0;
              const ctSections = t.classTeacherAssignments?.map((a: any) => `${a.class.name}-${a.section.name}`).join(', ');

              return (
                <div
                  key={t.id}
                  className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center font-bold text-sm">
                      {t.user.firstName[0]}{t.user.lastName[0]}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white flex items-center gap-2">
                        {t.user.firstName} {t.user.lastName}
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                          {t.teacherIdCode}
                        </span>
                      </h4>
                      <p className="text-xs text-slate-400">{t.department} • {t.qualification}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {isClassTeacher && (
                      <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
                        ★ Class Teacher: {ctSections}
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium">
                      {t.subjectAssignments?.length || 0} Subject Classes
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Institutional Actions */}
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-base font-bold text-white">Administrative Actions</h2>
            <div className="space-y-2">
              <a
                href="/dashboard/notices"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white transition-all"
              >
                <span className="flex items-center gap-2">
                  <Megaphone className="w-3.5 h-3.5 text-sky-400" />
                  <span>Broadcast Official Notice ({stats.noticesCount})</span>
                </span>
                <PlusCircle className="w-4 h-4 text-sky-400" />
              </a>

              <a
                href="/dashboard/exams"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white transition-all"
              >
                <span className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>Schedule Exam & Publish Results</span>
                </span>
                <PlusCircle className="w-4 h-4 text-amber-400" />
              </a>

              <a
                href="/dashboard/academics"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white transition-all"
              >
                <span className="flex items-center gap-2">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Academics, Homework & Materials</span>
                </span>
                <PlusCircle className="w-4 h-4 text-indigo-400" />
              </a>

              <a
                href="/dashboard/live-classes"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white transition-all"
              >
                <span className="flex items-center gap-2">
                  <Video className="w-3.5 h-3.5 text-rose-400" />
                  <span>Live Virtual Classes ({stats.liveClassesCount} active)</span>
                </span>
                <Radio className="w-3.5 h-3.5 text-rose-400" />
              </a>

              <a
                href="/dashboard/leave-requests"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-200 hover:text-white transition-all"
              >
                <span className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Review Leave Requests ({stats.pendingLeavesCount} pending)</span>
                </span>
                <PlusCircle className="w-4 h-4 text-emerald-400" />
              </a>

              <a
                href="/dashboard/closure"
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-all"
              >
                <span>Emergency School Closure</span>
                <AlertTriangle className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-sky-950/40 border border-sky-800/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-sky-400">
              <Radio className="w-4 h-4 animate-pulse text-rose-500" />
              <span>Emergency Online Resilience</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              When heavy rain or emergency closure occurs, teachers can immediately convert timetable slots to Google Meet sessions with automatic student notifications.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Official Circulars Banner */}
      {recentNotices.length > 0 && (
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-sky-400" />
              <span>Recent Official Announcements & Circulars</span>
            </h2>
            <a href="/dashboard/notices" className="text-xs text-sky-400 hover:underline font-semibold">
              View All Notices
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {recentNotices.map((n) => (
              <div key={n.id} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-sky-400 px-2 py-0.5 rounded bg-sky-500/10 border border-sky-500/20">
                    {n.noticeType}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(n.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-white line-clamp-1">{n.title}</h4>
                <p className="text-[11px] text-slate-400 line-clamp-2">{n.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
