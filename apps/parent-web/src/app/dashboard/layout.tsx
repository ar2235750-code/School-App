'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  BookOpen,
  Award,
  Video,
  MessageSquare,
  Calendar,
  LogOut,
  HeartHandshake,
  Menu,
  X,
  ChevronDown,
  Megaphone,
} from 'lucide-react';
import NotificationBell from '@/components/NotificationBell';

export default function ParentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [parentUser, setParentUser] = useState<any>(null);
  const [parentProfile, setParentProfile] = useState<any>(null);
  const [selectedChildId, setSelectedChildId] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const rawUser = localStorage.getItem('school_parent_user');
    const token = localStorage.getItem('school_parent_token');
    const rawProfile = localStorage.getItem('school_parent_profile');

    if (!token || !rawUser) {
      router.push('/');
      return;
    }

    try {
      setParentUser(JSON.parse(rawUser));
      if (rawProfile) {
        const prof = JSON.parse(rawProfile);
        setParentProfile(prof);
        if (prof.children && prof.children.length > 0) {
          const savedChild = localStorage.getItem('school_parent_selected_child');
          const defaultId = savedChild || prof.children[0].student.id;
          setSelectedChildId(defaultId);
          localStorage.setItem('school_parent_selected_child', defaultId);
        }
      }
    } catch (err) {
      console.error('Error parsing stored parent credentials', err);
      localStorage.removeItem('school_parent_token');
      localStorage.removeItem('school_parent_user');
      localStorage.removeItem('school_parent_profile');
      router.push('/');
    }
  }, [router]);

  const handleChildChange = (newStudentId: string) => {
    setSelectedChildId(newStudentId);
    localStorage.setItem('school_parent_selected_child', newStudentId);
    // Reload active child data
    window.location.reload();
  };

  const handleLogout = () => {
    localStorage.removeItem('school_parent_token');
    localStorage.removeItem('school_parent_user');
    localStorage.removeItem('school_parent_profile');
    localStorage.removeItem('school_parent_selected_child');
    router.push('/');
  };

  const navItems = [
    { label: 'Home', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Notice Board', href: '/dashboard/notices', icon: Megaphone },
    { label: 'Attendance', href: '/dashboard/attendance', icon: CheckSquare },
    { label: 'Academics & Marks', href: '/dashboard/academics', icon: Award },
    { label: 'Homework Tracking', href: '/dashboard/homework', icon: BookOpen },
    { label: 'Live Classes (Meet)', href: '/dashboard/live-classes', icon: Video },
    { label: 'Teacher Inquiry', href: '/dashboard/communication', icon: MessageSquare },
    { label: 'Apply Leave', href: '/dashboard/leave', icon: Calendar },
  ];

  if (!parentUser) return null;

  const childrenList = parentProfile?.children || [];
  const currentChildLink = childrenList.find((c: any) => c.student.id === selectedChildId) || childrenList[0];

  return (
    <div className="min-h-screen flex bg-slate-950 text-slate-100">
      {/* Sidebar for Desktop */}
      <aside className="hidden lg:flex lg:w-64 flex-col border-r border-slate-800/80 bg-slate-900/70 backdrop-blur-md p-4 justify-between">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="p-2.5 bg-orange-500/20 text-orange-400 rounded-xl">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-white">{parentUser.schoolName || 'ABC Public School'}</h2>
              <span className="text-[10px] text-orange-400 font-semibold uppercase tracking-wider">Parent App</span>
            </div>
          </div>

          {/* Child Switcher Component (Section 34) */}
          <div className="px-3 py-3 rounded-2xl bg-slate-950 border border-orange-500/30 space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400 block">
              Active Child Monitoring
            </span>
            <select
              value={selectedChildId}
              onChange={(e) => handleChildChange(e.target.value)}
              className="w-full p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-bold focus:outline-none focus:ring-1 focus:ring-orange-500"
            >
              {childrenList.map((item: any) => (
                <option key={item.student.id} value={item.student.id}>
                  {item.student.user.firstName} ({item.student.class.name}-{item.student.section.name})
                </option>
              ))}
            </select>
            {currentChildLink && (
              <p className="text-[10px] text-slate-400">
                Roll No: {currentChildLink.student.rollNumber} • ID: {currentChildLink.student.studentIdCode}
              </p>
            )}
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
                      ? 'bg-orange-600 text-white font-bold shadow-md shadow-orange-600/20'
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

        {/* Parent Profile Card & Logout */}
        <div className="pt-4 border-t border-slate-800/80 space-y-3">
          <div className="px-3 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
            <p className="text-xs font-bold text-white truncate">{parentUser.firstName} {parentUser.lastName}</p>
            <p className="text-[10px] text-orange-400 truncate font-medium">Guardian Account ({parentProfile?.relationship || 'Parent'})</p>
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
            <span className="text-xs font-semibold text-slate-400">Guardian Portal & Monitoring Console</span>
          </div>
          <div className="flex items-center gap-3">
            <NotificationBell tokenKey="school_parent_token" accentColor="orange" />
          </div>
        </header>

        {/* Mobile Header with Child Switcher */}
        <header className="lg:hidden p-4 border-b border-slate-800 bg-slate-900 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-orange-500/20 text-orange-400 rounded-lg">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <span className="text-sm font-bold text-white">Parent App</span>
            </div>
            <div className="flex items-center gap-2">
              <NotificationBell tokenKey="school_parent_token" accentColor="orange" />
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg bg-slate-800 text-slate-200"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-orange-400 font-semibold">Child:</span>
            <select
              value={selectedChildId}
              onChange={(e) => handleChildChange(e.target.value)}
              className="flex-1 p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white"
            >
              {childrenList.map((item: any) => (
                <option key={item.student.id} value={item.student.id}>
                  {item.student.user.firstName} ({item.student.class.name}-{item.student.section.name})
                </option>
              ))}
            </select>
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
                  <Icon className="w-4 h-4 text-orange-400" />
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
