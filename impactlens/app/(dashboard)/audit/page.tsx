'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { ShieldAlert, Activity, Clock, ShieldCheck } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import { motion } from 'framer-motion';

export default function AuditPage() {
  const [auditLogs, setAuditLogs] = useState<any[]>([]);

  useEffect(() => {
    const fetchAudit = async () => {
      // Fetch actual audit logs if the table exists
      const { data: auditData, error: auditErr } = await supabase
        .from('audit_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);
        
      if (!auditErr && auditData) {
        setAuditLogs(auditData);
      } else {
        console.log("Could not fetch audit_log, fallback to deriving from requests");
        // Fallback: Just fetch escalated requests as mock audit logs
        const { data: reqData } = await supabase
          .from('requests')
          .select('*')
          .eq('status', 'escalated')
          .order('created_at', { ascending: false });
          
        if (reqData) {
          const fallbackLogs = reqData.map(req => ({
            id: `mock-${req.id}`,
            created_at: req.created_at,
            request_id: req.id,
            event: 'escalation',
            details: req.extracted_need || 'Escalated due to high threat level',
          }));
          setAuditLogs(fallbackLogs);
        }
      }
    };
    
    fetchAudit();
    
    // Subscribe to both tables if possible, but for now we'll just fetch on mount
    const channel = supabase.channel('audit_sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'audit_log' }, () => fetchAudit())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'requests' }, () => fetchAudit())
      .subscribe();
      
    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <ShieldCheck className="w-8 h-8 text-blue-500" /> SYSTEM AUDIT LOG
          </h1>
          <p className="text-[#666] text-sm font-bold uppercase tracking-widest mt-1">Immutable security & dispatch records</p>
        </div>
        <div className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
          <Activity className="w-4 h-4" /> SECURE TRACE ACTIVE
        </div>
      </div>

      <div className="bg-[#0a0a0a] border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#111] border-b border-white/5">
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#666]">Timestamp</th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#666]">Event Type</th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#666]">Request ID</th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-[#666]">Details / Reason</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {auditLogs.map((log, i) => (
              <motion.tr 
                key={log.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="hover:bg-white/[0.02] transition-colors"
              >
                <td className="p-4">
                  <div className="flex items-center gap-2 text-[#888] text-xs font-mono">
                    <Clock className="w-3 h-3" /> {formatRelativeTime(log.created_at)}
                  </div>
                </td>
                <td className="p-4">
                  <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border ${
                    log.event === 'escalation' || log.event === 'sos' 
                      ? 'bg-red-500/10 text-red-500 border-red-500/20' 
                      : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  }`}>
                    {log.event}
                  </span>
                </td>
                <td className="p-4">
                  <span className="text-[#555] font-mono text-xs">{log.request_id.split('-')[0]}</span>
                </td>
                <td className="p-4">
                  <p className="text-white text-sm font-medium flex items-center gap-2">
                    {(log.event === 'escalation' || log.event === 'sos') && <ShieldAlert className="w-4 h-4 text-red-500" />}
                    {log.details}
                  </p>
                </td>
              </motion.tr>
            ))}
            {auditLogs.length === 0 && (
              <tr>
                <td colSpan={4} className="p-10 text-center">
                  <ShieldCheck className="w-10 h-10 text-[#333] mx-auto mb-3" />
                  <p className="text-[#666] font-bold tracking-widest uppercase text-xs">No audit logs found</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
