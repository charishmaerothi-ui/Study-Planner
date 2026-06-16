/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Check, 
  Filter, 
  AlertTriangle, 
  FolderPlus, 
  BookOpen, 
  Search, 
  Calendar,
  Layers,
  CheckSquare
} from 'lucide-react';
import { StudyTask, Subject, Priority } from '../types';

interface StudyPlannerProps {
  tasks: StudyTask[];
  subjects: Subject[];
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onUpdateTask: (task: StudyTask) => void;
  onDeleteTask: (id: string) => void;
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onDeleteSubject: (id: string) => void;
}

const PRIORITY_THEMES = {
  high: { border: 'border-rose-100 dark:border-rose-950', bg: 'bg-rose-50 dark:bg-rose-950/20', text: 'text-rose-600 dark:text-rose-400', label: 'High Priority' },
  medium: { border: 'border-amber-100 dark:border-amber-955', bg: 'bg-amber-50 dark:bg-amber-950/20', text: 'text-amber-600 dark:text-amber-400', label: 'Medium' },
  low: { border: 'border-emerald-100 dark:border-emerald-950', bg: 'bg-emerald-50 dark:bg-emerald-950/20', text: 'text-emerald-600 dark:text-emerald-400', label: 'Low Alert' },
};

const SUBJECT_COLORS = [
  { value: 'indigo', bg: 'bg-indigo-550', label: 'Indigo' },
  { value: 'emerald', bg: 'bg-emerald-550', label: 'Emerald' },
  { value: 'rose', bg: 'bg-rose-550', label: 'Rose' },
  { value: 'amber', bg: 'bg-amber-550', label: 'Amber' },
  { value: 'violet', bg: 'bg-violet-550', label: 'Violet' },
  { value: 'sky', bg: 'bg-sky-550', label: 'Sky Blue' },
];

