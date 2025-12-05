
import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, Clock, Zap, Brain, Battery } from 'lucide-react';
import { Session } from '../types';
import { loadCurrentSession, saveCurrentSession, addSessionToHistory, getDayRecord } from '../services/storage';

const formatTime = (ms: number) => {
  const seconds = Math.floor((ms / 1000) % 60);
  const minutes = Math.floor((ms / (1000 * 60)) % 60);
  const hours = Math.floor(ms / (1000 * 60 * 60));
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
};

export const Timer: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [showStopModal, setShowStopModal] = useState(false);
  
  // Feedback Form State
  const [sessionType, setSessionType] = useState<'DEEP' | 'ROUTINE' | 'WASTE'>('ROUTINE');
  const [energy, setEnergy] = useState(3);

  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    const savedSession = loadCurrentSession();
    if (savedSession) {
      setSession(savedSession);
    }
    setTodayTotal(getDayRecord().totalMs);
  }, []);

  useEffect(() => {
    if (session) {
      intervalRef.current = window.setInterval(() => {
        setElapsed(Date.now() - session.startTime);
      }, 1000);
    } else {
      setElapsed(0);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [session]);

  const handleStart = () => {
    const newSession: Session = {
      id: crypto.randomUUID(),
      startTime: Date.now(),
      endTime: null,
      type: 'ROUTINE',
      energy: 3
    };
    saveCurrentSession(newSession);
    setSession(newSession);
  };

  const handleStopClick = () => {
    if (session) {
      setShowStopModal(true);
    }
  };

  const confirmStop = () => {
    if (session) {
      const endTime = Date.now();
      const completedSession: Session = { 
        ...session, 
        endTime,
        type: sessionType,
        energy
      };
      addSessionToHistory(completedSession);
      saveCurrentSession(null);
      setSession(null);
      setTodayTotal(getDayRecord().totalMs);
      setShowStopModal(false);
      // Reset form defaults
      setSessionType('ROUTINE');
      setEnergy(3);
    }
  };

  const isWorking = !!session;

  if (showStopModal) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 animate-fade-in space-y-6 max-w-sm mx-auto w-full">
        <h3 className="text-xl font-bold text-white">How was this session?</h3>
        
        <div className="w-full space-y-4">
          <div>
            <label className="block text-slate-400 text-xs uppercase font-bold mb-2">Focus Type</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'DEEP', label: 'Deep Work', icon: Brain },
                { id: 'ROUTINE', label: 'Routine', icon: Clock },
                { id: 'WASTE', label: 'Waste', icon: Zap }
              ].map(type => (
                <button
                  key={type.id}
                  onClick={() => setSessionType(type.id as any)}
                  className={`flex flex-col items-center p-3 rounded-xl border ${
                    sessionType === type.id 
                    ? 'bg-indigo-600 border-indigo-400 text-white' 
                    : 'bg-slate-800 border-slate-700 text-slate-400'
                  }`}
                >
                  <type.icon className="w-5 h-5 mb-1" />
                  <span className="text-xs font-medium">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-slate-400 text-xs uppercase font-bold mb-2">Energy Level ({energy}/5)</label>
            <div className="flex justify-between bg-slate-800 p-3 rounded-xl border border-slate-700">
              {[1, 2, 3, 4, 5].map(v => (
                <button
                  key={v}
                  onClick={() => setEnergy(v)}
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold transition-all ${
                    energy === v 
                    ? 'bg-emerald-500 text-white scale-110 shadow-lg' 
                    : 'bg-slate-700 text-slate-400'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button 
          onClick={confirmStop}
          className="w-full py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold text-lg shadow-lg shadow-rose-500/20"
        >
          Save & Stop
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full space-y-8 animate-fade-in">
      <div className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors duration-500 ${
        isWorking 
          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
          : 'bg-slate-700/50 text-slate-400 border border-slate-600'
      }`}>
        {isWorking ? 'WORKING' : 'READY'}
      </div>

      <div className="relative">
        <div className={`absolute -inset-4 rounded-full blur-2xl opacity-20 transition-all duration-1000 ${
          isWorking ? 'bg-emerald-500' : 'bg-indigo-500'
        }`}></div>
        <div className="relative text-7xl md:text-8xl font-bold tracking-tighter text-white tabular-nums">
          {formatTime(elapsed)}
        </div>
      </div>

      <button
        onClick={isWorking ? handleStopClick : handleStart}
        className={`group relative flex items-center justify-center w-24 h-24 rounded-full transition-all duration-300 shadow-xl ${
          isWorking 
            ? 'bg-rose-500 hover:bg-rose-600 hover:shadow-rose-500/30' 
            : 'bg-indigo-500 hover:bg-indigo-600 hover:shadow-indigo-500/30'
        }`}
      >
        {isWorking ? (
          <Square className="w-8 h-8 text-white fill-current" />
        ) : (
          <Play className="w-8 h-8 text-white fill-current translate-x-1" />
        )}
      </button>

      <div className="flex items-center space-x-2 text-slate-400 mt-8 bg-slate-800/50 px-6 py-3 rounded-2xl backdrop-blur-sm border border-slate-700/50">
        <Clock className="w-4 h-4" />
        <span className="text-sm font-medium">Today's Total:</span>
        <span className="text-lg font-bold text-slate-200 tabular-nums">
          {formatTime(todayTotal + (isWorking ? elapsed : 0))}
        </span>
      </div>
    </div>
  );
};
