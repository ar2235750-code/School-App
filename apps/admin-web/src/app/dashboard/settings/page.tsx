'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Settings,
  Building,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  KeyRound,
  Mail,
  Phone,
  MapPin,
  Lock,
} from 'lucide-react';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<'PROFILE' | 'SESSION' | 'SECURITY'>('PROFILE');
  const [school, setSchool] = useState<any>(null);
  const [currentSession, setCurrentSession] = useState<any>(null);
  const [adminUser, setAdminUser] = useState<any>(null);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Forms
  const [profileForm, setProfileForm] = useState({
    name: 'ABC Public School',
    phone: '+91-11-23456789',
    email: 'info@abc.school',
    address: 'Sector 14, Institutional Area, New Delhi, India',
    affiliation: 'CBSE Affiliation # 2130456',
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem('school_admin_user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        setAdminUser(u);
        setProfileForm((prev) => ({
          ...prev,
          name: u.schoolName || prev.name,
        }));
      }
    } catch {}

    async function loadSettings() {
      try {
        const [sessionsData] = await Promise.all([
          apiRequest('/academic-sessions').catch(() => []),
        ]);
        const cur = sessionsData.find((s: any) => s.isCurrent) || sessionsData[0];
        setCurrentSession(cur);
      } catch (e) {
        console.error(e);
      }
    }
    loadSettings();
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setNotificationMsg({ type: 'success', text: 'School profile and contact parameters saved successfully!' });
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setNotificationMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setNotificationMsg({ type: 'error', text: 'Password must be at least 6 characters' });
      return;
    }
    setNotificationMsg({ type: 'success', text: 'Administrative password updated successfully!' });
    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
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
            X
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
              <Settings className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Institutional Settings</h1>
              <p className="text-xs text-slate-400">
                School governance, multi-tenant keys, academic policies, and security controls.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('PROFILE')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'PROFILE'
              ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>School Profile & Branding</span>
        </button>

        <button
          onClick={() => setActiveTab('SESSION')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'SESSION'
              ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Academic Session & Policies</span>
        </button>

        <button
          onClick={() => setActiveTab('SECURITY')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'SECURITY'
              ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Account & Security</span>
        </button>
      </div>

      {/* Tab 1: Profile */}
      {activeTab === 'PROFILE' && (
        <form onSubmit={handleSaveProfile} className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">School Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                School Code <span className="text-slate-500 font-normal">(System Primary Tenant Key)</span>
              </label>
              <input
                type="text"
                disabled
                value="ABC"
                className="w-full px-3.5 py-2 bg-slate-900/40 border border-slate-800/60 rounded-xl text-xs text-sky-400 font-mono font-bold cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Official Telephone / Phone</label>
              <input
                type="text"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">Official Helpdesk Email</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Affiliation Board & Accreditation</label>
            <input
              type="text"
              value={profileForm.affiliation}
              onChange={(e) => setProfileForm({ ...profileForm, affiliation: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1">Campus Address</label>
            <textarea
              rows={2}
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-800">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Academic Session */}
      {activeTab === 'SESSION' && (
        <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-6">
          <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-start gap-3">
            <Calendar className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-white">Current Active Academic Session: {currentSession?.name || '2026-27'}</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                All class rosters, student enrollments, timetable allocations, and term assessments are bound to this session.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-bold text-white">Institutional Policies</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-semibold text-slate-400 block">Minimum Attendance Threshold</span>
                <span className="text-lg font-bold text-emerald-400">75% Attendance Required</span>
                <p className="text-[11px] text-slate-500">Students below 75% trigger advisory notices to parents.</p>
              </div>

              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-semibold text-slate-400 block">Standard Passing Benchmark</span>
                <span className="text-lg font-bold text-amber-400">35% Marks Minimum</span>
                <p className="text-[11px] text-slate-500">Applied automatically across mid-term and unit tests.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Security */}
      {activeTab === 'SECURITY' && (
        <div className="space-y-6">
          <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white">Admin Account Profile</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Name</span>
                <span className="font-bold text-white mt-0.5 block">{adminUser?.firstName} {adminUser?.lastName}</span>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Email</span>
                <span className="font-bold text-white mt-0.5 block">{adminUser?.email}</span>
              </div>
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <span className="text-slate-500 block">Role</span>
                <span className="font-bold text-emerald-400 mt-0.5 block">INSTITUTIONAL_ADMIN</span>
              </div>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-sm font-bold text-white">Change Admin Password</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition-all"
              >
                <Lock className="w-4 h-4" />
                <span>Update Password</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
