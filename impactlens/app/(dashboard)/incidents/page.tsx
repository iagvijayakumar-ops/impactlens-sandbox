'use client';

import { useState, useMemo, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { ImpactRequest } from '@/lib/types';
import { URGENCY_COLORS, CATEGORY_COLORS } from '@/lib/utils';
import { Search, Download, ChevronUp, ChevronDown, Activity } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { parseISO } from 'date-fns';

const STATUS_LABEL: Record<string, string> = {
  pending: 'Pending', accepted: 'Accepted', assigned: 'Assigned', completed: 'Completed', escalated: 'Escalated',
};
const STATUS_COLOR: Record<string, string> = {
  pending: '#888', accepted: '#3b82f6', assigned: '#a855f7', completed: '#22c55e', escalated: '#ef4444',
};

type SortKey = 'urgency_level' | 'created_at' | 'category' | 'status';
type SortDir = 'asc' | 'desc';

function exportCSV(data: ImpactRequest[]) {
  const headers = ['id','category','urgency_level','status','extracted_need','created_at'];
  const rows = data.map(r => headers.map(h => {
    let val = (r as any)[h];
    if (typeof val === 'string') val = val.replace(/,/g, ' ');
    return val;
  }).join(','));
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = `incidents-${Date.now()}.csv`; a.click();
  URL.revokeObjectURL(url);
}

export default function IncidentsPage() {
  const [requests, setRequests] = useState<ImpactRequest[]>([]);
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('created_at');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selected, setSelected] = useState<ImpactRequest | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      const { data } = await supabase.from('requests').select('*').order('created_at', { ascending: false });
      if (data) setRequests(data as ImpactRequest[]);
    };
    fetchStats();

    const channel = supabase.channel('incidents_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, () => fetchStats())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const filtered = useMemo(() => {
    let data = requests;
    if (search) {
      const lowerSearch = search.toLowerCase();
      data = data.filter(i => (i.extracted_need || '').toLowerCase().includes(lowerSearch));
    }
    if (catFilter !== 'all') data = data.filter(i => i.category === catFilter);
    if (statusFilter !== 'all') data = data.filter(i => i.status === statusFilter);
    data = [...data].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'urgency_level') cmp = a.urgency_level - b.urgency_level;
      else if (sortKey === 'created_at') cmp = parseISO(a.created_at).getTime() - parseISO(b.created_at).getTime();
      else cmp = String(a[sortKey] || '').localeCompare(String(b[sortKey] || ''));
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return data;
  }, [requests, search, sortKey, sortDir, catFilter, statusFilter]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <ChevronDown className="w-3 h-3 opacity-30" />;
    return sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />;
  }

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Activity className="w-6 h-6 text-blue-500" /> INCIDENT LOG
          </h1>
          <p className="text-[#666] text-xs font-bold uppercase tracking-widest mt-1">Master record of all field reports</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-48 bg-[#080808] border border-white/10 rounded-xl px-4 py-2.5 focus-within:border-blue-500/50 transition-colors">
          <Search className="w-4 h-4 text-[#555]" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search summary..." className="bg-transparent flex-1 text-sm text-white placeholder-[#555] outline-none" />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)} className="bg-[#080808] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#888] outline-none focus:border-blue-500/50">
          <option value="all">All Categories</option>
          {['medical','rescue','food','shelter','other'].map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="bg-[#080808] border border-white/10 rounded-xl px-4 py-2.5 text-sm text-[#888] outline-none focus:border-blue-500/50">
          <option value="all">All Statuses</option>
          {['pending','accepted','assigned','completed','escalated'].map(s => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
        </select>
        <button onClick={() => exportCSV(filtered)} className="flex items-center gap-2 px-5 py-2.5 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold tracking-wide rounded-xl text-xs uppercase hover:bg-blue-500/20 transition-all active:scale-95">
          <Download className="w-4 h-4" /> Export
        </button>
      </div>

      {/* Table */}
      <div className="bg-[#080808] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-white/5">
                {[{k:'urgency_level',l:'Urgency'},{k:'category',l:'Category'},{k:'status',l:'Status'},{k:null,l:'Summary'},{k:'created_at',l:'Reported'}].map(({k,l}) => (
                  <th key={l} className="text-left px-5 py-4 text-[#888] text-[10px] font-black uppercase tracking-widest" onClick={() => k && toggleSort(k as SortKey)}>
                    <div className={`flex items-center gap-1 ${k ? 'cursor-pointer hover:text-white transition-colors' : ''}`}>{l}{k && <SortIcon k={k as SortKey} />}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filtered.map(incident => (
                  <motion.tr 
                    key={incident.id} 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors group" 
                    onClick={() => setSelected(selected?.id === incident.id ? null : incident)}
                  >
                    <td className="px-5 py-4">
                      <span className="font-black text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md" style={{ background: (URGENCY_COLORS[incident.urgency_level] || '#888')+'20', color: URGENCY_COLORS[incident.urgency_level] || '#888', border: `1px solid ${URGENCY_COLORS[incident.urgency_level]}40` }}>
                        U{incident.urgency_level}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-md capitalize" style={{ background: (CATEGORY_COLORS[incident.category] || '#888')+'20', color: CATEGORY_COLORS[incident.category] || '#888' }}>{incident.category}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md" style={{ background: STATUS_COLOR[incident.status]+'20', color: STATUS_COLOR[incident.status] }}>{STATUS_LABEL[incident.status]}</span>
                    </td>
                    <td className="px-5 py-4 text-[#aaa] text-sm font-medium group-hover:text-white transition-colors max-w-md truncate">{incident.extracted_need}</td>
                    <td className="px-5 py-4 text-[#666] text-xs font-mono">{formatRelativeTime(incident.created_at)}</td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-16 text-center text-[#555] font-bold uppercase tracking-widest text-xs">No incidents match your filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-white/10 bg-black/50 text-[10px] font-bold uppercase tracking-widest text-[#555]">
          Showing {filtered.length} of {requests.length} records
        </div>
      </div>

      {/* Detail panel */}
      <AnimatePresence>
        {selected && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-[#0a0a0a] border border-blue-500/30 rounded-2xl p-6 shadow-[0_0_40px_rgba(59,130,246,0.1)] relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-purple-500" />
            <div className="flex items-start justify-between mb-6">
              <h3 className="text-white font-black tracking-tight text-lg">INCIDENT DOSSIER</h3>
              <button onClick={() => setSelected(null)} className="text-[#555] hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-1.5 transition-colors">✕</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-sm">
              <div><p className="text-[#666] text-[10px] font-bold uppercase tracking-widest mb-1">ID</p><p className="text-[#aaa] font-mono text-xs">{selected.id.split('-')[0]}</p></div>
              <div><p className="text-[#666] text-[10px] font-bold uppercase tracking-widest mb-1">Coordinates</p><p className="text-blue-400 font-mono text-xs">{selected.latitude.toFixed(4)}, {selected.longitude.toFixed(4)}</p></div>
              <div><p className="text-[#666] text-[10px] font-bold uppercase tracking-widest mb-1">Reported</p><p className="text-[#aaa] font-mono text-xs">{new Date(selected.created_at).toLocaleString()}</p></div>
              <div><p className="text-[#666] text-[10px] font-bold uppercase tracking-widest mb-1">Language</p><p className="text-[#aaa] font-mono text-xs">{selected.language}</p></div>
              <div className="md:col-span-2 lg:col-span-4"><p className="text-[#666] text-[10px] font-bold uppercase tracking-widest mb-1">Extracted Summary</p><p className="text-white text-base font-medium p-3 bg-white/5 rounded-xl border border-white/5">{selected.extracted_need}</p></div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

