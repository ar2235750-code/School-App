'use client';

import React, { useState } from 'react';
import { BookOpen, Calendar, Clock, Upload, CheckCircle2, FileText } from 'lucide-react';

export default function StudentHomeworkPage() {
  const [submissionText, setSubmissionText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submissionText.trim()) return;
    setIsSubmitted(true);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="pb-6 border-b border-slate-800">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Coursework</span>
        <h1 className="text-2xl font-black text-white tracking-tight">Homework & Tasks</h1>
        <p className="text-xs text-slate-400 mt-1">
          Review assignments given by your subject teachers and submit your completed solutions.
        </p>
      </div>

      {isSubmitted && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>✓ Homework solution successfully submitted to Mr. Raj Kumar! Your parent Sunita Kumar can view the submission status.</span>
        </div>
      )}

      {/* Homework Card */}
      <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded-md border border-emerald-900">
              Mathematics • Class 10-A
            </span>
            <h2 className="text-xl font-bold text-white pt-1">Quadratic Equations Exercise 4.2</h2>
            <p className="text-xs text-slate-400">Assigned by: Mr. Raj Kumar (Subject Teacher)</p>
          </div>

          <div className="text-right text-xs">
            <span className="text-slate-400 block">Due Date</span>
            <span className="text-amber-400 font-bold font-mono">19-Oct-2026</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 leading-relaxed">
          <p className="font-semibold text-white mb-1">Instructions:</p>
          Solve questions 1 through 10 from NCERT Chapter 4 on Quadratic Equations using factorization method. Show all steps clearly and state the roots of each equation.
        </div>

        {/* Submission Form */}
        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">
              Your Solution / Answer Notes
            </label>
            <textarea
              rows={4}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Write your solution steps, equation roots, or paste your digital submission link here..."
              className="w-full p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Attach Worksheets / PDF / Scanned Photos</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitted || !submissionText.trim()}
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 transition-all active:scale-95 disabled:opacity-50"
            >
              {isSubmitted ? 'Submitted ✓' : 'Submit Homework to Teacher'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
