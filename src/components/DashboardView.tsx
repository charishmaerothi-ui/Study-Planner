/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  CheckCircle, 
  Clock, 
  Flame, 
  TrendingUp, 
  Award, 
  ChevronRight, 
  Sparkles,
  Bookmark,
  Plus
} from 'lucide-react';
import { StudyTask, Subject, StudyLog, UserProfile, Goal } from '../types';
import { MOTIVATIONAL_QUOTES, STUDY_TIPS, ACHIEVEMENT_BADGES, formatHumanDate } from '../data';

interface DashboardProps {
  profile: UserProfile;
  tasks: StudyTask[];
  subjects: Subject[];
  studyLogs: StudyLog[];
  goals: Goal[];
  onNavigate: (tab: string) => void;
  onQuickTaskAdd: (title: string, subjectId: string) => void;
}

export default function DashboardView({
  profile,
  tasks,
  subjects,
  studyLogs,
  goals,
  onNavigate,
  onQuickTaskAdd
}: DashboardProps) {
  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [quickTaskSubject, setQuickTaskSubject] = useState(subjects[0]?.id || '');
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));

  // Statistics calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.completed).length;
  const pendingTasks = totalTasks - completedTasks;
  const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Active High Priority Tasks
  const highPriorityPending = tasks.filter(t => t.priority === 'high' && !t.completed);

  // Calculate total study hours this week
  const totalHoursLogged = studyLogs.reduce((acc, log) => acc + log.hours, 0);
  const weeklyTargetProgress = Math.min(Math.round((totalHoursLogged / profile.weeklyGoalHours) * 100), 100);

  // Motivational quote cycle
  const cycleQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % MOTIVATIONAL_QUOTES.length);
  };

  const currentQuote = MOTIVATIONAL_QUOTES[quoteIndex];

  // Quick Task handler
  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;
    onQuickTaskAdd(quickTaskTitle, quickTaskSubject);
    setQuickTaskTitle('');
  };

  // Find max hours to scale the week chart
  const maxHoursInLog = Math.max(...studyLogs.map(l => l.hours), 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-800 p-6 md:p-8 text-white shadow-lg"
      >
        <div className="absolute top-0 right-0 -mr-20 -mt-20 h-60 w-60 rounded-full bg-white/10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-60 w-60 rounded-full bg-violet-500/20 blur-3xl"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur-md">
              <Sparkles className="h-3 w-3 text-amber-300" />
              <span>State University of Tech • {profile.year}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              Hello, {profile.name}! {profile.avatar}
            </h1>
            <p className="text-indigo-100 max-w-xl text-sm md:text-base">
              You're currently maintaining a <span className="font-semibold text-amber-300">{profile.streak}-day streak</span>. 
              Let’s crush some learning milestones today! Your daily priority list has {highPriorityPending.length} actions needing focus.
            </p>
          </div>

          {/* Quick Stats Panel in Welcome Banner */}
          <div className="flex flex-wrap items-center gap-4 bg-white/10 p-4 rounded-xl backdrop-blur-md md:max-w-xs w-full justify-around">
            <div className="text-center">
              <p className="text-xs text-indigo-100 uppercase tracking-wider">Completion</p>
              <p className="text-2xl font-black text-amber-300">{progressPercent}%</p>
            </div>
            <div className="h-8 w-px bg-white/20"></div>
            <div className="text-center">
              <p className="text-xs text-indigo-100 uppercase tracking-wider">Hrs Logged</p>
              <p className="text-2xl font-black text-white">{totalHoursLogged.toFixed(1)}h</p>
            </div>
            <div className="h-8 w-px bg-white/20"></div>
            <div className="text-center">
              <p className="text-xs text-indigo-100 uppercase tracking-wider">Streak</p>
              <div className="flex items-center justify-center gap-1">
                <Flame className="h-5 w-5 text-orange-400 fill-orange-400 animate-pulse" />
                <span className="text-2xl font-black text-white">{profile.streak}d</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Core Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Core Study Statistics Cards */}
        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            <motion.div 
              whileHover={{ y: -2 }}
              className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Total Tasks</span>
                <BookOpen className="h-4 w-4 text-indigo-500" />
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight dark:text-white">{totalTasks}</span>
                <p className="text-xs text-zinc-400 mt-1">active registry</p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Completed</span>
                <CheckCircle className="h-4 w-4 text-emerald-500" />
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">{completedTasks}</span>
                <p className="text-xs text-zinc-400 mt-1">{progressPercent}% rate</p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Pending</span>
                <span className="flex h-2 w-2 rounded-full bg-amber-500 animate-ping"></span>
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight text-amber-600 dark:text-amber-400">{pendingTasks}</span>
                <p className="text-xs text-zinc-400 mt-1">incomplete steps</p>
              </div>
            </motion.div>

            <motion.div 
              whileHover={{ y: -2 }}
              className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider">Weekly Target</span>
                <Clock className="h-4 w-4 text-violet-500" />
              </div>
              <div>
                <span className="text-2xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-450">{weeklyTargetProgress}%</span>
                <p className="text-xs text-zinc-400 mt-1">{totalHoursLogged.toFixed(1)} / {profile.weeklyGoalHours} hrs</p>
              </div>
            </motion.div>

          </div>

          {/* Productivity Hours Chart Panel (Custom Interactive SVG) */}
          <div className="p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-base font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-indigo-500" /> Weekly Distribution
                </h3>
                <p className="text-xs text-zinc-450 mt-0.5">Focused hours logged per day</p>
              </div>
              <button 
                onClick={() => onNavigate('Analytics')} 
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center"
              >
                Expand Diagnostics <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Pure SVG responsive chart */}
            <div className="h-48 flex items-end justify-between gap-2 px-1 relative">
              {/* Target lines */}
              <div className="absolute left-0 right-0 top-0 border-t border-dashed border-zinc-150 dark:border-zinc-800/60 pointer-events-none">
                <span className="text-[9px] text-zinc-400 absolute left-2 -top-2.5">Target</span>
              </div>
              <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-zinc-150 dark:border-zinc-800/40 pointer-events-none"></div>

              {studyLogs.map((log, index) => {
                const heightPercent = maxHoursInLog > 0 ? (log.hours / maxHoursInLog) * 85 : 0;
                const isToday = index === studyLogs.length - 1;
                return (
                  <div key={log.date} className="flex-1 flex flex-col items-center group relative cursor-pointer">
                    {/* Tooltip on Hover */}
                    <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-2 transform -translate-y-1 bg-zinc-900 text-white text-[10px] font-mono px-2 py-1 rounded transition-opacity duration-200 z-20 pointer-events-none shadow">
                      {log.hours.toFixed(1)} hrs
                    </div>
                    {/* Bar Fill */}
                    <div 
                      className="w-full max-w-[32px] rounded-t-lg transition-all duration-500 relative" 
                      style={{ 
                        height: `${Math.max(heightPercent, 8)}%`,
                      }}
                    >
                      <div className={`absolute inset-0 rounded-t-md ${
                        isToday 
                          ? 'bg-gradient-to-t from-violet-600 to-indigo-500 shadow-md shadow-indigo-500/25' 
                          : 'bg-gradient-to-t from-indigo-200 to-indigo-400 dark:from-zinc-800 dark:to-indigo-500/80 group-hover:from-indigo-400 group-hover:to-indigo-500'
                      }`}></div>
                    </div>
                    {/* Date label */}
                    <span className={`text-[10px] mt-2 font-mono whitespace-nowrap ${isToday ? 'font-bold text-indigo-600 dark:text-indigo-400' : 'text-zinc-500'}`}>
                      {formatHumanDate(log.date)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Active High Priorities & Daily Quick Add */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Quick Add Task */}
            <div className="p-5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Bookmark className="h-3.5 w-3.5 text-indigo-500" /> Fast Task Planner
                </h4>
                <form onSubmit={handleQuickAdd} className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="E.g., Read Physics Chapter 6..."
                    value={quickTaskTitle}
                    onChange={e => setQuickTaskTitle(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <div className="flex gap-2">
                    <select
                      value={quickTaskSubject}
                      onChange={e => setQuickTaskSubject(e.target.value)}
                      className="flex-1 text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-2 py-1.5 text-zinc-700 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    >
                      {subjects.map(sub => (
                        <option key={sub.id} value={sub.id}>{sub.code} ({sub.name.slice(0, 12)}...)</option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-3 py-1.5 transition flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  </div>
                </form>
              </div>
              <p className="text-[10px] text-zinc-400 mt-4 italic">
                Logs directly into your Study Planner and sets default to "Medium" priority.
              </p>
            </div>

            {/* Outstanding Tasks Mini list */}
            <div className="p-5 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
              <h4 className="text-xs font-bold text-rose-500 dark:text-rose-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 animate-pulse" /> Urgent Goals Due
              </h4>
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                {highPriorityPending.length === 0 ? (
                  <div className="text-center py-6 text-zinc-400 dark:text-zinc-500">
                    <CheckCircle className="h-8 w-8 text-emerald-400 mx-auto mb-2 opacity-60" />
                    <p className="text-xs">No urgent high-priority tasks left!</p>
                  </div>
                ) : (
                  highPriorityPending.map(task => {
                    const taskSub = subjects.find(s => s.id === task.subjectId);
                    return (
                      <div 
                        key={task.id} 
                        onClick={() => onNavigate('Planner')}
                        className="p-2.5 rounded-lg border border-zinc-50 dark:border-zinc-800/40 bg-zinc-50 dark:bg-zinc-950/40 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/20 transition cursor-pointer flex items-start gap-2 text-left"
                      >
                        <span className="mt-1 h-2 w-2 rounded-full bg-rose-500 shrink-0"></span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 truncate">{task.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            {taskSub && (
                              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-650 truncate max-w-[120px]">
                                {taskSub.code}
                              </span>
                            )}
                            <span className="text-[9px] text-zinc-400">Due {task.deadline}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>

        </div>

        {/* Right Sidebar Bento Column - Goals, Badges, & Tips */}
        <div className="space-y-6">
          
          {/* Motivation Dynamic Quote Box */}
          <div className="p-5 rounded-2xl border border-zinc-150/80 dark:border-zinc-800 bg-gradient-to-b from-indigo-50/40 to-white dark:from-zinc-900 dark:to-zinc-950 text-center relative group">
            <h4 className="text-xs font-semibold text-indigo-500 uppercase tracking-wider mb-2">Daily Catalyst</h4>
            <p className="text-xs italic font-serif text-zinc-700 dark:text-zinc-300">
              "{currentQuote.text}"
            </p>
            <p className="text-[10px] text-zinc-400 mt-1 font-sans">— {currentQuote.author}</p>
            <button 
              onClick={cycleQuote}
              className="mt-3 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-850 cursor-pointer active:scale-95 transition"
            >
              Get Another Quote
            </button>
          </div>

          {/* Goal Completion Progress List */}
          <div className="p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
              <TrendingUp className="h-4 w-4 text-emerald-500" /> Active Milestones
            </h3>
            <div className="space-y-3">
              {goals.slice(0, 3).map(goal => (
                <div key={goal.id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-zinc-700 dark:text-zinc-300 truncate max-w-[160px]">{goal.title}</span>
                    <span className="font-mono text-zinc-400">{goal.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-850 rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${goal.completed ? 'bg-emerald-500' : 'bg-indigo-600'}`} 
                      style={{ width: `${goal.progress}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => onNavigate('Profile')} 
              className="mt-4 text-[11px] font-bold text-indigo-600 dark:text-indigo-455 flex items-center hover:underline cursor-pointer"
            >
              Manage all goals <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          {/* Achievement Badges Showcase */}
          <div className="p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-amber-500" /> Academic Badges
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {ACHIEVEMENT_BADGES.slice(0, 4).map(badge => (
                <div 
                  key={badge.id}
                  className="p-1 rounded-xl bg-zinc-55 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/60 flex flex-col items-center justify-center group relative cursor-help"
                >
                  <span className="text-xl group-hover:scale-110 transition duration-200">{badge.icon}</span>
                  <span className="text-[10px] font-serif font-black tracking-tight text-zinc-655 mt-1">{badge.label.split(' ')[0]}</span>
                  
                  {/* Tooltip detail */}
                  <div className="opacity-0 group-hover:opacity-100 absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-zinc-900 text-white text-[10px] p-2 rounded w-40 transition-opacity duration-200 z-10 pointer-events-none text-center shadow-lg">
                    <p className="font-bold">{badge.name}</p>
                    <p className="text-zinc-400 text-[9px] mt-0.5">{badge.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <button 
              onClick={() => onNavigate('Profile')} 
              className="mt-4 text-[11px] font-bold text-indigo-600 dark:text-indigo-455 flex items-center hover:underline cursor-pointer"
            >
              Check qualifications <ChevronRight className="h-3 w-3" />
            </button>
          </div>

          {/* Quick Study tip block */}
          <div className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/40">
            <h5 className="text-[11px] font-bold text-zinc-450 uppercase mb-2">Pro Study Method</h5>
            <p className="text-xs font-bold text-indigo-700 dark:text-indigo-400 mb-0.5">{STUDY_TIPS[0].title}</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{STUDY_TIPS[0].desc}</p>
          </div>

        </div>

      </div>
    </div>
  );
}
