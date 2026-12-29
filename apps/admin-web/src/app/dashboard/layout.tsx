'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  UserCheck,
  BookOpen,
  Calendar,
  Clock,
  CheckSquare,
  AlertTriangle,
  LogOut,
  Layers,
  Building,
  Menu,
  X,
  Megaphone,
  Award,
  Video,
  BarChart3,
  Settings,
} from 'lucide-react';
import NotificationBell from '@/components/NotificationBell';

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<any>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('school_admin_user');
      const token = localStorage.getItem('school_admin_token');
      if (!token || !raw) {
        router.push('/');
        return;
      }
      setAdminUser(JSON.parse(raw));
    } catch {
      router.push('/');
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('school_admin_token');
    localStorage.removeItem('school_admin_user');
    router.push('/');
  };

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Notices', href: '/dashboard/notices', icon: Megaphone },
    { label: 'Teachers', href: '/dashboard/teachers', icon: GraduationCap },
    { label: 'Students', href: '/dashboard/students', icon: Users },
    { label: 'Parents', href: '/dashboard/parents', icon: UserCheck },
    { label: 'Classes & Sections', href: '/dashboard/classes', icon: Layers },
    { label: 'Subjects', href: '/dashboard/subjects', icon: BookOpen },
    { label: 'Timetable', href: '/dashboard/timetable', icon: Clock },
    { label: 'Exams & Results', href: '/dashboard/exams', icon: Award },
    { label: 'Academics', href: '/dashboard/academics', icon: BookOpen },
    { label: 'Live Classes', href: '/dashboard/live-classes', icon: Video },
    { label: 'Leave Requests', href: '/dashboard/leave-requests', icon: Calendar },
    { label: 'Attendance Audit', href: '/dashboard/attendance', icon: CheckSquare },
    { label: 'School Closure', href: '/dashboard/closure', icon: AlertTriangle },
    { label: 'Academic Sessions', href: '/dashboard/sessions', icon: Calendar },
    { label: 'Reports & Analytics', href: '/dashboard/reports', icon: BarChart3 },
    { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  if (!adminUser) return null;

  return (
    <div className="min-h-screen flex bg-slate-900 text-slate-100">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex lg:w-64 flex-col border-r border-slate-800 bg-slate-950 p-4 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white">{adminUser.schoolName || 'ABC Public School'}</h2>
              <span className="text-[10px] text-sky-400 font-semibold uppercase tracking-wider">Admin App</span>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 font-bold shadow-md shadow-sky-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-800">
            <p className="text-xs font-bold text-white truncate">{adminUser.firstName} {adminUser.lastName}</p>
            <p className="text-[10px] text-slate-400 truncate">{adminUser.email}</p>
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
            <span className="text-xs font-semibold text-slate-400">Institutional Governance Console</span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell tokenKey="school_admin_token" accentColor="sky" />
          </div>
        </header>

        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-sky-500/20 text-sky-400 rounded-lg">
              <Building className="w-5 h-5" />
            </div>
            <span className="text-sm font-bold text-white">Admin App</span>
          </div>
          <div className="flex items-center gap-2">
            <NotificationBell tokenKey="school_admin_token" accentColor="sky" />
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
          <div className="lg:hidden p-4 bg-slate-950 border-b border-slate-800 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:bg-slate-800"
                >
                  <Icon className="w-4 h-4 text-sky-400" />
                  <span>{item.label}</span>
                </Link>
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
