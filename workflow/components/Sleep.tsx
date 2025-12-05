
import React, { useState, useEffect } from 'react';
import { Moon, Sun, Smartphone, Activity } from 'lucide-react';
import { SleepRecord } from '../types';
import { saveSleepRecord, getDayRecord } from '../services/storage';

export const Sleep: React.FC = () => {
  const [bedTime, setBedTime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState(3);
  const [screenBeforeBed, setScreenBeforeBed] = useState(false);
  const [todayRecord, setTodayRecord] = useState<SleepRecord | null>(null);

  useEffect(() => {
    const rec = getDayRecord();
    if (rec.sleep) {
      setTodayRecord(rec.sleep);
      // Pre-fill form if exists
      const start = new Date(rec.sleep.startTime);
      const end = new Date(rec.sleep.endTime);
      setBedTime(`${String(start.getHours()).padStart(2,'0')}:${String(start.getMinutes()).padStart(2,'0')}`);
      setWakeTime(`${String(end.getHours()).padStart(2,'0')}:${String(end.getMinutes()).padStart(2,'0')}`);
      setQuality(rec.sleep.quality);
      setScreenBeforeBed(rec.sleep.screenBeforeBed);
    }
  }, []);

  const handleSave = () => {
    // Construct Date objects based on Today's date logic
    // Usually bedtime is yesterday, wake time is today.
    // For simplicity in this input, we rely on the HH:MM
    const now = new Date();
    const wTime = new Date(now);
    const [wH, wM] = wakeTime.split(':').map(Number);
    wTime.setHours(wH, wM, 0, 0);

    const bTime = new Date(now);
    const [bH, bM] = bedTime.split(':').map(Number);
    bTime.setHours(bH, bM, 0, 0);
    
    // If bed time is greater than wake time, assume bed time was yesterday
    if (bTime.getTime() > wTime.getTime()) {
      bTime.setDate(bTime.getDate() - 1);
    }

    const rec: SleepRecord = {
      id: crypto.randomUUID(),
      dateStr: getDayRecord().dateStr,
      startTime: bTime.getTime(),
      endTime: wTime.getTime(),
      quality,
      screenBeforeBed
    };
    
    saveSleepRecord(rec);
    setTodayRecord(rec);
  };

  const getDuration = () => {
    const [wH, wM] = wakeTime.split(':').map(Number);
    const [bH, bM] = bedTime.split(':').map(Number);
    
    let wMins = wH * 60 + wM;
    let bMins = bH * 60 + bM;
    if (bMins > wMins) bMins -= 24 * 60;
    
    const diff = wMins - bMins;
    return (diff / 60).toFixed(1);
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 space-y-6 animate-fade-in">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-1">Sleep & Recovery</h2>
        <p className="text-slate-500 text-sm">System 3: Protect your biological machine.</p>
      </div>

      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl space-y-6">
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
              <Moon className="w-4 h-4 text-indigo-400" /> Bed Time
            </label>
            <input 
              type="time" 
              value={bedTime}
              onChange={(e) => setBedTime(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-3 text-white font-mono text-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <div>
             <label className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
              <Sun className="w-4 h-4 text-amber-400" /> Wake Time
            </label>
             <input 
              type="time" 
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-3 text-white font-mono text-lg focus:ring-2 focus:ring-amber-500 outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-between bg-slate-900/50 p-3 rounded-xl border border-slate-700/50">
          <span className="text-slate-400 text-sm font-medium">Duration</span>
          <span className="text-2xl font-bold text-white tabular-nums">{getDuration()} <span className="text-sm font-normal text-slate-500">hrs</span></span>
        </div>

        <div>
           <label className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-3">
              <Activity className="w-4 h-4 text-rose-400" /> Sleep Quality
            </label>
            <div className="flex justify-between">
              {[1, 2, 3, 4, 5].map(v => (
                <button
                  key={v}
                  onClick={() => setQuality(v)}
                  className={`w-10 h-10 rounded-lg font-bold transition-all ${
                    quality === v 
                    ? 'bg-indigo-600 text-white shadow-lg scale-110' 
                    : 'bg-slate-900 text-slate-500 hover:bg-slate-700'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
        </div>

        <button 
          onClick={() => setScreenBeforeBed(!screenBeforeBed)}
          className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all ${
             screenBeforeBed 
             ? 'bg-rose-900/20 border-rose-500/50 text-rose-200' 
             : 'bg-emerald-900/20 border-emerald-500/50 text-emerald-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <Smartphone className="w-5 h-5" />
            <span className="font-medium text-sm">Used phone in bed?</span>
          </div>
          <span className="font-bold">{screenBeforeBed ? 'YES' : 'NO'}</span>
        </button>

        <button 
          onClick={handleSave}
          className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-indigo-500/20 transition-all"
        >
          {todayRecord ? 'Update Record' : 'Save Sleep'}
        </button>

      </div>
    </div>
  );
};
