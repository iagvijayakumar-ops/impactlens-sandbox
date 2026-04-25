// Bridging mock data to prevent import errors in dashboard pages
export interface Incident {
  id: string;
  category: 'medical' | 'shelter' | 'food' | 'rescue' | 'other';
  urgency: 1 | 2 | 3 | 4 | 5;
  status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'closed';
  message_raw: string;
  location_name: string;
  latitude: number;
  longitude: number;
  reporter_phone: string;
  assigned_to: string | null;
  reported_at: string;
  resolved_at: string | null;
}

export const MOCK_INCIDENTS: Incident[] = [];

export const MOCK_KPI = {
  total: 0,
  open: 0,
  avgResponseMin: 0,
  critical: 0,
  deltaTotal: 0,
  deltaOpen: 0,
  deltaAvgResponse: 0,
  deltaCritical: 0,
};

export const MOCK_TREND_DATA = [
  { date: 'Apr 20', u1: 0, u2: 0, u3: 0, u4: 0, u5: 0 },
  { date: 'Apr 21', u1: 0, u2: 0, u3: 0, u4: 0, u5: 0 },
];

export const MOCK_CATEGORY_DATA = [
  { name: 'Medical', value: 0, color: '#ef4444' },
  { name: 'Rescue', value: 0, color: '#f97316' },
  { name: 'Food', value: 0, color: '#22c55e' },
  { name: 'Shelter', value: 0, color: '#8b5cf6' },
  { name: 'Other', value: 0, color: '#71717a' },
];

export const MOCK_RESPONSE_TIME_DATA = [
  { category: 'Medical', avgMin: 0 },
  { category: 'Rescue', avgMin: 0 },
  { category: 'Food', avgMin: 0 },
  { category: 'Shelter', avgMin: 0 },
  { category: 'Other', avgMin: 0 },
];

export const MOCK_VOLUNTEERS = [];
