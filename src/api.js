// Re-export constants & helpers for backward compatibility with existing imports
export { TRAFFIC_TEMPLATES, CATEGORIES } from './constants/templates.js';
export { formatINR, formatShortDate } from './utils/format.js';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.details?.join(' ') || data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchRateCard() {
  return request('/api/rate-card');
}

export function estimateWorkload(payload) {
  return request('/api/estimate', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  });
}

export function saveScenario(payload) {
  return request('/api/scenarios', {
    method: 'POST',
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  });
}

export function fetchScenarios() {
  return request('/api/scenarios');
}

export function fetchScenarioById(id) {
  return request(`/api/scenarios/${id}`);
}

export function deleteScenario(id) {
  return request(`/api/scenarios/${id}`, { method: 'DELETE' });
}
