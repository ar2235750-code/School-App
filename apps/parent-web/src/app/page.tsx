'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { HeartHandshake, School, Lock, Mail, ArrowRight, CheckCircle2, UserPlus } from 'lucide-react';

export default function ParentLoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  // Login form
  const [schoolCode, setSchoolCode] = useState('ABC');
  const [email, setEmail] = useState('sunita.kumar@gmail.com');
  const [password, setPassword] = useState('Parent@123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Registration form (Section 34)
  const [regStep, setRegStep] = useState<1 | 2>(1);
  const [regData, setRegData] = useState({
    schoolCode: 'ABC',
    studentIdCode: 'STU-2026-001',
    phone: '+91-9876530001',
    otp: '123456',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    relationship: 'Mother',
  });
  const [verifiedStudent, setVerifiedStudent] = useState<any>(null);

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

      if (data.user.role !== 'PARENT') {
        setError('Unauthorized: This portal is exclusively for Parents / Guardians.');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('school_parent_token', data.tokens.accessToken);
      localStorage.setItem('school_parent_user', JSON.stringify(data.user));
      localStorage.setItem('school_parent_profile', JSON.stringify(data.profile));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const res = await apiRequest('/auth/parent/verify', {
        method: 'POST',
        body: JSON.stringify({
          schoolCode: regData.schoolCode,
          studentIdCode: regData.studentIdCode,
          phone: regData.phone,
        }),
      });
      setVerifiedStudent(res.student);
      setRegStep(2);
    } catch (err: any) {
      setError(err.message || 'Failed to verify student details.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const data = await apiRequest('/auth/parent/register', {
        method: 'POST',
        body: JSON.stringify(regData),
      });
      localStorage.setItem('school_parent_token', data.tokens.accessToken);
      localStorage.setItem('school_parent_user', JSON.stringify(data.user));
      localStorage.setItem('school_parent_profile', JSON.stringify(data.profile));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-950 text-white selection:bg-orange-500">
      {/* Brand Hero Side */}
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-orange-950">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-orange-500/20 border border-orange-400/30 rounded-2xl text-orange-400 shadow-lg shadow-orange-500/10">
              <HeartHandshake className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-orange-400">Parent & Guardian Portal</span>
              <h1 className="text-2xl font-black tracking-tight text-white">Parent App</h1>
            </div>
          </div>

          <div className="space-y-4 max-w-md my-8">
            <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Monitor Attendance, Academics & Leave Requests
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Real-time parental oversight with multi-child switching. Track daily attendance after official submission, view teacher feedback, and communicate through controlled queries.
            </p>
          </div>

          <div className="space-y-3 max-w-sm pt-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Multi-child switcher for siblings across classes (10-A & 9-A)</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Verified student ID + guardian phone registration with OTP</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Accurate notifications only after attendance is officially saved</span>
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
          <div className="flex p-1 bg-slate-900 border border-slate-800 rounded-xl">
            <button
              onClick={() => { setActiveTab('LOGIN'); setError(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'LOGIN' ? 'bg-orange-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setActiveTab('REGISTER'); setError(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === 'REGISTER' ? 'bg-orange-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              Register with Student ID
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
              {error}
            </div>
          )}

          {activeTab === 'LOGIN' ? (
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
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Parent Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    suppressHydrationWarning
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sunita.kumar@gmail.com"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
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
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                suppressHydrationWarning
                className="w-full mt-2 py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-orange-600/20"
              >
                {isLoading ? 'Authenticating...' : 'Sign In as Parent'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="p-4 rounded-xl border border-slate-800/80 bg-slate-900/60 space-y-1.5 text-xs">
                <span className="font-semibold text-orange-400">Pre-seeded Parent Account:</span>
                <p className="text-slate-400">Parent: <span className="text-white font-medium">Sunita Kumar (Mother)</span></p>
                <p className="text-slate-400">Children: <span className="text-emerald-400 font-medium">Rahul Kumar (10-A) & Priya Kumar (9-A)</span></p>
                <p className="text-slate-400">Email: <span className="text-white font-mono">sunita.kumar@gmail.com</span></p>
                <p className="text-slate-400">Password: <span className="text-white font-mono">Parent@123</span></p>
              </div>
            </form>
          ) : (
            // Registration Form (Section 34)
            <div className="space-y-4">
              {regStep === 1 ? (
                <form onSubmit={handleVerifyStudent} className="space-y-3">
                  <p className="text-xs text-slate-400">
                    Step 1: Enter your child's Student ID and your registered phone number.
                  </p>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">School Code</label>
                    <input
                      type="text"
                      required
                      value={regData.schoolCode}
                      onChange={(e) => setRegData({ ...regData, schoolCode: e.target.value.toUpperCase() })}
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Child Student ID</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. STU-2026-001"
                      value={regData.studentIdCode}
                      onChange={(e) => setRegData({ ...regData, studentIdCode: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Registered Phone Number</label>
                    <input
                      type="text"
                      required
                      value={regData.phone}
                      onChange={(e) => setRegData({ ...regData, phone: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs"
                  >
                    {isLoading ? 'Verifying Student...' : 'Verify Child & Request OTP'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleCompleteRegister} className="space-y-3">
                  <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-400">
                    ✓ Verified Child: {verifiedStudent?.name} ({verifiedStudent?.className} - {verifiedStudent?.sectionName})
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">OTP (Dev OTP: 123456)</label>
                    <input
                      type="text"
                      required
                      value={regData.otp}
                      onChange={(e) => setRegData({ ...regData, otp: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">First Name</label>
                      <input
                        type="text"
                        required
                        value={regData.firstName}
                        onChange={(e) => setRegData({ ...regData, firstName: e.target.value })}
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name</label>
                      <input
                        type="text"
                        required
                        value={regData.lastName}
                        onChange={(e) => setRegData({ ...regData, lastName: e.target.value })}
                        className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Parent Email</label>
                    <input
                      type="email"
                      required
                      value={regData.email}
                      onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Create Password</label>
                    <input
                      type="password"
                      required
                      value={regData.password}
                      onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs"
                  >
                    Complete Account Creation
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
