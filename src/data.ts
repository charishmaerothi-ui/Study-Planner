/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Subject, StudyTask, Goal, StudyNote, UserProfile, StudyLog, ScheduleEvent, NotificationItem } from './types';

// Helper to get formatted date string offset from today
export function getDateOffset(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

// Helper to get human date label, e.g. "Jun 16"
export function formatHumanDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export const INITIAL_SUBJECTS: Subject[] = [
  { id: 'sub-cs', name: 'Intro to Computer Science', code: 'CS-101', color: 'indigo' },
  { id: 'sub-math', name: 'Linear Algebra & Calculus', code: 'MATH-201', color: 'emerald' },
  { id: 'sub-phys', name: 'Quantum Physics II', code: 'PHYS-302', color: 'amber' },
  { id: 'sub-lit', name: 'Creative Writing Workshop', code: 'LIT-215', color: 'rose' },
];

export const INITIAL_TASKS: StudyTask[] = [
  {
    id: 'task-1',
    title: 'Implement Binary Search Tree assignment',
    subjectId: 'sub-cs',
    priority: 'high',
    deadline: getDateOffset(1),
    completed: false,
    notes: 'Finish the insert, delete, and balancing methods. Include test runs.',
    estimatedHours: 3,
  },
  {
    id: 'task-2',
    title: 'Review Chapter 5 on Vector Subspaces',
    subjectId: 'sub-math',
    priority: 'medium',
    deadline: getDateOffset(0), // Today
    completed: true,
    notes: 'Focus on span, linear independence, and basis vectors.',
    estimatedHours: 2,
  },
  {
    id: 'task-3',
    title: 'Physics Lab Report Draft #1',
    subjectId: 'sub-phys',
    priority: 'high',
    deadline: getDateOffset(3),
    completed: false,
    notes: 'Summarize photo-electric effect findings and insert error-bar plots.',
    estimatedHours: 4,
  },
  {
    id: 'task-4',
    title: 'Read three short stories for Literature class',
    subjectId: 'sub-lit',
    priority: 'low',
    deadline: getDateOffset(5),
    completed: false,
    notes: 'Focus on the symbolism of water in Hemingway’s piece.',
    estimatedHours: 2,
  },
  {
    id: 'task-5',
    title: 'Submit MATH-201 homework problem set',
    subjectId: 'sub-math',
    priority: 'medium',
    deadline: getDateOffset(-1), // Yesterday
    completed: true,
    notes: 'Scan and upload via Gradescope by 11:59 PM.',
    estimatedHours: 1.5,
  },
];

export const INITIAL_SCHEDULE: ScheduleEvent[] = [
  {
    id: 'sched-1',
    title: 'CS-101 Lab Session',
    subjectId: 'sub-cs',
    date: getDateOffset(1),
    timeStart: '10:00',
    timeEnd: '12:00',
  },
  {
    id: 'sched-2',
    title: 'MATH-201 Lecture',
    subjectId: 'sub-math',
    date: getDateOffset(0), // Today
    timeStart: '14:00',
    timeEnd: '15:30',
  },
  {
    id: 'sched-3',
    title: 'PHYS-302 Exam Prep Study Group',
    subjectId: 'sub-phys',
    date: getDateOffset(2),
    timeStart: '16:00',
    timeEnd: '18:00',
  },
  {
    id: 'sched-4',
    title: 'LIT-215 Creative Workshop peer review',
    subjectId: 'sub-lit',
    date: getDateOffset(3),
    timeStart: '11:00',
    timeEnd: '12:30',
  },
  {
    id: 'sched-5',
    title: 'Independent Study - Algorithm review',
    subjectId: 'sub-cs',
    date: getDateOffset(0), // Today
    timeStart: '18:00',
    timeEnd: '20:00',
  },
];

export const INITIAL_GOALS: Goal[] = [
  {
    id: 'goal-1',
    title: 'Maintain a 4+ Study Streak this week',
    type: 'short-term',
    targetDate: getDateOffset(4),
    completed: false,
    progress: 75,
    notes: 'Complete at least 2 hours of solid desk-time daily.'
  },
  {
    id: 'goal-2',
    title: 'Score 90%+ on Physics midterm exam',
    type: 'long-term',
    targetDate: getDateOffset(20),
    completed: false,
    progress: 45,
    notes: 'Ensure all lab guides and weekly quiz corrections are perfectly studied.'
  },
  {
    id: 'goal-3',
    title: 'Submit Literary Journal sample story',
    type: 'long-term',
    targetDate: getDateOffset(30),
    completed: false,
    progress: 20,
    notes: 'Iterate on draft 3 with Professor Alvarez’s feedback.'
  },
  {
    id: 'goal-4',
    title: 'Complete 2 full practice sets of Linear Algebra mock finals',
    type: 'short-term',
    targetDate: getDateOffset(2),
    completed: true,
    progress: 100,
    notes: 'Check timing and verify results (aim for 90+ score).'
  }
];

export const INITIAL_NOTES: StudyNote[] = [
  {
    id: 'note-1',
    title: 'Binary Search Trees & Rebalancing Cheatsheet',
    content: `### Binary Search Tree (BST) Properties
- Left child node value < Parent node value.
- Right child node value > Parent node value.

### Time Complexity (Average vs Worst)
- **Search**: O(log n) vs O(n) (unbalanced/skewed tree)
- **Insert**: O(log n) vs O(n)
- **Delete**: O(log n) vs O(n)

### AVL Rotation Rules
To retain O(log n) efficiency, we balance nodes with self-rotation when balance factor exceeds +/-1:
1. **Left-Left (LL)**: Single Right Rotation.
2. **Right-Right (RR)**: Single Left Rotation.
3. **Left-Right (LR)**: Double rotation (Left rotation on child, then Right rotation on parent).
4. **Right-Left (RL)**: Double rotation (Right rotation on child, then Left rotation on parent).`,
    subjectId: 'sub-cs',
    createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(), // 2 days ago
    updatedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
    tags: ['Algorithms', 'Exam Prep']
  },
  {
    id: 'note-2',
    title: 'Schrödinger Wave Equation Derivation Basics',
    content: `### Schrödinger Equation Core Form
The time-independent Schrödinger Equation:
$$H\\psi = E\\psi$$

Where:
- **$H$** is the Hamiltonian operator: $-\\frac{\\hbar^2}{2m}\\nabla^2 + V(r)$
- **$\\psi$** is the wavefunction.
- **$E$** is the energy eigenvalue.

### Crucial Normalization Rule
$$\\int_{-\\infty}^{\\infty} |\\psi(x)|^2 dx = 1$$
This is required because the total probability of finding the quantum particle anywhere in space must equal 100%.`,
    subjectId: 'sub-phys',
    createdAt: new Date(Date.now() - 3600000 * 24 * 4).toISOString(), // 4 days ago
    updatedAt: new Date(Date.now() - 3600000 * 21).toISOString(),
    tags: ['Quantum Mechanics', 'Formula Sheet']
  },
  {
    id: 'note-3',
    title: 'Structure of Creative Short Stories (Act I-III)',
    content: `### Three-Act Arc for Short Fiction:
1. **Introduction / Inciting Incident (10-15%)**: Establish character routine, break it with an event.
2. **Rising Action & Rising Stakes (60-70%)**: The protagonist attempts to resolve the breach, but faces mounting environmental/emotional blockades.
3. **Climax & Resolution (15-20%)**: Character makes a defining, irreversible choice. The scene yields a new, altered equilibrium.`,
    subjectId: 'sub-lit',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), // 12 hours ago
    updatedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    tags: ['Workshop', 'Composition']
  }
];

