'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import {
  BookOpen,
  School,
  Lock,
  Mail,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function StudentLoginPage() {
  const router = useRouter();

  // Mode: 'login' | 'activate'
  const [mode, setMode] = useState<'login' | 'activate'>('login');

  // Login Form
  const [schoolCode, setSchoolCode] = useState('ABC');
  const [email, setEmail] = useState('rahul.kumar@student.abc.school');
  const [password, setPassword] = useState('Student@123');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Activation Form
  const [actStep, setActStep] = useState<1 | 2>(1);
  const [actSchoolCode, setActSchoolCode] = useState('ABC');
  const [actIdentifier, setActIdentifier] = useState('STU-2026-003'); // Rohan Sharma (pending activation)
  const [actCode, setActCode] = useState('ACT-ROH123');
  const [verifiedStudent, setVerifiedStudent] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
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

      if (data.user.role !== 'STUDENT') {
        setError('Unauthorized: This portal is exclusively for Students.');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('school_student_token', data.tokens.accessToken);
      localStorage.setItem('school_student_user', JSON.stringify(data.user));
      localStorage.setItem('school_student_profile', JSON.stringify(data.profile));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await apiRequest('/auth/activate/verify', {
        method: 'POST',
        body: JSON.stringify({
          schoolCode: actSchoolCode.trim(),
          identifier: actIdentifier.trim(),
          activationCode: actCode.trim(),
        }),
      });

      setVerifiedStudent(res);
      setActStep(2);
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please check your activation code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    try {
      const res = await apiRequest('/auth/activate/complete', {
        method: 'POST',
        body: JSON.stringify({
          schoolCode: actSchoolCode.trim(),
          identifier: actIdentifier.trim(),
          activationCode: actCode.trim(),
          newPassword,
        }),
      });

      setSuccessMsg(res.message);
      // Switch back to login with prefilled email
      setEmail(verifiedStudent.email);
      setPassword(newPassword);
      setSchoolCode(actSchoolCode);
      setMode('login');
      setActStep(1);
    } catch (err: any) {
      setError(err.message || 'Activation failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-white selection:bg-emerald-500">
      {/* Brand Hero Side */}
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-emerald-500/20 border border-emerald-400/30 rounded-2xl text-emerald-400 shadow-lg shadow-emerald-500/10">
              <BookOpen className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Student Learning Portal</span>
              <h1 className="text-2xl font-black tracking-tight text-white">Student App</h1>
            </div>
          </div>

          <div className="space-y-4 max-w-md my-8">
            <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Study, Track Attendance, & Join Live Google Meets
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Your personalized academic workspace. Access your timetable, submit homework, view teacher feedback, and join emergency online classes seamlessly.
            </p>
          </div>

          <div className="space-y-3 max-w-sm pt-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Real-time attendance percentage & subject results</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>One-click Google Meet live class joining</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Self-service student account activation with school-issued code</span>
            </div>
          </div>
        </div>

        <div className="pt-8 text-xs text-slate-500 border-t border-slate-800/80">
          Connected to Centralized NestJS Backend & PostgreSQL Database
        </div>
      </div>

      {/* Form Side */}
      <div className="md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-slate-950">
        <div className="w-full max-w-md space-y-6">
          {/* Mode Switcher */}
          <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-xl">
            <button
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
                mode === 'login' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setMode('activate');
                setError('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${
                mode === 'activate' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Activate Account
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {successMsg}
            </div>
          )}

          {/* MODE 1: LOGIN */}
          {mode === 'login' && (
            <>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white">Sign In to Student Portal</h2>
                <p className="text-xs text-slate-400 mt-1">Enter your active student login credentials.</p>
              </div>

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
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Student Email</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="email"
                      required
                      suppressHydrationWarning
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rahul.kumar@student.abc.school"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  suppressHydrationWarning
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-emerald-600/20"
                >
                  {isLoading ? 'Verifying...' : 'Sign In as Student'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-1.5 text-xs">
                <span className="font-semibold text-emerald-400">Pre-seeded Student Account:</span>
                <p className="text-slate-400">Student: <span className="text-white font-medium">Rahul Kumar (Class 10-A, Roll 1)</span></p>
                <p className="text-slate-400">Email: <span className="text-white font-mono">rahul.kumar@student.abc.school</span></p>
                <p className="text-slate-400">Password: <span className="text-white font-mono">Student@123</span></p>
              </div>
            </>
          )}

          {/* MODE 2: ACCOUNT ACTIVATION */}
          {mode === 'activate' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-emerald-400" />
                  Activate Student Account
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Newly registered students activate their account using their school-issued activation code and create their own password.
                </p>
              </div>

              {actStep === 1 && (
                <form onSubmit={handleVerifyActivation} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">School Code</label>
                    <input
                      type="text"
                      required
                      value={actSchoolCode}
                      onChange={(e) => setActSchoolCode(e.target.value.toUpperCase())}
                      placeholder="e.g. ABC"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                      Student ID or Registered Email
                    </label>
                    <input
                      type="text"
                      required
                      value={actIdentifier}
                      onChange={(e) => setActIdentifier(e.target.value)}
                      placeholder="e.g. STU-2026-003 or rohan.sharma@student.abc.school"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">
                      School Activation Code
                    </label>
                    <input
                      type="text"
                      required
                      value={actCode}
                      onChange={(e) => setActCode(e.target.value.toUpperCase())}
                      placeholder="e.g. ACT-ROH123"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm font-mono tracking-wider focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-lg shadow-emerald-600/20"
                  >
                    {isLoading ? 'Verifying Code...' : 'Verify Identity'}
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-xs text-slate-400 space-y-1">
                    <span className="font-semibold text-sky-400">Test Pending Student:</span>
                    <div>Name: Rohan Sharma | ID: STU-2026-003</div>
                    <div>Activation Code: <span className="font-mono text-white font-semibold">ACT-ROH123</span></div>
                  </div>
                </form>
              )}

              {actStep === 2 && verifiedStudent && (
                <form onSubmit={handleCompleteActivation} className="space-y-4">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs space-y-1">
                    <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      Identity Verified
                    </div>
                    <div className="text-white font-medium">{verifiedStudent.studentName}</div>
                    <div className="text-slate-400 font-mono text-[11px]">
                      {verifiedStudent.studentIdCode} ({verifiedStudent.className} - {verifiedStudent.sectionName})
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Create Secure Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Confirm Password</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-lg shadow-emerald-600/20"
                  >
                    {isLoading ? 'Activating Account...' : 'Complete Activation & Sign In'}
                    <ShieldCheck className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
