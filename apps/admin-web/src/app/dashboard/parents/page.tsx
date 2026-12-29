'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  UserCheck,
  Search,
  Plus,
  Mail,
  Phone,
  Users,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
} from 'lucide-react';

export default function AdminParentsPage() {
  const [parents, setParents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchParents();
  }, []);

  const fetchParents = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest<any[]>('/parents');
      setParents(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredParents = parents.filter((p) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const parentName = `${p.user?.firstName} ${p.user?.lastName}`.toLowerCase();
      const parentEmail = (p.user?.email || '').toLowerCase();
      const hasMatchingChild = p.children?.some((c: any) =>
        `${c.student?.user?.firstName} ${c.student?.user?.lastName}`.toLowerCase().includes(q)
      );
      if (!parentName.includes(q) && !parentEmail.includes(q) && !hasMatchingChild) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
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
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>{notificationMsg.text}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Parents Directory</h1>
              <p className="text-xs text-slate-400">
                Registered parent guardians, multi-child relationships, verified contact records, and communication logs.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search by parent name, contact email, or child's name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Parents Grid */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading parents directory...</div>
      ) : filteredParents.length === 0 ? (
        <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
          <UserCheck className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-400">No parents found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredParents.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm">
                    {p.user?.firstName?.[0] || 'P'}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {p.user?.firstName} {p.user?.lastName}
                    </h3>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold">
                      {p.relationship || 'Guardian'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-1.5 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span className="truncate text-white">{p.user?.email}</span>
                </div>
                {p.user?.phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-500" />
                    <span>{p.user?.phone}</span>
                  </div>
                )}
              </div>

              {/* Linked Children / Students */}
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
                  Linked Children ({p.children?.length || 0})
                </span>
                <div className="space-y-1">
                  {p.children?.map((c: any) => (
                    <div key={c.student.id} className="flex items-center justify-between text-xs text-white">
                      <span className="font-semibold">
                        {c.student.user.firstName} {c.student.user.lastName}
                      </span>
                      <span className="text-[11px] text-emerald-400">
                        {c.student.class?.name || 'Class 10'} - {c.student.section?.name || 'A'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
