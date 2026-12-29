'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/api';
import { Shield, School, Lock, Mail, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [schoolCode, setSchoolCode] = useState('ABC');
  const [email, setEmail] = useState('admin@abc.school');
  const [password, setPassword] = useState('Admin@123');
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

      if (data.user.role !== 'ADMIN') {
        setError('Unauthorized: This portal is exclusively for School Administrators.');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('school_admin_token', data.tokens.accessToken);
      localStorage.setItem('school_admin_user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-900 text-white selection:bg-sky-500">
      {/* Brand Hero Side */}
      <div className="md:w-1/2 p-8 md:p-16 flex flex-col justify-between border-b md:border-b-0 md:border-r border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950">
        <div>
          <div className="flex items-center gap-3 mb-8">
            <div className="p-3 bg-sky-500/20 border border-sky-400/30 rounded-2xl text-sky-400 shadow-lg shadow-sky-500/10">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Multi-App Ecosystem</span>
              <h1 className="text-2xl font-black tracking-tight text-white">School Admin Portal</h1>
            </div>
          </div>

          <div className="space-y-4 max-w-md my-8">
            <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight">
              Centralized Control & Institutional Governance
            </h2>
            <p className="text-slate-400 text-sm leading-relaxed">
              Complete oversight over schools, academic sessions, teacher duties, timetables, and multi-tenant security.
            </p>
          </div>

          <div className="space-y-3 max-w-sm pt-4">
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Multi-tenant isolation per school</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Dual-responsibility Teacher Assignment (Subject & Class Teacher)</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Full attendance auditing & centralized schedule synchronization</span>
            </div>
          </div>
        </div>

        <div className="pt-8 text-xs text-slate-500 border-t border-slate-800/80">
          Connected to Centralized NestJS Backend & PostgreSQL Database
        </div>
      </div>

      {/* Login Form Side */}
      <div className="md:w-1/2 flex items-center justify-center p-8 md:p-16 bg-slate-900">
        <div className="w-full max-w-md space-y-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Sign In to Admin Console</h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter your school credentials to access the administration dashboard.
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
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-300 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
                <input
                  type="email"
                  required
                  suppressHydrationWarning
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@abc.school"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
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
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              suppressHydrationWarning
              className="w-full mt-2 py-3 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-sky-500/20"
            >
              {isLoading ? 'Verifying...' : 'Authenticate & Open Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/50 space-y-1.5 text-xs">
            <span className="font-semibold text-sky-400">Pre-seeded Test Credentials:</span>
            <p className="text-slate-400">School Code: <span className="text-white font-mono">ABC</span></p>
            <p className="text-slate-400">Email: <span className="text-white font-mono">admin@abc.school</span></p>
            <p className="text-slate-400">Password: <span className="text-white font-mono">Admin@123</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