export const INITIAL_PROFILE: UserProfile = {
  name: 'Alex Mercer',
  avatar: '🎓', // Dynamic custom emoji fallback
  email: 'a.mercer@stateuniversity.edu',
  university: 'State University of Technology',
  major: 'B.S. in Computer Science & Physics Double Major',
  year: 'Junior Year (Class of 2027)',
  studyPreference: 'Morning Focus & Pomodoro Blocks',
  weeklyGoalHours: 15,
  streak: 5,
};

export const INITIAL_STUDY_LOGS: StudyLog[] = [
  { date: getDateOffset(-6), hours: 2.5 },
  { date: getDateOffset(-5), hours: 3.2 },
  { date: getDateOffset(-4), hours: 1.8 },
  { date: getDateOffset(-3), hours: 4.0 },
  { date: getDateOffset(-2), hours: 2.2 },
  { date: getDateOffset(-1), hours: 3.5 },
  { date: getDateOffset(0), hours: 1.5 }, // Today
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Upcoming Deadline',
    message: 'Physics Lab Report is due in 3 days. Get started early!',
    type: 'alert',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hrs ago
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Streak Milestones!',
    message: 'Congratulations! You achieved a 5-day study streak of over 1.5 hrs/day.',
    type: 'success',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(), // 18 hrs ago
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Daily Goal Complete',
    message: 'Awesome! Linear algebra vector subspace review marked complete.',
    type: 'info',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(), // 23 hrs ago
    read: true,
  }
];

