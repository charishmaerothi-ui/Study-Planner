/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  Activity, 
  BookOpen, 
  Flame, 
  AlertCircle 
} from 'lucide-react';
import { StudyTask, Subject, StudyLog } from '../types';

interface AnalyticsProps {
  tasks: StudyTask[];
  subjects: Subject[];
  studyLogs: StudyLog[];
}

export default function ProgressAnalyticsView({
  tasks,
  subjects,
  studyLogs
}: AnalyticsProps) {
  // Statistics
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  
  // Hours calculated
  const totalStudyLogsHours = studyLogs.reduce((acc, log) => acc + log.hours, 0);
  const dailyAverageHours = studyLogs.length > 0 ? (totalStudyLogsHours / studyLogs.length).toFixed(1) : '0';

  // Task Priority Counts
  const priorityBreakdown = {
    high: { completed: 0, pending: 0 },
    medium: { completed: 0, pending: 0 },
    low: { completed: 0, pending: 0 }
  };

  tasks.forEach(task => {
    const key = task.priority;
    if (task.completed) {
      priorityBreakdown[key].completed += 1;
    } else {
      priorityBreakdown[key].pending += 1;
    }
  });

  // Calculate stats per subject
  const subjectProgress = subjects.map(sub => {
    const subTasks = tasks.filter(t => t.subjectId === sub.id);
    const subTotal = subTasks.length;
    const subCompleted = subTasks.filter(t => t.completed).length;
    const subProgressPercent = subTotal > 0 ? Math.round((subCompleted / subTotal) * 100) : 0;
    
    return {
      ...sub,
      total: subTotal,
      completed: subCompleted,
      percent: subProgressPercent
    };
  });

  // Sort logs by date to display history accurately
  const sortedLogs = [...studyLogs].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6">
      
      {/* Title area */}
      <div>
        <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Academic Progress Diagnostics</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">Evaluate study schedules, completed checklist distributions, and dynamic learning metrics.</p>
      </div>

      {/* Main Grid: Analytical Cards row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-90 w-full rounded-2xl shadow-sm space-y-2">
          <p className="text-xs uppercase hover:underline tracking-wider text-zinc-400 font-bold flex items-center gap-1.5">
            <CheckCircle className="h-4 w-4 text-emerald-505" /> Completion rate
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-zinc-900 dark:text-zinc-150">{completionRate}%</span>
            <span className="text-xs text-zinc-455 font-mono">({completedTasks}/{totalTasks} tasks)</span>
          </div>
          <div className="h-2 w-full bg-zinc-100 dark:bg-zinc-850 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600" style={{ width: `${completionRate}%` }}></div>
          </div>
        </div>

        <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-90 w-full rounded-2xl shadow-sm space-y-2">
          <p className="text-xs uppercase hover:underline tracking-wider text-zinc-400 font-bold flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-indigo-555" /> Focus Desk Time
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-zinc-900 dark:text-zinc-150">{totalStudyLogsHours.toFixed(1)} hrs</span>
            <span className="text-xs text-zinc-455 font-mono">logged this week</span>
          </div>
          <div className="text-[10px] text-zinc-400 italic">Continuous Pomodoros and activity logs</div>
        </div>

        <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-90 w-full rounded-2xl shadow-sm space-y-2">
          <p className="text-xs uppercase hover:underline tracking-wider text-zinc-400 font-bold flex items-center gap-1.5">
            <Activity className="h-4 w-4 text-rose-505" /> Daily average desk time
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-zinc-900 dark:text-zinc-150">{dailyAverageHours} hrs</span>
            <span className="text-xs text-zinc-455">per active session</span>
          </div>
          <p className="text-[10px] text-zinc-400">Aim for 2.0 hrs to optimize scores</p>
        </div>

        <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-90 w-full rounded-2xl shadow-sm space-y-2">
          <p className="text-xs uppercase hover:underline tracking-wider text-zinc-400 font-bold flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-orange-500 animate-pulse" /> Focus Yield
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-zinc-900 dark:text-zinc-150">High</span>
            <span className="text-xs text-zinc-455">Efficiency Matrix</span>
          </div>
          <p className="text-[10px] text-zinc-400">Consistent streak active</p>
        </div>

      </div>

      {/* Course Progress Indicators and Priority Distribution Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Subject-wise progress card */}
        <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm">
          <h3 className="text-sm font-black text-zinc-850 dark:text-zinc-150 mb-4 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-indigo-505" /> Course Ticking Distributions
          </h3>

          <div className="space-y-4">
            {subjectProgress.map(s => (
              <div key={s.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  <span className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${
                      s.color === 'indigo' ? 'bg-indigo-500' :
                      s.color === 'emerald' ? 'bg-emerald-500' :
                      s.color === 'rose' ? 'bg-rose-500' :
                      s.color === 'amber' ? 'bg-amber-500' :
                      s.color === 'violet' ? 'bg-violet-500' : 'bg-sky-505'
                    }`}></span>
                    <span>{s.code} - {s.name.slice(0, 30)}</span>
                  </span>
                  <span>{s.percent}% <span className="text-zinc-400 font-mono">({s.completed}/{s.total})</span></span>
                </div>
                
                {/* Horizontal Progress bar */}
                <div className="h-2 w-full bg-zinc-150 dark:bg-zinc-850 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      s.color === 'indigo' ? 'bg-indigo-500' :
                      s.color === 'emerald' ? 'bg-emerald-500' :
                      s.color === 'rose' ? 'bg-rose-500' :
                      s.color === 'amber' ? 'bg-amber-500' :
                      s.color === 'violet' ? 'bg-violet-500' : 'bg-sky-550'
                    }`} 
                    style={{ width: `${s.percent}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Priority tasks completion status columns */}
        <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm">
          <h3 className="text-sm font-black text-zinc-850 dark:text-zinc-150 mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-rose-505" /> Tasks Priority Diagnostic Matrix
          </h3>

          <div className="space-y-4 pt-1">
            {/* High Priority bar indicator */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-zinc-650 dark:text-zinc-400">🔥 Critical Deadlines (High)</span>
                <span className="font-mono text-rose-550 font-bold">
                  {priorityBreakdown.high.completed} done, {priorityBreakdown.high.pending} pending
                </span>
              </div>
              <div className="flex h-3 w-full bg-zinc-100 dark:bg-zinc-850 rounded-lg overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full" 
                  style={{ width: `${priorityBreakdown.high.completed + priorityBreakdown.high.pending > 0 ? (priorityBreakdown.high.completed / (priorityBreakdown.high.completed + priorityBreakdown.high.pending)) * 100 : 0}%` }}
                ></div>
                <div 
                  className="bg-rose-500 h-full opacity-70" 
                  style={{ width: `${priorityBreakdown.high.completed + priorityBreakdown.high.pending > 0 ? (priorityBreakdown.high.pending / (priorityBreakdown.high.completed + priorityBreakdown.high.pending)) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Medium Priority bar indicator */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-zinc-650 dark:text-zinc-400">⚡ Standard Homeworks (Medium)</span>
                <span className="font-mono text-amber-600 font-bold">
                  {priorityBreakdown.medium.completed} done, {priorityBreakdown.medium.pending} pending
                </span>
              </div>
              <div className="flex h-3 w-full bg-zinc-100 dark:bg-zinc-850 rounded-lg overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full" 
                  style={{ width: `${priorityBreakdown.medium.completed + priorityBreakdown.medium.pending > 0 ? (priorityBreakdown.medium.completed / (priorityBreakdown.medium.completed + priorityBreakdown.medium.pending)) * 100 : 0}%` }}
                ></div>
                <div 
                  className="bg-amber-400 h-full opacity-70" 
                  style={{ width: `${priorityBreakdown.medium.completed + priorityBreakdown.medium.pending > 0 ? (priorityBreakdown.medium.pending / (priorityBreakdown.medium.completed + priorityBreakdown.medium.pending)) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Low Priority bar indicator */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-zinc-650 dark:text-zinc-400">🌱 Leisurely Review Tasks (Low)</span>
                <span className="font-mono text-emerald-600 font-bold">
                  {priorityBreakdown.low.completed} done, {priorityBreakdown.low.pending} pending
                </span>
              </div>
              <div className="flex h-3 w-full bg-zinc-100 dark:bg-zinc-850 rounded-lg overflow-hidden">
                <div 
                  className="bg-emerald-500 h-full" 
                  style={{ width: `${priorityBreakdown.low.completed + priorityBreakdown.low.pending > 0 ? (priorityBreakdown.low.completed / (priorityBreakdown.low.completed + priorityBreakdown.low.pending)) * 100 : 0}%` }}
                ></div>
                <div 
                  className="bg-zinc-300 dark:bg-zinc-700 h-full" 
                  style={{ width: `${priorityBreakdown.low.completed + priorityBreakdown.low.pending > 0 ? (priorityBreakdown.low.pending / (priorityBreakdown.low.completed + priorityBreakdown.low.pending)) * 100 : 0}%` }}
                ></div>
              </div>
            </div>

            {/* Color key explanation */}
            <div className="flex gap-4 text-[10px] text-zinc-400 pt-2 border-t justify-center">
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500"></span> Marked Complete</span>
              <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500"></span> Overdue/Pending tasks</span>
            </div>
          </div>
        </div>

      </div>

      {/* Historically Logged Details list */}
      <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm">
        <h3 className="text-sm font-black text-zinc-850 dark:text-zinc-150 mb-4">Focus Record Chronography</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-zinc-100 dark:border-zinc-850 text-zinc-400 uppercase font-black text-[10px] tracking-wide">
                <th className="py-2.5">Date</th>
                <th className="py-2.5">Logged Focused Hours</th>
                <th className="py-2.5">Performance Diagnostics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-850">
              {sortedLogs.map(log => {
                const targetHours = 2.0;
                const percentOfIdeal = Math.min(Math.round((log.hours / targetHours) * 100), 100);
                
                return (
                  <tr key={log.date} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-90 w-full hover:shadow-xs transition">
                    <td className="py-3 font-mono font-bold">{log.date}</td>
                    <td className="py-3 font-semibold text-indigo-650 dark:text-indigo-400">{log.hours.toFixed(1)} hrs</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-lg overflow-hidden shrink-0">
                          <div className="h-full bg-indigo-505" style={{ width: `${percentOfIdeal}%` }}></div>
                        </div>
                        <span className="text-[10px] text-zinc-455">
                          {percentOfIdeal >= 100 ? '🔥 Prime Goal Surpassed' : `${percentOfIdeal}% of daily target`}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
