/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  User, 
  Award, 
  Target, 
  Settings, 
  Download, 
  Upload, 
  Trash2, 
  Check, 
  Plus, 
  Briefcase, 
  FileDown, 
  Sparkles,
  Heart,
  LogOut
} from 'lucide-react';
import { UserProfile, Goal } from '../types';
import { ACHIEVEMENT_BADGES } from '../data';

interface ProfileViewProps {
  profile: UserProfile;
  goals: Goal[];
  onUpdateProfile: (updated: UserProfile) => void;
  onAddGoal: (goal: Omit<Goal, 'id'>) => void;
  onUpdateGoal: (goal: Goal) => void;
  onDeleteGoal: (id: string) => void;
  onExportData: () => void;
  onImportData: (jsonData: string) => void;
  onLogout?: () => void;
}

const AVATAR_SELECTIONS = ['🎓', '🧠', '🔬', '💻', '🔮', '📚', '🚀', '🎨', '🌟', '🍀'];

export default function ProfileView({
  profile,
  goals,
  onUpdateProfile,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onExportData,
  onImportData,
  onLogout
}: ProfileViewProps) {
  // Input fields
  const [name, setName] = useState(profile.name);
  const [avatar, setAvatar] = useState(profile.avatar);
  const [email, setEmail] = useState(profile.email);
  const [university, setUniversity] = useState(profile.university);
  const [major, setMajor] = useState(profile.major);
  const [year, setYear] = useState(profile.year);
  const [preference, setPreference] = useState(profile.studyPreference);
  const [weeklyGoal, setWeeklyGoal] = useState(() => profile.weeklyGoalHours.toString());
  
  const [isSaved, setIsSaved] = useState(false);
  const [importString, setImportString] = useState('');
  const [showImportArea, setShowImportArea] = useState(false);

  // Goal form states
  const [goalTitle, setGoalTitle] = useState('');
  const [goalType, setGoalType] = useState<'short-term' | 'long-term'>('short-term');
  const [goalTargetDate, setGoalTargetDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [goalNotes, setGoalNotes] = useState('');

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name,
      avatar,
      email,
      university,
      major,
      year,
      studyPreference: preference,
      weeklyGoalHours: parseInt(weeklyGoal) || 15
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;

    onAddGoal({
      title: goalTitle,
      type: goalType,
      targetDate: goalTargetDate,
      completed: false,
      progress: 0,
      notes: goalNotes
    });

    setGoalTitle('');
    setGoalNotes('');
  };

  // Quick goal updater
  const handleProgressChange = (goal: Goal, newProg: number) => {
    const com = newProg >= 100;
    onUpdateGoal({
      ...goal,
      progress: newProg,
      completed: com
    });
  };

  // Import validation
  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importString);
      if (parsed.profile || parsed.tasks || parsed.subjects) {
        onImportData(importString);
        alert('All study records imported successfully! Relax as dashboard refreshes.');
        setImportString('');
        setShowImportArea(false);
      } else {
        alert('Invalid data block pattern. Ensure import contains a valid study planner JSON bundle.');
      }
    } catch (_) {
      alert('Parse error. Provide correct formatted JSON string data backup.');
    }
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Title area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Academic Profile & Setup</h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">Customize student files, calibrate weekly hour targets, map academic milestones, and back up studies.</p>
        </div>

        {/* Administrative Backup Tools bar */}
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handlePrintPDF}
            className="px-3 py-2 border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-55 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            <FileDown className="h-4 w-4 text-emerald-505" /> Print / PDF report
          </button>
          
          <button
            onClick={onExportData}
            className="px-3 py-2 border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-55 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition text-zinc-700 dark:text-zinc-300 cursor-pointer"
            title="Download JSON config"
          >
            <Download className="h-4 w-4" /> Backup data
          </button>

          <button
            onClick={() => setShowImportArea(!showImportArea)}
            className="px-3 py-2 border border-zinc-200 dark:border-zinc-850 hover:bg-zinc-55 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            <Upload className="h-4 w-4" /> Upload state
          </button>
        </div>
      </div>

      {/* Upload buffer state block */}
      {showImportArea && (
        <form onSubmit={handleImport} className="p-4 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl bg-white dark:bg-zinc-950 space-y-3">
          <label className="text-xs font-bold text-zinc-500 block">Paste database configuration string backup below:</label>
          <textarea
            rows={4}
            required
            value={importString}
            onChange={e => setImportString(e.target.value)}
            placeholder='{"profile": {...}, "tasks": [], ...}'
            className="w-full text-xs font-mono rounded-lg border border-zinc-205 bg-zinc-50 dark:bg-zinc-90 p-3 text-zinc-800 focus:outline-none"
          ></textarea>
          <div className="flex gap-2 justify-end">
            <button
              type="submit"
              className="px-4 py-1.5 bg-indigo-650 text-white hover:bg-indigo-700 rounded-lg text-xs font-bold"
            >
              Parse & Sync Data
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Core Profile Edit Card (Left column) */}
        <div className="md:col-span-1 space-y-6">
          <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b pb-3">
              <User className="h-4 w-4 text-indigo-550" />
              <h3 className="text-sm font-black text-zinc-850 dark:text-white uppercase tracking-wider">Demographic files</h3>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4">
              
              {/* Avatar Emoji picker selector */}
              <div className="text-center space-y-2">
                <div className="h-16 w-16 mx-auto rounded-full bg-indigo-50 dark:bg-zinc-900 border border-indigo-100 flex items-center justify-center text-3xl">
                  {avatar}
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1">
                  {AVATAR_SELECTIONS.map(emoji => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setAvatar(emoji)}
                      className="p-1 hover:scale-125 transition text-base rounded hover:bg-zinc-100"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase">Student Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-850"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase">Contact Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-855"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase">Academic Institution</label>
                <input
                  type="text"
                  required
                  value={university}
                  onChange={e => setUniversity(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-855"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase">Major Discipline</label>
                <input
                  type="text"
                  required
                  value={major}
                  onChange={e => setMajor(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-855"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase">Academic Year</label>
                  <input
                    type="text"
                    required
                    value={year}
                    placeholder="E.g., Junior"
                    onChange={e => setYear(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-850"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase">Weekly Hours Goal</label>
                  <input
                    type="number"
                    min="1"
                    max="80"
                    required
                    value={weeklyGoal}
                    onChange={e => setWeeklyGoal(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-850"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase">Study Rhythm Preference</label>
                <select
                  value={preference}
                  onChange={e => setPreference(e.target.value)}
                  className="w-full text-xs h-[38px] rounded-lg border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-855 focus:outline-none"
                >
                  <option value="Morning Focus & Pomodoro Blocks">Morning Person / Early Riser</option>
                  <option value="Night Owl Focus Study">Night Owl / Long Deep Blocks</option>
                  <option value="High Interval Micro Breaks">Steady Distributed Blocks</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-650 hover:bg-indigo-750 text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSaved ? <Check className="h-4 w-4 stroke-[3px]" /> : 'Update Academic Profile'}
              </button>
            </form>

            {onLogout && (
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-900">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-2 border border-rose-200 dark:border-rose-955/20 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 dark:text-rose-400 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Secure Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Goals Management & Badges list (Right columns) */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Milestone Goals card */}
          <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b pb-3">
              <Target className="h-4 w-4 text-emerald-505" />
              <h3 className="text-sm font-black text-zinc-850 dark:text-white uppercase tracking-wider">Milestone Goal tracker</h3>
            </div>

            {/* Create Goal small layout */}
            <form onSubmit={handleCreateGoal} className="p-4 bg-zinc-55 dark:bg-zinc-900 rounded-xl space-y-3">
              <h4 className="text-[11px] font-bold uppercase text-zinc-400">Add Milestone Focus Target:</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="E.g., Finish Physics chapter summaries..."
                  value={goalTitle}
                  onChange={e => setGoalTitle(e.target.value)}
                  className="text-xs rounded-lg border border-zinc-200 bg-white dark:bg-zinc-950 px-3 py-1.5 focus:outline-none"
                />
                <div className="flex gap-2">
                  <select
                    value={goalType}
                    onChange={e => setGoalType(e.target.value as any)}
                    className="text-xs h-8 rounded-lg border border-zinc-200 bg-white dark:bg-zinc-950 px-2 flex-1 focus:outline-none"
                  >
                    <option value="short-term">⏱️ Short-Term Goal</option>
                    <option value="long-term">💎 Long-Term Goal</option>
                  </select>
                  <input
                    type="date"
                    required
                    value={goalTargetDate}
                    onChange={e => setGoalTargetDate(e.target.value)}
                    className="text-xs h-8 rounded-lg border border-zinc-200 bg-white dark:bg-zinc-950 px-2 flex-1 focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-2 items-center justify-between">
                <input
                  type="text"
                  placeholder="Additional context instructions..."
                  value={goalNotes}
                  onChange={e => setGoalNotes(e.target.value)}
                  className="text-xs rounded-lg border border-zinc-200 bg-white dark:bg-zinc-955 px-3 py-1 flex-1 focus:outline-none mr-2"
                />
                <button
                  type="submit"
                  className="px-4 h-8 bg-zinc-900 hover:bg-black dark:bg-indigo-650 dark:hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-4.5 w-4.5" /> Slot Goal
                </button>
              </div>
            </form>

            {/* Goals list items */}
            <div className="space-y-3">
              {goals.map(goal => (
                <div 
                  key={goal.id} 
                  className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    goal.completed ? 'bg-zinc-50/50 border-zinc-200 opacity-70' : 'bg-white border-zinc-150 shadow-xs dark:bg-zinc-900 dark:border-zinc-805'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                        goal.type === 'short-term' ? 'bg-indigo-50 text-indigo-650 dark:bg-indigo-950' : 'bg-violet-50 text-violet-650 dark:bg-violet-950'
                      }`}>
                        {goal.type === 'short-term' ? 'SHORT TERM' : 'LONG TERM'}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-mono">Target: {goal.targetDate}</span>
                    </div>
                    <h4 className={`text-xs font-bold text-zinc-800 dark:text-zinc-150 ${goal.completed ? 'line-through' : ''}`}>{goal.title}</h4>
                    {goal.notes && <p className="text-[11px] text-zinc-450">{goal.notes}</p>}
                  </div>

                  {/* Interactive sliders/controls */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <input 
                        type="range"
                        min="0"
                        max="100"
                        step="10"
                        disabled={goal.completed}
                        value={goal.progress}
                        onChange={e => handleProgressChange(goal, parseInt(e.target.value))}
                        className="w-24 cursor-pointer accent-indigo-650"
                      />
                      <span className="text-xs font-mono w-8 text-right font-black">{goal.progress}%</span>
                    </div>

                    <button
                      onClick={() => onDeleteGoal(goal.id)}
                      className="p-1 hover:bg-rose-50 text-zinc-300 hover:text-rose-505 rounded transition"
                      title="Remove Goal"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Academic Badge Showcase System */}
          <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b pb-3">
              <Award className="h-4 w-4 text-amber-500 animate-pulse" />
              <h3 className="text-sm font-black text-zinc-850 dark:text-white uppercase tracking-wider">Qualifications & Badges</h3>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ACHIEVEMENT_BADGES.map(badge => (
                <div 
                  key={badge.id}
                  className="p-3 bg-zinc-55 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-805/60 rounded-xl flex gap-3 items-start"
                >
                  <span className="text-3xl p-1 bg-white dark:bg-zinc-950 rounded-lg shadow-xs">{badge.icon}</span>
                  <div className="space-y-0.5 min-w-0">
                    <h5 className="text-xs font-black text-zinc-800 dark:text-zinc-100 truncate">{badge.name}</h5>
                    <p className="text-[10px] text-zinc-500 line-clamp-2 leading-relaxed">{badge.desc}</p>
                    <span className="inline-block text-[9px] font-mono text-indigo-550 pt-1">Unlocked {badge.unlockedAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
