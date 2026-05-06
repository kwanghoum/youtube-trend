import type { AppSettings, QuotaEstimate, VideoMetrics } from '../types';
import { getPublishedAfter, hoursSince } from '../utils/date';
import { parseIsoDuration, toVideoFormat } from '../utils/duration';

const API_BASE = 'https://www.googleapis.com/youtube/v3';

interface SearchResponse {
  items?: Array<{ id?: { videoId?: string } }>;
  error?: { message: string };
}

interface VideosResponse {
  items?: YouTubeVideoItem[];
  error?: { message: string };
}

interface ChannelsResponse {
  items?: Array<{
    id: string;
    statistics?: {
      subscriberCount?: string;
      hiddenSubscriberCount?: boolean;
    };
  }>;
  error?: { message: string };
}

interface YouTubeVideoItem {
  id: string;
  snippet: {
    title: string;
    description?: string;
    tags?: string[];
    channelId: string;
    channelTitle: string;
    publishedAt: string;
    thumbnails?: { medium?: { url: string }; high?: { url: string }; default?: { url: string } };
  };
  statistics?: {
    viewCount?: string;
    likeCount?: string;
    commentCount?: string;
  };
  contentDetails?: {
    duration: string;
  };
}

async function requestJson<T>(path: string, params: Record<string, string | number | undefined>): Promise<T> {
  const url = new URL(`${API_BASE}/${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value));
  });
  const response = await fetch(url);
  const json = await response.json() as T & { error?: { message: string } };
  if (!response.ok || json.error) throw new Error(json.error?.message ?? `YouTube API request failed: ${response.status}`);
  return json;
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

function chunk<T>(items: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let index = 0; index < items.length; index += size) chunks.push(items.slice(index, index + size));
  return chunks;
}

export async function searchVideoIds(query: string, settings: AppSettings): Promise<string[]> {
  const json = await requestJson<SearchResponse>('search', {
    key: settings.apiKey,
    part: 'snippet',
    type: 'video',
    q: query,
    maxResults: settings.resultsPerSeed,
    order: 'date',
    regionCode: settings.regionCode,
    relevanceLanguage: settings.relevanceLanguage,
    publishedAfter: getPublishedAfter(settings.period),
    safeSearch: 'none',
  });
  return unique(json.items?.map((item) => item.id?.videoId ?? '') ?? []);
}

export async function fetchVideos(videoIds: string[], settings: AppSettings): Promise<VideoMetrics[]> {
  const ids = unique(videoIds);
  if (ids.length === 0) return [];

  const videoItems = (await Promise.all(chunk(ids, 50).map((idChunk) => requestJson<VideosResponse>('videos', {
    key: settings.apiKey,
    part: 'snippet,statistics,contentDetails',
    id: idChunk.join(','),
    maxResults: 50,
  })))).flatMap((response) => response.items ?? []);

  const channelIds = unique(videoItems.map((item) => item.snippet.channelId));
  const channelResponses = await Promise.all(chunk(channelIds, 50).map((idChunk) => requestJson<ChannelsResponse>('channels', {
    key: settings.apiKey,
    part: 'statistics',
    id: idChunk.join(','),
    maxResults: 50,
  })));
  const channelStats = new Map(channelResponses.flatMap((response) => response.items ?? []).map((channel) => [channel.id, channel.statistics]));

  return videoItems.map((item) => {
    const durationSeconds = parseIsoDuration(item.contentDetails?.duration ?? 'PT0S');
    const viewCount = Number(item.statistics?.viewCount ?? 0);
    const likeCount = item.statistics?.likeCount === undefined ? undefined : Number(item.statistics.likeCount);
    const commentCount = Number(item.statistics?.commentCount ?? 0);
    const subscriberRaw = channelStats.get(item.snippet.channelId)?.subscriberCount;
    const subscriberCount = subscriberRaw === undefined ? undefined : Number(subscriberRaw);
    const ageHours = hoursSince(item.snippet.publishedAt);
    const engagementRate = viewCount > 0 ? ((likeCount ?? 0) + commentCount) / viewCount : 0;

    return {
      id: item.id,
      title: item.snippet.title,
      description: item.snippet.description ?? '',
      tags: item.snippet.tags ?? [],
      channelId: item.snippet.channelId,
      channelTitle: item.snippet.channelTitle,
      publishedAt: item.snippet.publishedAt,
      durationSeconds,
      format: toVideoFormat(durationSeconds),
      thumbnailUrl: item.snippet.thumbnails?.high?.url ?? item.snippet.thumbnails?.medium?.url ?? item.snippet.thumbnails?.default?.url ?? '',
      viewCount,
      likeCount,
      commentCount,
      subscriberCount,
      channelHiddenSubscriberCount: channelStats.get(item.snippet.channelId)?.hiddenSubscriberCount,
      hoursSinceUpload: ageHours,
      viewsPerHour: viewCount / Math.max(1, ageHours),
      engagementRate,
      hypeScore: 0,
      url: `https://www.youtube.com/watch?v=${item.id}`,
    };
  });
}

export async function fetchVideosForQuery(query: string, settings: AppSettings): Promise<VideoMetrics[]> {
  const ids = await searchVideoIds(query, settings);
  return fetchVideos(ids, settings);
}

export async function fetchVideosForSeeds(seeds: string[], settings: AppSettings): Promise<VideoMetrics[]> {
  const idGroups = await Promise.all(seeds.map((seed) => searchVideoIds(seed, settings)));
  return fetchVideos(unique(idGroups.flat()), settings);
}

export function estimateQuota(searchCalls: number, videoCount = 0, channelCount = 0): QuotaEstimate {
  const videosCalls = Math.ceil(videoCount / 50);
  const channelsCalls = Math.ceil(channelCount / 50);
  return {
    searchCalls,
    videosCalls,
    channelsCalls,
    totalUnits: searchCalls * 100 + videosCalls + channelsCalls,
  };
}
