import type { GraphResponse } from '../types';

const API_BASE = 'http://localhost:5000/api';

export async function fetchGraph(): Promise<GraphResponse> {
  const res = await fetch(`${API_BASE}/graph`);
  if (!res.ok) throw new Error('Failed to load graph');
  return res.json();
}

export async function importGithubRepo(repoUrl: string) {
  const res = await fetch(`${API_BASE}/import/github`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repoUrl }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Import failed');
  return data;
}

export async function clearGraph(): Promise<void> {
  const res = await fetch(`${API_BASE}/graph`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to clear graph');
}