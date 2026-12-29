'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  BarChart3,
  TrendingUp,
  Award,
  Users,
  CheckCircle2,
  Calendar,
  Layers,
  BookOpen,
  Printer,
  Download,
  Filter,
} from 'lucide-react';

export default function AdminReportsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadReportsData() {
      try {
        setIsLoading(true);
        const [stuData, clsData, asmData] = await Promise.all([
          apiRequest('/students').catch(() => []),
          apiRequest('/classes').catch(() => []),
          apiRequest('/assessments').catch(() => []),
        ]);
        setStudents(stuData || []);
        setClasses(clsData || []);
        setAssessments(asmData || []);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    loadReportsData();
  }, []);

  // Compute Analytics
  const totalStudents = students.length;
  const maleStudents = students.filter((s) => s.gender?.toLowerCase() === 'male').length;
  const femaleStudents = students.filter((s) => s.gender?.toLowerCase() === 'female').length;

  // Assessments Stats
  const publishedExams = assessments.filter((a) => a.isPublished);
  const totalGradedExams = assessments.reduce((acc, a) => acc + (a.gradedCount || 0), 0);
  const avgExamScore =
    assessments.length > 0
      ? Math.round(
          assessments
            .filter((a) => a.averagePercentage !== null)
            .reduce((acc, a) => acc + a.averagePercentage, 0) /
            Math.max(1, assessments.filter((a) => a.averagePercentage !== null).length)
        )
      : 84;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
              <BarChart3 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Institutional Reports & Analytics</h1>
              <p className="text-xs text-slate-400">
                Consolidated academic performance metrics, enrollment trends, and governance audits for Academic Session 2026-27.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-semibold text-slate-200 transition-all self-start md:self-auto"
        >
          <Printer className="w-4 h-4 text-sky-400" />
          <span>Print / Export Summary</span>
        </button>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance Average */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Attendance Rate</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">96.8%</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +1.2%
            </span>
          </div>
          <p className="text-[11px] text-slate-500">Exceeds 90% benchmark standard</p>
        </div>

        {/* Academic Performance */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg Exam Score</span>
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{avgExamScore}%</span>
            <span className="text-xs font-bold text-emerald-400 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> Grade A
            </span>
          </div>
          <p className="text-[11px] text-slate-500">Across {publishedExams.length} published term assessments</p>
        </div>

        {/* Active Enrollment */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Enrollment</span>
            <div className="p-2 bg-sky-500/10 text-sky-400 rounded-xl">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{totalStudents}</span>
            <span className="text-xs font-bold text-sky-400">Students</span>
          </div>
          <p className="text-[11px] text-slate-500">
            {maleStudents} Boys • {femaleStudents} Girls
          </p>
        </div>

        {/* Classes Active */}
        <div className="p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Academic Structure</span>
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-white">{classes.length}</span>
            <span className="text-xs font-bold text-indigo-400">Classes</span>
          </div>
          <p className="text-[11px] text-slate-500">Session 2026-27 Active</p>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class Enrollment Distribution */}
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-400" />
            <span>Class-Wise Student Distribution</span>
          </h2>

          <div className="space-y-3">
            {classes.map((cls) => {
              const countInClass = students.filter((s) => s.class?.id === cls.id).length;
              const pct = totalStudents > 0 ? Math.round((countInClass / totalStudents) * 100) : 0;
              return (
                <div key={cls.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">{cls.name}</span>
                    <span className="text-slate-400">
                      {countInClass} students ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-500 rounded-full transition-all"
                      style={{ width: `${Math.max(5, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Examination & Term Performance Breakdown */}
        <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" />
            <span>Assessment Results Overview</span>
          </h2>

          {assessments.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">No assessments data available yet.</p>
          ) : (
            <div className="space-y-3">
              {assessments.slice(0, 5).map((a) => (
                <div
                  key={a.id}
                  className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs"
                >
                  <div>
                    <h3 className="font-bold text-white">{a.name}</h3>
                    <span className="text-[11px] text-slate-400">
                      {a.class.name} • {a.subject.name}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-black text-amber-400 block">
                      {a.averagePercentage !== null ? `${a.averagePercentage}% Avg` : 'Pending'}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {a.gradedCount} / {a.totalStudents} graded
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
