'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api';
import {
  CheckSquare,
  Calendar,
  Users,
  Check,
  X,
  AlertCircle,
  Save,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function TeacherAttendancePage() {
  const [profile, setProfile] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [attendanceDate, setAttendanceDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [records, setRecords] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    async function init() {
      try {
        const teacherProf = await apiRequest('/teachers/me');
        setProfile(teacherProf);

        const assignedClass = teacherProf.classTeacherAssignments?.[0];
        if (assignedClass) {
          const studentList = await apiRequest(
            `/students?classId=${assignedClass.classId}&sectionId=${assignedClass.sectionId}`
          );
          setStudents(studentList);

          // Fetch existing attendance for today if already marked
          const existing = await apiRequest(
            `/attendance/class/${assignedClass.classId}/section/${assignedClass.sectionId}?date=${attendanceDate}`
          );

          const initialMap: Record<string, string> = {};
          studentList.forEach((s: any) => {
            const found = existing.find((e: any) => e.studentId === s.id);
            initialMap[s.id] = found ? found.status : 'PRESENT'; // default PRESENT
          });
          setRecords(initialMap);
        }
      } catch (err: any) {
        console.error(err);
      }
    }

    init();
  }, [attendanceDate]);

  const assignedClass = profile?.classTeacherAssignments?.[0];

  const handleStatusChange = (studentId: string, status: string) => {
    setRecords((prev) => ({
      ...prev,
      [studentId]: status,
    }));
  };

  const handleMarkAll = (status: string) => {
    const updated: Record<string, string> = {};
    students.forEach((s) => {
      updated[s.id] = status;
    });
    setRecords(updated);
  };

  const handleSubmitAttendance = async () => {
    if (!assignedClass) {
      setErrorMessage('You are not designated as a Class Teacher for any section.');
      return;
    }

    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const payload = {
        classId: assignedClass.classId,
        sectionId: assignedClass.sectionId,
        academicSessionId: assignedClass.academicSessionId,
        date: attendanceDate,
        records: Object.entries(records).map(([studentId, status]) => ({
          studentId,
          status,
        })),
        markedAsSubstitute: false,
      };

      const result = await apiRequest('/attendance/mark', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      setSuccessMessage(
        `✓ Attendance successfully recorded for Class ${assignedClass.class.name}-${assignedClass.section.name} on ${attendanceDate}! Parents of absent students have been notified.`
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit attendance.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!profile) return null;

  if (!assignedClass) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-white">Class Teacher Assignment Required</h2>
        <p className="text-xs text-slate-400">
          Only designated Class Teachers can mark daily attendance for a class section. Contact the School Administrator to assign you to a section.
        </p>
      </div>
    );
  }

  const presentCount = Object.values(records).filter((s) => s === 'PRESENT').length;
  const absentCount = Object.values(records).filter((s) => s === 'ABSENT').length;
  const leaveCount = Object.values(records).filter((s) => s === 'APPROVED_LEAVE').length;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-purple-400">Daily Attendance Register</span>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {assignedClass.class.name} - Section {assignedClass.section.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Academic Session: {assignedClass.academicSession.name} • Class Teacher: {profile.user.firstName} {profile.user.lastName}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800 text-xs">
            <Calendar className="w-4 h-4 text-purple-400" />
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="bg-transparent text-white font-mono text-xs focus:outline-none"
            />
          </div>

          <button
            onClick={handleSubmitAttendance}
            disabled={isSubmitting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all active:scale-95 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving Register...' : 'Save Attendance'}</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Attendance Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800">
          <span className="text-[10px] uppercase font-bold text-slate-500">Total Students</span>
          <p className="text-xl font-black text-white">{students.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-emerald-500/20">
          <span className="text-[10px] uppercase font-bold text-emerald-400">Present</span>
          <p className="text-xl font-black text-emerald-400">{presentCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-rose-500/20">
          <span className="text-[10px] uppercase font-bold text-rose-400">Absent</span>
          <p className="text-xl font-black text-rose-400">{absentCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900/60 border border-amber-500/20">
          <span className="text-[10px] uppercase font-bold text-amber-400">Approved Leave</span>
          <p className="text-xl font-black text-amber-400">{leaveCount}</p>
        </div>
      </div>

      {/* Quick Mark All Controls */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900/40 border border-slate-800 text-xs">
        <span className="text-slate-400 font-medium">Quick Batch Action:</span>
        <div className="flex gap-2">
          <button
            onClick={() => handleMarkAll('PRESENT')}
            className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 font-semibold"
          >
            Mark All Present
          </button>
          <button
            onClick={() => handleMarkAll('ABSENT')}
            className="px-3 py-1 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 font-semibold"
          >
            Mark All Absent
          </button>
        </div>
      </div>

      {/* Student Attendance Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900/80 text-slate-400 border-b border-slate-800">
            <tr>
              <th className="py-3 px-4 font-bold">Roll</th>
              <th className="py-3 px-4 font-bold">Student Name</th>
              <th className="py-3 px-4 font-bold">Student Code</th>
              <th className="py-3 px-4 font-bold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {students.map((student) => {
              const currentStatus = records[student.id] || 'PRESENT';

              return (
                <tr key={student.id} className="hover:bg-slate-900/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-purple-400">{student.rollNumber}</td>
                  <td className="py-3 px-4 font-bold text-white">
                    {student.user.firstName} {student.user.lastName}
                  </td>
                  <td className="py-3 px-4 text-slate-400 font-mono">{student.studentIdCode}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => handleStatusChange(student.id, 'PRESENT')}
                        className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                          currentStatus === 'PRESENT'
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 scale-105'
                            : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        Present
                      </button>

                      <button
                        onClick={() => handleStatusChange(student.id, 'ABSENT')}
                        className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                          currentStatus === 'ABSENT'
                            ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20 scale-105'
                            : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        Absent
                      </button>

                      <button
                        onClick={() => handleStatusChange(student.id, 'APPROVED_LEAVE')}
                        className={`px-3 py-1 rounded-lg font-bold text-xs transition-all ${
                          currentStatus === 'APPROVED_LEAVE'
                            ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20 scale-105'
                            : 'bg-slate-900 text-slate-400 hover:text-white'
                        }`}
                      >
                        Leave
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
