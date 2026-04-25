/**
 * lib/types.ts
 * Shared TypeScript types for ImpactLens.
 */

export type RequestStatus = 'pending' | 'accepted' | 'assigned' | 'completed' | 'escalated';
export type RequestCategory = 'food' | 'medical' | 'shelter' | 'rescue' | 'other';

export interface ImpactRequest {
  id: string;
  extracted_need: string;
  urgency_level: 1 | 2 | 3 | 4 | 5;
  category: RequestCategory;
  latitude: number;
  longitude: number;
  status: RequestStatus;
  raw_media_url?: string;
  language?: string;
  sender_phone?: string;
  assigned_volunteer_id?: string;
  created_at: string;
  updated_at?: string;
}

export interface Volunteer {
  id: string;
  name: string;
  phone: string;
  latitude: number;
  longitude: number;
  available: boolean;
  skills: string[];
  reliability_score: number;
}
