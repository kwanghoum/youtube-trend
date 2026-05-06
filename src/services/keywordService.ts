import type { AppSettings, KeywordAnalysis } from '../types';
import { getCached, makeCacheKey, setCached } from './cacheStore';
import { buildKeywordAnalysis } from './trendAnalyzer';
import { fetchVideosForQuery } from './youtubeClient';

export async function analyzeKeyword(keyword: string, settings: AppSettings, forceRefresh = false): Promise<KeywordAnalysis> {
  const cleanKeyword = keyword.trim();
  const key = makeCacheKey(['keyword', cleanKeyword, settings.regionCode, settings.relevanceLanguage, settings.period, settings.resultsPerSeed]);
  if (!forceRefresh) {
    const cached = getCached<KeywordAnalysis>(key);
    if (cached) return cached;
  }
  const videos = await fetchVideosForQuery(cleanKeyword, settings);
  const analysis = buildKeywordAnalysis(videos, cleanKeyword);
  setCached(key, analysis);
  return analysis;
}
