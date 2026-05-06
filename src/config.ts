import type { AppSettings } from './types';

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  regionCode: 'KR',
  relevanceLanguage: 'ko',
  period: '7d',
  resultsPerSeed: 10,
};

export const SETTINGS_KEY = 'yt-trend-radar-settings';
export const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
