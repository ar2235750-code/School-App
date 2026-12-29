'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Calendar,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  User,
  Users,
  Search,
  Check,
  X,
  MessageSquare,
  ShieldCheck,
  Phone,
  Mail,
} from 'lucide-react';

export default function AdminLeaveRequestsPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'>('PENDING');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Rejection modal
  const [rejectingRequestId, setRejectingRequestId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest<any[]>('/leave-requests');
      setRequests(data || []);
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to load leave requests' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReview = async (id: string, status: 'APPROVED' | 'REJECTED', reason?: string) => {
    try {
      await apiRequest(`/leave-requests/${id}/review`, {
        method: 'PATCH',
        body: JSON.stringify({ status, rejectionReason: reason }),
      });

      setRequests((prev) =>
        prev.map((r) =>
          r.id === id ? { ...r, status, rejectionReason: reason, reviewedAt: new Date() } : r
        )
      );

      setNotificationMsg({
        type: 'success',
        text:
          status === 'APPROVED'
            ? 'Leave request approved! Student attendance calendar automatically updated to Approved Leave.'
            : 'Leave request rejected.',
      });

      setRejectingRequestId(null);
      setRejectionReason('');
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to review request' });
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (activeTab !== 'ALL' && r.status !== activeTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchStu = `${r.student?.user?.firstName} ${r.student?.user?.lastName}`.toLowerCase().includes(q);
      const matchParent = `${r.parent?.user?.firstName} ${r.parent?.user?.lastName}`.toLowerCase().includes(q);
      const matchReason = r.reason.toLowerCase().includes(q);
      if (!matchStu && !matchParent && !matchReason) return false;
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
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" />
            )}
            <span>{notificationMsg.text}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="p-1 hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Student Leave Requests</h1>
              <p className="text-xs text-slate-400">
                Review absence requests from parents, verify medical/family reasons, and sync approved leaves with attendance.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((tab) => {
          const count = requests.filter((r) => (tab === 'ALL' ? true : r.status === tab)).length;
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                isActive
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <span>
                {tab === 'PENDING'
                  ? 'Pending Review'
                  : tab === 'APPROVED'
                  ? 'Approved Leaves'
                  : tab === 'REJECTED'
                  ? 'Rejected Requests'
                  : 'All Requests'}
              </span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-slate-950/20 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
        <input
          type="text"
          placeholder="Search by student name, parent name, or reason..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Requests List */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading leave requests...</div>
      ) : filteredRequests.length === 0 ? (
        <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
          <Calendar className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-400">No leave requests found</p>
          <p className="text-xs text-slate-500">Parent-submitted leave requests will appear here for administrative sign-off.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredRequests.map((req) => {
            const start = new Date(req.startDate);
            const end = new Date(req.endDate);
            const diffDays = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

            return (
              <div
                key={req.id}
                className="p-5 rounded-2xl border border-slate-800 bg-slate-950/90 hover:border-slate-700 transition-all space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    {/* Badges */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          req.status === 'APPROVED'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : req.status === 'REJECTED'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}
                      >
                        {req.status}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {req.student?.class?.name} • Sec {req.student?.section?.name}
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        Roll #{req.student?.rollNumber}
                      </span>
                    </div>

                    {/* Student & Parent Name */}
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">
                        {req.student?.user?.firstName} {req.student?.user?.lastName}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Applied by Parent:{' '}
                        <span className="font-semibold text-white">
                          {req.parent?.user?.firstName} {req.parent?.user?.lastName}
                        </span>{' '}
                        • Contact: {req.parent?.user?.phone || req.parent?.user?.email}
                      </p>
                    </div>

                    {/* Dates & Duration */}
                    <div className="flex flex-wrap items-center gap-3 text-xs bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/80">
                      <span className="text-slate-300 font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-400" />
                        {start.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} —{' '}
                        {end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold">
                        {diffDays} {diffDays === 1 ? 'Day' : 'Days'} Total
                      </span>
                    </div>

                    {/* Reason */}
                    <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/60">
                      <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Reason for Leave</span>
                      <p className="text-xs text-slate-300 leading-relaxed">{req.reason}</p>
                    </div>

                    {req.rejectionReason && (
                      <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300">
                        <span className="font-bold">Rejection Note:</span> {req.rejectionReason}
                      </div>
                    )}
                  </div>

                  {/* Actions for Pending */}
                  {req.status === 'PENDING' ? (
                    <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 pt-2 md:pt-0">
                      <button
                        onClick={() => handleReview(req.id, 'APPROVED')}
                        className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Leave</span>
                      </button>

                      <button
                        onClick={() => {
                          setRejectingRequestId(req.id);
                          setRejectionReason('');
                        }}
                        className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-400 hover:text-rose-400 font-semibold text-xs transition-all"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    </div>
                  ) : (
                    <div className="text-right text-[11px] text-slate-500 shrink-0">
                      <p>
                        Reviewed on{' '}
                        {new Date(req.reviewedAt || req.updatedAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                      {req.status === 'APPROVED' && (
                        <p className="text-emerald-400 font-semibold mt-0.5 flex items-center justify-end gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Synced to Attendance
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Reject Modal */}
      {rejectingRequestId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Reject Leave Request</h2>
            <p className="text-xs text-slate-400">
              Please provide a brief reason or feedback for the parent explaining why this absence cannot be approved.
            </p>

            <textarea
              rows={3}
              placeholder="e.g. Scheduled during board examination window; presence required."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500"
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setRejectingRequestId(null)}
                className="px-4 py-2 rounded-xl border border-slate-800 text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleReview(rejectingRequestId, 'REJECTED', rejectionReason)}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
