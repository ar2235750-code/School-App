'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  Plus,
  BookOpen,
  Award,
  X,
  MoreVertical,
  UserX,
  UserCheck,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Status Filter State
  const [statusFilter, setStatusFilter] = useState<'active' | 'inactive'>('active');
  const [activeMenuTeacherId, setActiveMenuTeacherId] = useState<string | null>(null);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showClassTeacherModal, setShowClassTeacherModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState<any>(null);

  // Confirmation / Action Modals
  const [deactivateModal, setDeactivateModal] = useState<{ isOpen: boolean; teacher: any }>({
    isOpen: false,
    teacher: null,
  });
  const [reactivateModal, setReactivateModal] = useState<{ isOpen: boolean; teacher: any }>({
    isOpen: false,
    teacher: null,
  });
  const [removeSubjectModal, setRemoveSubjectModal] = useState<{
    isOpen: boolean;
    assignment: any;
    teacher: any;
  }>({
    isOpen: false,
    assignment: null,
    teacher: null,
  });
  const [removeClassTeacherModal, setRemoveClassTeacherModal] = useState<{
    isOpen: boolean;
    assignment: any;
    teacher: any;
  }>({
    isOpen: false,
    assignment: null,
    teacher: null,
  });
  const [changeClassTeacherModal, setChangeClassTeacherModal] = useState<{
    isOpen: boolean;
    assignment: any;
    teacher: any;
    newTeacherId: string;
  }>({
    isOpen: false,
    assignment: null,
    teacher: null,
    newTeacherId: '',
  });

  // Form states
  const [newTeacher, setNewTeacher] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    teacherIdCode: '',
    department: 'Mathematics',
    qualification: 'M.Sc. Mathematics, B.Ed.',
    experienceYears: 5,
  });

  const [subjectAssignment, setSubjectAssignment] = useState({
    classId: '',
    sectionId: '',
    subjectId: '',
  });

  const [classTeacherAssignment, setClassTeacherAssignment] = useState({
    classId: '',
    sectionId: '',
    academicSessionId: '',
  });

  const [notificationMsg, setNotificationMsg] = useState('');

  const loadData = async () => {
    try {
      const [tList, cList, sList, sessList] = await Promise.all([
        apiRequest('/teachers'),
        apiRequest('/classes'),
        apiRequest('/subjects'),
        apiRequest('/academic-sessions'),
      ]);
      setTeachers(tList);
      setClasses(cList);
      setSubjects(sList);
      setSessions(sessList);

      if (cList.length > 0 && cList[0].sections.length > 0) {
        setSubjectAssignment({
          classId: cList[0].id,
          sectionId: cList[0].sections[0].id,
          subjectId: sList.length > 0 ? sList[0].id : '',
        });
      }

      if (cList.length > 0 && cList[0].sections.length > 0 && sessList.length > 0) {
        setClassTeacherAssignment({
          classId: cList[0].id,
          sectionId: cList[0].sections[0].id,
          academicSessionId: sessList[0].id,
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter teachers by active status
  const activeTeachers = teachers.filter(
    (t) => t.user?.isActive !== false && t.user?.accountStatus !== 'DEACTIVATED'
  );
  const inactiveTeachers = teachers.filter(
    (t) => t.user?.isActive === false || t.user?.accountStatus === 'DEACTIVATED'
  );
  const displayedTeachers = statusFilter === 'active' ? activeTeachers : inactiveTeachers;

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/teachers', {
        method: 'POST',
        body: JSON.stringify(newTeacher),
      });
      setShowAddModal(false);
      setNotificationMsg(`Teacher ${newTeacher.firstName} ${newTeacher.lastName} registered successfully!`);
      // Reset form
      setNewTeacher({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        teacherIdCode: '',
        department: 'Mathematics',
        qualification: 'M.Sc. Mathematics, B.Ed.',
        experienceYears: 5,
      });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error creating teacher');
    }
  };

  const handleAssignSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/teacher-assignments/subject', {
        method: 'POST',
        body: JSON.stringify({
          teacherId: selectedTeacher.id,
          classId: subjectAssignment.classId,
          sectionId: subjectAssignment.sectionId,
          subjectId: subjectAssignment.subjectId,
        }),
      });
      setShowAssignModal(false);
      setNotificationMsg(`Subject assigned to ${selectedTeacher.user.firstName}!`);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error assigning subject');
    }
  };

  const handleAssignClassTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/teacher-assignments/class-teacher', {
        method: 'POST',
        body: JSON.stringify({
          teacherId: selectedTeacher.id,
          classId: classTeacherAssignment.classId,
          sectionId: classTeacherAssignment.sectionId,
          academicSessionId: classTeacherAssignment.academicSessionId,
        }),
      });
      setShowClassTeacherModal(false);
      setNotificationMsg(`${selectedTeacher.user.firstName} assigned as Class Teacher!`);
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error assigning Class Teacher');
    }
  };

  // Deactivate teacher handler
  const handleDeactivateTeacher = async () => {
    if (!deactivateModal.teacher) return;
    try {
      await apiRequest(`/teachers/${deactivateModal.teacher.id}/deactivate`, {
        method: 'PATCH',
      });
      setNotificationMsg(`Teacher ${deactivateModal.teacher.user.firstName} ${deactivateModal.teacher.user.lastName} deactivated successfully.`);
      setDeactivateModal({ isOpen: false, teacher: null });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error deactivating teacher');
    }
  };

  // Reactivate teacher handler
  const handleReactivateTeacher = async () => {
    if (!reactivateModal.teacher) return;
    try {
      await apiRequest(`/teachers/${reactivateModal.teacher.id}/reactivate`, {
        method: 'PATCH',
      });
      setNotificationMsg(`Teacher ${reactivateModal.teacher.user.firstName} ${reactivateModal.teacher.user.lastName} reactivated successfully.`);
      setReactivateModal({ isOpen: false, teacher: null });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error reactivating teacher');
    }
  };

  // Remove Subject Assignment handler
  const handleRemoveSubject = async () => {
    if (!removeSubjectModal.assignment) return;
    try {
      await apiRequest(`/teacher-assignments/subject/${removeSubjectModal.assignment.id}`, {
        method: 'DELETE',
      });
      setNotificationMsg(`Subject assignment removed.`);
      setRemoveSubjectModal({ isOpen: false, assignment: null, teacher: null });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error removing subject assignment');
    }
  };

  // Remove Class Teacher Assignment handler
  const handleRemoveClassTeacher = async () => {
    if (!removeClassTeacherModal.assignment) return;
    try {
      await apiRequest(`/teacher-assignments/class-teacher/${removeClassTeacherModal.assignment.id}`, {
        method: 'DELETE',
      });
      setNotificationMsg(`Class Teacher responsibility removed.`);
      setRemoveClassTeacherModal({ isOpen: false, assignment: null, teacher: null });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error removing Class Teacher assignment');
    }
  };

  // Change Class Teacher handler
  const handleChangeClassTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!changeClassTeacherModal.assignment || !changeClassTeacherModal.newTeacherId) return;
    try {
      await apiRequest('/teacher-assignments/class-teacher', {
        method: 'POST',
        body: JSON.stringify({
          teacherId: changeClassTeacherModal.newTeacherId,
          classId: changeClassTeacherModal.assignment.classId,
          sectionId: changeClassTeacherModal.assignment.sectionId,
          academicSessionId: changeClassTeacherModal.assignment.academicSessionId,
        }),
      });
      setNotificationMsg('Class Teacher successfully changed!');
      setChangeClassTeacherModal({ isOpen: false, assignment: null, teacher: null, newTeacherId: '' });
      loadData();
    } catch (err: any) {
      alert(err.message || 'Error changing Class Teacher');
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">Faculty Management</span>
          <h1 className="text-2xl font-black text-white tracking-tight">Teachers & Responsibilities</h1>
          <p className="text-xs text-slate-400 mt-1">
            Assign Subject Teacher roles and designated Class Teacher duties per section.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shadow-lg shadow-sky-500/20 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Teacher</span>
        </button>
      </div>

      {/* Notification Toast */}
      {notificationMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center justify-between shadow-lg">
          <span>{notificationMsg}</span>
          <button onClick={() => setNotificationMsg('')} className="hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Active / Inactive Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setStatusFilter('active')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            statusFilter === 'active'
              ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
          }`}
        >
          Active Teachers ({activeTeachers.length})
        </button>
        <button
          onClick={() => setStatusFilter('inactive')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            statusFilter === 'inactive'
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-sm'
              : 'text-slate-400 hover:text-white hover:bg-slate-900 border border-transparent'
          }`}
        >
          Inactive / Archived ({inactiveTeachers.length})
        </button>
      </div>

      {/* Teachers List */}
      {displayedTeachers.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <p className="text-sm font-semibold text-slate-300">
            No {statusFilter === 'active' ? 'active' : 'inactive'} teachers found
          </p>
          <p className="text-xs text-slate-500">
            {statusFilter === 'active'
              ? 'Click "Register New Teacher" above to add faculty members.'
              : 'Deactivated teachers will appear here. Their historical records remain preserved.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayedTeachers.map((teacher) => {
            const isClassTeacher =
              teacher.classTeacherAssignments && teacher.classTeacherAssignments.length > 0;
            const isInactive =
              teacher.user?.isActive === false || teacher.user?.accountStatus === 'DEACTIVATED';

            return (
              <div
                key={teacher.id}
                className={`p-5 rounded-2xl bg-slate-950 border flex flex-col justify-between space-y-4 transition-all relative ${
                  isInactive
                    ? 'border-amber-900/30 opacity-80 hover:opacity-100'
                    : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-3">
                  {/* Top Bar: Avatar, Names, Badge & Action Menu */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-base ${
                          isInactive
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-sky-500/20 text-sky-400'
                        }`}
                      >
                        {teacher.user?.firstName?.[0] || 'T'}
                        {teacher.user?.lastName?.[0] || ''}
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white flex items-center gap-2">
                          {teacher.user?.firstName} {teacher.user?.lastName}
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono font-normal">
                            {teacher.teacherIdCode}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-400">
                          {teacher.user?.email} • {teacher.user?.phone || 'No phone'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {isClassTeacher && (
                        <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 text-[11px] font-bold">
                          Class Teacher
                        </span>
                      )}

                      {isInactive && (
                        <span className="px-2.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-[11px] font-bold">
                          Inactive
                        </span>
                      )}

                      {/* 3-Dot Action Menu */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActiveMenuTeacherId(
                              activeMenuTeacherId === teacher.id ? null : teacher.id
                            )
                          }
                          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
                          title="Manage Teacher"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {activeMenuTeacherId === teacher.id && (
                          <div
                            className="absolute right-0 top-8 z-30 w-48 py-1 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl animate-in fade-in zoom-in-95 duration-100"
                            onMouseLeave={() => setActiveMenuTeacherId(null)}
                          >
                            {!isInactive ? (
                              <button
                                onClick={() => {
                                  setActiveMenuTeacherId(null);
                                  setDeactivateModal({ isOpen: true, teacher });
                                }}
                                className="w-full px-3 py-2 text-left text-xs font-medium text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 transition-colors"
                              >
                                <UserX className="w-3.5 h-3.5" />
                                <span>Deactivate Teacher</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setActiveMenuTeacherId(null);
                                  setReactivateModal({ isOpen: true, teacher });
                                }}
                                className="w-full px-3 py-2 text-left text-xs font-medium text-emerald-400 hover:bg-emerald-500/10 flex items-center gap-2 transition-colors"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Reactivate Teacher</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Clean Teacher Details (Department Only, Qualification removed from card per requirement) */}
                  <div className="text-xs text-slate-400 space-y-1">
                    <p>
                      <span className="text-slate-500">Department:</span> {teacher.department || 'N/A'}
                    </p>
                  </div>

                  {/* Class Teacher Duties */}
                  {isClassTeacher && (
                    <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-900/50 space-y-2">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                        Class Teacher For
                      </span>
                      <div className="space-y-1.5">
                        {teacher.classTeacherAssignments.map((cta: any) => (
                          <div
                            key={cta.id}
                            className="flex items-center justify-between gap-2 p-1.5 px-2.5 rounded-lg bg-indigo-900/50 border border-indigo-800/40 text-xs"
                          >
                            <span className="font-semibold text-white">
                              {cta.class?.name} - Section {cta.section?.name}{' '}
                              <span className="text-[10px] text-indigo-300 font-normal">
                                ({cta.academicSession?.name})
                              </span>
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  const otherTeachers = activeTeachers.filter(
                                    (t) => t.id !== teacher.id
                                  );
                                  setChangeClassTeacherModal({
                                    isOpen: true,
                                    assignment: cta,
                                    teacher,
                                    newTeacherId: otherTeachers.length > 0 ? otherTeachers[0].id : '',
                                  });
                                }}
                                className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-800/80 hover:bg-indigo-700 text-indigo-200 transition-colors"
                                title="Change Class Teacher"
                              >
                                Change
                              </button>
                              <button
                                onClick={() =>
                                  setRemoveClassTeacherModal({
                                    isOpen: true,
                                    assignment: cta,
                                    teacher,
                                  })
                                }
                                className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/40 transition-colors"
                                title="Remove Class Teacher assignment"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Subject Assignments */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Assigned Subjects & Sections
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {teacher.subjectAssignments && teacher.subjectAssignments.length > 0 ? (
                        teacher.subjectAssignments.map((sa: any) => (
                          <span
                            key={sa.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-xs font-medium group"
                          >
                            <span>
                              {sa.subject?.name} ({sa.class?.name} - {sa.section?.name})
                            </span>
                            <button
                              onClick={() =>
                                setRemoveSubjectModal({
                                  isOpen: true,
                                  assignment: sa,
                                  teacher,
                                })
                              }
                              className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition-colors"
                              title="Remove Subject Assignment"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-600 italic">No subject assignments yet</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Buttons */}
                <div className="pt-3 border-t border-slate-900 flex items-center gap-2">
                  {!isInactive ? (
                    <>
                      <button
                        onClick={() => {
                          setSelectedTeacher(teacher);
                          setShowAssignModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-sky-400" />
                        <span>Assign Subject</span>
                      </button>

                      <button
                        onClick={() => {
                          setSelectedTeacher(teacher);
                          setShowClassTeacherModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-indigo-950/60 hover:bg-indigo-900/80 border border-indigo-800/60 text-indigo-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                      >
                        <Award className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Set Class Teacher</span>
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setReactivateModal({ isOpen: true, teacher })}
                      className="w-full py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Reactivate Teacher Account</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Register New Teacher */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg p-6 rounded-2xl bg-slate-950 border border-slate-800 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Register New Teacher</h3>
              <button onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleCreateTeacher} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={newTeacher.firstName}
                    onChange={(e) => setNewTeacher({ ...newTeacher, firstName: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={newTeacher.lastName}
                    onChange={(e) => setNewTeacher({ ...newTeacher, lastName: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newTeacher.email}
                  onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Teacher Code (ID)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. T-104"
                    value={newTeacher.teacherIdCode}
                    onChange={(e) => setNewTeacher({ ...newTeacher, teacherIdCode: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 9876543210"
                    value={newTeacher.phone}
                    onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Department</label>
                  <input
                    type="text"
                    value={newTeacher.department}
                    onChange={(e) => setNewTeacher({ ...newTeacher, department: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    value={newTeacher.experienceYears}
                    onChange={(e) =>
                      setNewTeacher({ ...newTeacher, experienceYears: parseInt(e.target.value) || 0 })
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Qualification</label>
                <input
                  type="text"
                  value={newTeacher.qualification}
                  onChange={(e) => setNewTeacher({ ...newTeacher, qualification: e.target.value })}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors"
                >
                  Save Teacher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Assign Subject */}
      {/* ========================================================================= */}
      {showAssignModal && selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-950 border border-slate-800 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">
                Assign Subject to {selectedTeacher.user?.firstName}
              </h3>
              <button onClick={() => setShowAssignModal(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            <form onSubmit={handleAssignSubject} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Subject</label>
                <select
                  value={subjectAssignment.subjectId}
                  onChange={(e) =>
                    setSubjectAssignment({ ...subjectAssignment, subjectId: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                >
                  {subjects.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.name} ({sub.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Class</label>
                <select
                  value={subjectAssignment.classId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    const c = classes.find((cl) => cl.id === cid);
                    setSubjectAssignment({
                      ...subjectAssignment,
                      classId: cid,
                      sectionId: c?.sections?.[0]?.id || '',
                    });
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Section</label>
                <select
                  value={subjectAssignment.sectionId}
                  onChange={(e) =>
                    setSubjectAssignment({ ...subjectAssignment, sectionId: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                >
                  {classes
                    .find((c) => c.id === subjectAssignment.classId)
                    ?.sections.map((sec: any) => (
                      <option key={sec.id} value={sec.id}>
                        Section {sec.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition-colors"
                >
                  Confirm Subject Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Assign Class Teacher */}
      {/* ========================================================================= */}
      {showClassTeacherModal && selectedTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-950 border border-slate-800 text-white space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">
                Set {selectedTeacher.user?.firstName} as Class Teacher
              </h3>
              <button onClick={() => setShowClassTeacherModal(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            <p className="text-xs text-slate-400">
              The assigned Class Teacher manages daily attendance, leave requests, and student notices for this section.
            </p>

            <form onSubmit={handleAssignClassTeacher} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Academic Session</label>
                <select
                  value={classTeacherAssignment.academicSessionId}
                  onChange={(e) =>
                    setClassTeacherAssignment({
                      ...classTeacherAssignment,
                      academicSessionId: e.target.value,
                    })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                >
                  {sessions.map((sess) => (
                    <option key={sess.id} value={sess.id}>
                      {sess.name} {sess.isCurrent ? '(Current)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Class</label>
                <select
                  value={classTeacherAssignment.classId}
                  onChange={(e) => {
                    const cid = e.target.value;
                    const c = classes.find((cl) => cl.id === cid);
                    setClassTeacherAssignment({
                      ...classTeacherAssignment,
                      classId: cid,
                      sectionId: c?.sections?.[0]?.id || '',
                    });
                  }}
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                >
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Section</label>
                <select
                  value={classTeacherAssignment.sectionId}
                  onChange={(e) =>
                    setClassTeacherAssignment({
                      ...classTeacherAssignment,
                      sectionId: e.target.value,
                    })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                >
                  {classes
                    .find((c) => c.id === classTeacherAssignment.classId)
                    ?.sections.map((sec: any) => (
                      <option key={sec.id} value={sec.id}>
                        Section {sec.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowClassTeacherModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 text-xs font-semibold hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-xs transition-colors"
                >
                  Designate Class Teacher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Deactivate Teacher Confirmation */}
      {/* ========================================================================= */}
      {deactivateModal.isOpen && deactivateModal.teacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-950 border border-rose-900/40 text-white space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Deactivate Teacher?</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Are you sure you want to deactivate{' '}
                  <span className="font-semibold text-white">
                    {deactivateModal.teacher.user?.firstName}{' '}
                    {deactivateModal.teacher.user?.lastName}
                  </span>{' '}
                  ({deactivateModal.teacher.teacherIdCode})?
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 space-y-1.5 leading-relaxed">
              <p>
                • The teacher will <strong className="text-rose-300">no longer be able to log in</strong> to the Teacher App or receive new assignments.
              </p>
              <p>
                • Existing <strong className="text-emerald-300">attendance, marks, homework, assignments, and historical records</strong> will be fully preserved.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeactivateModal({ isOpen: false, teacher: null })}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeactivateTeacher}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors shadow-lg shadow-rose-600/20"
              >
                Deactivate Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Reactivate Teacher Confirmation */}
      {/* ========================================================================= */}
      {reactivateModal.isOpen && reactivateModal.teacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-950 border border-emerald-900/40 text-white space-y-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Reactivate Teacher?</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Reactivate account for{' '}
                  <span className="font-semibold text-white">
                    {reactivateModal.teacher.user?.firstName}{' '}
                    {reactivateModal.teacher.user?.lastName}
                  </span>?
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              The teacher account will become active again and they will be able to log in to the Teacher App. Historical data remains untouched.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReactivateModal({ isOpen: false, teacher: null })}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReactivateTeacher}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-lg shadow-emerald-600/20"
              >
                Reactivate Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Remove Subject Assignment Confirmation */}
      {/* ========================================================================= */}
      {removeSubjectModal.isOpen && removeSubjectModal.assignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-950 border border-slate-800 text-white space-y-4 shadow-2xl">
            <div className="flex items-start justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Remove Subject Assignment?</h3>
              <button
                onClick={() =>
                  setRemoveSubjectModal({ isOpen: false, assignment: null, teacher: null })
                }
              >
                <X className="w-5 h-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Remove{' '}
              <strong className="text-white">
                {removeSubjectModal.assignment.subject?.name}
              </strong>{' '}
              from{' '}
              <strong className="text-white">
                {removeSubjectModal.teacher?.user?.firstName}{' '}
                {removeSubjectModal.teacher?.user?.lastName}
              </strong>{' '}
              for Class{' '}
              <strong className="text-white">
                {removeSubjectModal.assignment.class?.name} -{' '}
                {removeSubjectModal.assignment.section?.name}
              </strong>?
            </p>

            <p className="text-[11px] text-slate-500">
              The subject itself, teacher profile, class/section, and all past marks/attendance records will remain completely intact.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  setRemoveSubjectModal({ isOpen: false, assignment: null, teacher: null })
                }
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRemoveSubject}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors"
              >
                Remove Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Remove Class Teacher Assignment Confirmation */}
      {/* ========================================================================= */}
      {removeClassTeacherModal.isOpen && removeClassTeacherModal.assignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-950 border border-slate-800 text-white space-y-4 shadow-2xl">
            <div className="flex items-start justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Remove Class Teacher Assignment?</h3>
              <button
                onClick={() =>
                  setRemoveClassTeacherModal({ isOpen: false, assignment: null, teacher: null })
                }
              >
                <X className="w-5 h-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-white">
                {removeClassTeacherModal.teacher?.user?.firstName}{' '}
                {removeClassTeacherModal.teacher?.user?.lastName}
              </strong>{' '}
              will no longer be the Class Teacher for{' '}
              <strong className="text-white">
                {removeClassTeacherModal.assignment.class?.name} - Section{' '}
                {removeClassTeacherModal.assignment.section?.name}
              </strong>.
            </p>

            <p className="text-[11px] text-slate-500">
              This only removes the Class Teacher responsibility. The teacher, class, students, and subject assignments will remain untouched.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() =>
                  setRemoveClassTeacherModal({ isOpen: false, assignment: null, teacher: null })
                }
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRemoveClassTeacher}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-colors"
              >
                Remove Class Teacher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Change Class Teacher */}
      {/* ========================================================================= */}
      {changeClassTeacherModal.isOpen && changeClassTeacherModal.assignment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 rounded-2xl bg-slate-950 border border-slate-800 text-white space-y-4 shadow-2xl">
            <div className="flex items-start justify-between pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-white">Change Class Teacher</h3>
                <p className="text-xs text-slate-400">
                  {changeClassTeacherModal.assignment.class?.name} - Section{' '}
                  {changeClassTeacherModal.assignment.section?.name} (
                  {changeClassTeacherModal.assignment.academicSession?.name})
                </p>
              </div>
              <button
                onClick={() =>
                  setChangeClassTeacherModal({
                    isOpen: false,
                    assignment: null,
                    teacher: null,
                    newTeacherId: '',
                  })
                }
              >
                <X className="w-5 h-5 text-slate-400 hover:text-white" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs space-y-1">
              <p className="text-slate-400">Current Class Teacher:</p>
              <p className="font-semibold text-white">
                {changeClassTeacherModal.teacher?.user?.firstName}{' '}
                {changeClassTeacherModal.teacher?.user?.lastName} (
                {changeClassTeacherModal.teacher?.teacherIdCode})
              </p>
            </div>

            <form onSubmit={handleChangeClassTeacher} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Select New Class Teacher
                </label>
                <select
                  value={changeClassTeacherModal.newTeacherId}
                  onChange={(e) =>
                    setChangeClassTeacherModal({
                      ...changeClassTeacherModal,
                      newTeacherId: e.target.value,
                    })
                  }
                  required
                  className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white"
                >
                  <option value="" disabled>
                    -- Select Teacher --
                  </option>
                  {activeTeachers
                    .filter((t) => t.id !== changeClassTeacherModal.teacher?.id)
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.user?.firstName} {t.user?.lastName} ({t.teacherIdCode}) -{' '}
                        {t.department || 'General'}
                      </option>
                    ))}
                </select>
              </div>

              <p className="text-[11px] text-slate-500 leading-relaxed">
                The current teacher will step down as Class Teacher for this section but will remain active and retain all their subject assignments.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setChangeClassTeacherModal({
                      isOpen: false,
                      assignment: null,
                      teacher: null,
                      newTeacherId: '',
                    })
                  }
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!changeClassTeacherModal.newTeacherId}
                  className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white font-bold text-xs transition-colors"
                >
                  Save New Class Teacher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
