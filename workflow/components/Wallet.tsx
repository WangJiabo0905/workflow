
import React, { useState, useEffect } from 'react';
import { Plus, DollarSign, ShoppingBag, Coffee, Car, Tag, ShieldCheck, Layers, Landmark } from 'lucide-react';
import { Expense, CashPools } from '../types';
import { addExpenseToHistory, getDayRecord, loadCashPools, saveCashPools } from '../services/storage';

const CATEGORIES = [
  { id: 'Food', icon: Coffee, color: 'text-amber-400' },
  { id: 'Transport', icon: Car, color: 'text-blue-400' },
  { id: 'Shopping', icon: ShoppingBag, color: 'text-purple-400' },
  { id: 'Other', icon: Tag, color: 'text-slate-400' },
];

export const Wallet: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [necessity, setNecessity] = useState<'NEED'|'WANT'|'IMPULSE'>('NEED');
  const [note, setNote] = useState('');
  
  const [todayExpenses, setTodayExpenses] = useState<Expense[]>([]);
  const [pools, setPools] = useState<CashPools>(loadCashPools());
  const [activeTab, setActiveTab] = useState<'SPEND' | 'POOLS'>('SPEND');

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    const record = getDayRecord();
    setTodayExpenses(record.expenses || []);
    setPools(loadCashPools());
  };

  const handleExpenseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;
    addExpenseToHistory(Number(amount), category, necessity, note);
    setAmount('');
    setNote('');
    refreshData();
  };

  const updatePool = (poolKey: keyof CashPools, field: 'current' | 'target', value: string) => {
    const val = Number(value);
    if (isNaN(val)) return;
    const newPools = { ...pools, [poolKey]: { ...pools[poolKey], [field]: val } };
    setPools(newPools);
    saveCashPools(newPools);
  };

  const todayTotal = todayExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="w-full max-w-md mx-auto h-full flex flex-col p-4 animate-fade-in space-y-4">
      
      {/* Top Toggle */}
      <div className="flex bg-slate-800 p-1 rounded-xl">
        <button 
          onClick={() => setActiveTab('SPEND')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'SPEND' ? 'bg-emerald-600 text-white' : 'text-slate-400'}`}
        >
          Daily Spending
        </button>
        <button 
          onClick={() => setActiveTab('POOLS')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'POOLS' ? 'bg-cyan-600 text-white' : 'text-slate-400'}`}
        >
          Cash Pools
        </button>
      </div>

      {activeTab === 'SPEND' ? (
        <>
          <div className="text-center py-4">
            <div className="text-slate-400 text-xs font-bold uppercase">Today's Total</div>
            <div className="text-4xl font-bold text-white tabular-nums">
              <span className="text-2xl align-top opacity-50 mr-1">¥</span>
              {todayTotal.toLocaleString()}
            </div>
          </div>

          <form onSubmit={handleExpenseSubmit} className="bg-slate-800 p-4 rounded-2xl border border-slate-700 space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <DollarSign className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="block w-full pl-9 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-emerald-500 outline-none text-lg font-bold"
                required
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border ${
                    category === cat.id ? 'bg-slate-700 border-emerald-500 text-white' : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  <cat.icon className={`w-4 h-4 mb-1 ${category === cat.id ? 'text-white' : cat.color}`} />
                  <span className="text-[10px]">{cat.id}</span>
                </button>
              ))}
            </div>

            <div className="flex gap-2 bg-slate-900 p-1 rounded-lg">
              {['NEED', 'WANT', 'IMPULSE'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setNecessity(t as any)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${
                    necessity === t 
                      ? (t === 'NEED' ? 'bg-blue-600' : t === 'WANT' ? 'bg-amber-600' : 'bg-rose-600') + ' text-white'
                      : 'text-slate-500'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
               <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Note..."
                className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm outline-none"
              />
              <button type="submit" className="px-4 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl">
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </form>

          <div className="flex-1 overflow-y-auto space-y-2 pb-20">
            {todayExpenses.slice().reverse().map((exp) => (
               <div key={exp.id} className="flex items-center justify-between p-3 bg-slate-800/50 rounded-xl border border-slate-700/50">
                 <div className="flex items-center space-x-3">
                   <div className={`w-1.5 h-8 rounded-full ${
                     exp.necessity === 'NEED' ? 'bg-blue-500' : exp.necessity === 'WANT' ? 'bg-amber-500' : 'bg-rose-500'
                   }`}></div>
                   <div>
                     <div className="text-sm font-medium text-slate-200">{exp.category}</div>
                     <div className="text-xs text-slate-500">{exp.note || exp.necessity}</div>
                   </div>
                 </div>
                 <div className="font-bold text-white">-¥{exp.amount}</div>
               </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-6 pt-4 pb-20 overflow-y-auto">
          {/* Daily Pool */}
          <PoolCard 
            title="Daily Flow" 
            icon={Layers} 
            color="text-emerald-400" 
            current={pools.daily.current} 
            target={pools.daily.target} 
            onChange={(f, v) => updatePool('daily', f, v)}
          />
           {/* Buffer Pool */}
           <PoolCard 
            title="3-6 Month Buffer" 
            icon={ShieldCheck} 
            color="text-blue-400" 
            current={pools.buffer.current} 
            target={pools.buffer.target} 
            onChange={(f, v) => updatePool('buffer', f, v)}
          />
           {/* Safety Pool */}
           <PoolCard 
            title="Safety Net (Assets)" 
            icon={Landmark} 
            color="text-purple-400" 
            current={pools.safety.current} 
            target={pools.safety.target} 
            onChange={(f, v) => updatePool('safety', f, v)}
          />
        </div>
      )}
    </div>
  );
};

const PoolCard = ({ title, icon: Icon, color, current, target, onChange }: any) => {
  const percent = Math.min(100, Math.round((current / (target || 1)) * 100));
  
  return (
    <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-lg">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-lg bg-slate-700/50 ${color}`}><Icon className="w-5 h-5" /></div>
        <h3 className="font-bold text-slate-200">{title}</h3>
      </div>
      
      <div className="w-full bg-slate-900 rounded-full h-4 mb-2 overflow-hidden">
        <div className="bg-gradient-to-r from-emerald-500 to-cyan-500 h-full transition-all duration-500" style={{ width: `${percent}%` }}></div>
      </div>
      <div className="flex justify-between text-xs font-bold text-slate-500 mb-4">
        <span>{percent}% Secured</span>
        <span>Goal: ¥{target.toLocaleString()}</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Current (¥)</label>
          <input 
            type="number" 
            value={current} 
            onChange={(e) => onChange('current', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-sm font-mono focus:border-cyan-500 outline-none"
          />
        </div>
        <div>
           <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Target (¥)</label>
           <input 
            type="number" 
            value={target} 
            onChange={(e) => onChange('target', e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-sm font-mono focus:border-cyan-500 outline-none"
          />
        </div>
      </div>
    </div>
  );
}
