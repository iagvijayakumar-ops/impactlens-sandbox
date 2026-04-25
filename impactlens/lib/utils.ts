import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export const URGENCY_COLORS: Record<number, string> = {
  5: '#ef4444',
  4: '#f97316',
  3: '#eab308',
  2: '#3b82f6',
  1: '#22c55e',
};

export const URGENCY_LABELS: Record<number, string> = {
  5: 'Critical',
  4: 'High',
  3: 'Medium',
  2: 'Low',
  1: 'Minimal',
};

export const CATEGORY_COLORS: Record<string, string> = {
  medical: '#ef4444',
  shelter: '#8b5cf6',
  food: '#22c55e',
  rescue: '#f97316',
  other: '#71717a',
};

export const DESTINATION_CONFIG: Record<string, { label: string; color: string; bg: string; icon: string }> = {
  'emergency-service': { label: 'Emergency', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: '🚨' },
  'donation-service': { label: 'Donation', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', icon: '💚' },
  'volunteer-service': { label: 'Volunteer', color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', icon: '🤝' },
  'support-service': { label: 'Support', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: '🛠️' },
  'general-search-service': { label: 'General Search', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', icon: '🔍' },
};
