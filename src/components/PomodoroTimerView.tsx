/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  Coffee, 
  Brain, 
  Zap, 
  Award, 
  AlertCircle 
} from 'lucide-react';

interface PomodoroTimerProps {
  onSessionComplete: (durationMinutes: number, type: 'focus' | 'break') => void;
}

type ModeType = 'focus' | 'short-break' | 'long-break';

const TIMES = {
  'focus': 25 * 60,       // 25 mins
  'short-break': 5 * 60,  // 5 mins
  'long-break': 15 * 60,  // 15 mins
};

const MODE_DEFAULTS = {
  'focus': { label: 'Time to Focus', icon: Brain, color: 'text-indigo-650', fillClass: 'bg-indigo-600', ring: 'border-indigo-400' },
  'short-break': { label: 'Short Coffee Break', icon: Coffee, color: 'text-emerald-600', fillClass: 'bg-emerald-500', ring: 'border-emerald-400' },
  'long-break': { label: 'Decompress Time', icon: Zap, color: 'text-violet-650', fillClass: 'bg-violet-600', ring: 'border-violet-400' },
};

export default function PomodoroTimerView({ onSessionComplete }: PomodoroTimerProps) {
  const [mode, setMode] = useState<ModeType>('focus');
  const [timeLeft, setTimeLeft] = useState(TIMES['focus']);
  const [isActive, setIsActive] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);

  // Sound play testing indicator
  const [soundEnabled, setSoundEnabled] = useState(true);

  const trackerInterval = useRef<NodeJS.Timeout | null>(null);

  // Play a pleasant synthesizer notification sound via browser AudioContext
  const playSynthesizerAlarm = () => {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      
      // Nice chime chord: C5 (523.25 Hz) -> E5 (659.25 Hz) -> G5 (783.99 Hz)
      const playChimeTone = (freq: number, startDelay: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'sine';
        osc.frequency.value = freq;
        
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + startDelay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startDelay + duration - 0.05);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ctx.currentTime + startDelay);
        osc.stop(ctx.currentTime + startDelay + duration);
      };

      // Play major arpeggio chime
      playChimeTone(523.25, 0.0, 0.8); // C5
      playChimeTone(659.25, 0.15, 0.8); // E5
      playChimeTone(783.99, 0.3, 1.2); // G5
      playChimeTone(1046.5, 0.45, 1.5); // C6 chord resolution

    } catch (e) {
      console.warn('Web Audio synthesis blocked or unavailable on this browser:', e);
    }
  };

  // State Tick Management
  useEffect(() => {
    if (isActive) {
      trackerInterval.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (trackerInterval.current) clearInterval(trackerInterval.current);
    }

    return () => {
      if (trackerInterval.current) clearInterval(trackerInterval.current);
    };
  }, [isActive, mode]);

  // Handle completion
  const handleTimerComplete = () => {
    setIsActive(false);
    playSynthesizerAlarm();
    
    // Log complete session statistics
    const durationMinutes = Math.round(TIMES[mode] / 60);
    onSessionComplete(durationMinutes, mode === 'focus' ? 'focus' : 'break');

    if (mode === 'focus') {
      setSessionsCompleted(prev => prev + 1);
      // Auto recommend taking a short break
      switchMode('short-break');
    } else {
      // Auto recommend returning to focus
      switchMode('focus');
    }
  };

  // Reset standard Mode
  const switchMode = (newMode: ModeType) => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(TIMES[newMode]);
  };

  const handleToggle = () => {
    setIsActive(!isActive);
  };

  const handleReset = () => {
    setIsActive(false);
    setTimeLeft(TIMES[mode]);
  };

  // Progress gauge calculations
  const totalDuration = TIMES[mode];
  const elapsed = totalDuration - timeLeft;
  const progressPercent = Math.min((elapsed / totalDuration) * 100, 100);

  // Formatting minutes/seconds
  const formattedTime = () => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const activeTheme = MODE_DEFAULTS[mode];
  const IconComponent = activeTheme.icon;

  return (
    <div className="space-y-6">
      
      {/* Title block */}
      <div>
        <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Focus Pomodoro Timer</h2>
        <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">Deploy focus intervals to concentrate on targets. Scientifically proven to protect memory and brain energy.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Main circular ticking deck */}
        <div className="md:col-span-2 flex flex-col items-center justify-center p-6 md:p-8 rounded-2xl border border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-950 shadow-sm relative">
          
          {/* Quick Sub-tab Mode Buttons */}
          <div className="flex bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1 mb-8 self-center">
            {(Object.keys(TIMES) as ModeType[]).map(t => (
              <button
                key={t}
                onClick={() => switchMode(t)}
                className={`px-3 md:px-4 py-1.5 rounded-lg text-xs font-black capitalize transition cursor-pointer ${
                  mode === t 
                    ? 'bg-white dark:bg-zinc-805 text-indigo-600 dark:text-white shadow-sm' 
                    : 'text-zinc-500 hover:text-zinc-800'
                }`}
              >
                {t.replace('-', ' ')}
              </button>
            ))}
          </div>

          {/* Radial Countdown Ring */}
          <div className="relative w-64 h-64 flex items-center justify-center">
            {/* SVG circle stroke representation to match precision percentage perfectly */}
            <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
              {/* Outer tracks background */}
              <circle
                cx="50"
                cy="50"
                r="44"
                className="stroke-zinc-100 dark:stroke-zinc-900 fill-none"
                strokeWidth="5"
              />
              {/* Dynamic ticking progress track */}
              <motion.circle
                cx="50"
                cy="50"
                r="44"
                className={`fill-none ${
                  mode === 'focus' ? 'stroke-indigo-600' : 
                  mode === 'short-break' ? 'stroke-emerald-555' : 'stroke-violet-600'
                }`}
                strokeWidth="5"
                strokeDasharray="276.4"
                strokeDashoffset={276.4 - (276.4 * progressPercent) / 100}
                strokeLinecap="round"
                transition={{ ease: 'linear', duration: 0.2 }}
              />
            </svg>

            {/* Central Time Indicators block */}
            <div className="text-center z-10 space-y-1">
              <IconComponent className={`h-8 w-8 mx-auto ${activeTheme.color} animate-bounce`} />
              <div className="text-4xl font-mono font-black tracking-tight text-zinc-900 dark:text-zinc-100">
                {formattedTime()}
              </div>
              <p className="text-xs text-zinc-455 font-bold">{activeTheme.label}</p>
            </div>
          </div>

          {/* Controls Bar */}
          <div className="flex items-center gap-4 mt-8">
            {/* Reset Button */}
            <button
              onClick={handleReset}
              className="p-3 border border-zinc-200 dark:border-zinc-800 rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-650 transition cursor-pointer"
              title="Reset timer"
            >
              <RotateCcw className="h-5 w-5" />
            </button>

            {/* Play/Pause Main deck */}
            <button
              onClick={handleToggle}
              className={`p-5 text-white rounded-full transition shadow-lg flex items-center justify-center cursor-pointer ${
                isActive 
                  ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-600/20' 
                  : `${activeTheme.fillClass} hover:opacity-90 shadow-indigo-650/30`
              }`}
            >
              {isActive ? <Pause className="h-6 w-6 fill-white" /> : <Play className="h-6 w-6 fill-white ml-0.5" />}
            </button>

            {/* Sound Mute/Active Toggle */}
            <button
              onClick={() => {
                setSoundEnabled(!soundEnabled);
                // Quick feedback sound check
                if (!soundEnabled) {
                  setTimeout(() => playSynthesizerAlarm(), 100);
                }
              }}
              className={`p-3 border rounded-full transition cursor-pointer ${
                soundEnabled 
                  ? 'border-indigo-150 text-indigo-600 bg-indigo-50/25' 
                  : 'border-zinc-200 dark:border-zinc-805 text-zinc-400'
              }`}
              title={soundEnabled ? 'Chime Enabled' : 'Muted'}
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>

        </div>

        {/* Informative Pomodoro bento panel */}
        <div className="space-y-6">
          
          {/* Schedulers complete diagnostics */}
          <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-2xl shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5 border-b pb-2">
              <Award className="h-4 w-4 text-amber-500 animate-pulse" /> Focus Achievements
            </h3>
            
            <div className="flex items-center gap-4">
              <span className="text-3xl">🎯</span>
              <div>
                <span className="text-2xl font-black text-zinc-800 dark:text-white">{sessionsCompleted}</span>
                <p className="text-[10px] text-zinc-400 uppercase tracking-wide">Runs Complete Today</p>
              </div>
            </div>

            <div className="p-3 bg-zinc-55 dark:bg-zinc-950 rounded-xl space-y-1">
              <p className="text-xs font-bold text-zinc-800 dark:text-zinc-200">Suggested Cycle Rule:</p>
              <p className="text-[11px] text-zinc-450 leading-relaxed">
                Aim for 4 loops of 25m focus separated by 5m short break blocks. After your 4th loop, log a longer 15m decompress break.
              </p>
            </div>
          </div>

          {/* Guidelines info card */}
          <div className="p-5 border border-zinc-100 dark:border-zinc-800 bg-zinc-50/45 dark:bg-zinc-950/20 rounded-2xl space-y-3">
            <div className="flex gap-2 items-start text-indigo-700 dark:text-indigo-400">
              <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              <h5 className="text-xs font-bold uppercase tracking-wider">The Focus Etiquette</h5>
            </div>
            <ul className="text-xs space-y-2 text-zinc-500 dark:text-zinc-405 list-disc pl-4 leading-relaxed">
              <li>Mute absolute social alerts. Keep your phone in another room or face-down.</li>
              <li>Have hydrated options ready, like fresh lemon water or herbal green tea.</li>
              <li>If another thought alerts you, slide it instantly onto your "Scratchpad Notes" instead of breaking focus.</li>
            </ul>
          </div>

        </div>

      </div>

    </div>
  );
}
