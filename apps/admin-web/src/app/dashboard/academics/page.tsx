'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  BookOpen,
  Plus,
  Search,
  Calendar,
  Clock,
  FileText,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  ExternalLink,
  Users,
  Paperclip,
  Trash2,
  X,
  Eye,
  Layers,
  GraduationCap,
  Download,
} from 'lucide-react';

export default function AdminAcademicsPage() {
  const [activeTab, setActiveTab] = useState<'HOMEWORK' | 'ASSIGNMENTS' | 'STUDY_MATERIALS'>('HOMEWORK');
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Data State
  const [homeworkList, setHomeworkList] = useState<any[]>([]);
  const [assignmentsList, setAssignmentsList] = useState<any[]>([]);
  const [studyMaterialsList, setStudyMaterialsList] = useState<any[]>([]);

  // Detailed Inspection Modal
  const [selectedHomeworkDetail, setSelectedHomeworkDetail] = useState<any | null>(null);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  // Modals for Creation
  const [showHomeworkModal, setShowHomeworkModal] = useState(false);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [showMaterialModal, setShowMaterialModal] = useState(false);

  // Form states
  const [hwForm, setHwForm] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    attachmentUrl: '',
  });

  const [asgForm, setAsgForm] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    deadline: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
    maximumMarks: '50',
    attachmentUrl: '',
  });

  const [matForm, setMatForm] = useState({
    title: '',
    description: '',
    classId: '',
    subjectId: '',
    fileUrl: '',
    fileType: 'PDF',
  });

  useEffect(() => {
    fetchMetadata();
    fetchData();
  }, [activeTab]);

  const fetchMetadata = async () => {
    try {
      const [clsData, subjData] = await Promise.all([
        apiRequest<any[]>('/classes').catch(() => []),
        apiRequest<any[]>('/subjects').catch(() => []),
      ]);
      setClasses(clsData || []);
      setSubjects(subjData || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'HOMEWORK') {
        const data = await apiRequest('/academics/homework');
        setHomeworkList(data || []);
      } else if (activeTab === 'ASSIGNMENTS') {
        const data = await apiRequest('/academics/assignments');
        setAssignmentsList(data || []);
      } else {
        const data = await apiRequest('/academics/study-materials');
        setStudyMaterialsList(data || []);
      }
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to load academic data' });
    } finally {
      setIsLoading(false);
    }
  };

  const openHomeworkSubmissions = async (id: string) => {
    try {
      setIsDetailLoading(true);
      const data = await apiRequest(`/academics/homework/${id}`);
      setSelectedHomeworkDetail(data);
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to load homework submissions' });
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleDeleteHomework = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this homework assignment?')) return;
    try {
      await apiRequest(`/academics/homework/${id}`, { method: 'DELETE' });
      setHomeworkList((prev) => prev.filter((h) => h.id !== id));
      setNotificationMsg({ type: 'success', text: 'Homework removed successfully' });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to delete homework' });
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this assignment?')) return;
    try {
      await apiRequest(`/academics/assignments/${id}`, { method: 'DELETE' });
      setAssignmentsList((prev) => prev.filter((a) => a.id !== id));
      setNotificationMsg({ type: 'success', text: 'Assignment deleted successfully' });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to delete assignment' });
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this study material resource?')) return;
    try {
      await apiRequest(`/academics/study-materials/${id}`, { method: 'DELETE' });
      setStudyMaterialsList((prev) => prev.filter((m) => m.id !== id));
      setNotificationMsg({ type: 'success', text: 'Study material deleted' });
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to delete study material' });
    }
  };

  const handleCreateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/academics/homework', {
        method: 'POST',
        body: JSON.stringify(hwForm),
      });
      setNotificationMsg({ type: 'success', text: 'Homework assigned successfully!' });
      setShowHomeworkModal(false);
      fetchData();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to create homework' });
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/academics/assignments', {
        method: 'POST',
        body: JSON.stringify(asgForm),
      });
      setNotificationMsg({ type: 'success', text: 'Assignment created successfully!' });
      setShowAssignmentModal(false);
      fetchData();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to create assignment' });
    }
  };

  const handleCreateMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/academics/study-materials', {
        method: 'POST',
        body: JSON.stringify(matForm),
      });
      setNotificationMsg({ type: 'success', text: 'Study material published successfully!' });
      setShowMaterialModal(false);
      fetchData();
    } catch (err: any) {
      setNotificationMsg({ type: 'error', text: err.message || 'Failed to publish study material' });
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
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Academics & Learning</h1>
              <p className="text-xs text-slate-400">
                Oversee daily homework, structured coursework assignments, and learning resources.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeTab === 'HOMEWORK' && (
            <button
              onClick={() => {
                if (classes.length > 0 && !hwForm.classId) setHwForm((f) => ({ ...f, classId: classes[0].id }));
                if (subjects.length > 0 && !hwForm.subjectId) setHwForm((f) => ({ ...f, subjectId: subjects[0].id }));
                setShowHomeworkModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Homework</span>
            </button>
          )}

          {activeTab === 'ASSIGNMENTS' && (
            <button
              onClick={() => {
                if (classes.length > 0 && !asgForm.classId) setAsgForm((f) => ({ ...f, classId: classes[0].id }));
                if (subjects.length > 0 && !asgForm.subjectId) setAsgForm((f) => ({ ...f, subjectId: subjects[0].id }));
                setShowAssignmentModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Assignment</span>
            </button>
          )}

          {activeTab === 'STUDY_MATERIALS' && (
            <button
              onClick={() => {
                if (classes.length > 0 && !matForm.classId) setMatForm((f) => ({ ...f, classId: classes[0].id }));
                if (subjects.length > 0 && !matForm.subjectId) setMatForm((f) => ({ ...f, subjectId: subjects[0].id }));
                setShowMaterialModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs shadow-lg shadow-indigo-500/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Material</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('HOMEWORK')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'HOMEWORK'
              ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Homework Oversight</span>
        </button>

        <button
          onClick={() => setActiveTab('ASSIGNMENTS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'ASSIGNMENTS'
              ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Coursework Assignments</span>
        </button>

        <button
          onClick={() => setActiveTab('STUDY_MATERIALS')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'STUDY_MATERIALS'
              ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>Study Materials & Notes</span>
        </button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
        <div className="md:col-span-2 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by topic title or keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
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

      {/* Tab 1: Homework Content */}
      {activeTab === 'HOMEWORK' && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-16 text-slate-500 text-xs">Loading homework entries...</div>
          ) : homeworkList.length === 0 ? (
            <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
              <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-400">No homework records found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {homeworkList
                .filter((h) => selectedClassId === 'ALL' || h.class.id === selectedClassId)
                .map((hw) => (
                  <div
                    key={hw.id}
                    className="p-5 rounded-2xl border border-slate-800 bg-slate-950/90 hover:border-slate-700 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                            {hw.class.name}
                          </span>
                          <span className="text-xs font-semibold text-indigo-400">
                            {hw.subject.name} ({hw.subject.code})
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white tracking-tight">{hw.title}</h3>
                        <p className="text-xs text-slate-300 line-clamp-2">{hw.description}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteHomework(hw.id)}
                        className="p-1.5 rounded-lg border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-500 hover:text-rose-400 transition-all shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Due Date & Submission Rate */}
                    <div className="space-y-1.5 p-3 bg-slate-900/60 rounded-xl border border-slate-800/80">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          Due: {new Date(hw.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                        <span className="font-bold text-white">
                          {hw.submittedCount} / {hw.totalStudents} submitted ({hw.submissionRate}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-indigo-500 rounded-full transition-all"
                          style={{ width: `${Math.min(100, hw.submissionRate)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span>
                        Teacher: {hw.teacher?.user?.firstName} {hw.teacher?.user?.lastName}
                      </span>
                      <button
                        onClick={() => openHomeworkSubmissions(hw.id)}
                        className="flex items-center gap-1 text-indigo-400 hover:underline font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect Submissions</span>
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Assignments Content */}
      {activeTab === 'ASSIGNMENTS' && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-16 text-slate-500 text-xs">Loading coursework assignments...</div>
          ) : assignmentsList.length === 0 ? (
            <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
              <FileText className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-400">No coursework assignments found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {assignmentsList
                .filter((a) => selectedClassId === 'ALL' || a.class.id === selectedClassId)
                .map((asg) => (
                  <div
                    key={asg.id}
                    className="p-5 rounded-2xl border border-slate-800 bg-slate-950/90 hover:border-slate-700 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                            {asg.class.name}
                          </span>
                          <span className="text-xs font-semibold text-indigo-400">
                            {asg.subject.name} ({asg.subject.code})
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            {asg.maximumMarks} Max Marks
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-white tracking-tight">{asg.title}</h3>
                        <p className="text-xs text-slate-300 line-clamp-2">{asg.description}</p>
                      </div>

                      <button
                        onClick={() => handleDeleteAssignment(asg.id)}
                        className="p-1.5 rounded-lg border border-slate-800 hover:bg-rose-500/10 hover:border-rose-500/30 text-slate-500 hover:text-rose-400 transition-all shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Deadline: {new Date(asg.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                      <span className="font-bold text-white">
                        {asg.submittedCount} / {asg.totalStudents} Submitted ({asg.submissionRate}%)
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                      <span>
                        Assigned by: {asg.teacher?.user?.firstName} {asg.teacher?.user?.lastName}
                      </span>
                      {asg.attachmentUrl && (
                        <a
                          href={asg.attachmentUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-sky-400 hover:underline font-semibold"
                        >
                          <Paperclip className="w-3.5 h-3.5" />
                          <span>Brief Attachment</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Study Materials Content */}
      {activeTab === 'STUDY_MATERIALS' && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-16 text-slate-500 text-xs">Loading study resources...</div>
          ) : studyMaterialsList.length === 0 ? (
            <div className="text-center py-16 bg-slate-950/60 rounded-2xl border border-dashed border-slate-800 space-y-3">
              <FolderOpen className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-400">No study materials published</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {studyMaterialsList
                .filter((m) => selectedClassId === 'ALL' || m.class.id === selectedClassId)
                .map((mat) => (
                  <div
                    key={mat.id}
                    className="p-5 rounded-2xl border border-slate-800 bg-slate-950/90 hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
                          {mat.fileType}
                        </span>
                        <button
                          onClick={() => handleDeleteMaterial(mat.id)}
                          className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="text-sm font-bold text-white">{mat.title}</h3>
                      {mat.description && <p className="text-xs text-slate-400 line-clamp-2">{mat.description}</p>}

                      <div className="text-[11px] text-slate-500 pt-1">
                        <span>{mat.class.name}</span> • <span>{mat.subject.name}</span>
                      </div>
                    </div>

                    <a
                      href={mat.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-900 border border-slate-800 hover:bg-indigo-500/20 hover:border-indigo-500/30 text-indigo-400 font-bold text-xs transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Resource</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Homework Submissions Inspection Modal */}
      {selectedHomeworkDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-start justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-400">
                  {selectedHomeworkDetail.class.name} • {selectedHomeworkDetail.subject.name}
                </span>
                <h2 className="text-lg font-bold text-white mt-0.5">{selectedHomeworkDetail.title}</h2>
                <p className="text-xs text-slate-400 mt-1">{selectedHomeworkDetail.description}</p>
              </div>
              <button
                onClick={() => setSelectedHomeworkDetail(null)}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              <div className="border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-slate-400 font-bold uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Roll #</th>
                      <th className="py-2.5 px-3">Student Name</th>
                      <th className="py-2.5 px-3">Section</th>
                      <th className="py-2.5 px-3">Submission Status</th>
                      <th className="py-2.5 px-3">Submitted At</th>
                      <th className="py-2.5 px-3">Attachment / Answer</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-900/60">
                    {selectedHomeworkDetail.roster?.map((stu: any) => (
                      <tr key={stu.studentId} className="hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-mono font-bold text-white">{stu.rollNumber}</td>
                        <td className="py-2.5 px-3 font-semibold text-white">
                          {stu.firstName} {stu.lastName}
                        </td>
                        <td className="py-2.5 px-3 text-slate-400 font-bold">{stu.sectionName}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              stu.isSubmitted
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            }`}
                          >
                            {stu.isSubmitted ? 'SUBMITTED' : 'PENDING'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-400">
                          {stu.submittedAt
                            ? new Date(stu.submittedAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '—'}
                        </td>
                        <td className="py-2.5 px-3">
                          {stu.fileUrl ? (
                            <a
                              href={stu.fileUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-sky-400 hover:underline flex items-center gap-1 font-semibold"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                              <span>View Work</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : stu.submissionText ? (
                            <span className="text-slate-300 italic">{stu.submissionText}</span>
                          ) : (
                            <span className="text-slate-600">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 flex justify-end bg-slate-950">
              <button
                onClick={() => setSelectedHomeworkDetail(null)}
                className="px-4 py-2 rounded-xl border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-900"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Homework Modal */}
      {showHomeworkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white">Assign Daily Homework</h2>
              <button onClick={() => setShowHomeworkModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateHomework} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Homework Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 5 Trigonometry Exercise 5.1"
                  value={hwForm.title}
                  onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Class *</label>
                  <select
                    required
                    value={hwForm.classId}
                    onChange={(e) => setHwForm({ ...hwForm, classId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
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
                    value={hwForm.subjectId}
                    onChange={(e) => setHwForm({ ...hwForm, subjectId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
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

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Due Date *</label>
                <input
                  type="date"
                  required
                  value={hwForm.dueDate}
                  onChange={(e) => setHwForm({ ...hwForm, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Detailed Instructions *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Specific questions, exercises, or references for students..."
                  value={hwForm.description}
                  onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowHomeworkModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs"
                >
                  Assign Homework
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Assignment Modal */}
      {showAssignmentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white">Create Coursework Assignment</h2>
              <button onClick={() => setShowAssignmentModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Assignment Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Science Project: Energy Conservation Report"
                  value={asgForm.title}
                  onChange={(e) => setAsgForm({ ...asgForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Class *</label>
                  <select
                    required
                    value={asgForm.classId}
                    onChange={(e) => setAsgForm({ ...asgForm, classId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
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
                    value={asgForm.subjectId}
                    onChange={(e) => setAsgForm({ ...asgForm, subjectId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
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
                  <label className="block text-xs font-bold text-slate-300 mb-1">Deadline *</label>
                  <input
                    type="date"
                    required
                    value={asgForm.deadline}
                    onChange={(e) => setAsgForm({ ...asgForm, deadline: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Maximum Marks *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={asgForm.maximumMarks}
                    onChange={(e) => setAsgForm({ ...asgForm, maximumMarks: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Assignment Guidelines *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Rubric, submission format, and project guidelines..."
                  value={asgForm.description}
                  onChange={(e) => setAsgForm({ ...asgForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAssignmentModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs"
                >
                  Publish Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload Material Modal */}
      {showMaterialModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h2 className="text-base font-bold text-white">Upload Study Material</h2>
              <button onClick={() => setShowMaterialModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMaterial} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Material Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chapter 4 Revision Notes & Formula Sheet"
                  value={matForm.title}
                  onChange={(e) => setMatForm({ ...matForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">Class *</label>
                  <select
                    required
                    value={matForm.classId}
                    onChange={(e) => setMatForm({ ...matForm, classId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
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
                    value={matForm.subjectId}
                    onChange={(e) => setMatForm({ ...matForm, subjectId: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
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
                  <label className="block text-xs font-bold text-slate-300 mb-1">Resource Type *</label>
                  <select
                    value={matForm.fileType}
                    onChange={(e) => setMatForm({ ...matForm, fileType: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="PDF">PDF Document</option>
                    <option value="PPT">Presentation (PPT)</option>
                    <option value="DOC">Word Document (DOC)</option>
                    <option value="LINK">Online Resource Link</option>
                    <option value="IMG">Diagram / Infographic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1">File / Resource URL *</label>
                  <input
                    type="url"
                    required
                    placeholder="https://example.com/notes.pdf"
                    value={matForm.fileUrl}
                    onChange={(e) => setMatForm({ ...matForm, fileUrl: e.target.value })}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  Description <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Key topics covered in this resource..."
                  value={matForm.description}
                  onChange={(e) => setMatForm({ ...matForm, description: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowMaterialModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 text-xs text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs"
                >
                  Upload Material
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
