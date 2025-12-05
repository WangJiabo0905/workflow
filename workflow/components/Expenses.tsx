import React, { useState, useEffect } from 'react';
import { Plus, DollarSign, ShoppingBag, Coffee, Car, Tag, Trash2 } from 'lucide-react';
import { Expense } from '../types';
import { addExpenseToHistory, getTodayExpenses, getTodaySpent } from '../services/storage';

const CATEGORIES = [
  { id: 'Food', icon: Coffee, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { id: 'Transport', icon: Car, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { id: 'Shopping', icon: ShoppingBag, color: 'text-purple-400', bg: 'bg-purple-400/10' },
  { id: 'Other', icon: Tag, color: 'text-slate-400', bg: 'bg-slate-400/10' },
];

export const Expenses: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');
  const [todayExpenses, setTodayExpenses] = useState<Expense[]>([]);
  const [todaySpent, setTodaySpent] = useState(0);

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setTodayExpenses(getTodayExpenses());
    setTodaySpent(getTodaySpent());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;

    // Fixed: Added 'NEED' as default necessity for this simplified view
    addExpenseToHistory(Number(amount), category, 'NEED', note);
    setAmount('');
    setNote('');
    refreshData();
  };

  return (
    <div className="w-full max-w-md mx-auto h-full flex flex-col p-4 animate-fade-in space-y-6">
      
      {/* Total Display */}
      <div className="text-center py-6">
        <div className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-2">Today's Spending</div>
        <div className="text-6xl font-bold text-white tabular-nums tracking-tighter">
          <span className="text-4xl align-top opacity-50 mr-1">¥</span>
          {todaySpent.toLocaleString()}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="bg-slate-800/80 backdrop-blur-md p-5 rounded-2xl border border-slate-700/50 space-y-4 shadow-xl">
        
        {/* Amount Input */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <DollarSign className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="block w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none text-lg font-medium"
            required
            autoFocus
          />
        </div>

        {/* Category Selection */}
        <div className="grid grid-cols-4 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                category === cat.id 
                  ? 'bg-slate-700 border-emerald-500/50 shadow-emerald-500/10 shadow-lg scale-105' 
                  : 'bg-slate-900 border-slate-700 opacity-60 hover:opacity-100'
              }`}
            >
              <cat.icon className={`w-5 h-5 mb-1 ${cat.color}`} />
              <span className="text-[10px] text-slate-300 font-medium">{cat.id}</span>
            </button>
          ))}
        </div>

        {/* Note Input */}
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note (optional)..."
          className="block w-full px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-500 focus:ring-1 focus:ring-slate-500 outline-none"
        />

        <button
          type="submit"
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
        >
          Add Expense
        </button>
      </form>

      {/* List */}
      <div className="flex-1 overflow-y-auto space-y-3 pb-20">
        <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider pl-1">Transactions</h3>
        {todayExpenses.length === 0 ? (
          <div className="text-center text-slate-600 py-8 text-sm italic">
            No expenses recorded today.
          </div>
        ) : (
          [...todayExpenses].reverse().map((expense) => {
            const CatIcon = CATEGORIES.find(c => c.id === expense.category)?.icon || Tag;
            return (
              <div key={expense.id} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full bg-slate-700/50 text-slate-300`}>
                    <CatIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-slate-200">{expense.category}</div>
                    {expense.note && <div className="text-xs text-slate-500">{expense.note}</div>}
                  </div>
                </div>
                <div className="text-white font-medium">
                  -¥{expense.amount.toLocaleString()}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};