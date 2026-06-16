/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Calendar as CalendarIcon, 
  Clock, 
  Layers, 
  GraduationCap 
} from 'lucide-react';
import { ScheduleEvent, Subject } from '../types';
import { getDateOffset } from '../data';

interface ScheduleViewProps {
  schedule: ScheduleEvent[];
  subjects: Subject[];
  onAddEvent: (event: Omit<ScheduleEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

type TabType = 'daily' | 'weekly' | 'monthly';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function ScheduleView({
  schedule,
  subjects,
  onAddEvent,
  onDeleteEvent
}: ScheduleViewProps) {
  const [activeTab, setActiveTab] = useState<TabType>('weekly');
  const [selectedDate, setSelectedDate] = useState(() => getDateOffset(0)); // Start with today
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [eventTitle, setEventTitle] = useState('');
  const [eventSubject, setEventSubject] = useState(subjects[0]?.id || '');
  const [eventDate, setEventDate] = useState(() => getDateOffset(0));
  const [eventStart, setEventStart] = useState('10:00');
  const [eventEnd, setEventEnd] = useState('11:30');

  // Handle create
  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventSubject) return;

    onAddEvent({
      title: eventTitle,
      subjectId: eventSubject,
      date: eventDate,
      timeStart: eventStart,
      timeEnd: eventEnd,
    });

    setEventTitle('');
    setShowAddForm(false);
  };

