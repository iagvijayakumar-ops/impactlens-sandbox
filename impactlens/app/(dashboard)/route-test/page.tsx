'use client';

import { useState } from 'react';
import { callAIRouter, simulateAction, type RouteResponse } from '@/lib/ai-router';
import { DESTINATION_CONFIG } from '@/lib/utils';
import { Zap, Send, AlertCircle, Loader2, CheckCircle, Info } from 'lucide-react';

const TEST_CASES = [
  { label: '🚨 Emergency', text: 'there is a fire help now' },
  { label: '💚 Donation', text: 'i want to donate money' },
  { label: '🤝 Volunteer', text: 'i want to volunteer this weekend' },
  { label: '❓ Ambiguous', text: 'i want to help people but not sure how' },
  { label: '🛠️ Support', text: 'my payment failed' },
  { label: '🔍 Search', text: 'where can I find information about relief camps' },
];

type LogEntry = {
  id: string;
  text: string;
  response?: RouteResponse;
  action?: string;
  error?: string;
  latency?: number;
};

export default function RouterTestPage() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([]);
  const [backendStatus, setBackendStatus] = useState<'unknown' | 'online' | 'offline'>('unknown');

  async function checkBackendHealth() {
    try {
      const r = await fetch('http://localhost:8000/health', { signal: AbortSignal.timeout(2000) });
      setBackendStatus(r.ok ? 'online' : 'offline');
    } catch {
      setBackendStatus('offline');
    }
  }

  async function sendRequest(text: string) {
    if (!text.trim() || loading) return;
    setLoading(true);
    const id = Date.now().toString();
    const entry: LogEntry = { id, text };

    try {
      const t0 = performance.now();
      const response = await callAIRouter(text);
      entry.latency = Math.round(performance.now() - t0);
      entry.response = response;
      entry.action = simulateAction(response.decision.destination, response.decision.confidence);
      setBackendStatus('online');
    } catch (err: unknown) {
      entry.error = err instanceof Error ? err.message : String(err);
      setBackendStatus('offline');
    }

    setLog(prev => [entry, ...prev].slice(0, 20));
    setLoading(false);
    setInput('');
  }

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-5 h-5 text-blue-400" />
            <h2 className="text-white font-bold text-lg">AI Router Integration Test</h2>
          </div>
          <p className="text-[#555] text-sm">Connect frontend → FastAPI backend (localhost:8000)</p>
        </div>
        <button
          onClick={checkBackendHealth}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
            backendStatus === 'online' ? 'border-green-600/30 bg-green-600/10 text-green-400' :
            backendStatus === 'offline' ? 'border-red-600/30 bg-red-600/10 text-red-400' :
            'border-[#2a2a2a] bg-[#1a1a1a] text-[#888] hover:text-white'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${backendStatus === 'online' ? 'bg-green-500 animate-pulse' : backendStatus === 'offline' ? 'bg-red-500' : 'bg-[#555]'}`} />
          {backendStatus === 'online' ? 'Backend Online' : backendStatus === 'offline' ? 'Backend Offline' : 'Check Backend'}
        </button>
      </div>

      {/* Info banner */}
      <div className="flex items-start gap-3 p-4 bg-blue-600/5 border border-blue-600/20 rounded-xl">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <div className="text-sm">
          <p className="text-blue-300 font-medium mb-0.5">How this works</p>
          <p className="text-[#888]">Type any text → POST /route (FastAPI at :8000) → Decision returned → Mock action triggered. Make sure <code className="bg-[#1a1a1a] px-1 rounded text-blue-300">uvicorn main:app --port 8000</code> is running in the ai-router folder.</p>
        </div>
      </div>

      {/* Quick test buttons */}
      <div>
        <p className="text-[#555] text-xs mb-2 font-medium">QUICK TEST CASES</p>
        <div className="flex flex-wrap gap-2">
          {TEST_CASES.map(tc => (
            <button key={tc.text} onClick={() => { setInput(tc.text); }} className="px-3 py-1.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg text-xs text-[#888] hover:text-white hover:border-[#444] transition-all">
              {tc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="flex gap-3">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendRequest(input)}
          placeholder='Type a message (e.g. "there is a fire") and press Enter...'
          className="flex-1 bg-[#111] border border-[#2a2a2a] rounded-xl px-4 py-3 text-sm text-white placeholder-[#444] outline-none focus:border-blue-600/50 transition-colors"
          disabled={loading}
        />
        <button
          onClick={() => sendRequest(input)}
          disabled={loading || !input.trim()}
          className="px-5 py-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all flex items-center gap-2 text-sm font-medium"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {loading ? 'Routing...' : 'Route'}
        </button>
      </div>

      {/* Results log */}
      {log.length > 0 && (
        <div className="space-y-3">
          <p className="text-[#555] text-xs font-medium">ROUTING LOG ({log.length} requests)</p>
          {log.map(entry => {
            const cfg = entry.response ? DESTINATION_CONFIG[entry.response.decision.destination] : null;
            const chain = entry.response?.decision.fallback_chain ?? [];
            return (
              <div key={entry.id} className={`border rounded-xl p-4 transition-all ${entry.error ? 'border-red-600/30 bg-red-900/5' : 'border-[#1f1f1f] bg-[#111]'}`}>
                {/* Input */}
                <div className="flex items-start justify-between mb-3">
                  <p className="text-white font-medium text-sm">"{entry.text}"</p>
                  <span className="text-[#555] text-xs">{entry.latency ?? '–'}ms</span>
                </div>

                {entry.error ? (
                  <div className="flex items-start gap-2 text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">Backend error</p>
                      <p className="text-xs text-red-400/70 mt-0.5 break-all">{entry.error}</p>
                      <p className="text-xs text-[#555] mt-2">→ Is <code className="bg-[#1a1a1a] px-1 rounded">uvicorn main:app --port 8000</code> running in the ai-router folder?</p>
                    </div>
                  </div>
                ) : entry.response ? (
                  <div className="space-y-3">
                    {/* Destination card */}
                    <div className="flex items-center gap-3 p-3 rounded-lg" style={{ background: cfg?.bg, border: `1px solid ${cfg?.color}30` }}>
                      <span className="text-2xl">{cfg?.icon}</span>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-white font-semibold text-sm">{cfg?.label ?? entry.response.decision.destination}</p>
                          <span className="text-xs font-medium px-1.5 py-0.5 rounded" style={{ background: cfg?.color+'20', color: cfg?.color }}>
                            {(entry.response.decision.confidence * 100).toFixed(0)}% confidence
                          </span>
                          {entry.response.degraded && <span className="text-xs px-1.5 py-0.5 rounded bg-yellow-500/10 text-yellow-400">degraded</span>}
                        </div>
                        <p className="text-[#888] text-xs mt-0.5" style={{ color: cfg?.color + 'aa' }}>{entry.response.decision.destination}</p>
                      </div>
                    </div>

                    {/* Fallback chain */}
                    <div className="flex items-center gap-1 flex-wrap">
                      <span className="text-[#555] text-xs">Path:</span>
                      {chain.map((step, i) => (
                        <span key={i} className="flex items-center gap-1">
                          {i > 0 && <span className="text-[#333]">→</span>}
                          <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${
                            step === 'rule-engine' ? 'bg-green-500/10 text-green-400' :
                            step === 'ai-classifier' ? 'bg-blue-500/10 text-blue-400' :
                            'bg-purple-500/10 text-purple-400'
                          }`}>{step}</span>
                        </span>
                      ))}
                    </div>

                    {/* Mock action */}
                    {entry.action && (
                      <div className="flex items-center gap-2 text-xs text-[#888]">
                        <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-green-300">{entry.action}</span>
                      </div>
                    )}

                    {/* Metadata */}
                    {entry.response.decision.metadata?.reasoning && (
                      <p className="text-xs text-[#555] border-t border-[#1f1f1f] pt-2 mt-2">
                        🤖 Reasoning: {entry.response.decision.metadata.reasoning}
                      </p>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {log.length === 0 && (
        <div className="text-center py-16 text-[#333]">
          <Zap className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p className="text-[#555]">Send a message to test the AI routing pipeline</p>
          <p className="text-xs mt-1 text-[#333]">Results will appear here with the full decision chain</p>
        </div>
      )}
    </div>
  );
}
