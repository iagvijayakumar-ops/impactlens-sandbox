'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { ImpactRequest } from '@/lib/types';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { AlertTriangle, Clock, TrendingUp, Zap, Activity, ShieldCheck, Flame } from 'lucide-react';
import { format, parseISO, subDays } from 'date-fns';
import { motion } from 'framer-motion';

const CATEGORY_COLORS: Record<string, string> = {
  food: '#eab308',
  medical: '#ef4444',
  shelter: '#3b82f6',
  rescue: '#f97316',
  other: '#8b5cf6'
};

function StatCard({ title, value, icon: Icon, iconColor, delay }: {
  title: string; value: string | number; icon: React.ElementType; iconColor: string; delay: number;
}) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: "easeOut" }}
      className="bg-[#080808] border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all hover:shadow-[0_0_20px_rgba(255,255,255,0.05)] relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-white/5 to-transparent rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110" />
      <div className="flex items-start justify-between mb-4 relative z-10">
        <div className="p-2.5 rounded-xl border border-white/5" style={{ background: `${iconColor}15` }}>
          <Icon className="w-5 h-5" style={{ color: iconColor }} />
        </div>
      </div>
      <p className="text-[#666] text-xs font-bold uppercase tracking-wider mb-1 relative z-10">{title}</p>
      <p className="text-white text-3xl font-black relative z-10">{value}</p>
    </motion.div>
  );
}

export default function OverviewPage() {
  const [requests, setRequests] = useState<ImpactRequest[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const { data } = await supabase.from('requests').select('*').order('created_at', { ascending: true });
      if (data) setRequests(data as ImpactRequest[]);
    };
    fetchStats();

    const channel = supabase.channel('stats_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, () => fetchStats())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  // Compute Stats
  const total = requests.length;
  const active = requests.filter(r => ['pending', 'accepted', 'assigned'].includes(r.status)).length;
  const completed = requests.filter(r => r.status === 'completed').length;
  const critical = requests.filter(r => r.urgency_level >= 5).length;

  // Chart 1: Requests Over Time (by day)
  const timeDataMap = new Map<string, number>();
  requests.forEach(r => {
    try {
      const date = format(parseISO(r.created_at), 'MMM dd');
      timeDataMap.set(date, (timeDataMap.get(date) || 0) + 1);
    } catch(e) {}
  });
  const timeData = Array.from(timeDataMap.entries()).map(([date, count]) => ({ date, count }));

  // Chart 2: Category Distribution
  const catDataMap = new Map<string, number>();
  requests.forEach(r => catDataMap.set(r.category, (catDataMap.get(r.category) || 0) + 1));
  const categoryData = Array.from(catDataMap.entries()).map(([name, value]) => ({ name, value }));

  // Chart 3: Status Breakdown
  const statusDataMap = new Map<string, number>();
  requests.forEach(r => statusDataMap.set(r.status, (statusDataMap.get(r.status) || 0) + 1));
  const statusData = Array.from(statusDataMap.entries()).map(([name, count]) => ({ name, count }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111] border border-white/10 p-3 rounded-xl shadow-2xl">
          <p className="text-[#888] text-xs font-bold mb-1 uppercase tracking-wider">{label || payload[0].name}</p>
          <p className="text-white font-black text-lg">{payload[0].value} <span className="text-xs text-[#555] font-medium">Requests</span></p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-10"
    >
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Intelligence Overview</h1>
          <p className="text-[#666] text-xs font-bold uppercase tracking-widest mt-1">Real-time Command Analytics</p>
        </div>
        <div className="flex items-center gap-2 bg-blue-500/10 border border-blue-500/20 px-3 py-1.5 rounded-full">
          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
          <span className="text-blue-400 text-[10px] font-bold uppercase tracking-wider">Live Sync</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Requests" value={total} icon={Activity} iconColor="#3b82f6" delay={0.1} />
        <StatCard title="Active Incidents" value={active} icon={TrendingUp} iconColor="#eab308" delay={0.2} />
        <StatCard title="Completed" value={completed} icon={ShieldCheck} iconColor="#22c55e" delay={0.3} />
        <StatCard title="Critical Alerts" value={critical} icon={Flame} iconColor="#ef4444" delay={0.4} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Line Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="lg:col-span-2 bg-[#080808] border border-white/10 rounded-3xl p-6 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500/50 to-purple-500/50" />
          <h3 className="text-white font-bold text-sm mb-6 flex items-center gap-2">
            <Activity className="w-4 h-4 text-blue-400" />
            INCIDENT VELOCITY
          </h3>
          <div className="h-[280px]">
            {timeData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="date" stroke="#555" tick={{ fill: '#555', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis stroke="#555" tick={{ fill: '#555', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#333', strokeWidth: 1, strokeDasharray: '4 4' }} />
                  <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#080808', stroke: '#3b82f6', strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: '#3b82f6', stroke: '#fff', strokeWidth: 2 }} animationDuration={1500} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#444] text-xs font-bold uppercase tracking-widest">Awaiting Data...</div>
            )}
          </div>
        </motion.div>

        {/* Category Pie Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="bg-[#080808] border border-white/10 rounded-3xl p-6 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500/50 to-red-500/50" />
          <h3 className="text-white font-bold text-sm mb-6 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-400" />
            CATEGORY DISTRIBUTION
          </h3>
          <div className="h-[280px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip content={<CustomTooltip />} />
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" stroke="none">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#888'} />
                    ))}
                  </Pie>
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', color: '#888' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[#444] text-xs font-bold uppercase tracking-widest">Awaiting Data...</div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Status Bar Chart */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
        className="bg-[#080808] border border-white/10 rounded-3xl p-6 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500/50 to-emerald-500/50" />
        <h3 className="text-white font-bold text-sm mb-6 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-green-400" />
          OPERATIONAL PIPELINE
        </h3>
        <div className="h-[220px]">
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} layout="vertical" margin={{ top: 0, right: 0, left: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#222" horizontal={true} vertical={false} />
                <XAxis type="number" stroke="#555" tick={{ fill: '#555', fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis dataKey="name" type="category" stroke="#888" tick={{ fill: '#888', fontSize: 10, textTransform: 'uppercase', fontWeight: 'bold' }} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: '#111' }} content={<CustomTooltip />} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} animationDuration={1500}>
                  {statusData.map((entry, index) => {
                    const color = entry.name === 'completed' ? '#22c55e' : entry.name === 'escalated' ? '#ef4444' : entry.name === 'assigned' ? '#a855f7' : '#3b82f6';
                    return <Cell key={`cell-${index}`} fill={color} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#444] text-xs font-bold uppercase tracking-widest">Awaiting Data...</div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

