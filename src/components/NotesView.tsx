/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Plus, 
  BookOpen, 
  Trash2, 
  Edit2, 
  Check, 
  X, 
  Tag, 
  FileText,
  Bookmark
} from 'lucide-react';
import { StudyNote, Subject } from '../types';

interface NotesViewProps {
  notes: StudyNote[];
  subjects: Subject[];
  onAddNote: (note: Omit<StudyNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (note: StudyNote) => void;
  onDeleteNote: (id: string) => void;
}

// Custom rich parser to render simple Markdown elegantly into beautiful HTML components
function ElegantMarkdownRenderer({ content }: { content: string }) {
  const lines = content.split('\n');
  
  return (
    <div className="space-y-3 font-sans leading-relaxed text-zinc-800 dark:text-zinc-200 text-sm">
      {lines.map((line, idx) => {
        // Horizontal Rule
        if (line.trim() === '---') {
          return <hr key={idx} className="my-4 border-zinc-200 dark:border-zinc-805" />;
        }

        // Headings
        if (line.startsWith('### ')) {
          return <h5 key={idx} className="text-sm font-black text-indigo-650 dark:text-indigo-400 mt-4 tracking-tight">{line.slice(4)}</h5>;
        }
        if (line.startsWith('## ')) {
          return <h4 key={idx} className="text-base font-extrabold text-zinc-900 dark:text-white mt-5 tracking-tight border-b pb-1 border-zinc-150/60 dark:border-zinc-850">{line.slice(3)}</h4>;
        }
        if (line.startsWith('# ')) {
          return <h3 key={idx} className="text-xl font-black text-zinc-900 dark:text-white mt-6 tracking-tight">{line.slice(2)}</h3>;
        }

        // Bullet points
        if (line.startsWith('- ') || line.startsWith('* ')) {
          // Parse potential inline bold text inside bullet points
          const itemText = line.slice(2);
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-indigo-505 mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 bg-indigo-505"></span>
              <span className="flex-1">
                {parseInlineFormatting(itemText)}
              </span>
            </div>
          );
        }

        // Code snippets
        if (line.startsWith('$$') || line.startsWith('`')) {
          return (
            <pre key={idx} className="p-3 rounded-lg bg-zinc-55 dark:bg-zinc-950 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 overflow-x-auto border border-zinc-200/40 dark:border-zinc-805/40">
              {line.replace(/\$\$|`/g, '')}
            </pre>
          );
        }

        // Default paragraph
        if (line.trim() === '') return <div key={idx} className="h-1" />;
        return <p key={idx}>{parseInlineFormatting(line)}</p>;
      })}
    </div>
  );
}

// Render dynamic inline bold matches like **important**
function parseInlineFormatting(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-zinc-950 dark:text-white bg-indigo-50/40 dark:bg-indigo-950/25 px-1 rounded">
          {part.slice(2, -2)}
        </strong>
      );
    }
    // Clean code formatting inside text, e.g. `H_0`
    const codeParts = part.split(/(`.*?`)/g);
    return codeParts.map((subPart, i) => {
      if (subPart.startsWith('`') && subPart.endsWith('`')) {
        return (
          <code key={i} className="px-1 py-0.5 rounded bg-zinc-100 dark:bg-zinc-850 font-mono text-[11px] text-indigo-650 dark:text-indigo-405">
            {subPart.slice(1, -1)}
          </code>
        );
      }
      return subPart;
    });
  });
}

export default function NotesView({
  notes,
  subjects,
  onAddNote,
  onUpdateNote,
  onDeleteNote
}: NotesViewProps) {
  const [activeNoteId, setActiveNoteId] = useState<string | null>(notes[0]?.id || null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterSubject, setFilterSubject] = useState('all');
  
  // Workspace write modes
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Buffer forms states
  const [bufferTitle, setBufferTitle] = useState('');
  const [bufferContent, setBufferContent] = useState('');
  const [bufferSubject, setBufferSubject] = useState('general');
  const [bufferTagsString, setBufferTagsString] = useState('');

  // Selected note
  const currentNote = notes.find(n => n.id === activeNoteId);

  const startCreating = () => {
    setIsCreating(true);
    setIsEditing(false);
    setBufferTitle('');
    setBufferContent('');
    setBufferSubject(subjects[0]?.id || 'general');
    setBufferTagsString('');
  };

  const startEditing = () => {
    if (!currentNote) return;
    setIsEditing(true);
    setIsCreating(false);
    setBufferTitle(currentNote.title);
    setBufferContent(currentNote.content);
    setBufferSubject(currentNote.subjectId);
    setBufferTagsString(currentNote.tags.join(', '));
  };

  const saveWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bufferTitle.trim() || !bufferContent.trim()) return;

    const parsedTags = bufferTagsString
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);

    if (isCreating) {
      onAddNote({
        title: bufferTitle,
        content: bufferContent,
        subjectId: bufferSubject,
        tags: parsedTags,
      });
      setIsCreating(false);
      // Auto-focus the newly listed note (typically prepended)
      setTimeout(() => {
        if (notes.length > 0) {
          setActiveNoteId(notes[0].id);
        }
      }, 100);
    } else if (isEditing && currentNote) {
      onUpdateNote({
        ...currentNote,
        title: bufferTitle,
        content: bufferContent,
        subjectId: bufferSubject,
        tags: parsedTags,
        updatedAt: new Date().toISOString()
      });
      setIsEditing(false);
    }
  };

  const cancelWorkspace = () => {
    setIsCreating(false);
    setIsEditing(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you absolutely sure you want to delete this study note? This cannot be undone.')) {
      onDeleteNote(id);
      setActiveNoteId(notes.find(n => n.id !== id)?.id || null);
    }
  };

  // Filter study notes pool
  const filteredNotes = notes.filter(note => {
    const matchesSubject = filterSubject === 'all' || note.subjectId === filterSubject;
    const matchesQuery = 
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSubject && matchesQuery;
  });

  return (
    <div className="space-y-6">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 tracking-tight">Academic Notes</h2>
          <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-0.5">Draft summaries, core cheatsheets, equation lookups, and study reminders cataloged by course.</p>
        </div>

        <button
          onClick={startCreating}
          className="px-4 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-indigo-650/30 transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" /> New Study Note
        </button>
      </div>

      {/* Workspace Grid panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left column sidebar directory */}
        <div className="space-y-4 md:col-span-1">
          
          {/* Controls: search / filter */}
          <div className="p-3 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-xl space-y-2">
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search notes / tags..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 pl-8 pr-3 py-1.5 text-zinc-800 focus:outline-none"
              />
            </div>

            {/* Subject Selector Filter */}
            <select
              value={filterSubject}
              onChange={e => setFilterSubject(e.target.value)}
              className="w-full text-[11px] rounded-lg border border-zinc-200 dark:border-zinc-805 bg-white px-2 py-1.5 text-zinc-700 focus:outline-none"
            >
              <option value="all">📚 Filter all Subjects</option>
              <option value="general">📁 General/Unorganized</option>
              {subjects.map(sub => (
                <option key={sub.id} value={sub.id}>{sub.code} ({sub.name.slice(0, 15)}...)</option>
              ))}
            </select>

          </div>

          {/* Directory Listings list cards */}
          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-10 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950/20">
                <FileText className="h-8 w-8 text-zinc-300 mx-auto mb-2" />
                <p className="text-xs text-zinc-400">No notes fit criteria</p>
              </div>
            ) : (
              filteredNotes.map(note => {
                const s = subjects.find(sub => sub.id === note.subjectId);
                const isActive = note.id === activeNoteId && !isCreating;

                return (
                  <div
                    key={note.id}
                    onClick={() => {
                      setActiveNoteId(note.id);
                      setIsCreating(false);
                      setIsEditing(false);
                    }}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all duration-200 relative group ${
                      isActive 
                        ? 'border-indigo-400 bg-indigo-50/20 dark:border-indigo-505 dark:bg-indigo-950/25 shadow-xs' 
                        : 'border-zinc-100 bg-white hover:border-zinc-250 dark:border-zinc-850 dark:bg-zinc-900 dark:hover:border-zinc-800'
                    }`}
                  >
                    
                    {/* Header line info */}
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        s ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300' : 'bg-zinc-100 text-zinc-400'
                      }`}>
                        {s ? s.code : 'GENERAL'}
                      </span>
                      <span className="text-[9px] text-zinc-405 font-mono">
                        {new Date(note.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-100 truncate pr-4">
                      {note.title}
                    </h4>
                    
                    <p className="text-[11px] text-zinc-400 line-clamp-2 mt-1">
                      {note.content.replace(/[#*`$-]/g, '')}
                    </p>

                    {/* Tag bubbles */}
                    {note.tags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        {note.tags.slice(0, 2).map((tag, tIdx) => (
                          <span key={tIdx} className="inline-flex items-center text-[9px] font-serif font-black px-1.5 py-0.2 bg-zinc-55 dark:bg-zinc-950/80 border border-zinc-100 dark:border-zinc-805/45 text-zinc-500 rounded-md">
                            #{tag}
                          </span>
                        ))}
                        {note.tags.length > 2 && (
                          <span className="text-[9px] text-zinc-400 font-bold">+{note.tags.length - 2}</span>
                        )}
                      </div>
                    )}

                    {/* Quick Absolute Delete Button inside notes cards directory */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(note.id);
                      }}
                      className="absolute right-2.5 bottom-2.5 p-1 h-6 w-6 text-zinc-300 hover:text-rose-505 hover:bg-rose-50 rounded transition opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Delete study note"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                  </div>
                );
              })
            )}
          </div>

        </div>

        {/* Right column active notepad interactive deck */}
        <div className="md:col-span-2 border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 rounded-2xl p-5 shadow-sm min-h-[460px] flex flex-col justify-between">
          
          <AnimatePresence mode="wait">
            {isCreating || isEditing ? (
              // EDIT/WRITE INTERACTIVE DESK
              <motion.form 
                key="edit-form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={saveWorkspace} 
                className="space-y-4 flex-1 flex flex-col justify-between h-full"
              >
                <div className="space-y-4">
                  
                  {/* Title controls */}
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="text-xs font-bold text-indigo-650 dark:text-indigo-400 uppercase tracking-widest">
                      {isCreating ? '📄 Writing New Study Note' : '✏️ Reshaping Course Note'}
                    </h3>
                    <div className="flex gap-2">
                      <button 
                        type="button" 
                        onClick={cancelWorkspace}
                        className="p-1 px-2 hover:bg-zinc-100 text-zinc-500 rounded text-xs"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        className="p-1.5 px-3 bg-indigo-650 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg shadow-sm"
                      >
                        Save Note
                      </button>
                    </div>
                  </div>

                  {/* Fields input */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Note Header Title</label>
                      <input
                        type="text"
                        required
                        placeholder="E.g., Quantum mechanics formula compilation..."
                        value={bufferTitle}
                        onChange={e => setBufferTitle(e.target.value)}
                        className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-800 font-bold focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Class Label Catalog</label>
                      <select
                        value={bufferSubject}
                        onChange={e => setBufferSubject(e.target.value)}
                        className="w-full text-xs h-[38px] rounded-lg border border-zinc-200 dark:border-zinc-850 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-800 focus:outline-none"
                      >
                        <option value="general">Uncategorized (General)</option>
                        {subjects.map(sub => (
                          <option key={sub.id} value={sub.id}>{sub.code} - {sub.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Associated Tag words</label>
                    <div className="relative">
                      <Tag className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-zinc-450" />
                      <input
                        type="text"
                        placeholder="E.g., Formulas, Lab study, Exams (Separate with commas)"
                        value={bufferTagsString}
                        onChange={e => setBufferTagsString(e.target.value)}
                        className="w-full text-xs rounded-lg border border-zinc-200 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 pl-8 pr-3 py-2 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Body Content input */}
                  <div className="space-y-1 flex-1">
                    <div className="flex justify-between items-center">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Detailed notes body (supports Markdown markdown stylings)</label>
                      <span className="text-[9px] font-mono text-zinc-400">Tip: Use ### for headers, - for bullets</span>
                    </div>
                    <textarea
                      rows={12}
                      required
                      placeholder="Write rich descriptions, summaries, formulas, or logs here..."
                      value={bufferContent}
                      onChange={e => setBufferContent(e.target.value)}
                      className="w-full text-xs font-mono rounded-lg border border-zinc-205 dark:border-zinc-805 bg-zinc-50 dark:bg-zinc-90 px-3 py-2 text-zinc-800 focus:outline-none leading-relaxed"
                    ></textarea>
                  </div>

                </div>
              </motion.form>
            ) : currentNote ? (
              // READ ONLY VIEW WITH MD PARSER
              <motion.div 
                key="read-view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4 flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  
                  {/* Controls Header */}
                  <div className="flex items-center justify-between border-b pb-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-650 dark:text-indigo-400">
                          {subjects.find(sub => sub.id === currentNote.subjectId)?.code || 'GENERAL STUDY'}
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          Last Updated {new Date(currentNote.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h3 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight leading-snug">
                        {currentNote.title}
                      </h3>
                    </div>

                    <button
                      onClick={startEditing}
                      className="p-1 px-3 border border-zinc-200 dark:border-zinc-805 hover:bg-zinc-55 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="h-3.5 w-3.5 text-zinc-500" /> Modify
                    </button>
                  </div>

                  {/* Active tags visual list */}
                  {currentNote.tags.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {currentNote.tags.map((tag, idx) => (
                        <span key={idx} className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 bg-zinc-50/70 dark:bg-zinc-905 border border-zinc-200 dark:border-zinc-850 text-indigo-650 dark:text-indigo-455 rounded-full">
                          #{tag.toLowerCase()}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Parsed Rendered Markdown body */}
                  <div className="py-2 overflow-y-auto max-h-[380px] pr-1">
                    <ElegantMarkdownRenderer content={currentNote.content} />
                  </div>

                </div>
              </motion.div>
            ) : (
              // EMPTY STATE GREETING
              <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-40">
                <Bookmark className="h-16 w-16 text-zinc-300 mx-auto mb-4" />
                <h4 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Select or write a study note</h4>
                <p className="text-xs text-zinc-450 mt-1 max-w-xs leading-relaxed">Choose a summary cheatsheet from the list or click New Study Note above to populate your workspace.</p>
              </div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
