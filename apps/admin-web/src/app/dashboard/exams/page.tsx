'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Award,
  Plus,
  Search,
  Calendar,
  CheckCircle2,
  AlertCircle,
  Clock,
  BookOpen,
  Layers,
  Users,
  Eye,
  Send,
  Trash2,
  X,
  FileSpreadsheet,
  Check,
  ChevronRight,
  TrendingUp,
  BarChart3,
  FileText,
} from 'lucide-react';

interface AssessmentItem {
  id: string;
  name: string;
  type: 'QUIZ' | 'CLASS_TEST' | 'ASSIGNMENT' | 'UNIT_TEST' | 'MID_TERM' | 'FINAL_EXAM';
  maximumMarks: number;
  passingMarks?: number | null;
  date: string;
  isPublished: boolean;
  publishedAt?: string | null;
  class: { id: string; name: string };
  subject: { id: string; name: string; code: string };
  academicSession: { id: string; name: string };
  totalStudents: number;
  gradedCount: number;
  averageMarks: number | null;
  averagePercentage: number | null;
  isFullyGraded: boolean;
}

interface StudentMarkRow {
  studentId: string;
  firstName: string;
  lastName: string;
  rollNumber: string;
  admissionNumber: string;
  sectionName: string;
  marksObtained: number | null;
  comments: string | null;
  percentage: number | null;
  grade: string | null;
  passStatus: 'PASS' | 'FAIL' | 'NOT_GRADED';
}

interface AssessmentDetail extends AssessmentItem {
  roster: StudentMarkRow[];
  stats: {
    totalEnrolled: number;
    totalGraded: number;
    passCount: number;
    failCount: number;
    passPercentage: number;
    averagePercentage: number | null;
  };
}

