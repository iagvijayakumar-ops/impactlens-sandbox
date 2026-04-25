'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { ImpactRequest } from '@/lib/types';
import { URGENCY_COLORS, CATEGORY_COLORS } from '@/lib/utils';
import { Navigation, Clock, User, CheckCircle, Crosshair, AlertCircle, ShieldAlert } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const MOCK_VOLUNTEERS = [
  { id: '1', name: 'Vijay K.', role: 'medical responder', status: 'active', location: 'Indiranagar', eta: '5 mins' },
  { id: '2', name: 'Sarah M.', role: 'rescue team', status: 'en_route', location: 'Whitefield', eta: '12 mins' },
  { id: '3', name: 'Rahul D.', role: 'logistics', status: 'active', location: 'Koramangala', eta: '8 mins' },
];

export default function DispatchPage() {
  const [requests, setRequests] = useState<ImpactRequest[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      const { data } = await supabase.from('requests')
        .select('*')
        .in('status', ['pending', 'accepted', 'assigned', 'completed'])
        .order('created_at', { ascending: false });
      if (data) setRequests(data as ImpactRequest[]);
    };
    fetchStats();

    const channel = supabase.channel('dispatch_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, () => fetchStats())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const activeCount = requests.filter(r => ['accepted', 'assigned'].includes(r.status)).length;
  const dispatchedToday = requests.filter(r => r.status === 'completed' || r.status === 'assigned').length;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 pb-10">
      {/* Left: Queue & Pipeline */}
      <div className="xl:col-span-2 space-y-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <Crosshair className="w-6 h-6 text-red-500" /> TACTICAL DISPATCH
            </h1>
            <p className="text-[#666] text-xs font-bold uppercase tracking-widest mt-1">Live Operational Queue</p>
          </div>
          <div className="flex gap-2">
            <span className="bg-red-500/10 text-red-500 border border-red-500/20 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> {pendingCount} PENDING
            </span>
            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1">
              {activeCount} ACTIVE
            </span>
          </div>
        </div>

        <div className="space-y-4">
          <AnimatePresence>
            {requests.map((incident, i) => {
              const isDispatched = incident.status !== 'pending';
              const isCompleted = incident.status === 'completed';
              const borderCol = isCompleted ? 'border-green-500/30' : isDispatched ? 'border-blue-500/30' : 'border-red-500/30';
              const bgCol = isCompleted ? 'bg-green-500/5' : isDispatched ? 'bg-blue-500/5' : 'bg-[#080808]';

              return (
                <motion.div 
                  key={incident.id} 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`${bgCol} border ${borderCol} rounded-2xl p-5 relative overflow-hidden group hover:shadow-[0_0_30px_rgba(255,255,255,0.03)] transition-all`}
                >
                  <div className={`absolute top-0 left-0 w-1 h-full ${isCompleted ? 'bg-green-500' : isDispatched ? 'bg-blue-500' : 'bg-red-500'}`} />
                  
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="font-black text-[10px] px-2 py-0.5 rounded-sm tracking-wider uppercase" style={{ background: (URGENCY_COLORS[incident.urgency_level] || '#888')+'20', color: URGENCY_COLORS[incident.urgency_level] || '#888', border: `1px solid ${URGENCY_COLORS[incident.urgency_level]}40` }}>
                          U{incident.urgency_level}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-sm capitalize tracking-wider" style={{ background: (CATEGORY_COLORS[incident.category] || '#888')+'20', color: CATEGORY_COLORS[incident.category] || '#888' }}>
                          {incident.category}
                        </span>
                        <span className="text-[#666] font-mono text-xs ml-2 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {formatRelativeTime(incident.created_at)}
                        </span>
                        <span className="text-[#555] font-mono text-xs ml-auto">ID: {incident.id.split('-')[0]}</span>
                      </div>
                      <p className="text-white text-base font-medium leading-relaxed">{incident.extracted_need}</p>
                      <p className="text-blue-400 font-mono text-[10px] mt-2 flex items-center gap-1">
                        <Crosshair className="w-3 h-3" /> {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}
                      </p>
                    </div>

                    <div className="shrink-0 flex flex-col items-end gap-2">
                      {isCompleted ? (
                        <div className="flex items-center gap-1 text-green-400 bg-green-500/10 border border-green-500/20 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider">
                          <CheckCircle className="w-4 h-4" /> Resolved
                        </div>
                      ) : isDispatched ? (
                        <div className="flex items-center gap-1 text-blue-400 bg-blue-500/10 border border-blue-500/20 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider">
                          <ShieldAlert className="w-4 h-4" /> Responding
                        </div>
                      ) : (
                        <button className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all hover:shadow-[0_0_20px_rgba(220,38,38,0.4)] active:scale-95">
                          <AlertCircle className="w-4 h-4" /> Dispatch Now
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Operational Timeline */}
                  {isDispatched && (
                    <div className="mt-4 pt-4 border-t border-white/5 flex items-center gap-6 text-[10px] font-bold uppercase tracking-widest">
                      <div className="flex items-center gap-2 text-green-500">
                        <div className="w-2 h-2 rounded-full bg-green-500" /> Pending (Done)
                      </div>
                      <div className="w-8 h-[1px] bg-white/10" />
                      <div className="flex items-center gap-2 text-blue-400">
                        <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" /> {incident.status}
                      </div>
                      {!isCompleted && (
                        <>
                          <div className="w-8 h-[1px] bg-white/10" />
                          <div className="flex items-center gap-2 text-[#555]">
                            <div className="w-2 h-2 rounded-full bg-[#333]" /> Completed
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {requests.length === 0 && (
            <div className="text-center py-20 bg-[#080808] border border-white/10 rounded-2xl">
              <ShieldAlert className="w-10 h-10 text-[#333] mx-auto mb-3" />
              <p className="text-[#666] font-bold tracking-widest uppercase text-xs">No active dispatch items</p>
            </div>
          )}
        </div>
      </div>

      {/* Right: Volunteer Fleet */}
      <div className="space-y-6">
        <h3 className="text-white font-black tracking-tight flex items-center gap-2 text-xl">
          <User className="w-5 h-5 text-purple-500" /> ACTIVE FLEET
        </h3>
        
        <div className="space-y-3">
          {MOCK_VOLUNTEERS.map((vol, i) => (
            <motion.div 
              key={vol.id} 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-[#080808] border border-white/10 rounded-2xl p-4 hover:border-white/20 transition-all"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 font-black text-lg">
                  {vol.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white text-sm font-bold">{vol.name}</p>
                  <p className="text-[#666] text-[10px] uppercase tracking-wider font-bold">{vol.role}</p>
                </div>
                <span className={`ml-auto text-[10px] px-2.5 py-1 rounded-sm font-black uppercase tracking-wider ${vol.status === 'active' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>
                  {vol.status === 'active' ? 'Ready' : 'En Route'}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-[#555] bg-white/5 p-2 rounded-lg">
                <div className="flex items-center gap-1.5"><Clock className="w-3 h-3 text-[#888]" /> ETA: {vol.eta}</div>
                <div className="flex items-center gap-1.5"><Navigation className="w-3 h-3 text-[#888]" /> {vol.location}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Dispatch Metrics */}
        <div className="bg-gradient-to-br from-[#080808] to-[#111] border border-blue-500/20 rounded-2xl p-5 shadow-[0_0_30px_rgba(59,130,246,0.05)]">
          <h4 className="text-blue-400 font-black text-[10px] uppercase tracking-widest mb-4 flex items-center gap-2">
            <Activity className="w-3 h-3" /> Command Metrics
          </h4>
          <div className="space-y-3 text-xs font-bold uppercase tracking-wider text-[#666]">
            <div className="flex justify-between items-center"><span className="text-[#888]">Units Ready</span><span className="text-white text-lg font-black">{MOCK_VOLUNTEERS.filter(v=>v.status==='active').length}</span></div>
            <div className="h-[1px] bg-white/5" />
            <div className="flex justify-between items-center"><span className="text-[#888]">Units En Route</span><span className="text-yellow-400 text-lg font-black">{MOCK_VOLUNTEERS.filter(v=>v.status==='en_route').length}</span></div>
            <div className="h-[1px] bg-white/5" />
            <div className="flex justify-between items-center"><span className="text-[#888]">Dispatched Today</span><span className="text-blue-400 text-lg font-black">{dispatchedToday}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

