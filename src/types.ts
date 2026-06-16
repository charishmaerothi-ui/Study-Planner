/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Priority = 'high' | 'medium' | 'low';

export interface Subject {
  id: string;
  name: string;
  color: string; // Tailwind color class or hex, e.g., 'indigo'
  code: string;  // e.g. CS-101
}

export interface StudyTask {
  id: string;
  title: string;
  subjectId: string;
  priority: Priority;
  deadline: string; // ISO Date YYYY-MM-DD
  completed: boolean;
  notes?: string;
  estimatedHours?: number;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  subjectId: string;
  date: string; // YYYY-MM-DD
  timeStart: string; // HH:MM
  timeEnd: string; // HH:MM
}

export interface Goal {
  id: string;
  title: string;
  type: 'short-term' | 'long-term';
  targetDate: string; // YYYY-MM-DD
  completed: boolean;
  progress: number; // 0 to 100
  notes?: string;
}

export interface StudyNote {
  id: string;
  title: string;
  content: string;
  subjectId: string; // 'general' or Subject.id
  createdAt: string; // ISO date-time
  updatedAt: string;
  tags: string[];
}

export interface UserProfile {
  name: string;
  avatar: string; // URL or emoji-based visual
  email: string;
  university: string;
  major: string;
  year: string;
  studyPreference: string; // e.g. "Morning Person", "Night Owl"
  weeklyGoalHours: number;
  streak: number;
  lastActiveDate?: string;
}

export interface StudyLog {
  date: string; // YYYY-MM-DD
  hours: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'alert';
  timestamp: string;
  read: boolean;
}