export const STUDY_TIPS = [
  {
    title: "The Feynman Technique",
    desc: "Understand concepts perfectly by explaining them to a child or someone without a background in your discipline using simple analogies."
  },
  {
    title: "Distributed Practice Beats Cramming",
    desc: "Studying 2 hours daily for 6 days is incomparably more durable for myelin and long-term memory retrieval than studying 12 hours straight in a single night."
  },
  {
    title: "Leverage Interleaving",
    desc: "Do not spend 6 hours on CS only. Switch problems or alternating blocks between algorithms and physics within a study session to keep neural pathways fresh."
  },
  {
    title: "The Active Recall Ritual",
    desc: "Shut the book and force yourself to write down all vectors or formulas from sheer memory first. Re-reading is passive; active retrieval is what builds retention."
  }
];

export const MOTIVATIONAL_QUOTES = [
  { text: "Consistency beats intensity every single time.", author: "James Clear" },
  { text: "The human mind is a muscle; it responds only to resistance.", author: "Richard Feynman" },
  { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
  { text: "The secret to getting ahead is simply getting started.", author: "Mark Twain" },
  { text: "Focus is a muscle you cultivate. Choose which stimuli deserve your attention.", author: "Cal Newport" },
];

export const ACHIEVEMENT_BADGES = [
  { id: 'badge-streak-3', name: 'Habit Builder', label: '3-Day Streak', icon: '🔥', desc: 'Achieved a daily study streak for 3 consecutive days.', unlockedAt: getDateOffset(-2) },
  { id: 'badge-streak-5', name: 'Unstoppable Mind', label: '5-Day Streak', icon: '⚡', desc: 'Achieved a daily study streak for 5 consecutive days.', unlockedAt: getDateOffset(0) },
  { id: 'badge-hours-10', name: 'Desk Scholar', label: '10 Study Hours', icon: '🏆', desc: 'Logged more than 10 total hours of deep focused work.', unlockedAt: getDateOffset(-1) },
  { id: 'badge-pomodoro-master', name: 'Deep Work Disciple', label: '5 Pomodoros', icon: '⏱️', desc: 'Completed 5 continuous study blocks on the Pomodoro timer.', unlockedAt: getDateOffset(-3) },
  { id: 'badge-task-slayer', name: 'Action Machine', label: '5 Key Tasks Done', icon: '🎯', desc: 'Successfully ticketed and crossed out 5 core study planner tasks.', unlockedAt: getDateOffset(-2) },
];
