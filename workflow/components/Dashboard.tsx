
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { Brain, Coffee, Shield, Zap, Moon } from 'lucide-react';
import { getDashboardData } from '../services/storage';

export const Dashboard: React.FC = () => {
  const data = useMemo(() => getDashboardData(), []);

  // Format data for charts
  const workData = [
    { name: 'Deep', value: data.deepWorkHours, fill: '#6366f1' },
    { name: 'Shallow', value: data.shallowWorkHours, fill: '#94a3b8' }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-6 pb-24 animate-fade-in-up">
      <h2 className="text-2xl font-bold text-white mb-2">Life OS Dashboard <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400 ml-2">Last 7 Days</span></h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* System 1: Focus */}
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-slate-200">Deep Work Ratio</h3>
          </div>
          <div className="flex items-center justify-between">
             <div className="h-24 w-24">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                   <Pie data={workData} dataKey="value" innerRadius={25} outerRadius={40} paddingAngle={5} stroke="none" />
                 </PieChart>
               </ResponsiveContainer>
             </div>
             <div className="flex-1 pl-4 space-y-2">
               <div className="flex justify-between items-center text-sm">
                 <span className="text-indigo-400">Deep</span>
                 <span className="font-mono text-white">{data.deepWorkHours.toFixed(1)}h</span>
               </div>
               <div className="flex justify-between items-center text-sm">
                 <span className="text-slate-400">Routine</span>
                 <span className="font-mono text-white">{data.shallowWorkHours.toFixed(1)}h</span>
               </div>
             </div>
          </div>
        </div>

        {/* System 2: Wasteful Spending */}
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
           <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-rose-400" />
            <h3 className="font-bold text-slate-200">Unnecessary Spend</h3>
          </div>
          <div className="relative pt-4">
             <div className="flex justify-between text-xs text-slate-500 font-bold uppercase mb-2">
               <span>Need</span>
               <span>Waste ({data.unnecessarySpendRatio.toFixed(0)}%)</span>
             </div>
             <div className="w-full h-4 bg-slate-900 rounded-full overflow-hidden flex">
                <div style={{ width: `${100 - data.unnecessarySpendRatio}%` }} className="h-full bg-blue-500"></div>
                <div style={{ width: `${data.unnecessarySpendRatio}%` }} className="h-full bg-rose-500"></div>
             </div>
             <p className="text-xs text-slate-500 mt-2">Target: Keep red bar under 20%</p>
          </div>
        </div>

        {/* System 3: Sleep */}
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
           <div className="flex items-center gap-2 mb-2">
            <Moon className="w-5 h-5 text-violet-400" />
            <h3 className="font-bold text-slate-200">Avg Sleep</h3>
          </div>
          <div className="text-4xl font-bold text-white mb-1">
            {data.avgSleepHours.toFixed(1)} <span className="text-lg text-slate-500 font-normal">hrs</span>
          </div>
          <div className="text-xs text-slate-500">Goal: &gt; 7.5 hrs</div>
        </div>

        {/* System 4: Skills */}
        <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700">
           <div className="flex items-center gap-2 mb-2">
            <Coffee className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-slate-200">Skill Output</h3>
          </div>
           <div className="text-4xl font-bold text-white mb-1">
            {data.skillHours.toFixed(1)} <span className="text-lg text-slate-500 font-normal">hrs</span>
          </div>
          <div className="text-xs text-slate-500">Deliberate practice & output</div>
        </div>
      </div>

      {/* System 5: Pools Overview */}
      <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
        <div className="flex items-center gap-2 mb-6">
          <Shield className="w-5 h-5 text-emerald-400" />
          <h3 className="font-bold text-slate-200">Safety Net Status</h3>
        </div>
        <div className="space-y-4">
          <PoolRow label="Daily" val={data.pools.daily} color="bg-emerald-500" />
          <PoolRow label="Buffer" val={data.pools.buffer} color="bg-blue-500" />
          <PoolRow label="Safety" val={data.pools.safety} color="bg-purple-500" />
        </div>
      </div>
    </div>
  );
};

const PoolRow = ({ label, val, color }: any) => {
  const pct = Math.min(100, (val.current / val.target) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs font-bold text-slate-400 mb-1">
        <span>{label}</span>
        <span>{pct.toFixed(0)}%</span>
      </div>
      <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }}></div>
      </div>
    </div>
  );
};
