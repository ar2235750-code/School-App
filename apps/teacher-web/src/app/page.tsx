'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { GraduationCap, School, Lock, Mail, ArrowRight, CheckCircle2, Video } from 'lucide-react';

export default function TeacherLoginPage() {
  const router = useRouter();
  const [schoolCode, setSchoolCode] = useState('ABC');
  const [email, setEmail] = useState('raj.kumar@abc.school');
  const [password, setPassword] = useState('Teacher@123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          schoolCode: schoolCode.trim(),
          email: email.trim(),
          password,
        }),
      });

      if (data.user.role !== 'TEACHER') {
        setError('Unauthorized: This portal is exclusively for School Teachers.');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('school_teacher_token', data.tokens.accessToken);
      localStorage.setItem('school_teacher_user', JSON.stringify(data.user));
      localStorage.setItem('school_teacher_profile', JSON.stringify(data.profile));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-white selection:bg-purple-500">
      {/* Brand Hero Side */}
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-purple-500/20 border border-purple-400/30 rounded-2xl text-purple-400 shadow-lg shadow-purple-500/10">
              <GraduationCap className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Educator Workspace</span>
              <h1 className="text-2xl font-black tracking-tight text-white">Teacher Portal</h1>
            </div>
          </div>

          <div className="space-y-4 max-w-md my-8">
            <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Classroom Excellence & Instant Live Sessions
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Designed specifically for Subject Teachers and Class Teachers. Take attendance, post homework, and launch Google Meet classes when weather or school closure strikes.
            </p>
          </div>

          <div className="space-y-3 max-w-sm pt-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Dedicated Class Teacher daily attendance module</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Timetable-to-Live Class conversion with Google Meet</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Direct student evaluation & controlled parent inquiry replies</span>
            </div>
          </div>
        </div>

        <div className="pt-8 text-xs text-slate-500 border-t border-slate-800/80">
          Connected to Centralized NestJS Backend & PostgreSQL Database
        </div>
      </div>

      {/* Login Form Side */}
      <div className="md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-slate-950">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Sign In to Teacher Portal</h2>
            <p className="text-xs text-slate-400 mt-1">
              Access your schedule, assigned classes, and class teacher tools.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4" suppressHydrationWarning>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">School Code</label>
              <div className="relative">
                <School className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="text"
                  required
                  suppressHydrationWarning
                  value={schoolCode}
                  onChange={(e) => setSchoolCode(e.target.value.toUpperCase())}
                  placeholder="e.g. ABC"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Teacher Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="email"
                  required
                  suppressHydrationWarning
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="raj.kumar@abc.school"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="password"
                  required
                  suppressHydrationWarning
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              suppressHydrationWarning
              className="w-full mt-2 py-3 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-purple-600/20"
            >
              {isLoading ? 'Authenticating...' : 'Sign In as Teacher'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-1.5 text-xs">
            <span className="font-semibold text-purple-400">Pre-seeded Teacher Account:</span>
            <p className="text-slate-400">Teacher: <span className="text-white font-medium">Raj Kumar</span></p>
            <p className="text-slate-400">Role: <span className="text-emerald-400 font-medium">Math Teacher + Class Teacher of 10-A</span></p>
            <p className="text-slate-400">Email: <span className="text-white font-mono">raj.kumar@abc.school</span></p>
            <p className="text-slate-400">Password: <span className="text-white font-mono">Teacher@123</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
