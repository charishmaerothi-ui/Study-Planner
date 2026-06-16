/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Calendar, 
  Clock, 
  TrendingUp, 
  FileText, 
  Settings, 
  Sun, 
  Moon, 
  Bell, 
  Menu, 
  X, 
  Flame, 
  BookOpen, 
  Sparkles,
  Award,
  Plus,
  Trash2,
  Brain,
  LogOut
} from 'lucide-react';

import { 
  StudyTask, 
  Subject, 
  ScheduleEvent, 
  StudyNote, 
  UserProfile, 
  StudyLog, 
  NotificationItem, 
  Goal 
} from './types';

import { 
  INITIAL_PROFILE, 
  INITIAL_SUBJECTS, 
  INITIAL_TASKS, 
  INITIAL_SCHEDULE, 
  INITIAL_NOTES, 
  INITIAL_GOALS, 
  INITIAL_STUDY_LOGS, 
  INITIAL_NOTIFICATIONS, 
  getDateOffset 
} from './data';

// Import Views
import DashboardView from './components/DashboardView';
import StudyPlannerView from './components/StudyPlannerView';
import ScheduleView from './components/ScheduleView';
import PomodoroTimerView from './components/PomodoroTimerView';
import ProgressAnalyticsView from './components/ProgressAnalyticsView';
import NotesView from './components/NotesView';
import ProfileView from './components/ProfileView';
import LoginView from './components/LoginView';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active User session (multi-user auth system support)
  const [currentUser, setCurrentUser] = useState<{ email: string; name: string } | null>(() => {
    const saved = localStorage.getItem('ssp_active_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Theme support
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('ssp_theme');
    return (saved as 'light' | 'dark') || 'light';
  });

  // Helper to resolve partitioned unique local storage keys per user
  const getUserKey = (base: string) => {
    if (!currentUser) return `ssp_guest_${base}`;
    return `ssp_${currentUser.email.replace(/[@.]/g, '_')}_${base}`;
  };

  // Central Database States (Initially loaded with placeholders, populated dynamically by the partition effect below)
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [subjects, setSubjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [tasks, setTasks] = useState<StudyTask[]>(INITIAL_TASKS);
  const [schedule, setSchedule] = useState<ScheduleEvent[]>(INITIAL_SCHEDULE);
  const [notes, setNotes] = useState<StudyNote[]>(INITIAL_NOTES);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [studyLogs, setStudyLogs] = useState<StudyLog[]>(INITIAL_STUDY_LOGS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  // Global Interactive Search input state (seeks across all tasks, notes and schedules)
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotificationPanel, setShowNotificationPanel] = useState(false);

  // Partition Switcher & Initial Seeding Effect: fires automatically whenever logged-in user changes!
  useEffect(() => {
    if (!currentUser) return;
    const uKey = (base: string) => `ssp_${currentUser.email.replace(/[@.]/g, '_')}_${base}`;

    // 1. Profile load
    const savedProfile = localStorage.getItem(uKey('profile'));
    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    } else {
      // Create user-specific academic profile with registration data input
      const userSignUpDetailsJSON = localStorage.getItem(`ssp_auth_user_${currentUser.email}`);
      if (userSignUpDetailsJSON) {
        const details = JSON.parse(userSignUpDetailsJSON);
        setProfile({
          ...INITIAL_PROFILE,
          name: details.name || currentUser.name,
          email: currentUser.email,
          major: details.major || INITIAL_PROFILE.major,
          university: details.university || INITIAL_PROFILE.university
        });
      } else {
        setProfile({
          ...INITIAL_PROFILE,
          name: currentUser.name,
          email: currentUser.email
        });
      }
    }

    // 2. Tasks load
    const savedTasks = localStorage.getItem(uKey('tasks'));
    setTasks(savedTasks ? JSON.parse(savedTasks) : INITIAL_TASKS);

    // 3. Subjects load
    const savedSubjects = localStorage.getItem(uKey('subjects'));
    setSubjects(savedSubjects ? JSON.parse(savedSubjects) : INITIAL_SUBJECTS);

    // 4. Schedule load
    const savedSchedule = localStorage.getItem(uKey('schedule'));
    setSchedule(savedSchedule ? JSON.parse(savedSchedule) : INITIAL_SCHEDULE);

    // 5. Notes load
    const savedNotes = localStorage.getItem(uKey('notes'));
    setNotes(savedNotes ? JSON.parse(savedNotes) : INITIAL_NOTES);

    // 6. Goals load
    const savedGoals = localStorage.getItem(uKey('goals'));
    setGoals(savedGoals ? JSON.parse(savedGoals) : INITIAL_GOALS);

    // 7. Study Logs load
    const savedStudyLogs = localStorage.getItem(uKey('study_logs'));
    setStudyLogs(savedStudyLogs ? JSON.parse(savedStudyLogs) : INITIAL_STUDY_LOGS);

    // 8. Notifications load
    const savedNotifications = localStorage.getItem(uKey('notifications'));
    setNotifications(savedNotifications ? JSON.parse(savedNotifications) : INITIAL_NOTIFICATIONS);

  }, [currentUser]);

  // Sync state modifications to active user partitions
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('profile'), JSON.stringify(profile));
    }
  }, [profile, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('subjects'), JSON.stringify(subjects));
    }
  }, [subjects, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('tasks'), JSON.stringify(tasks));
    }
  }, [tasks, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('schedule'), JSON.stringify(schedule));
    }
  }, [schedule, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('notes'), JSON.stringify(notes));
    }
  }, [notes, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('goals'), JSON.stringify(goals));
    }
  }, [goals, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('study_logs'), JSON.stringify(studyLogs));
    }
  }, [studyLogs, currentUser]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(getUserKey('notifications'), JSON.stringify(notifications));
    }
  }, [notifications, currentUser]);

  // Sync Class Mode / Theme
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('ssp_theme', theme);
  }, [theme]);

  // Handlers
  const handleUpdateProfile = (updated: UserProfile) => {
    setProfile(updated);
  };

  const handleQuickTaskAdd = (title: string, subjectId: string) => {
    const newTask: StudyTask = {
      id: `task-q-${Date.now()}`,
      title,
      subjectId,
      priority: 'medium',
      deadline: getDateOffset(1),
      completed: false,
      estimatedHours: 2,
    };
    setTasks(prev => [newTask, ...prev]);

    // Send visual notification item
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      title: 'Fast task registered',
      message: `"${title}" has been added to your study planner.`,
      type: 'info',
      timestamp: new Date().toISOString(),
      read: false,
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const handleAddTask = (task: Omit<StudyTask, 'id'>) => {
    const newTask: StudyTask = {
      ...task,
      id: `task-${Date.now()}`,
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleUpdateTask = (updated: StudyTask) => {
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleAddSubject = (subject: Omit<Subject, 'id'>) => {
    const newSubject: Subject = {
      ...subject,
      id: `sub-${Date.now()}`,
    };
    setSubjects(prev => [...prev, newSubject]);
  };

  const handleDeleteSubject = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    // Orphaned tasks clean up safely
    setTasks(prev => prev.filter(t => t.subjectId !== id));
    setSchedule(prev => prev.filter(e => e.subjectId !== id));
  };

  const handleAddEvent = (event: Omit<ScheduleEvent, 'id'>) => {
    const newEvent: ScheduleEvent = {
      ...event,
      id: `sched-${Date.now()}`,
    };
    setSchedule(prev => [...prev, newEvent]);
  };

  const handleDeleteEvent = (id: string) => {
    setSchedule(prev => prev.filter(e => e.id !== id));
  };

  const handleAddGoal = (goal: Omit<Goal, 'id'>) => {
    const newGoal: Goal = {
      ...goal,
      id: `goal-${Date.now()}`,
    };
    setGoals(prev => [newGoal, ...prev]);
  };

  const handleUpdateGoal = (updated: Goal) => {
    setGoals(prev => prev.map(g => g.id === updated.id ? updated : g));
    
    // Celebratory milestone triggers if goal unlocked 100%
    if (updated.progress >= 100 && !goals.find(g => g.id === updated.id)?.completed) {
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Milestone Met! 🏆',
        message: `Outstanding! You fully completed your milestone goal: "${updated.title}".`,
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const handleAddNote = (note: Omit<StudyNote, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote: StudyNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes(prev => [newNote, ...prev]);
  };

  const handleUpdateNote = (updated: StudyNote) => {
    setNotes(prev => prev.map(n => n.id === updated.id ? updated : n));
  };

  const handleDeleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
  };

  // Highly integrated helper: completing Pomodoro timer updates Study hours in progress view!
  const handlePomodoroSessionComplete = (durationMinutes: number, type: 'focus' | 'break') => {
    if (type === 'focus') {
      const hoursLogged = parseFloat((durationMinutes / 60).toFixed(2));
      const today = getDateOffset(0);

      // Mutate today's logging entry
      setStudyLogs(prev => {
        const index = prev.findIndex(item => item.date === today);
        if (index >= 0) {
          const copy = [...prev];
          copy[index] = { ...copy[index], hours: parseFloat((copy[index].hours + hoursLogged).toFixed(2)) };
          return copy;
        } else {
          return [...prev, { date: today, hours: hoursLogged }];
        }
      });

      // Track active focus streak increment
      setProfile(prev => ({
        ...prev,
        streak: prev.streak + 1,
      }));

      // Add detailed alert congratulations
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Pomodoro Focus Added! ⚡',
        message: `Logged ${durationMinutes} minutes (${hoursLogged} hrs) of focused learning block. Streak elevated!`,
        type: 'success',
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications(prev => [notif, ...prev]);
    } else {
      // Break completion notification
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: 'Break complete ☕',
        message: `Rest block finished. Get ready to return to focus with high energy!`,
        type: 'info',
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  // Administrative backup tools
  const handleExportData = () => {
    const dataset = {
      profile,
      subjects,
      tasks,
      schedule,
      notes,
      goals,
      studyLogs
    };
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(dataset, null, 2));
    const targetAnchor = document.createElement('a');
    targetAnchor.setAttribute('href', dataStr);
    targetAnchor.setAttribute('download', `Smart_Study_Planner_Backup_${getDateOffset(0)}.json`);
    document.body.appendChild(targetAnchor);
    targetAnchor.click();
    targetAnchor.remove();
  };

  const handleImportData = (jsonData: string) => {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.profile) setProfile(parsed.profile);
      if (parsed.subjects) setSubjects(parsed.subjects);
      if (parsed.tasks) setTasks(parsed.tasks);
      if (parsed.schedule) setSchedule(parsed.schedule);
      if (parsed.notes) setNotes(parsed.notes);
      if (parsed.goals) setGoals(parsed.goals);
      if (parsed.studyLogs) setStudyLogs(parsed.studyLogs);
    } catch (e) {
      console.error('Failure reloading backup state:', e);
    }
  };

  const handleMarkNotifRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleClearNotifs = () => {
    setNotifications([]);
  };

  const unreadNotifCount = notifications.filter(n => !n.read).length;

  // Active top bar search result matches
  const globalMatches = globalSearch.trim() === '' ? [] : [
    ...tasks.filter(t => t.title.toLowerCase().includes(globalSearch.toLowerCase())).map(t => ({ origin: 'Study Task', text: t.title, tab: 'Planner' })),
    ...notes.filter(n => n.title.toLowerCase().includes(globalSearch.toLowerCase()) || n.content.toLowerCase().includes(globalSearch.toLowerCase())).map(n => ({ origin: 'Study Note', text: n.title, tab: 'Notes' })),
    ...schedule.filter(s => s.title.toLowerCase().includes(globalSearch.toLowerCase())).map(s => ({ origin: 'Timetable Event', text: s.title, tab: 'Schedule' })),
    ...goals.filter(g => g.title.toLowerCase().includes(globalSearch.toLowerCase())).map(g => ({ origin: 'Milestone Goal', text: g.title, tab: 'Profile' }))
  ];

  const handleLoginSuccess = (email: string, userName: string, major?: string, university?: string) => {
    const userSession = { email, name: userName };
    localStorage.setItem('ssp_active_user', JSON.stringify(userSession));
    
    // Seed/register login details securely in local storage cache
    const credKey = `ssp_auth_user_${email.toLowerCase()}`;
    if (!localStorage.getItem(credKey)) {
      localStorage.setItem(credKey, JSON.stringify({
        email: email.toLowerCase(),
        name: userName,
        major: major || 'Computer Science',
        university: university || 'State University of Technology'
      }));
    }

    setCurrentUser(userSession);
  };

  const handleLogout = () => {
    localStorage.removeItem('ssp_active_user');
    setCurrentUser(null);
    setActiveTab('Dashboard');
  };

  if (!currentUser) {
    return <LoginView onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col md:flex-row font-sans transition-colors duration-300">
      
      {/* SIDEBAR NAVIGATION BAR (Desktop persistent, Mobile drawers) */}
      <nav className={`no-print border-r border-zinc-100 dark:border-zinc-900 w-full md:w-64 shrink-0 bg-white dark:bg-zinc-950 flex-col md:flex ${
        mobileMenuOpen ? 'flex fixed inset-y-0 left-0 z-40' : 'hidden md:flex'
      }`}>
        <div className="p-6 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1 px-1.5 bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-serif font-black tracking-tighter rounded-lg text-lg flex items-center justify-center">
              S²
            </span>
            <div className="leading-none">
              <span className="text-sm font-black tracking-tight text-zinc-900 dark:text-zinc-100 block">Smart Study</span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-505 block">System Planner</span>
            </div>
          </div>
          <button 
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-1 rounded hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation buttons */}
        <div className="p-4 py-6 flex-1 space-y-1 overflow-y-auto">
          {[
            { name: 'Dashboard', icon: LayoutDashboard },
            { name: 'Planner', icon: CheckSquare },
            { name: 'Schedule', icon: Calendar },
            { name: 'Pomodoro', icon: Clock },
            { name: 'Analytics', icon: TrendingUp },
            { name: 'Notes', icon: FileText },
            { name: 'Profile', icon: Settings },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.name;
            return (
              <button
                key={tab.name}
                onClick={() => {
                  setActiveTab(tab.name);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold tracking-tight transition cursor-pointer ${
                  isActive 
                    ? 'bg-gradient-to-r from-indigo-50/70 to-indigo-50/50 text-indigo-650 dark:from-indigo-950/20 dark:to-indigo-950/10 dark:text-white border-l-4 border-indigo-500 rounded-l-none' 
                    : 'text-zinc-550 hover:bg-zinc-50 dark:hover:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-indigo-600' : 'text-zinc-400'}`} />
                <span>{tab.name}</span>
              </button>
            );
          })}
          
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold tracking-tight transition cursor-pointer text-rose-500 hover:bg-rose-50/50 dark:hover:bg-rose-950/10 mt-4 border-t border-dashed border-zinc-100 dark:border-zinc-900 pt-3"
          >
            <LogOut className="h-4.5 w-4.5 text-rose-400" />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Small motivational sidebar banner */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-900 bg-zinc-50/50 dark:bg-zinc-950/40 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold text-amber-600">
            <Flame className="h-4.5 w-4.5 fill-orange-500 stroke-orange-600 animate-pulse" />
            <span>{profile.streak} DAY STREAK</span>
          </div>
          <p className="text-[10px] text-zinc-455 mt-1 italic leading-tight">"Consistency beats intensity."</p>
        </div>
      </nav>

      {/* MAIN CONTAINER WORKSPACE */}
      <main className="flex-1 min-w-0 flex flex-col">
        
        {/* Floating top navigational actions bar */}
        <header className="no-print border-b border-zinc-150/70 dark:border-zinc-900 bg-white/70 dark:bg-zinc-950/70 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-35">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-50 dark:hover:bg-zinc-900"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Smart Unified Global Lookup fields */}
            <div className="relative max-w-xs w-full hidden sm:block">
              <input
                type="text"
                placeholder="Global study lookup... (e.g. math)"
                value={globalSearch}
                onChange={e => setGlobalSearch(e.target.value)}
                className="w-full text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {globalSearch.trim() && (
                <button 
                  onClick={() => setGlobalSearch('')}
                  className="absolute right-2 top-2 text-zinc-400 hover:text-zinc-600 text-xs"
                >
                  ×
                </button>
              )}

              {/* Dynamic Search Float results dropdown drawer */}
              {globalSearch.trim() && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-805 rounded-xl shadow-lg p-2.5 space-y-2 z-40 max-h-60 overflow-y-auto">
                  <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest px-1">Lookup Output matches ({globalMatches.length})</p>
                  {globalMatches.length === 0 ? (
                    <p className="text-[11px] text-zinc-450 px-1 py-4 text-center">No matches found.</p>
                  ) : (
                    globalMatches.map((match, mIdx) => (
                      <div 
                        key={mIdx}
                        onClick={() => {
                          setActiveTab(match.tab);
                          setGlobalSearch('');
                        }}
                        className="p-1.5 hover:bg-zinc-55 dark:hover:bg-zinc-900 rounded-lg cursor-pointer text-left text-xs"
                      >
                        <span className="text-[9px] font-black uppercase text-indigo-550 block">{match.origin}</span>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 line-clamp-1">{match.text}</span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right utility toolbar actions */}
          <div className="flex items-center gap-3 shrink-0">
            
            {/* Theme switcher */}
            <button
              onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
              className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition cursor-pointer text-zinc-650 dark:text-zinc-3 w-9 h-9 flex items-center justify-center"
              title="Toggle dark/light mode"
            >
              {theme === 'light' ? <Moon className="h-4.5 w-4.5" /> : <Sun className="h-4.5 w-4.5 text-amber-300" />}
            </button>

            {/* Notification alert center dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowNotificationPanel(!showNotificationPanel)}
                className="p-2 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-50 dark:hover:bg-zinc-900 transition flex items-center justify-center cursor-pointer w-9 h-9 relative"
                title={`${unreadNotifCount} unread notifications`}
              >
                <Bell className="h-4.5 w-4.5 text-zinc-650 dark:text-zinc-3" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-rose-500 rounded-full text-[9px] font-black text-white flex items-center justify-center animate-bounce">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* Float Dropdown list */}
              {showNotificationPanel && (
                <div className="absolute right-0 mt-3.5 bg-white dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-850 rounded-2xl shadow-xl w-72 md:w-80 p-4 space-y-3 z-45 max-h-96 overflow-y-auto">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-zinc-500">Study Notifications</h4>
                    {notifications.length > 0 && (
                      <button 
                        onClick={handleClearNotifs}
                        className="text-[9px] font-bold text-rose-500 hover:underline"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {notifications.length === 0 ? (
                    <div className="text-center py-8 text-zinc-400">
                      <p className="text-xs">No active notification logs.</p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {notifications.map(notif => (
                        <div 
                          key={notif.id}
                          className={`p-2 rounded-xl text-left text-xs transition border relative ${
                            notif.read 
                              ? 'bg-zinc-50/40 border-zinc-100 opacity-60 dark:bg-zinc-950 dark:border-zinc-900' 
                              : 'bg-indigo-50/20 border-indigo-100 dark:bg-indigo-950/15 dark:border-zinc-800'
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className={`font-bold ${
                              notif.type === 'alert' ? 'text-rose-505' :
                              notif.type === 'success' ? 'text-emerald-600' : 'text-indigo-605'
                            }`}>
                              {notif.title}
                            </span>
                            {!notif.read && (
                              <button 
                                onClick={() => handleMarkNotifRead(notif.id)}
                                className="text-[10px] text-zinc-400 hover:text-indigo-605"
                              >
                                Mark read
                              </button>
                            )}
                          </div>
                          
                          <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">{notif.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Profile display */}
            <div 
              onClick={() => setActiveTab('Profile')}
              className="flex items-center gap-2 hover:bg-zinc-50 dark:hover:bg-zinc-900 p-1 px-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 cursor-pointer h-9 transition shrink-0"
            >
              <span className="text-sm">{profile.avatar}</span>
              <span className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-200 max-w-[100px] truncate hidden sm:inline">{profile.name}</span>
            </div>

          </div>
        </header>

        {/* View Canvas zone */}
        <section className="print-expand p-6 flex-1 max-w-7xl w-full mx-auto overflow-y-auto">
          {activeTab === 'Dashboard' && (
            <DashboardView
              profile={profile}
              tasks={tasks}
              subjects={subjects}
              studyLogs={studyLogs}
              goals={goals}
              onNavigate={setActiveTab}
              onQuickTaskAdd={handleQuickTaskAdd}
            />
          )}

          {activeTab === 'Planner' && (
            <StudyPlannerView
              tasks={tasks}
              subjects={subjects}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onAddSubject={handleAddSubject}
              onDeleteSubject={handleDeleteSubject}
            />
          )}

          {activeTab === 'Schedule' && (
            <ScheduleView
              schedule={schedule}
              subjects={subjects}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
            />
          )}

          {activeTab === 'Pomodoro' && (
            <PomodoroTimerView
              onSessionComplete={handlePomodoroSessionComplete}
            />
          )}

          {activeTab === 'Analytics' && (
            <ProgressAnalyticsView
              tasks={tasks}
              subjects={subjects}
              studyLogs={studyLogs}
            />
          )}

          {activeTab === 'Notes' && (
            <NotesView
              notes={notes}
              subjects={subjects}
              onAddNote={handleAddNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'Profile' && (
            <ProfileView
              profile={profile}
              goals={goals}
              onUpdateProfile={handleUpdateProfile}
              onAddGoal={handleAddGoal}
              onUpdateGoal={handleUpdateGoal}
              onDeleteGoal={handleDeleteGoal}
              onExportData={handleExportData}
              onImportData={handleImportData}
              onLogout={handleLogout}
            />
          )}
        </section>

      </main>
    </div>
  );
}
