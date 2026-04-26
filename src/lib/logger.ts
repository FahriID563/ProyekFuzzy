/**
 * logger.ts — Modul Logger (localStorage)
 */

export interface LogEntry {
  id: string;
  timestamp: string;
  timestampLocal: string;
  mode: 'manual' | 'chat';
  chatText?: string;
  inputs: { kata_intensity: number; message_frequency: number; round_context: number };
  crispOutput: number;
  action: { level: string; status: string };
}

const STORAGE_KEY = 'toximeter_logs';

export function addLog(data: Omit<LogEntry, 'id' | 'timestamp' | 'timestampLocal'>): LogEntry {
  const entry: LogEntry = {
    id: Date.now() + '-' + Math.random().toString(36).substr(2, 6),
    timestamp: new Date().toISOString(),
    timestampLocal: new Date().toLocaleString('id-ID'),
    ...data,
  };

  const logs = getLogs();
  logs.unshift(entry);
  if (logs.length > 100) logs.length = 100;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  } catch {
    logs.length = 50;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
  }

  return entry;
}

export function getLogs(): LogEntry[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

export function clearLogs(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function exportJSON(): void {
  const logs = getLogs();
  const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `toximeter_logs_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function getStats() {
  const logs = getLogs();
  if (logs.length === 0) return null;
  const scores = logs.map(l => l.crispOutput || 0);
  return {
    totalAnalyses: logs.length,
    averageScore: parseFloat((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)),
    maxScore: Math.max(...scores),
    minScore: Math.min(...scores),
  };
}
