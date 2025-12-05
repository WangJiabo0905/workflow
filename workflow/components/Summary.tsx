import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Calendar, Zap, DollarSign } from 'lucide-react';
import { getWeeklyData, getAllRecordsAsArray } from '../services/storage';

export const Summary: React.FC = () => {
  const weeklyData = useMemo(() => getWeeklyData(), []);
  const allRecords = useMemo(() => getAllRecordsAsArray(), []);

  // Calculate stats
  const totalHoursLifetime = allRecords.reduce((acc, curr) => acc + curr.totalMs, 0) / (1000 * 60 * 60);
  const totalSpentLifetime = allRecords.reduce((acc, curr) => {
    const dailySpent = (curr.expenses || []).reduce((sum, exp) => sum + exp.amount, 0);
    return acc + dailySpent;
  }, 0);

  const averageHoursPerDay = weeklyData.length > 0 ? (weeklyData.reduce((acc, d) => acc + d.hours, 0) / 7) : 0;
  const averageSpentPerDay = weeklyData.length > 0 ? (weeklyData.reduce((acc, d) => acc + d.spent, 0) / 7) : 0;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-6 pb-20 animate-fade-in-up">
      
      <h2 className="text-2xl font-bold text-white mb-6">Weekly Summary</h2>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center space-x-2 text-slate-400 mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Avg Work</span>
          </div>
          <div className="text-2xl font-bold text-white">
             {averageHoursPerDay.toFixed(1)} <span className="text-sm text-slate-500 font-normal">hrs</span>
          </div>
        </div>

        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center space-x-2 text-emerald-400 mb-2">
            <DollarSign className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Avg Spent</span>
          </div>
          <div className="text-2xl font-bold text-white">
            ¥{Math.round(averageSpentPerDay)}
          </div>
        </div>

        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center space-x-2 text-slate-400 mb-2">
            <Calendar className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Total Time</span>
          </div>
          <div className="text-2xl font-bold text-white">
            {totalHoursLifetime.toFixed(0)} <span className="text-sm text-slate-500 font-normal">hrs</span>
          </div>
        </div>

         <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center space-x-2 text-rose-400 mb-2">
            <Zap className="w-4 h-4" />
            <span className="text-[10px] uppercase font-bold tracking-wider">Total Cost</span>
          </div>
          <div className="text-2xl font-bold text-white">
            ¥{totalSpentLifetime.toLocaleString()}
          </div>
        </div>
      </div>

      {/* Time Chart Section */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
        <h3 className="text-lg font-medium text-slate-300 mb-6 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-400" />
          Time Tracked (Last 7 Days)
        </h3>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }} 
                dy={10}
              />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                formatter={(value: number) => [`${value.toFixed(1)} hrs`, 'Work']}
              />
              <Bar dataKey="hours" radius={[6, 6, 6, 6]}>
                {weeklyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.hours > 8 ? '#10b981' : '#3b82f6'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

       {/* Spending Chart Section */}
       <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg">
        <h3 className="text-lg font-medium text-slate-300 mb-6 flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-400" />
          Spending (Last 7 Days)
        </h3>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData}>
              <XAxis 
                dataKey="name" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#94a3b8', fontSize: 12 }} 
                dy={10}
              />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                formatter={(value: number) => [`¥${value}`, 'Spent']}
              />
              <Bar dataKey="spent" radius={[6, 6, 6, 6]}>
                {weeklyData.map((entry, index) => (
                  <Cell key={`cell-money-${index}`} fill={'#10b981'} opacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};