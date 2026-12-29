'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Calendar,
  CheckSquare,
  BookOpen,
  FileText,
  Video,
  User,
  LogOut,
  GraduationCap,
  Menu,
  X,
  Bell,
  Sparkles,
  Megaphone,
} from 'lucide-react';
import NotificationBell from '@/components/NotificationBell';

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [studentUser, setStudentUser] = useState<any>(null);
  const [studentProfile, setStudentProfile] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem('school_student_user');
    const token = localStorage.getItem('school_student_token');
    const rawProfile = localStorage.getItem('school_student_profile');

    if (!token || !rawUser) {
      router.push('/');
      return;
    }

    setStudentUser(JSON.parse(rawUser));
    if (rawProfile) {
      setStudentProfile(JSON.parse(rawProfile));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('school_student_token');
    localStorage.removeItem('school_student_user');
    localStorage.removeItem('school_student_profile');
    router.push('/');
  };

  const navItems = [
    { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Notice Board', href: '/dashboard/notices', icon: Megaphone },
    { label: 'Schedule', href: '/dashboard/schedule', icon: Calendar },
    { label: 'Attendance', href: '/dashboard/attendance', icon: CheckSquare },
    { label: 'Homework', href: '/dashboard/homework', icon: BookOpen },
    { label: 'Assignments', href: '/dashboard/assignments', icon: FileText },
    { label: 'Live Classes (Meet)', href: '/dashboard/live-classes', icon: Video },
    { label: 'Profile', href: '/dashboard/profile', icon: User },
  ];

  if (!studentUser) return null;

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex lg:w-64 flex-col border-r border-slate-800/80 bg-slate-900/70 backdrop-blur-md p-4 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white">{studentUser.schoolName || 'ABC Public School'}</h2>
              <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">Student App</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-600 text-white font-bold shadow-md shadow-emerald-600/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>
        </div>

        {/* Student Profile Card & Logout */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="px-3 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <p className="text-xs font-bold text-white truncate">{studentUser.firstName} {studentUser.lastName}</p>
            <p className="text-[10px] text-emerald-400 truncate font-mono">
              Class {studentProfile?.class?.name || '10'} - {studentProfile?.section?.name || 'A'} • Roll {studentProfile?.rollNumber || '1'}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 text-xs font-semibold transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Desktop Top Header Bar */}
        <header className="hidden lg:flex items-center justify-between px-8 py-3.5 border-b border-slate-800 bg-slate-950/40 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">Student Learning & Classroom Hub</span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell tokenKey="school_student_token" accentColor="emerald" />
          </div>
        </header>

        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-white">Student App</span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell tokenKey="school_student_token" accentColor="emerald" />
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-800 text-slate-200"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Dropdown Nav */}
        {isMobileMenuOpen && (
          <div className="lg:hidden p-4 bg-slate-900 border-b border-slate-800 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  <Icon className="w-4 h-4 text-emerald-400" />
                  <span>{item.label}</span>
                </a>
              );
            })}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        )}

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
