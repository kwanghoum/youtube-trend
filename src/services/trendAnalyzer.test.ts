import { describe, expect, it } from 'vitest';
import { extractKeywords, normalizeHypeScores } from './trendAnalyzer';
import type { VideoMetrics } from '../types';
import { parseIsoDuration, toVideoFormat } from '../utils/duration';

function video(overrides: Partial<VideoMetrics>): VideoMetrics {
  return {
    id: 'v1',
    title: 'AI agent workflow changed productivity',
    description: 'ChatGPT automation workflow',
    tags: ['AI', 'workflow'],
    channelId: 'c1',
    channelTitle: 'Channel',
    publishedAt: new Date().toISOString(),
    durationSeconds: 300,
    format: 'longform',
    thumbnailUrl: '',
    viewCount: 1000,
    likeCount: 50,
    commentCount: 10,
    subscriberCount: 1000,
    hoursSinceUpload: 10,
    viewsPerHour: 100,
    engagementRate: 0.06,
    hypeScore: 0,
    url: 'https://youtube.com/watch?v=v1',
    ...overrides,
  };
}

describe('duration utilities', () => {
  it('parses ISO 8601 durations and classifies shorts', () => {
    expect(parseIsoDuration('PT59S')).toBe(59);
    expect(parseIsoDuration('PT1M1S')).toBe(61);
    expect(parseIsoDuration('PT2H3M4S')).toBe(7384);
    expect(toVideoFormat(60)).toBe('shorts');
    expect(toVideoFormat(61)).toBe('longform');
  });
});

describe('hype score', () => {
  it('prioritizes fast-rising videos over older videos with similar views', () => {
    const [fast, old] = normalizeHypeScores([
      video({ id: 'fast', viewCount: 10000, hoursSinceUpload: 2, viewsPerHour: 5000, engagementRate: 0.08 }),
      video({ id: 'old', viewCount: 10000, hoursSinceUpload: 200, viewsPerHour: 50, engagementRate: 0.02 }),
    ]);
    expect(fast.hypeScore).toBeGreaterThan(old.hypeScore);
  });

  it('handles missing likes and subscribers without crashing', () => {
    const [result] = normalizeHypeScores([video({ likeCount: undefined, subscriberCount: undefined })]);
    expect(result.hypeScore).toBe(50);
  });
});

describe('keyword extraction', () => {
  it('extracts Korean and English tokens plus bigrams', () => {
    const keywords = extractKeywords([
      video({ title: 'AI 자동화 워크플로우 만들기', description: 'ChatGPT 자동화 생산성 workflow', tags: ['생산성', 'AI'] }),
    ], 20);
    const terms = keywords.map((keyword) => keyword.term);
    expect(terms).toContain('자동화');
    expect(terms).toContain('chatgpt');
    expect(terms).toContain('자동화 워크플로우');
  });
});
