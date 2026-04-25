/**
 * components/RequestCard.tsx
 * --------------------------
 * Sidebar card for a single ImpactRequest.
 * Shows: urgency badge, category icon, summary, location, time, status pill.
 * Admin actions: ACCEPT, DISPATCH, COMPLETE, ESCALATE, SOS.
 */
'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, Navigation, Zap, CheckCircle, AlertTriangle, Radio } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';
import type { ImpactRequest } from '@/lib/types';

const URGENCY_COLOR: Record<number, string> = {
  5: '#ef4444', 4: '#f97316', 3: '#eab308', 2: '#3b82f6', 1: '#22c55e',
};
const URGENCY_LABEL: Record<number, string> = {
  5: 'CRITICAL', 4: 'HIGH', 3: 'MEDIUM', 2: 'LOW', 1: 'MINIMAL',
};
const CATEGORY_EMOJI: Record<string, string> = {
  food: '🍞', medical: '🏥', shelter: '🏠', rescue: '🛟', other: '📍',
};
const STATUS_COLOR: Record<string, string> = {
  pending: '#888', accepted: '#3b82f6', assigned: '#a855f7',
  completed: '#22c55e', escalated: '#ef4444',
};

// Timeline bar: 4 stages
const STAGES = ['pending', 'accepted', 'assigned', 'completed'];

function TimelineBar({ status }: { status: string }) {
  const idx = STAGES.indexOf(status);
  const pct = status === 'escalated' ? 100 : ((idx + 1) / STAGES.length) * 100;
  const color = STATUS_COLOR[status] ?? '#888';
  return (
    <div className="mt-3">
      <div className="flex justify-between text-[9px] text-[#444] mb-1">
        {STAGES.map((s) => <span key={s} className="capitalize">{s}</span>)}
      </div>
      <div className="h-[3px] bg-[#222] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}` }}
        />
      </div>
    </div>
  );
}

async function callAction(action: string, req: ImpactRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_AI_ROUTER_URL || 'http://localhost:8000';
  return fetch(`${baseUrl}/webhook/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action,
      request_id: req.id,
      latitude: req.latitude,
      longitude: req.longitude,
      summary: req.extracted_need,
    }),
  });
}

interface RequestCardProps {
  req: ImpactRequest;
  isSelected: boolean;
  onClick: () => void;
  onStatusChange?: (id: string, status: string) => void;
}

export default function RequestCard({ req, isSelected, onClick, onStatusChange }: RequestCardProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const color = URGENCY_COLOR[req.urgency_level] ?? '#888';

  const handleAction = async (action: string) => {
    setLoading(action);
    try {
      await callAction(action, req);
      const newStatus = action === 'accept' ? 'accepted'
        : action === 'complete' ? 'completed'
        : action === 'escalate' || action === 'sos' ? 'escalated'
        : req.status;
      onStatusChange?.(req.id, newStatus);
    } finally {
      setLoading(null);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 24, scale: 0.96 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5, x: -20 }}
      transition={{ type: 'spring', stiffness: 300, damping: 28 }}
      onClick={onClick}
      className={`
        relative w-full text-left rounded-2xl border p-4 cursor-pointer
        transition-all duration-200 overflow-hidden group
        ${isSelected
          ? 'bg-white/5 border-white/20 shadow-[0_0_24px_rgba(255,255,255,0.05)]'
          : 'bg-[#0e0e0e] border-[#1e1e1e] hover:border-[#2e2e2e] hover:bg-[#131313]'}
      `}
    >
      {/* Left accent bar */}
      <div
        className="absolute left-0 top-0 bottom-0 w-[3px] rounded-l-2xl"
        style={{ background: color, boxShadow: `0 0 10px ${color}` }}
      />

      {/* Header row */}
      <div className="flex items-start justify-between mb-2 pl-2">
        <div className="flex items-center gap-2">
          <span className="text-base leading-none">{CATEGORY_EMOJI[req.category] ?? '📍'}</span>
          <span
            className="text-[10px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full"
            style={{ background: `${color}20`, color }}
          >
            U{req.urgency_level} · {URGENCY_LABEL[req.urgency_level]}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[#444] text-[10px]">
          <Clock className="w-3 h-3" />
          {formatRelativeTime(req.created_at)}
        </div>
      </div>

      {/* Summary */}
      <p className="text-white font-semibold text-sm leading-snug pl-2 mb-2 group-hover:text-blue-300 transition-colors line-clamp-2">
        {req.extracted_need}
      </p>

      {/* Meta */}
      <div className="flex items-center gap-3 pl-2">
        <div className="flex items-center gap-1 text-[#555] text-[10px]">
          <Navigation className="w-3 h-3" />
          {req.latitude.toFixed(3)}, {req.longitude.toFixed(3)}
        </div>
        <div
          className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
          style={{ background: `${STATUS_COLOR[req.status]}20`, color: STATUS_COLOR[req.status] }}
        >
          {req.status}
        </div>
        {req.language && req.language !== 'English' && (
          <div className="text-[#555] text-[10px]">🌐 {req.language}</div>
        )}
      </div>

      {/* Timeline */}
      <TimelineBar status={req.status} />

      {/* Admin actions (visible on hover / selected) */}
      {(isSelected || req.status === 'pending') && (
        <div className="flex gap-2 mt-3 pl-2 flex-wrap" onClick={(e) => e.stopPropagation()}>
          {req.status === 'pending' && (
            <ActionBtn label="ACCEPT" icon={<CheckCircle className="w-3 h-3" />} color="#3b82f6"
              loading={loading === 'accept'} onClick={() => handleAction('accept')} />
          )}
          {(req.status === 'pending' || req.status === 'accepted') && (
            <ActionBtn label="DISPATCH" icon={<Zap className="w-3 h-3" />} color="#a855f7"
              loading={loading === 'dispatch'} onClick={() => handleAction('dispatch')} />
          )}
          {req.status === 'assigned' && (
            <ActionBtn label="COMPLETE" icon={<CheckCircle className="w-3 h-3" />} color="#22c55e"
              loading={loading === 'complete'} onClick={() => handleAction('complete')} />
          )}
          <ActionBtn label="ESCALATE" icon={<AlertTriangle className="w-3 h-3" />} color="#f97316"
            loading={loading === 'escalate'} onClick={() => handleAction('escalate')} />
          {req.urgency_level >= 5 && (
            <ActionBtn label="🆘 SOS" icon={<Radio className="w-3 h-3" />} color="#ef4444"
              loading={loading === 'sos'} onClick={() => handleAction('sos')} />
          )}
        </div>
      )}
    </motion.div>
  );
}

function ActionBtn({
  label, icon, color, loading, onClick,
}: {
  label: string; icon: React.ReactNode; color: string; loading: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all active:scale-95 disabled:opacity-50"
      style={{ background: `${color}20`, color, border: `1px solid ${color}40` }}
    >
      {loading ? <span className="animate-spin">⟳</span> : icon}
      {label}
    </button>
  );
}