export default function StudyPlannerView({
  tasks,
  subjects,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onAddSubject,
  onDeleteSubject
}: StudyPlannerProps) {
  // Forms states
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddSubject, setShowAddSubject] = useState(false);
  
  // Task form values
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubjectId, setTaskSubjectId] = useState(subjects[0]?.id || '');
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');
  const [taskDeadline, setTaskDeadline] = useState(() => new Date().toISOString().split('T')[0]);
  const [taskNotes, setTaskNotes] = useState('');
  const [taskEstHours, setTaskEstHours] = useState('2');

  // Subject form values
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [subjectColor, setSubjectColor] = useState('indigo');

  // Filter States
  const [filterSubject, setFilterSubject] = useState('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'completed' | 'pending'>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Editing Task details
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingPriority, setEditingPriority] = useState<Priority>('medium');
  const [editingDeadline, setEditingDeadline] = useState('');
  const [editingNotes, setEditingNotes] = useState('');

  // Submits
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !taskSubjectId) return;
    
    onAddTask({
      title: taskTitle,
      subjectId: taskSubjectId,
      priority: taskPriority,
      deadline: taskDeadline,
      completed: false,
      notes: taskNotes,
      estimatedHours: parseFloat(taskEstHours) || 2,
    });

    // Reset Form
    setTaskTitle('');
    setTaskNotes('');
    setTaskEstHours('2');
    setShowAddTask(false);
  };

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName.trim() || !subjectCode.trim()) return;

    onAddSubject({
      name: subjectName,
      code: subjectCode.toUpperCase(),
      color: subjectColor,
    });

    setSubjectName('');
    setSubjectCode('');
    setShowAddSubject(false);
  };

  const startEditing = (task: StudyTask) => {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditingPriority(task.priority);
    setEditingDeadline(task.deadline);
    setEditingNotes(task.notes || '');
  };

  const saveEditingTask = (task: StudyTask) => {
    onUpdateTask({
      ...task,
      title: editingTitle,
      priority: editingPriority,
      deadline: editingDeadline,
      notes: editingNotes,
    });
    setEditingTaskId(null);
  };

  // Filter study tasks
  const filteredTasks = tasks.filter(task => {
    const matchesSubject = filterSubject === 'all' || task.subjectId === filterSubject;
    const matchesStatus = 
      filterStatus === 'all' || 
      (filterStatus === 'completed' && task.completed) || 
      (filterStatus === 'pending' && !task.completed);
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    const matchesQuery = 
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (task.notes && task.notes.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSubject && matchesStatus && matchesPriority && matchesQuery;
  });

  return (
    <div className="space-y-6">
      
      {/* Title Header area */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Study Planner</h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">Organize study modules, program homework priorities, and review metrics.</p>
        </div>
        
        <div className="flex gap-2 shrink-0">
          <button
            onClick={() => setShowAddSubject(!showAddSubject)}
            className="px-3 py-2 border border-zinc-200 dark:border-zinc-805 rounded-xl text-xs font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-850 flex items-center gap-1.5 transition text-zinc-700 dark:text-zinc-300 cursor-pointer"
          >
            <FolderPlus className="h-4 w-4" /> Add Course
          </button>
          <button
            onClick={() => setShowAddTask(!showAddTask)}
            className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-indigo-650/40 flex items-center gap-1.5 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Add Task
          </button>
        </div>
      </div>

      {/* Forms Drawer/Collapsibles */}
      <AnimatePresence>
        {/* Create Subject Form Panel */}
        {showAddSubject && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleCreateSubject} className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                  <BookOpen className="h-4 w-4 text-indigo-500" /> Catalog New Subject Color/Code
                </h3>
                <button 
                  type="button" 
                  onClick={() => setShowAddSubject(false)}
                  className="text-xs hover:underline text-zinc-400"
                >
                  Collapse
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Course Code</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., CS-101"
                    value={subjectCode}
                    onChange={e => setSubjectCode(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Course Identifier Name</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Algorithms & Data Structures"
                    value={subjectName}
                    onChange={e => setSubjectName(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Aesthetic Palette Accent</label>
                  <div className="flex items-center h-[38px] gap-2">
                    {SUBJECT_COLORS.map(c => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setSubjectColor(c.value)}
                        className={`h-6 w-6 rounded-full transition relative flex items-center justify-center ${
                          c.value === 'indigo' ? 'bg-indigo-500' :
                          c.value === 'emerald' ? 'bg-emerald-500' :
                          c.value === 'rose' ? 'bg-rose-500' :
                          c.value === 'amber' ? 'bg-amber-500' :
                          c.value === 'violet' ? 'bg-violet-500' : 'bg-sky-500'
                        }`}
                      >
                        {subjectColor === c.value && (
                          <Check className="h-3.5 w-3.5 text-white stroke-[3px]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-900 hover:bg-black text-white dark:bg-indigo-650 dark:hover:bg-indigo-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Create Course
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Create Task Form Panel */}
        {showAddTask && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleCreateTask} className="p-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-emerald-500" /> Plan New Assignment Task
                </h3>
                <button 
                  type="button" 
                  onClick={() => setShowAddTask(false)}
                  className="text-xs hover:underline text-zinc-400"
                >
                  Collapse
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Task Title</label>
                  <input
                    type="text"
                    required
                    placeholder="E.g., Complete calculus practice chapter 3"
                    value={taskTitle}
                    onChange={e => setTaskTitle(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Class Affiliation</label>
                  <select
                    value={taskSubjectId}
                    onChange={e => setTaskSubjectId(e.target.value)}
                    className="w-full text-xs h-[38px] rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">-- Choose Course --</option>
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id}>{sub.code} - {sub.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Assignment Priority</label>
                  <select
                    value={taskPriority}
                    onChange={e => setTaskPriority(e.target.value as Priority)}
                    className="w-full text-xs h-[38px] rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="high">🔥 High Deadline Urgency</option>
                    <option value="medium">⚡ Medium Standard Priority</option>
                    <option value="low">🌱 Low Casual Review</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Target Deadline</label>
                  <input
                    type="date"
                    required
                    value={taskDeadline}
                    onChange={e => setTaskDeadline(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Estimated Duration (Hrs)</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    required
                    value={taskEstHours}
                    onChange={e => setTaskEstHours(e.target.value)}
                    className="w-full text-xs rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-650 dark:text-zinc-400">Additional Instructions / Topic Notes</label>
                <textarea
                  rows={2}
                  placeholder="Notes, links, details regarding what is due..."
                  value={taskNotes}
                  onChange={e => setTaskNotes(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-250 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-3 py-2 text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                ></textarea>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="submit"
                  disabled={!taskSubjectId}
                  className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Schedule Task
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Course Cards / Lists for Quick deletion/review */}
      <div className="p-4 rounded-xl border border-zinc-150/80 bg-zinc-50/55 dark:border-zinc-850 dark:bg-zinc-900/10 flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-wider text-zinc-400 font-bold mr-2">Registered Courses:</span>
        {subjects.map(sub => (
          <span 
            key={sub.id} 
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 bg-white dark:bg-zinc-850 border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 rounded-full`}
          >
            <span className={`h-2.5 w-2.5 rounded-full ${
              sub.color === 'indigo' ? 'bg-indigo-500' :
              sub.color === 'emerald' ? 'bg-emerald-500' :
              sub.color === 'rose' ? 'bg-rose-500' :
              sub.color === 'amber' ? 'bg-amber-500' :
              sub.color === 'violet' ? 'bg-violet-500' : 'bg-sky-500'
            }`}></span>
            <span>{sub.code}</span>
            {subjects.length > 2 && (
              <button 
                type="button" 
                onClick={() => onDeleteSubject(sub.id)}
                className="text-zinc-400 hover:text-rose-500 transition ml-1"
                title={`Delete ${sub.code}`}
              >
                ×
              </button>
            )}
          </span>
        ))}
      </div>

      {/* Advanced Filters and Search row */}
      <div className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          
          {/* Quick Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search study steps or description notes..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full text-xs rounded-xl border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-900 pl-9 pr-4 py-2 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-505"
            />
          </div>

          {/* Quick Selects */}
          <div className="flex flex-wrap items-center gap-2">
            
            <div className="flex items-center gap-1.5">
              <Filter className="h-3.5 w-3.5 text-zinc-400" />
              <select
                value={filterSubject}
                onChange={e => setFilterSubject(e.target.value)}
                className="text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-805 bg-white dark:bg-zinc-90 px-2 py-1.5 text-zinc-750 dark:text-zinc-200 focus:outline-none"
              >
                <option value="all">📚 All Subjects</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.code}</option>
                ))}
              </select>
            </div>

            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as any)}
              className="text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-805 bg-white dark:bg-zinc-90 px-2 py-1.5 text-zinc-750 dark:text-zinc-200 focus:outline-none"
            >
              <option value="all">📝 All Progress</option>
              <option value="pending">⏳ Incomplete Only</option>
              <option value="completed">✅ Marked Done</option>
            </select>

            <select
              value={filterPriority}
              onChange={e => setFilterPriority(e.target.value)}
              className="text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-805 bg-white dark:bg-zinc-90 px-2 py-1.5 text-zinc-750 dark:text-zinc-200 focus:outline-none"
            >
              <option value="all">⚡ All Priorities</option>
              <option value="high">🔴 High Urgency</option>
              <option value="medium">🟡 Medium Standard</option>
              <option value="low">🟢 Low Study</option>
            </select>

          </div>
        </div>
      </div>

      {/* Main Study Tasks Grid/List */}
      <div className="space-y-3">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
            <CheckSquare className="h-12 w-12 text-zinc-300 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-zinc-700 dark:text-zinc-350">No studies match filters!</h4>
            <p className="text-xs text-zinc-450 mt-1 max-w-sm mx-auto">Either look up a different category, reset filters, or click "Add Task" above to slot new academic goals.</p>
          </div>
        ) : (
          filteredTasks.map(task => {
            const isEditing = editingTaskId === task.id;
            const sub = subjects.find(s => s.id === task.subjectId);
            const priorityInfo = PRIORITY_THEMES[task.priority] || PRIORITY_THEMES.medium;

            return (
              <motion.div
                key={task.id}
                layout
                className={`p-4 rounded-xl border bg-white dark:bg-zinc-900 shadow-sm transition-all duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  task.completed 
                    ? 'border-zinc-150 bg-zinc-50/50 dark:border-zinc-850 dark:bg-zinc-950/20 opacity-75' 
                    : `border-zinc-200 dark:border-zinc-805 hover:border-indigo-400 dark:hover:border-indigo-505`
                }`}
              >
                
                {/* Left Area: Complete Tick & Core text info */}
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  {/* Circle check tick box */}
                  <button
                    type="button"
                    onClick={() => onUpdateTask({ ...task, completed: !task.completed })}
                    className={`h-5 w-5 rounded-full border flex items-center justify-center shrink-0 mt-1 transition cursor-pointer ${
                      task.completed 
                        ? 'bg-indigo-600 border-indigo-650 text-white' 
                        : 'border-zinc-350 hover:border-indigo-500 bg-white dark:bg-zinc-800'
                    }`}
                  >
                    {task.completed && <Check className="h-3 w-3 stroke-[3px]" />}
                  </button>

                  <div className="flex-1 min-w-0 space-y-1">
                    
                    {/* Inline Form if editing */}
                    {isEditing ? (
                      <div className="space-y-2 mt-1">
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={e => setEditingTitle(e.target.value)}
                          className="w-full text-xs rounded-md border border-zinc-300 dark:border-zinc-750 bg-zinc-50 px-2 py-1 focus:outline-none"
                        />
                        <div className="flex gap-2">
                          <select
                            value={editingPriority}
                            onChange={e => setEditingPriority(e.target.value as Priority)}
                            className="text-[10px] rounded border border-zinc-300 px-1 py-0.5"
                          >
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                          <input
                            type="date"
                            value={editingDeadline}
                            onChange={e => setEditingDeadline(e.target.value)}
                            className="text-[10px] rounded border border-zinc-300 px-1 py-0.5"
                          />
                        </div>
                        <input
                          type="text"
                          value={editingNotes}
                          onChange={e => setEditingNotes(e.target.value)}
                          className="w-full text-[10px] rounded border border-zinc-300 px-2 py-0.5"
                          placeholder="Optional notes"
                        />
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className={`text-sm font-bold truncate ${
                            task.completed 
                              ? 'line-through text-zinc-400 dark:text-zinc-550' 
                              : 'text-zinc-850 dark:text-zinc-100'
                          }`}>
                            {task.title}
                          </h4>
                          
                          {/* Priority badge */}
                          <span className={`inline-flex items-center text-[9px] font-bold px-1.5 py-0.5 rounded-md ${priorityInfo.bg} ${priorityInfo.text}`}>
                            {priorityInfo.label}
                          </span>
                        </div>
                        
                        {/* Task detailed Notes */}
                        {task.notes && (
                          <p className={`text-xs ${task.completed ? 'text-zinc-400' : 'text-zinc-500 dark:text-zinc-400'} leading-relaxed line-clamp-2`}>
                            {task.notes}
                          </p>
                        )}
                        
                        {/* Task metadata markers */}
                        <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-zinc-400">
                          {sub && (
                            <span className="flex items-center gap-1 font-bold">
                              <span className={`h-1.5 w-1.5 rounded-full ${
                                sub.color === 'indigo' ? 'bg-indigo-500' :
                                sub.color === 'emerald' ? 'bg-emerald-500' :
                                sub.color === 'rose' ? 'bg-rose-500' :
                                sub.color === 'amber' ? 'bg-amber-500' :
                                sub.color === 'violet' ? 'bg-violet-500' : 'bg-sky-500'
                              }`}></span>
                              {sub.code} • {sub.name.slice(0, 20)}
                            </span>
                          )}
                          <span>Deadline: <span className="underline decoration-indigo-400">{task.deadline}</span></span>
                          {task.estimatedHours && <span>Est: {task.estimatedHours}h</span>}
                        </div>
                      </>
                    )}

                  </div>
                </div>

                {/* Right Area: Controls */}
                <div className="flex items-center justify-end gap-2 border-t md:border-t-0 border-zinc-100 md:pt-0 pt-2 shrink-0 self-end md:self-auto">
                  {isEditing ? (
                    <>
                      <button
                        onClick={() => saveEditingTask(task)}
                        className="p-1 px-2 hover:bg-emerald-50 text-emerald-600 rounded text-[11px] font-bold dark:hover:bg-emerald-950/20"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingTaskId(null)}
                        className="p-1 px-2 hover:bg-zinc-100 text-zinc-500 rounded text-[11px] dark:hover:bg-zinc-800"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => startEditing(task)}
                        className="p-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 rounded text-zinc-450 hover:text-indigo-650 transition cursor-pointer"
                        title="Edit Task"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteTask(task.id)}
                        className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/25 rounded text-zinc-450 hover:text-rose-505 transition cursor-pointer"
                        title="Delete Task"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>

              </motion.div>
            );
          })
        )}
      </div>

    </div>
  );
}
