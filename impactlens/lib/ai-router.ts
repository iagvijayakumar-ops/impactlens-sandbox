// AI Router API client
export interface RouteRequest {
  text: string;
  priority?: string;
}

export interface RouteDecision {
  destination: string;
  confidence: number;
  matched_rule: string;
  fallback_chain: string[];
  metadata?: Record<string, string>;
}

export interface RouteResponse {
  request_id: string | null;
  decision: RouteDecision;
  degraded: boolean;
  latency_ms: number;
}

const AI_ROUTER_URL = process.env.NEXT_PUBLIC_AI_ROUTER_URL || 'http://localhost:8000';
const AI_ROUTER_KEY = process.env.NEXT_PUBLIC_AI_ROUTER_KEY || 'vijayakumar_9f3a7c2d8e_ai_router_key';

export async function callAIRouter(text: string, priority?: string): Promise<RouteResponse> {
  const response = await fetch(`${AI_ROUTER_URL}/route`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${AI_ROUTER_KEY}`,
    },
    body: JSON.stringify({ text, priority }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`AI Router error (${response.status}): ${errorText}`);
  }

  return response.json() as Promise<RouteResponse>;
}

// Mock the action layer (replaces Aadi's webhook)
export function simulateAction(destination: string, confidence: number): string {
  const actions: Record<string, string> = {
    'emergency-service': '🚨 Emergency alert triggered — notifying nearest response team',
    'donation-service': '💚 Donation flow initiated — redirecting to payment gateway',
    'volunteer-service': '🤝 Volunteer matching started — finding available helpers',
    'support-service': '🛠️ Support ticket created — agent will respond shortly',
    'general-search-service': '🔍 Search activated — fetching relevant resources',
  };
  const action = actions[destination] ?? '📋 Request logged for review';
  console.log(`[ImpactLens] Action: ${action} | Confidence: ${(confidence * 100).toFixed(0)}%`);
  return action;
}
