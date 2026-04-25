'use client';

import React, { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { AlertCircle, Search, Filter, Activity, Users, Flame, Layers } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { ImpactRequest } from '@/lib/types';
import RequestCard from '@/components/RequestCard';

// SSR-safe map import
const LiveMap = dynamic(() => import('@/components/LiveMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-[#080808] flex items-center justify-center border border-white/5 rounded-3xl">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
        <p className="text-blue-500/50 text-[10px] font-black tracking-widest uppercase animate-pulse">Initializing Tactical Network</p>
      </div>
    </div>
  ),
});

// ── Stat counter card ────────────────────────────────────────────────────────
function StatBadge({ label, value, color, icon: Icon }: {
  label: string; value: number; color: string; icon: React.ElementType;
}) {
  return (
    <div className="bg-[#0a0a0a] backdrop-blur-xl border border-white/10 px-5 py-3 rounded-2xl flex items-center gap-3 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
      <div className="p-2 rounded-xl" style={{ background: `${color}15`, border: `1px solid ${color}30` }}>
        <Icon className="w-4 h-4" style={{ color }} />
      </div>
      <div>
        <p className="text-white text-xl font-black leading-none">{value}</p>
        <p className="text-[#666] text-[10px] font-bold uppercase tracking-wider mt-0.5">{label}</p>
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function MapCommandCenter() {
  const [requests, setRequests] = useState<ImpactRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [flyToCenter, setFlyToCenter] = useState<[number, number] | null>(null);
  const [filter, setFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'pins' | 'heatmap'>('pins');

  // Derived stats
  const total = requests.length;
  const active = requests.filter((r) => ['pending', 'accepted', 'assigned'].includes(r.status)).length;
  const critical = requests.filter((r) => r.urgency_level >= 5).length;
  const volunteersActive = Math.max(8, Math.floor(active * 1.2)); // Mocked based on activity for demo

  // Initial load
  useEffect(() => {
    supabase
      .from('requests')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setRequests(data as ImpactRequest[]);
      });

    // Realtime subscription
    const channel = supabase
      .channel('impactlens_map')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests' }, (payload) => {
        const req = payload.new as ImpactRequest;
        setRequests((prev) => [req, ...prev]);
        setFlyToCenter([req.latitude, req.longitude]);
        setSelectedId(req.id);

        // 🚨 New emergency toast
        toast.custom((t) => (
          <div className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-md w-full bg-[#0e0e0e] shadow-[0_0_40px_rgba(239,68,68,0.2)] rounded-2xl pointer-events-auto border border-red-500/50 flex overflow-hidden`}>
            <div className="absolute top-0 left-0 w-1 h-full bg-red-500 animate-pulse" />
            <div className="flex-1 w-0 p-5">
              <div className="flex items-start">
                <div className="flex-shrink-0 pt-0.5">
                  <div className="bg-red-500/10 border border-red-500/20 p-2.5 rounded-xl">
                    <AlertCircle className="h-5 w-5 text-red-500 animate-pulse" />
                  </div>
                </div>
                <div className="ml-4 flex-1">
                  <p className="text-xs font-black text-red-400 uppercase tracking-widest">
                    Critical Alert Detected
                  </p>
                  <p className="mt-1 text-sm font-medium text-white line-clamp-2">
                    {req.extracted_need}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <span className="px-2 py-1 bg-red-500/10 text-red-500 text-[10px] font-black rounded-lg border border-red-500/20 uppercase tracking-wider">
                      U{req.urgency_level} Threat
                    </span>
                    <span className="px-2 py-1 bg-white/5 text-[#888] text-[10px] font-bold rounded-lg uppercase tracking-wider">
                      {req.category}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex border-l border-white/5 bg-white/5">
              <button
                onClick={() => {
                  setFlyToCenter([req.latitude, req.longitude]);
                  setSelectedId(req.id);
                  toast.dismiss(t.id);
                }}
                className="w-20 p-4 flex flex-col items-center justify-center text-[10px] font-black text-blue-400 hover:text-white hover:bg-white/5 transition-all tracking-widest uppercase"
              >
                <Search className="w-4 h-4 mb-1" />
                Locate
              </button>
            </div>
          </div>
        ), { duration: 8000, position: 'top-right' });
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'requests' }, (payload) => {
        const updated = payload.new as ImpactRequest;
        setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleMarkerClick = useCallback((req: ImpactRequest) => {
    setSelectedId(req.id);
    setFlyToCenter([req.latitude, req.longitude]);
  }, []);

  const handleStatusChange = useCallback((id: string, status: string) => {
    setRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: status as any } : r));
  }, []);

  // Filter
  const filtered = requests.filter((r) => {
    if (filter === 'all') return true;
    if (filter === 'active') return ['pending', 'accepted', 'assigned'].includes(r.status);
    if (filter === 'critical') return r.urgency_level >= 4;
    return r.category === filter;
  });

  return (
    <div className="flex h-[calc(100vh-88px)] gap-4 overflow-hidden pb-4">

      {/* ── MAP COLUMN ── */}
      <div className="flex-1 relative rounded-3xl overflow-hidden border border-white/5 shadow-2xl bg-[#080808]">
        <LiveMap
          requests={filtered}
          flyToCenter={flyToCenter}
          selectedId={selectedId}
          onMarkerClick={handleMarkerClick}
          viewMode={viewMode}
        />

        {/* Top HUD */}
        <div className="absolute top-5 left-5 right-5 z-[1000] flex items-start justify-between pointer-events-none">
          <div className="flex items-center gap-3 pointer-events-auto">
            <StatBadge label="Active Operations" value={active} color="#3b82f6" icon={Activity} />
            <StatBadge label="Fleet Deployed" value={volunteersActive} color="#a855f7" icon={Users} />
            <StatBadge label="Critical Zones" value={critical} color="#ef4444" icon={Flame} />
          </div>
          <div className="flex flex-col items-end gap-3 pointer-events-auto">
            <div className="bg-black/60 backdrop-blur-xl border border-blue-500/30 px-4 py-2.5 rounded-2xl flex items-center gap-2.5 shadow-[0_0_20px_rgba(59,130,246,0.15)]">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse shadow-[0_0_10px_#3b82f6]" />
              <span className="text-blue-400 text-[10px] font-black uppercase tracking-widest">Global Sync Active</span>
            </div>

            {/* View Mode Toggle */}
            <div className="bg-[#0a0a0a] backdrop-blur-xl border border-white/10 p-1.5 rounded-2xl flex shadow-[0_0_20px_rgba(0,0,0,0.5)]">
              <button
                onClick={() => setViewMode('pins')}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'pins' ? 'bg-blue-500 text-white shadow-lg' : 'text-[#666] hover:text-white'}`}
              >
                Nodes
              </button>
              <button
                onClick={() => setViewMode('heatmap')}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'heatmap' ? 'bg-orange-500 text-white shadow-lg' : 'text-[#666] hover:text-white'}`}
              >
                <Layers className="w-3 h-3" /> Heatmap
              </button>
            </div>
          </div>
        </div>

        {/* Legend */}
        {viewMode === 'pins' && (
          <div className="absolute bottom-5 left-5 z-[1000] bg-black/60 backdrop-blur-xl border border-white/10 p-5 rounded-3xl pointer-events-none shadow-2xl">
            <p className="text-[#555] text-[10px] font-black uppercase tracking-widest mb-3">Threat Matrix</p>
            {[
              [5, '#ef4444', 'Critical'], [4, '#f97316', 'High'],
              [3, '#eab308', 'Medium'], [2, '#3b82f6', 'Low'], [1, '#22c55e', 'Minimal'],
            ].map(([lvl, color, label]) => (
              <div key={String(lvl)} className="flex items-center gap-3 mb-2 last:mb-0">
                <div className="w-3 h-3 rounded-full" style={{ background: String(color), boxShadow: `0 0 10px ${color}` }} />
                <span className="text-[#888] text-[10px] font-bold tracking-wider uppercase">{String(label)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── SIDEBAR COLUMN ── */}
      <div className="w-[420px] flex flex-col rounded-3xl border border-white/5 bg-[#0a0a0a] overflow-hidden shadow-2xl">

        {/* Sidebar header */}
        <div className="p-6 border-b border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent shrink-0">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-white font-black text-lg tracking-tight">Intelligence Feed</h2>
              <p className="text-blue-400 text-[10px] font-bold mt-1 uppercase tracking-widest flex items-center gap-1">
                <Activity className="w-3 h-3" /> AI Dispatch Loop
              </p>
            </div>
            <div className="bg-[#111] border border-white/10 p-2.5 rounded-xl">
              <Filter className="text-[#888] w-4 h-4" />
            </div>
          </div>

          {/* Filter chips */}
          <div className="flex gap-2 flex-wrap">
            {[
              ['all', 'All Nodes'],
              ['active', 'Active'],
              ['critical', 'Critical'],
            ].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFilter(val)}
                className={`text-[10px] font-black px-4 py-2 rounded-xl transition-all uppercase tracking-wider border ${
                  filter === val
                    ? 'bg-blue-500/20 border-blue-500/40 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                    : 'bg-[#111] border-white/5 text-[#666] hover:text-white hover:bg-white/5'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable cards */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10 hover:scrollbar-thumb-white/20">
          <AnimatePresence mode="popLayout">
            {filtered.map((req) => (
              <RequestCard
                key={req.id}
                req={req}
                isSelected={selectedId === req.id}
                onClick={() => {
                  setSelectedId(req.id);
                  setFlyToCenter([req.latitude, req.longitude]);
                }}
                onStatusChange={handleStatusChange}
              />
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full opacity-30 mt-20">
              <Search className="w-12 h-12 text-[#666] mb-4" />
              <p className="text-white font-bold tracking-widest uppercase text-xs">No Signal Detected</p>
            </div>
          )}
        </div>

        {/* Footer counter */}
        <div className="p-4 border-t border-white/5 bg-black/50 shrink-0">
          <p className="text-[#555] text-[10px] font-bold uppercase tracking-widest text-center">
            Monitoring {filtered.length} of {total} Signals
          </p>
        </div>
      </div>
    </div>
  );
}

