import { CATEGORIES } from '../data/categories';
import type { AppSettings, TrendCategory } from '../types';
import { makeCacheKey, getCached, setCached } from './cacheStore';
import { fetchVideosForSeeds } from './youtubeClient';
import { aggregateTrendCategory, normalizeHypeScores } from './trendAnalyzer';

export async function loadDashboard(settings: AppSettings, forceRefresh = false): Promise<TrendCategory[]> {
  const key = makeCacheKey(['dashboard', settings.regionCode, settings.relevanceLanguage, settings.period, settings.resultsPerSeed]);
  if (!forceRefresh) {
    const cached = getCached<TrendCategory[]>(key);
    if (cached) return cached;
  }

  const categories = await Promise.all(CATEGORIES.map(async (category) => {
    const videos = normalizeHypeScores(await fetchVideosForSeeds(category.seeds, settings));
    return aggregateTrendCategory(category.name, category.seeds, videos);
  }));
  setCached(key, categories);
  return categories;
}