export default function AdminExamsPage() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Active view tab: 'SCHEDULES' vs 'RESULTS'
  const [activeTab, setActiveTab] = useState<'SCHEDULES' | 'RESULTS'>('SCHEDULES');
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Drawers
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedAssessmentDetail, setSelectedAssessmentDetail] = useState<AssessmentDetail | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [editedMarks, setEditedMarks] = useState<{ [studentId: string]: { marks: string; comments: string } }>({});
  const [isSavingMarks, setIsSavingMarks] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Create Form State
  const [formData, setFormData] = useState({
    name: '',
    type: 'MID_TERM',
    classId: '',
    subjectId: '',
    maximumMarks: '100',
    passingMarks: '35',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchAssessments();
    fetchMetadata();
  }, []);

  const fetchAssessments = async () => {
    try {
      setIsLoading(true);
      const data = await apiRequest<AssessmentItem[]>('/assessments');
      setAssessments(data || []);
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to load assessments' });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMetadata = async () => {
    try {
      const [clsData, subjData] = await Promise.all([
        apiRequest<any[]>('/classes').catch(() => []),
        apiRequest<any[]>('/subjects').catch(() => []),
      ]);
      setClasses(clsData || []);
      setSubjects(subjData || []);
    } catch (err) {
      console.error('Failed to fetch metadata', err);
    }
  };

  const openAssessmentRoster = async (id: string) => {
    try {
      setIsDetailLoading(true);
      const data = await apiRequest<AssessmentDetail>(`/assessments/${id}`);
      setSelectedAssessmentDetail(data);

      // Pre-fill editable marks state
      const initialMarks: { [studentId: string]: { marks: string; comments: string } } = {};
      data.roster.forEach((row) => {
        initialMarks[row.studentId] = {
          marks: row.marksObtained !== null ? String(row.marksObtained) : '',
          comments: row.comments || '',
        };
      });
      setEditedMarks(initialMarks);
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to load assessment details' });
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleTogglePublish = async (id: string, currentStatus: boolean, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const updated = await apiRequest(`/assessments/${id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !currentStatus }),
      });
      setAssessments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, isPublished: updated.isPublished, publishedAt: updated.publishedAt } : a))
      );
      if (selectedAssessmentDetail && selectedAssessmentDetail.id === id) {
        setSelectedAssessmentDetail((prev) => (prev ? { ...prev, isPublished: updated.isPublished } : null));
      }
      setNotificationMsg({
        type: 'success',
        text: updated.isPublished
          ? 'Results published! Students and parents can now view scorecards.'
          : 'Results unpublished and hidden from student/parent portals.',
      });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to toggle publication status' });
    }
  };

  const handleSaveMarks = async () => {
    if (!selectedAssessmentDetail) return;
    try {
      setIsSavingMarks(true);
      const marksPayload = Object.entries(editedMarks)
        .filter(([_, val]) => val.marks !== '')
        .map(([studentId, val]) => ({
          studentId,
          marksObtained: Number(val.marks),
          comments: val.comments,
        }));

      await apiRequest(`/assessments/${selectedAssessmentDetail.id}/marks`, {
        method: 'POST',
        body: JSON.stringify({ marks: marksPayload }),
      });

      setNotificationMsg({ type: 'success', text: `Successfully saved marks for ${marksPayload.length} students!` });
      // Refresh details
      await openAssessmentRoster(selectedAssessmentDetail.id);
      fetchAssessments();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to save marks' });
    } finally {
      setIsSavingMarks(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this examination record? All entered marks will be deleted.')) {
      return;
    }
    try {
      await apiRequest(`/assessments/${id}`, { method: 'DELETE' });
      setAssessments((prev) => prev.filter((a) => a.id !== id));
      if (selectedAssessmentDetail?.id === id) {
        setSelectedAssessmentDetail(null);
      }
      setNotificationMsg({ type: 'success', text: 'Exam schedule deleted successfully' });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to delete assessment' });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.classId || !formData.subjectId) {
      setNotificationMsg({ type: 'error', text: 'Exam name, class, and subject are required.' });
      return;
    }

    try {
      await apiRequest('/assessments', {
        method: 'POST',
        body: JSON.stringify({
          name: formData.name.trim(),
          type: formData.type,
          classId: formData.classId,
          subjectId: formData.subjectId,
          maximumMarks: Number(formData.maximumMarks),
          passingMarks: Number(formData.passingMarks),
          date: formData.date,
        }),
      });

      setNotificationMsg({ type: 'success', text: 'New assessment schedule created successfully!' });
      setShowCreateModal(false);
      fetchAssessments();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to create assessment' });
    }
  };

  const filteredAssessments = assessments.filter((a) => {
    if (selectedClassId !== 'ALL' && a.class.id !== selectedClassId) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = a.name.toLowerCase().includes(q);
      const matchSubj = a.subject.name.toLowerCase().includes(q) || a.subject.code.toLowerCase().includes(q);
      if (!matchName && !matchSubj) return false;
    }
    return true;
  });

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'FINAL_EXAM':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'MID_TERM':
        return 'bg-sky-500/20 text-sky-400 border-sky-500/30';
      case 'UNIT_TEST':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'CLASS_TEST':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'QUIZ':
        return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      default:
        return 'bg-slate-700/40 text-slate-300 border-slate-600/30';
    }
  };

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
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Exams & Results</h1>
              <p className="text-xs text-slate-400">
                Manage examination schedules, oversee teacher grading, and publish verified report cards.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            if (classes.length > 0 && !formData.classId) {
              setFormData((f) => ({ ...f, classId: classes[0].id }));
            }
            if (subjects.length > 0 && !formData.subjectId) {
              setFormData((f) => ({ ...f, subjectId: subjects[0].id }));
            }
            setShowCreateModal(true);
          }}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Exam</span>
        </button>
      </div>

      {/* Tab Navigation: Schedules vs Results Publication */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('SCHEDULES')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'SCHEDULES'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Exam Schedules & Assessments ({assessments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('RESULTS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'RESULTS'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Marks & Results Publication ({assessments.filter((a) => a.isPublished).length} Published)</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search exam name or subject..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
          >
            <option value="ALL">All Classes</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Assessments List / Content */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading examination records...</div>
      ) : filteredAssessments.length === 0 ? (
        <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
          <Award className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm font-semibold text-slate-400">No examination schedules found</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Create an examination schedule to track assessments and publish term report cards.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredAssessments.map((a) => {
            const gradingPercentage = a.totalStudents > 0 ? Math.round((a.gradedCount / a.totalStudents) * 100) : 0;
            return (
              <div
                key={a.id}
                onClick={() => openAssessmentRoster(a.id)}
                className="p-5 rounded-2xl border border-slate-800 bg-slate-950/90 hover:border-slate-700 transition-all cursor-pointer group space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getTypeBadge(a.type)}`}>
                        {a.type.replace('_', ' ')}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                        {a.class.name}
                      </span>
                      <span className="text-[11px] font-semibold text-sky-400">
                        {a.subject.name} ({a.subject.code})
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white group-hover:text-amber-400 transition-colors">
                      {a.name}
                    </h3>
                  </div>

                  {/* Publication Status Badge */}
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border shrink-0 ${
                      a.isPublished
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {a.isPublished ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    <span>{a.isPublished ? 'PUBLISHED' : 'UNPUBLISHED'}</span>
                  </span>
                </div>

                {/* Exam Details Grid */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 text-center">
                  <div>
                    <span className="text-[10px] text-slate-400 block">Exam Date</span>
                    <span className="text-xs font-bold text-white">
                      {new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Max Marks</span>
                    <span className="text-xs font-bold text-white">{a.maximumMarks} pts</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">Pass Marks</span>
                    <span className="text-xs font-bold text-emerald-400">{a.passingMarks || 35} pts</span>
                  </div>
                </div>

                {/* Grading Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Grading Completion</span>
                    <span className="font-bold text-white">
                      {a.gradedCount} / {a.totalStudents} students ({gradingPercentage}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all rounded-full ${
                        a.isFullyGraded ? 'bg-emerald-500' : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, gradingPercentage)}%` }}
                    />
                  </div>
                </div>

                {/* Action Buttons Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span className="text-[11px] text-slate-500">
                    {a.averagePercentage !== null ? `Class Avg: ${a.averagePercentage}%` : 'Awaiting marks'}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleTogglePublish(a.id, a.isPublished, e)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                        a.isPublished
                          ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{a.isPublished ? 'Unpublish' : 'Publish Results'}</span>
                    </button>

                    <button
                      onClick={(e) => handleDelete(a.id, e)}
                      title="Delete Examination"
                      className="p-1.5 rounded-lg border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-500 hover:text-rose-400 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Roster & Marks Inspection Modal */}
      {selectedAssessmentDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${getTypeBadge(selectedAssessmentDetail.type)}`}>
                    {selectedAssessmentDetail.type.replace('_', ' ')}
                  </span>
                  <span className="text-xs font-bold text-sky-400">
                    {selectedAssessmentDetail.class.name} • {selectedAssessmentDetail.subject.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      selectedAssessmentDetail.isPublished
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    }`}
                  >
                    {selectedAssessmentDetail.isPublished ? 'RESULTS PUBLISHED' : 'DRAFT (HIDDEN)'}
                  </span>
                </div>
                <h2 className="text-lg font-bold text-white mt-1">{selectedAssessmentDetail.name}</h2>
                <p className="text-xs text-slate-400">
                  Maximum Marks: {selectedAssessmentDetail.maximumMarks} | Pass Mark: {selectedAssessmentDetail.passingMarks || 35}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTogglePublish(selectedAssessmentDetail.id, selectedAssessmentDetail.isPublished)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                    selectedAssessmentDetail.isPublished
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                      : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{selectedAssessmentDetail.isPublished ? 'Unpublish' : 'Publish Results'}</span>
                </button>

                <button
                  onClick={() => setSelectedAssessmentDetail(null)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Performance Stats Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-950 border-b border-slate-800 text-center">
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Graded Students</span>
                <span className="text-sm font-bold text-white">
                  {selectedAssessmentDetail.stats.totalGraded} / {selectedAssessmentDetail.stats.totalEnrolled}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Pass Rate</span>
                <span className="text-sm font-bold text-emerald-400">
                  {selectedAssessmentDetail.stats.passPercentage}%
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Class Average</span>
                <span className="text-sm font-bold text-sky-400">
                  {selectedAssessmentDetail.stats.averagePercentage !== null
                    ? `${selectedAssessmentDetail.stats.averagePercentage}%`
                    : '—'}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Pass / Fail</span>
                <span className="text-sm font-bold text-white">
                  <span className="text-emerald-400">{selectedAssessmentDetail.stats.passCount}P</span> /{' '}
                  <span className="text-rose-400">{selectedAssessmentDetail.stats.failCount}F</span>
                </span>
              </div>
            </div>

            {/* Roster Table */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Roll #</th>
                      <th className="py-2.5 px-3">Student Name</th>
                      <th className="py-2.5 px-3">Sec</th>
                      <th className="py-2.5 px-3 w-32">Marks ({selectedAssessmentDetail.maximumMarks})</th>
                      <th className="py-2.5 px-3">Status / Grade</th>
                      <th className="py-2.5 px-3">Teacher Feedback</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-900/60">
                    {selectedAssessmentDetail.roster.map((row) => {
                      const currentVal = editedMarks[row.studentId]?.marks ?? '';
                      const currentComment = editedMarks[row.studentId]?.comments ?? '';
                      const numVal = currentVal !== '' ? Number(currentVal) : null;
                      const passThreshold = selectedAssessmentDetail.passingMarks || 35;
                      const isPassing = numVal !== null ? numVal >= passThreshold : null;

                      return (
                        <tr key={row.studentId} className="hover:bg-slate-800/40">
                          <td className="py-2.5 px-3 font-mono font-bold text-white">{row.rollNumber}</td>
                          <td className="py-2.5 px-3 font-semibold text-white">
                            {row.firstName} {row.lastName}
                            <span className="block text-[10px] text-slate-500 font-mono">{row.admissionNumber}</span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-400 font-bold">{row.sectionName}</td>
                          <td className="py-2.5 px-3">
                            <input
                              type="number"
                              min="0"
                              max={selectedAssessmentDetail.maximumMarks}
                              placeholder="e.g. 85"
                              value={currentVal}
                              onChange={(e) =>
                                setEditedMarks({
                                  ...editedMarks,
                                  [row.studentId]: {
                                    ...editedMarks[row.studentId],
                                    marks: e.target.value,
                                  },
                                })
                              }
                              className="w-24 px-2 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white font-bold text-center focus:outline-none focus:border-amber-500"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            {numVal === null ? (
                              <span className="text-[10px] text-slate-500 font-semibold">Not Entered</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                    isPassing
                                      ? 'bg-emerald-500/20 text-emerald-400'
                                      : 'bg-rose-500/20 text-rose-400'
                                  }`}
                                >
                                  {isPassing ? 'PASS' : 'FAIL'}
                                </span>
                                <span className="text-[11px] font-extrabold text-white">
                                  {Math.round((numVal / selectedAssessmentDetail.maximumMarks) * 100)}%
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <input
                              type="text"
                              placeholder="Optional remarks..."
                              value={currentComment}
                              onChange={(e) =>
                                setEditedMarks({
                                  ...editedMarks,
                                  [row.studentId]: {
                                    ...editedMarks[row.studentId],
                                    comments: e.target.value,
                                  },
                                })
                              }
                              className="w-full px-2 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-amber-500"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950">
              <span className="text-xs text-slate-400">
                Changes will be saved to the central database and immediately updated in report cards.
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedAssessmentDetail(null)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-900"
                >
                  Close
                </button>
                <button
                  onClick={handleSaveMarks}
                  disabled={isSavingMarks}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  <span>{isSavingMarks ? 'Saving...' : 'Save Marks'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Exam Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Schedule New Assessment / Exam</h2>
                  <p className="text-xs text-slate-400">Create examination schedule and grading structure</p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Exam / Assessment Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mid-Term Examination 2026"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Category / Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="MID_TERM">Mid-Term Exam</option>
                    <option value="FINAL_EXAM">Final Exam</option>
                    <option value="UNIT_TEST">Unit Test</option>
                    <option value="CLASS_TEST">Class Test</option>
                    <option value="QUIZ">Quiz / Assessment</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Exam Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Class *</label>
                  <select
                    required
                    value={formData.classId}
                    onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Select Class</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Subject *</label>
                  <select
                    required
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Maximum Marks *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.maximumMarks}
                    onChange={(e) => setFormData({ ...formData, maximumMarks: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Passing Marks *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.passingMarks}
                    onChange={(e) => setFormData({ ...formData, passingMarks: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all"
                >
                  Create Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
