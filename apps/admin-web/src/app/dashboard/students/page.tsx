'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Users,
  Plus,
  Upload,
  Download,
  Search,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  X,
  FileSpreadsheet,
  KeyRound,
  GraduationCap,
  ShieldCheck,
  Calendar,
  Layers,
} from 'lucide-react';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('');
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Manual Add Form
  const [newStudent, setNewStudent] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    studentIdCode: '',
    admissionNumber: '',
    rollNumber: '',
    classId: '',
    sectionId: '',
    academicSessionId: '',
    stream: 'GENERAL',
    gender: 'Male',
    dob: '',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
  });

  // Bulk Import Form
  const [importCsvText, setImportCsvText] = useState('');
  const [importFileName, setImportFileName] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);

  const loadData = async () => {
    try {
      const [cList, sessList] = await Promise.all([
        apiRequest('/classes'),
        apiRequest('/academic-sessions'),
      ]);
      setClasses(cList);
      setSessions(sessList);

      const activeSess = sessList.find((s: any) => s.isCurrent) || sessList[0];
      if (activeSess) {
        setSelectedSessionId(activeSess.id);
        setNewStudent((prev) => ({ ...prev, academicSessionId: activeSess.id }));
      }

      if (cList.length > 0) {
        setNewStudent((prev) => ({
          ...prev,
          classId: cList[0].id,
          sectionId: cList[0].sections[0]?.id || '',
        }));
      }

      // Load initial students
      const stuList = await apiRequest('/students');
      setStudents(stuList);
    } catch (e: any) {
      console.error(e);
      setNotificationMsg({ type: 'error', text: e.message || 'Failed to load student data' });
    } finally {
      setIsLoading(false);
    }
  };

  const loadStudents = async (classId?: string, sectionId?: string, sessionId?: string) => {
    try {
      let query = '';
      const params: string[] = [];
      if (classId) params.push(`classId=${classId}`);
      if (sectionId) params.push(`sectionId=${sectionId}`);
      if (sessionId) params.push(`academicSessionId=${sessionId}`);
      if (params.length > 0) query = `?${params.join('&')}`;

      const stuList = await apiRequest(`/students${query}`);
      setStudents(stuList);
    } catch (e: any) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleClassFilterChange = (cId: string) => {
    setSelectedClassId(cId);
    setSelectedSectionId('');
    loadStudents(cId, '', selectedSessionId);
  };

  const handleSectionFilterChange = (sId: string) => {
    setSelectedSectionId(sId);
    loadStudents(selectedClassId, sId, selectedSessionId);
  };

  const handleSessionFilterChange = (sessId: string) => {
    setSelectedSessionId(sessId);
    loadStudents(selectedClassId, selectedSectionId, sessId);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest('/students', {
        method: 'POST',
        body: JSON.stringify(newStudent),
      });
      setNotificationMsg({
        type: 'success',
        text: `Student created successfully! Activation Code: ${res.activationCode || 'Generated'}`,
      });
      setShowAddModal(false);
      loadStudents(selectedClassId, selectedSectionId, selectedSessionId);
      // Reset form
      setNewStudent((prev) => ({
        ...prev,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        studentIdCode: '',
        admissionNumber: '',
        rollNumber: '',
        dob: '',
        parentName: '',
        parentPhone: '',
        parentEmail: '',
      }));
    } catch (e: any) {
      setNotificationMsg({ type: 'error', text: e.message });
    }
  };

  const downloadCsvTemplate = async () => {
    try {
      const tpl = await apiRequest('/students/bulk/template');
      const blob = new Blob([tpl.csvTemplate], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'student_import_template.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e: any) {
      setNotificationMsg({ type: 'error', text: e.message });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setImportCsvText(text);
      setValidationResult(null);
    };
    reader.readAsText(file);
  };

  const parseCsvToRows = (csv: string): any[] => {
    const lines = csv.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map((h) => h.trim().replace(/^["']|["']$/g, ''));
    const rows: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map((v) => v.trim().replace(/^["']|["']$/g, ''));
      if (values.length === 0 || values.every((v) => !v)) continue;

      const obj: any = {};
      headers.forEach((h, idx) => {
        const val = values[idx] || '';
        if (h.toLowerCase().includes('admission')) obj.admissionNumber = val;
        else if (h.toLowerCase().includes('student id')) obj.studentIdCode = val;
        else if (h.toLowerCase().includes('student name')) obj.studentName = val;
        else if (h.toLowerCase().includes('student email')) obj.email = val;
        else if (h.toLowerCase().includes('student phone')) obj.phone = val;
        else if (h.toLowerCase().includes('gender')) obj.gender = val;
        else if (h.toLowerCase().includes('dob')) obj.dob = val;
        else if (h.toLowerCase().includes('roll')) obj.rollNumber = val;
        else if (h.toLowerCase().includes('stream')) obj.stream = val || 'GENERAL';
        else if (h.toLowerCase().includes('parent name')) obj.parentName = val;
        else if (h.toLowerCase().includes('parent phone')) obj.parentPhone = val;
        else if (h.toLowerCase().includes('parent email')) obj.parentEmail = val;
      });

      // Attach selected academic target class, section, session
      obj.academicSessionId = selectedSessionId;
      obj.classId = selectedClassId || (classes[0]?.id || '');
      obj.sectionId = selectedSectionId || (classes.find((c) => c.id === obj.classId)?.sections[0]?.id || '');

      rows.push(obj);
    }

    return rows;
  };

  const handleValidateCsv = async () => {
    const rows = parseCsvToRows(importCsvText);
    if (rows.length === 0) {
      setNotificationMsg({ type: 'error', text: 'CSV file contains no valid student rows' });
      return;
    }

    setIsValidating(true);
    try {
      const res = await apiRequest('/students/bulk/validate', {
        method: 'POST',
        body: JSON.stringify({ rows }),
      });
      setValidationResult(res);
    } catch (e: any) {
      setNotificationMsg({ type: 'error', text: e.message });
    } finally {
      setIsValidating(false);
    }
  };

  const handleExecuteImport = async () => {
    const rows = parseCsvToRows(importCsvText);
    if (rows.length === 0) return;

    setIsImporting(true);
    try {
      const res = await apiRequest('/students/bulk/import', {
        method: 'POST',
        body: JSON.stringify({ rows }),
      });
      setNotificationMsg({ type: 'success', text: res.message });
      setShowImportModal(false);
      setImportCsvText('');
      setImportFileName('');
      setValidationResult(null);
      loadStudents(selectedClassId, selectedSectionId, selectedSessionId);
    } catch (e: any) {
      setNotificationMsg({ type: 'error', text: e.message });
    } finally {
      setIsImporting(false);
    }
  };

  // Filter students by search
  const filteredStudents = students.filter((s) => {
    const fullName = `${s.user?.firstName || ''} ${s.user?.lastName || ''}`.toLowerCase();
    const idCode = (s.studentIdCode || '').toLowerCase();
    const admNo = (s.admissionNumber || '').toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    return fullName.includes(q) || idCode.includes(q) || admNo.includes(q);
  });

  const selectedClass = classes.find((c) => c.id === selectedClassId);

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notificationMsg && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between shadow-lg border ${
            notificationMsg.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
          }`}
        >
          <div className="flex items-center gap-3">
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <p className="text-sm font-medium">{notificationMsg.text}</p>
          </div>
          <button
            onClick={() => setNotificationMsg(null)}
            className="p-1 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3">
            <Users className="w-7 h-7 text-sky-400" />
            Student Management
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Bulk onboarding engine, academic session enrollment, and individual registration
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setShowImportModal(true)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-sky-400 border border-sky-500/30 rounded-xl font-medium text-sm flex items-center gap-2 transition"
          >
            <Upload className="w-4 h-4" />
            Bulk Import Students
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white rounded-xl font-medium text-sm flex items-center gap-2 shadow-lg shadow-sky-500/20 transition"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Academic Session Filter */}
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <select
              value={selectedSessionId}
              onChange={(e) => handleSessionFilterChange(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {sessions.map((sess) => (
                <option key={sess.id} value={sess.id}>
                  Session: {sess.name} {sess.isCurrent ? '(Active)' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Class Filter */}
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-slate-400" />
            <select
              value={selectedClassId}
              onChange={(e) => handleClassFilterChange(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="">All Classes</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          {/* Section Filter */}
          {selectedClass && (
            <select
              value={selectedSectionId}
              onChange={(e) => handleSectionFilterChange(e.target.value)}
              className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="">All Sections</option>
              {selectedClass.sections.map((sec: any) => (
                <option key={sec.id} value={sec.id}>
                  Section {sec.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, ID, admission #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-4 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950/80 text-xs uppercase tracking-wider text-slate-400 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Student ID / Adm #</th>
                <th className="px-6 py-4">Class & Section</th>
                <th className="px-6 py-4">Roll #</th>
                <th className="px-6 py-4">Academic Session</th>
                <th className="px-6 py-4">Account Status</th>
                <th className="px-6 py-4">Parent / Guardian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    Loading student directory...
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                    No student records found matching selection.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const isPending = s.user?.accountStatus === 'PENDING_ACTIVATION';
                  const activeEnrollment = s.enrollments?.[0];
                  return (
                    <tr key={s.id} className="hover:bg-slate-800/30 transition">
                      {/* Name & Email */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs uppercase shadow-md shadow-sky-500/20">
                            {s.user?.firstName?.charAt(0)}
                            {s.user?.lastName?.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-white">
                              {s.user?.firstName} {s.user?.lastName}
                            </div>
                            <div className="text-xs text-slate-400">{s.user?.email}</div>
                          </div>
                        </div>
                      </td>

                      {/* IDs */}
                      <td className="px-6 py-4">
                        <div className="text-xs font-mono text-sky-400 font-semibold">{s.studentIdCode}</div>
                        <div className="text-[11px] font-mono text-slate-400">{s.admissionNumber}</div>
                      </td>

                      {/* Class */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 text-slate-200 border border-slate-700">
                          {s.class?.name} - {s.section?.name}
                        </span>
                        {activeEnrollment?.stream && activeEnrollment.stream !== 'GENERAL' && (
                          <div className="text-[10px] text-indigo-400 font-medium mt-0.5">
                            Stream: {activeEnrollment.stream}
                          </div>
                        )}
                      </td>

                      {/* Roll Number */}
                      <td className="px-6 py-4 font-mono font-bold text-white">
                        {s.rollNumber}
                      </td>

                      {/* Session */}
                      <td className="px-6 py-4 text-xs text-slate-300">
                        {s.academicSession?.name || '2026-27'}
                        {s.enrollments && s.enrollments.length > 1 && (
                          <div className="text-[10px] text-emerald-400">
                            +{s.enrollments.length - 1} past session(s)
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {isPending ? (
                          <div className="space-y-1">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30">
                              <KeyRound className="w-3 h-3" />
                              Pending Activation
                            </span>
                            {s.user?.activationCode && (
                              <div className="text-[10px] font-mono text-slate-400">
                                Code: <span className="text-sky-400 font-semibold">{s.user.activationCode}</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            <ShieldCheck className="w-3 h-3" />
                            Active
                          </span>
                        )}
                      </td>

                      {/* Parent */}
                      <td className="px-6 py-4 text-xs text-slate-300">
                        {s.parents && s.parents.length > 0 ? (
                          <div>
                            <div className="font-medium text-white">
                              {s.parents[0].parent?.user?.firstName} {s.parents[0].parent?.user?.lastName}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {s.parents[0].parent?.user?.phone || s.parents[0].parent?.user?.email}
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-500 italic">Not Linked</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL 1: MANUAL ADD STUDENT */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-sky-400" />
                  Register Individual Student
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Creates student record with enrollment in active session and generates account activation code
                </p>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Row 1: Names */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav"
                    value={newStudent.firstName}
                    onChange={(e) => setNewStudent({ ...newStudent, firstName: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sharma"
                    value={newStudent.lastName}
                    onChange={(e) => setNewStudent({ ...newStudent, lastName: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              {/* Row 2: Identifiers */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Admission Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. ADM-2026-105"
                    value={newStudent.admissionNumber}
                    onChange={(e) => setNewStudent({ ...newStudent, admissionNumber: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Student ID Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. STU-2026-005"
                    value={newStudent.studentIdCode}
                    onChange={(e) => setNewStudent({ ...newStudent, studentIdCode: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Roll Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 5"
                    value={newStudent.rollNumber}
                    onChange={(e) => setNewStudent({ ...newStudent, rollNumber: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              {/* Row 3: Class, Section, Session */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Class *</label>
                  <select
                    value={newStudent.classId}
                    onChange={(e) => {
                      const cId = e.target.value;
                      const cls = classes.find((c) => c.id === cId);
                      setNewStudent({
                        ...newStudent,
                        classId: cId,
                        sectionId: cls?.sections[0]?.id || '',
                      });
                    }}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Section *</label>
                  <select
                    value={newStudent.sectionId}
                    onChange={(e) => setNewStudent({ ...newStudent, sectionId: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {classes
                      .find((c) => c.id === newStudent.classId)
                      ?.sections.map((sec: any) => (
                        <option key={sec.id} value={sec.id}>
                          Section {sec.name}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Academic Session *</label>
                  <select
                    value={newStudent.academicSessionId}
                    onChange={(e) => setNewStudent({ ...newStudent, academicSessionId: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    {sessions.map((sess) => (
                      <option key={sess.id} value={sess.id}>
                        {sess.name} {sess.isCurrent ? '(Active)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 4: Email, Phone, Stream */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Student Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="student@abc.school"
                    value={newStudent.email}
                    onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Student Phone</label>
                  <input
                    type="text"
                    placeholder="e.g. 9876543210"
                    value={newStudent.phone}
                    onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Stream</label>
                  <select
                    value={newStudent.stream}
                    onChange={(e) => setNewStudent({ ...newStudent, stream: e.target.value })}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="GENERAL">General</option>
                    <option value="SCIENCE">Science</option>
                    <option value="COMMERCE">Commerce</option>
                    <option value="HUMANITIES">Humanities</option>
                  </select>
                </div>
              </div>

              {/* Parent Info */}
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl space-y-3">
                <span className="text-xs font-semibold text-sky-400 uppercase tracking-wider block">
                  Parent / Guardian Details (Optional Link)
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Parent Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Rajesh Sharma"
                      value={newStudent.parentName}
                      onChange={(e) => setNewStudent({ ...newStudent, parentName: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Parent Phone</label>
                    <input
                      type="text"
                      placeholder="e.g. 9876500000"
                      value={newStudent.parentPhone}
                      onChange={(e) => setNewStudent({ ...newStudent, parentPhone: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-400 mb-1">Parent Email</label>
                    <input
                      type="email"
                      placeholder="parent@gmail.com"
                      value={newStudent.parentEmail}
                      onChange={(e) => setNewStudent({ ...newStudent, parentEmail: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-sky-500 hover:bg-sky-400 text-white rounded-xl text-sm font-semibold shadow-lg shadow-sky-500/20"
                >
                  Save & Generate Activation Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: BULK IMPORT STUDENTS */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-sky-400" />
                  Bulk Import Students (Primary Onboarding Engine)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Upload CSV roster for active session, validate duplicate checks and row errors, then confirm transactional import
                </p>
              </div>
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setValidationResult(null);
                  setImportCsvText('');
                }}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
              {/* Target Class & Session Reminder */}
              <div className="flex items-center justify-between p-3.5 bg-sky-500/10 border border-sky-500/20 rounded-xl text-xs text-sky-300">
                <div>
                  Target Import Session:{' '}
                  <span className="font-bold text-white">
                    {sessions.find((s) => s.id === selectedSessionId)?.name || 'Active Session'}
                  </span>{' '}
                  | Target Class:{' '}
                  <span className="font-bold text-white">
                    {classes.find((c) => c.id === selectedClassId)?.name || classes[0]?.name || 'Auto'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={downloadCsvTemplate}
                  className="px-3 py-1 bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 font-semibold rounded-lg flex items-center gap-1.5 transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV Template
                </button>
              </div>

              {/* Upload Input */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-300">
                  Select CSV File or Paste Content
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="block w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-sky-400 hover:file:bg-slate-700 cursor-pointer"
                  />
                  {importFileName && (
                    <span className="text-xs text-emerald-400 font-medium whitespace-nowrap">
                      Loaded: {importFileName}
                    </span>
                  )}
                </div>
                <textarea
                  rows={6}
                  placeholder="Or paste CSV text directly here..."
                  value={importCsvText}
                  onChange={(e) => {
                    setImportCsvText(e.target.value);
                    setValidationResult(null);
                  }}
                  className="w-full bg-slate-950 font-mono text-xs border border-slate-800 rounded-xl p-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              {/* Validate Action */}
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleValidateCsv}
                  disabled={!importCsvText.trim() || isValidating}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white font-medium text-xs rounded-xl flex items-center gap-2 border border-slate-700"
                >
                  {isValidating ? 'Validating CSV...' : 'Validate & Preview Data'}
                </button>

                {validationResult && (
                  <div className="flex items-center gap-3 text-xs">
                    <span className="px-2.5 py-1 bg-slate-800 rounded-lg text-slate-300">
                      Total: <strong>{validationResult.totalRows}</strong>
                    </span>
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 rounded-lg font-medium">
                      Valid: <strong>{validationResult.validCount}</strong>
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg font-medium ${
                        validationResult.errorCount > 0
                          ? 'bg-rose-500/20 text-rose-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      Errors: <strong>{validationResult.errorCount}</strong>
                    </span>
                    <span className="px-2.5 py-1 bg-amber-500/20 text-amber-400 rounded-lg font-medium">
                      Duplicates: <strong>{validationResult.duplicateCount}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Validation Errors Table (Section 8: Show exact row errors) */}
              {validationResult && validationResult.errors.length > 0 && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs">
                    <AlertTriangle className="w-4 h-4" />
                    Row-Level Validation Errors Detected:
                  </div>
                  <div className="max-h-36 overflow-y-auto space-y-1">
                    {validationResult.errors.map((err: any, idx: number) => (
                      <div key={idx} className="text-xs text-rose-300 flex items-center gap-2">
                        <span className="font-mono font-bold text-rose-400">Row {err.rowNumber}:</span>
                        <span>{err.message}</span>
                        {err.value && <span className="text-slate-400 font-mono">({err.value})</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Preview Table */}
              {validationResult && validationResult.previewRows.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-slate-300">Data Preview:</span>
                  <div className="max-h-52 overflow-y-auto border border-slate-800 rounded-xl">
                    <table className="w-full text-left text-xs text-slate-300">
                      <thead className="bg-slate-950 text-slate-400 sticky top-0">
                        <tr>
                          <th className="px-3 py-2">Row</th>
                          <th className="px-3 py-2">Status</th>
                          <th className="px-3 py-2">Adm #</th>
                          <th className="px-3 py-2">Student ID</th>
                          <th className="px-3 py-2">Name</th>
                          <th className="px-3 py-2">Email</th>
                          <th className="px-3 py-2">Roll</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800">
                        {validationResult.previewRows.map((r: any) => (
                          <tr
                            key={r.rowNumber}
                            className={r.isValid ? 'hover:bg-slate-800/40' : 'bg-rose-950/20 text-rose-300'}
                          >
                            <td className="px-3 py-1.5 font-mono">{r.rowNumber}</td>
                            <td className="px-3 py-1.5">
                              {r.isValid ? (
                                <span className="text-emerald-400 font-semibold">Valid</span>
                              ) : (
                                <span className="text-rose-400 font-semibold">Error</span>
                              )}
                            </td>
                            <td className="px-3 py-1.5 font-mono">{r.admissionNumber}</td>
                            <td className="px-3 py-1.5 font-mono">{r.studentIdCode}</td>
                            <td className="px-3 py-1.5 font-semibold text-white">{r.studentName}</td>
                            <td className="px-3 py-1.5">{r.email}</td>
                            <td className="px-3 py-1.5 font-mono">{r.rollNumber}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteImport}
                  disabled={
                    !validationResult ||
                    validationResult.errorCount > 0 ||
                    validationResult.validCount === 0 ||
                    isImporting
                  }
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl text-sm font-semibold shadow-lg shadow-emerald-500/20"
                >
                  {isImporting
                    ? 'Importing...'
                    : `Confirm & Import ${validationResult?.validCount || 0} Students`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
