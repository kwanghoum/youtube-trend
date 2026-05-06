import type { AnalysisPeriod } from '../types';

export function getPublishedAfter(period: AnalysisPeriod, now = new Date()): string {
  const hours: Record<AnalysisPeriod, number> = { '24h': 24, '3d': 72, '7d': 168, '30d': 720 };
  return new Date(now.getTime() - hours[period] * 60 * 60 * 1000).toISOString();
}

export function hoursSince(isoDate: string, now = new Date()): number {
  const diffMs = Math.max(1, now.getTime() - new Date(isoDate).getTime());
  return diffMs / (1000 * 60 * 60);
}

export function compactAge(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)}분`;
  if (hours < 48) return `${Math.round(hours)}시간`;
  return `${Math.round(hours / 24)}일`;
}

export function formatNumber(value?: number): string {
  if (value === undefined || Number.isNaN(value)) return 'N/A';
  return new Intl.NumberFormat('ko-KR', { notation: value >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(value);
}
