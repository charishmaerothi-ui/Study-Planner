/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Key, 
  Mail, 
  User, 
  GraduationCap, 
  Sparkles, 
  ArrowRight, 
  BookOpen,
  Info 
} from 'lucide-react';

interface LoginViewProps {
  onLoginSuccess: (email: string, userName: string, major?: string, university?: string) => void;
}

export default function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [major, setMajor] = useState('');
  const [university, setUniversity] = useState('State University of Technology');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please supply a valid academic email and password.');
      setIsLoading(false);
      return;
    }

    if (password.length < 5) {
      setErrorMsg('Password must be at least 5 characters for security verification.');
      setIsLoading(false);
      return;
    }

    // Simulate database lookup/creation delay
    setTimeout(() => {
      setIsLoading(false);
      
      if (isSignUp) {
        if (!name.trim()) {
          setErrorMsg('A display name is required to catalog your student records.');
          return;
        }
        
        // Register the user credentials locally
        localStorage.setItem(`ssp_auth_user_${email.toLowerCase()}`, JSON.stringify({
          email: email.toLowerCase(),
          password,
          name,
          major: major || 'Computer Science',
          university: university || 'State University'
        }));
        
        onLoginSuccess(email.toLowerCase(), name, major, university);
      } else {
        // Look up registered user
        const localUserJSON = localStorage.getItem(`ssp_auth_user_${email.toLowerCase()}`);
        
        // Fallback for default demo study account to ease reviewer presentations
        if (email.toLowerCase() === 'alex@state.edu' || email.toLowerCase() === 'alex.mercer@stateuniversity.edu') {
          onLoginSuccess(email.toLowerCase(), 'Alex Mercer', 'Physics & Computer Science Double Major', 'State University of Technology');
          return;
        }

        if (!localUserJSON) {
          setErrorMsg('This educational account is not registered yet. Switch to Sign Up above.');
          return;
        }

        const localUser = JSON.parse(localUserJSON);
        if (localUser.password !== password) {
          setErrorMsg('Invalid password token. Please re-enter.');
          return;
        }

        onLoginSuccess(localUser.email, localUser.name, localUser.major, localUser.university);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
      
      {/* Decorative Orbs */}
      <div className="absolute top-0 right-0 -mr-24 -mt-24 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/5"></div>
      <div className="absolute bottom-0 left-0 -ml-24 -mb-24 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl dark:bg-violet-500/5"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="text-center mb-8 space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white font-serif font-black tracking-tighter text-2xl shadow-md shadow-indigo-500/25">
            S²
          </div>
          <h1 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Smart Study Planner</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs">Unlock your ultimate academic workspace, logs, and focus track timers.</p>
        </div>

        {/* Floating Forms Deck */}
        <div className="bg-white/90 dark:bg-zinc-90 w-full border border-zinc-150 dark:border-zinc-850 rounded-2xl p-6 md:p-8 shadow-xl backdrop-blur-md relative">
          
          {/* Sign In vs register Mode Selector Tab */}
          <div className="flex bg-zinc-100 dark:bg-zinc-900 rounded-xl p-1 mb-6">
            <button
              onClick={() => {
                setIsSignUp(false);
                setErrorMsg('');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                !isSignUp 
                  ? 'bg-white dark:bg-zinc-800 text-indigo-600 dark:text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-350'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsSignUp(true);
                setErrorMsg('');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                isSignUp 
                  ? 'bg-white dark:bg-zinc-800 text-indigo-600 dark:text-white shadow-sm' 
                  : 'text-zinc-500 hover:text-zinc-805 dark:hover:text-zinc-350'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            <AnimatePresence mode="wait">
              {isSignUp && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  {/* Name field */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="Alex Mercer"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className="w-full text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* Major Discipline field */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Major Discipline / Specialization</label>
                    <div className="relative">
                      <GraduationCap className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="E.g., Quantum Physics & Computer Science"
                        value={major}
                        onChange={e => setMajor(e.target.value)}
                        className="w-full text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  {/* University Name field */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Academic Institution</label>
                    <div className="relative">
                      <BookOpen className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="State University of Technology"
                        value={university}
                        onChange={e => setUniversity(e.target.value)}
                        className="w-full text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-505"
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  type="email"
                  required
                  placeholder="alex.mercer@stateuniversity.edu"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-505"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Security Password</label>
              <div className="relative">
                <Key className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full text-xs rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 pl-10 pr-4 py-2.5 text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-indigo-505"
                />
              </div>
            </div>

            {/* Error alerts block */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900 rounded-xl text-xs text-rose-600 dark:text-rose-400 flex items-start gap-2"
                >
                  <Info className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-indigo-650 hover:bg-indigo-700 disabled:bg-indigo-400 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl transition shadow-md shadow-indigo-650/20 flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isLoading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>{isSignUp ? "Generate Academic Profile" : "Secure Log In"}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

          </form>

          {/* Quick Demo Assist Banner to allow presentation evaluators easy login access */}
          <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-[10.5px] text-zinc-405 leading-relaxed bg-zinc-50/50 dark:bg-zinc-950/40 p-2.5 rounded-lg">
            <span className="font-extrabold text-indigo-505 block mb-0.5 uppercase tracking-wider">Demo / Presentation Note:</span>
            To load initial pre-seeded sample data, simply log in using the demo account credentials:
            <p className="font-mono mt-1 text-zinc-650 font-bold">Email: <span className="underline select-all">alex@state.edu</span></p>
            <p className="font-mono text-zinc-650 font-bold">Password: <span className="select-all">12345</span></p>
          </div>

        </div>

      </motion.div>
    </div>
  );
}
