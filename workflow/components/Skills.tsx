
import React, { useState, useEffect } from 'react';
import { Hammer, Briefcase, Clock, Plus, Trophy } from 'lucide-react';
import { addSkillRecord, getDayRecord } from '../services/storage';
import { SkillRecord } from '../types';

export const Skills: React.FC = () => {
  const [skillName, setSkillName] = useState('');
  const [project, setProject] = useState('');
  const [duration, setDuration] = useState('');
  const [todaySkills, setTodaySkills] = useState<SkillRecord[]>([]);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = () => {
    const rec = getDayRecord();
    setTodaySkills(rec.skills || []);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillName || !duration) return;
    addSkillRecord(skillName, project, Number(duration));
    setSkillName('');
    setProject('');
    setDuration('');
    refresh();
  };

  const totalMinutes = todaySkills.reduce((acc, curr) => acc + curr.durationMinutes, 0);

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-6 animate-fade-in pb-20">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-1">Skills & Output</h2>
        <p className="text-slate-500 text-sm">System 4: Turn time into assets.</p>
      </div>

      <div className="bg-gradient-to-br from-amber-500/20 to-orange-600/20 p-6 rounded-2xl border border-orange-500/30 text-center">
         <div className="flex justify-center mb-2 text-orange-400"><Trophy className="w-8 h-8" /></div>
         <div className="text-4xl font-bold text-white tabular-nums">{totalMinutes} <span className="text-lg font-normal opacity-70">mins</span></div>
         <div className="text-xs font-bold uppercase tracking-widest text-orange-200 mt-1">Today's Investment</div>
      </div>

      <form onSubmit={handleSubmit} className="bg-slate-800 p-5 rounded-2xl border border-slate-700 space-y-4">
        <div>
          <label className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Hammer className="w-3 h-3" /> Skill / Tool
          </label>
          <input 
            type="text" 
            value={skillName} 
            onChange={e => setSkillName(e.target.value)}
            placeholder="e.g. React, Writing, Video Editing"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:border-amber-500 outline-none"
          />
        </div>
        
        <div>
          <label className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Briefcase className="w-3 h-3" /> Project Context (Output)
          </label>
          <input 
            type="text" 
            value={project} 
            onChange={e => setProject(e.target.value)}
            placeholder="e.g. WorkFlow App, Blog Post #3"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white focus:border-amber-500 outline-none"
          />
        </div>

        <div>
           <label className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Clock className="w-3 h-3" /> Duration (Minutes)
          </label>
          <input 
            type="number" 
            value={duration} 
            onChange={e => setDuration(e.target.value)}
            placeholder="30"
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:border-amber-500 outline-none"
          />
        </div>

        <button type="submit" className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-amber-600/20">
          Log Practice
        </button>
      </form>

      <div className="space-y-3">
        {todaySkills.map((sk) => (
          <div key={sk.id} className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex justify-between items-center">
            <div>
              <div className="font-bold text-slate-200">{sk.skillName}</div>
              <div className="text-xs text-slate-500">{sk.projectContext || 'No context'}</div>
            </div>
            <div className="text-amber-400 font-mono font-bold text-sm">{sk.durationMinutes}m</div>
          </div>
        ))}
      </div>

    </div>
  );
};