  // Navigational date shifts (Daily and Weekly reference point)
  const shiftDate = (offset: number) => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + offset);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  // Daily timeline calculations: 8 AM to 10 PM (22:00)
  const HOURS_TIMELINE = Array.from({ length: 15 }, (_, i) => i + 8); // [8, 9, ..., 22]

  const getEventsForDate = (dateStr: string) => {
    return schedule.filter(e => e.date === dateStr).sort((a, b) => a.timeStart.localeCompare(b.timeStart));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Monthly layout variables
  const getDaysInMonth = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    const year = d.getFullYear();
    const month = d.getMonth();
    // Start of month day of week
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    return { firstDay, totalDays, year, month };
  };

  const { firstDay, totalDays, year, month } = getDaysInMonth(selectedDate);
  const monthName = new Date(year, month, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const getMonthDateString = (dayNum: number): string => {
    const formattedDay = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
    const formattedMonth = (month + 1) < 10 ? `0${month + 1}` : `${month + 1}`;
    return `${year}-${formattedMonth}-${formattedDay}`;
  };

  return (
    <div className="space-y-6">
      
      {/* Upper header action row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Schedule & Calendar</h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">Integrate courses, group study times, test preparations, and deadline projections.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-650/30 transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" /> Schedule Block
        </button>
      </div>

      {/* Add Event Form Block */}
      {showAddForm && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          className="overflow-hidden border border-indigo-100 dark:border-zinc-800 rounded-2xl p-5 bg-white dark:bg-zinc-950 shadow-sm"
        >
          <form onSubmit={handleCreateEvent} className="space-y-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5 mb-2">
              <CalendarIcon className="h-4 w-4 text-indigo-550" /> Schedule Study Slot
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Class or Study Title</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Lab Session #2 or Physics Group Work"
                  value={eventTitle}
                  onChange={e => setEventTitle(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-800 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Course Connection</label>
                <select
                  value={eventSubject}
                  onChange={e => setEventSubject(e.target.value)}
                  className="w-full text-xs h-[38px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-800 focus:outline-none"
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.code} - {s.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Target Date</label>
                <input
                  type="date"
                  required
                  value={eventDate}
                  onChange={e => setEventDate(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-850 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">Start Time</label>
                <input
                  type="time"
                  required
                  value={eventStart}
                  onChange={e => setEventStart(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-850 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">End Time</label>
                <input
                  type="time"
                  required
                  value={eventEnd}
                  onChange={e => setEventEnd(e.target.value)}
                  className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-850 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 border border-zinc-200 dark:border-zinc-800 text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 text-xs font-semibold rounded-lg shrink-0 transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-650 text-white hover:bg-indigo-700 text-xs font-bold rounded-lg transition"
              >
                Schedule Block
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Navigation Sub-Tabs and Relative Calendars Navigator */}
      <div className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-sm">
        
        {/* Toggle Grid */}
        <div className="flex bg-zinc-100 dark:bg-zinc-900 rounded-lg p-1 self-start">
          {(['daily', 'weekly', 'monthly'] as TabType[]).map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-4 py-1.5 rounded-md text-xs font-extrabold capitalize transition cursor-pointer ${
                activeTab === t 
                  ? 'bg-white dark:bg-zinc-805 text-indigo-600 dark:text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Calendar Navigator */}
        <div className="flex items-center gap-3">
          <button 
            type="button" 
            onClick={() => shiftDate(activeTab === 'daily' ? -1 : activeTab === 'weekly' ? -7 : -30)}
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-850 transition cursor-pointer text-zinc-650"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <span className="text-xs font-extrabold text-zinc-800 dark:text-zinc-100">
            {activeTab === 'daily' && `Day: ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`}
            {activeTab === 'weekly' && `Week of ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            {activeTab === 'monthly' && monthName}
          </span>

          <button 
            type="button" 
            onClick={() => shiftDate(activeTab === 'daily' ? 1 : activeTab === 'weekly' ? 7 : 30)}
            className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-50 dark:hover:bg-zinc-850 transition cursor-pointer text-zinc-650"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button
            onClick={() => setSelectedDate(getDateOffset(0))}
            className="text-[10px] font-bold text-indigo-600 dark:text-indigo-405 hover:underline cursor-pointer"
          >
            Go Today
          </button>
        </div>

      </div>

      {/* View Output Panes */}
      <div className="min-h-[400px]">
        
        {/* DAILY GRAPH PANEL */}
        {activeTab === 'daily' && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            
            <div className="md:col-span-3 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl p-5 shadow-sm space-y-2">
              <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-100 flex items-center gap-2 mb-4">
                <Clock className="h-4 w-4 text-indigo-550 animate-pulse" /> Timeline Breakdown
              </h3>
              
              <div className="relative border-l border-zinc-200 dark:border-zinc-800 pl-4 space-y-6 pt-2">
                {HOURS_TIMELINE.map(hr => {
                  const label = hr < 10 ? `0${hr}:00` : `${hr}:05`;
                  const curHourVal = hr < 10 ? `0${hr}` : `${hr}`;
                  const hrEvents = getEventsForDate(selectedDate).filter(e => e.timeStart.startsWith(curHourVal));

                  return (
                    <div key={hr} className="relative group">
                      {/* Timeline Dot Indicator */}
                      <span className="absolute -left-[21px] top-1 h-2 w-2 rounded-full border-2 border-indigo-505 bg-white dark:bg-zinc-900"></span>
                      
                      <div className="flex gap-4">
                        <span className="text-[10px] font-mono font-semibold text-zinc-400 w-10 text-right shrink-0">{label}</span>
                        <div className="flex-1 space-y-2">
                          {hrEvents.length === 0 ? (
                            <span className="text-[10px] text-zinc-350 italic group-hover:text-zinc-400">Slots Open</span>
                          ) : (
                            hrEvents.map(event => {
                              const s = subjects.find(sub => sub.id === event.subjectId);
                              return (
                                <div key={event.id} className="p-3 bg-indigo-50/40 dark:bg-indigo-950/20 rounded-xl border border-indigo-100/65 dark:border-zinc-800 relative flex items-center justify-between">
                                  <div>
                                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100">{event.title}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                      {s && (
                                        <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-white dark:bg-zinc-850 rounded text-zinc-700 dark:text-zinc-300">
                                          {s.code}
                                        </span>
                                      )}
                                      <span className="text-[9px] font-mono text-zinc-400 flex items-center gap-0.5">
                                        ⏱️ {event.timeStart} - {event.timeEnd}
                                      </span>
                                    </div>
                                  </div>
                                  <button
                                    onClick={() => onDeleteEvent(event.id)}
                                    className="p-1 hover:bg-rose-50 text-zinc-350 hover:text-rose-505 rounded transition cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Daily Summary Sidebar Card */}
            <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 rounded-2xl flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Daily Agenda</h4>
                <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                  You have <span className="font-bold text-indigo-650">{getEventsForDate(selectedDate).length} event block(s)</span> scheduled for today. Focus on your high-priority items.
                </p>
                <div className="space-y-3">
                  {getEventsForDate(selectedDate).map(e => (
                    <div key={e.id} className="p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-850 rounded-lg text-xs flex flex-col">
                      <span className="font-bold text-zinc-800 dark:text-zinc-250 truncate">{e.title}</span>
                      <span className="text-[10px] text-zinc-450 mt-1">{e.timeStart} to {e.timeEnd}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800/60 text-[10px] text-zinc-455 text-center leading-relaxed">
                Tip: Arrange Pomodoros directly after core courses to optimize material retention while active.
              </div>
            </div>

          </div>
        )}

        {/* WEEKLY TIMETABLE COLUMNS */}
        {activeTab === 'weekly' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4">
            {Array.from({ length: 7 }).map((_, i) => {
              // Find date of column relative to selectedDate start of week
              // LetselectedDate serve as referencing focus
              const focalDate = new Date(selectedDate + 'T00:00:00');
              const focalDayOfWeek = focalDate.getDay(); // 0-6
              // Calculate day offset to reach weekday index i
              const diff = i - focalDayOfWeek;
              const colDateObj = new Date(focalDate);
              colDateObj.setDate(focalDate.getDate() + diff);
              const colDateStr = colDateObj.toISOString().split('T')[0];
              const isToday = colDateStr === getDateOffset(0);

              const colEvents = getEventsForDate(colDateStr);

              return (
                <div 
                  key={colDateStr} 
                  className={`rounded-xl border shadow-sm flex flex-col min-h-[360px] bg-white dark:bg-zinc-950 transition-colors ${
                    isToday 
                      ? 'border-indigo-400 bg-indigo-50/10 dark:border-indigo-505 dark:bg-indigo-950/10 ring-1 ring-indigo-400' 
                      : 'border-zinc-150 dark:border-zinc-850 hover:border-zinc-300 dark:hover:border-zinc-800'
                  }`}
                >
                  {/* Column Header */}
                  <div className={`p-3 text-center border-b ${isToday ? 'bg-indigo-600 text-white rounded-t-lg' : 'border-zinc-100 dark:border-zinc-850 text-zinc-700'}`}>
                    <p className={`text-[10px] uppercase font-black tracking-widest ${isToday ? 'text-indigo-100' : 'text-zinc-400'}`}>
                      {WEEKDAYS[i].slice(0, 3)}
                    </p>
                    <p className="text-sm font-extrabold font-mono mt-0.5">
                      {colDateObj.getDate()}
                    </p>
                  </div>

                  {/* Column Events body */}
                  <div className="p-2 space-y-2 flex-1 overflow-y-auto max-h-[320px]">
                    {colEvents.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center text-center py-10 opacity-30 text-zinc-400">
                        <GraduationCap className="h-6 w-6 stroke-[1.5]" />
                        <span className="text-[10px] mt-1 italic font-light">Free Day</span>
                      </div>
                    ) : (
                      colEvents.map(event => {
                        const s = subjects.find(sub => sub.id === event.subjectId);
                        return (
                          <div 
                            key={event.id}
                            className="p-2 rounded-lg border border-zinc-100/80 dark:border-zinc-805 bg-zinc-55/60 dark:bg-zinc-900 hover:shadow-sm leading-tight text-left relative group/item"
                          >
                            <button
                              onClick={() => onDeleteEvent(event.id)}
                              className="absolute top-1 right-1 h-4 w-4 rounded hover:bg-rose-50 hover:text-rose-505 text-zinc-300 flex items-center justify-center transition opacity-0 group-hover/item:opacity-100 cursor-pointer"
                              title="Delete event"
                            >
                              ×
                            </button>
                            <h5 className="text-[11px] font-extrabold text-zinc-800 dark:text-zinc-150 truncate pr-3">{event.title}</h5>
                            
                            <div className="flex flex-col gap-1 mt-1">
                              {s && (
                                <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-white dark:bg-zinc-850 border border-zinc-100 dark:border-zinc-800 text-zinc-650 inline-block w-fit">
                                  {s.code}
                                </span>
                              )}
                              <span className="text-[9px] font-mono text-zinc-400">
                                ⏱️ {event.timeStart}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MONTHLY CALENDAR GRID */}
        {activeTab === 'monthly' && (
          <div className="border border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl p-4 shadow-sm">
            <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs uppercase tracking-wider text-zinc-405 mb-2">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 md:gap-3">
              {/* Offset placeholders */}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`offset-${i}`} className="min-h-[70px] bg-zinc-50/45 dark:bg-zinc-950/20 rounded-xl opacity-35"></div>
              ))}

              {/* Day numbers */}
              {Array.from({ length: totalDays }).map((_, i) => {
                const dayNum = i + 1;
                const dStr = getMonthDateString(dayNum);
                const isToday = dStr === getDateOffset(0);
                const dayEvents = getEventsForDate(dStr);

                return (
                  <div 
                    key={dStr} 
                    onClick={() => {
                      setSelectedDate(dStr);
                      setActiveTab('daily');
                    }}
                    className={`min-h-[75px] md:min-h-[90px] p-2 rounded-xl border flex flex-col justify-between transition text-left cursor-pointer ${
                      isToday 
                        ? 'border-indigo-400 bg-indigo-50/10 dark:border-indigo-505 dark:bg-indigo-950/10' 
                        : 'border-zinc-100 dark:border-zinc-850 hover:border-indigo-300 dark:hover:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10'
                    }`}
                  >
                    <span className={`text-[11px] font-mono font-black ${isToday ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 rounded-full h-5 w-5 flex items-center justify-center' : 'text-zinc-650 dark:text-zinc-400'}`}>
                      {dayNum}
                    </span>

                    {/* Simple dots showing events */}
                    <div className="flex flex-col gap-1 max-h-[45px] overflow-hidden">
                      {dayEvents.slice(0, 2).map(e => {
                        const s = subjects.find(sub => sub.id === e.subjectId);
                        return (
                          <div 
                            key={e.id} 
                            className="text-[8px] truncate font-serif leading-none px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-700 text-left"
                          >
                            {s ? `${s.code}: ` : ''}{e.title}
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <span className="text-[8px] text-zinc-400 text-center font-bold">+{dayEvents.length - 2} more</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
