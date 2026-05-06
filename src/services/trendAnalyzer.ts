import type { ChannelRadarItem, ChartData, KeywordAnalysis, KeywordScore, TitlePatternAnalysis, TrendCategory, VideoMetrics } from '../types';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'this', 'that', 'from', 'you', 'your', 'are', 'was', 'how', 'why', 'what', 'when', 'where',
  'about', 'into', 'after', 'before', 'today', 'video', 'shorts', 'short', 'full', 'new', '2024', '2025', '2026',
  '그리고', '하지만', '에서', '으로', '하다', '하는', '하면', '오늘', '영상', '진짜', '이것', '저것', '있는', '없는', '너무',
]);

const EMOTIONAL_WORDS = ['amazing', 'shocking', 'truth', 'secret', 'viral', 'best', 'worst', 'crazy', '실화', '충격', '비밀', '레전드', '최고', '최악', '미쳤다', '대박'];
const STRONG_WORDS = ['never', 'nobody', 'must', 'changed', 'truth', 'secret', '끝판왕', '무조건', '반드시', '절대', '충격', '공개'];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9가-힣ㄱ-ㅎㅏ-ㅣ\s-]/g, ' ')
    .split(/\s+/)
    .map((token) => token.replace(/^-+|-+$/g, ''))
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

function pushScore(map: Map<string, KeywordScore>, term: string, weight: number): void {
  const current = map.get(term) ?? { term, count: 0, score: 0 };
  current.count += 1;
  current.score += weight;
  map.set(term, current);
}

export function extractKeywords(videos: VideoMetrics[], limit = 20, focusTerm?: string): KeywordScore[] {
  const map = new Map<string, KeywordScore>();
  const focus = focusTerm?.toLowerCase();

  videos.forEach((video) => {
    const ageWeight = 1 / Math.sqrt(Math.max(1, video.hoursSinceUpload));
    const source = `${video.title} ${video.description} ${video.tags.join(' ')}`;
    const focusBoost = focus && source.toLowerCase().includes(focus) ? 1.4 : 1;
    const tokens = tokenize(source);

    tokens.forEach((token) => pushScore(map, token, ageWeight * focusBoost));
    for (let index = 0; index < tokens.length - 1; index += 1) {
      pushScore(map, `${tokens[index]} ${tokens[index + 1]}`, ageWeight * 1.25 * focusBoost);
    }
  });

  return [...map.values()].sort((a, b) => b.score - a.score).slice(0, limit);
}

export function normalizeHypeScores(videos: VideoMetrics[]): VideoMetrics[] {
  if (videos.length === 0) return [];
  const rawScores = videos.map((video) => {
    const vph = Math.log10(video.viewsPerHour + 1) * 28;
    const engagement = Math.min(30, video.engagementRate * 1200);
    const freshness = Math.max(0, 24 - Math.log2(video.hoursSinceUpload + 1) * 4);
    const channelFactor = video.subscriberCount ? Math.min(18, Math.log10((video.viewCount + 1) / Math.sqrt(video.subscriberCount + 1) + 1) * 8) : 9;
    return vph + engagement + freshness + channelFactor;
  });
  const min = Math.min(...rawScores);
  const max = Math.max(...rawScores);

  return videos.map((video, index) => ({
    ...video,
    hypeScore: max === min ? 50 : Math.round(((rawScores[index] - min) / (max - min)) * 100),
  }));
}

export function aggregateTrendCategory(name: string, seeds: string[], videos: VideoMetrics[]): TrendCategory {
  const count = Math.max(1, videos.length);
  return {
    name,
    seeds,
    topKeywords: extractKeywords(videos, 8),
    videos,
    videoCount: videos.length,
    averageViews: Math.round(videos.reduce((sum, video) => sum + video.viewCount, 0) / count),
    averageAgeHours: Math.round(videos.reduce((sum, video) => sum + video.hoursSinceUpload, 0) / count),
    averageHypeScore: Math.round(videos.reduce((sum, video) => sum + video.hypeScore, 0) / count),
    formatBreakdown: {
      shorts: videos.filter((video) => video.format === 'shorts').length,
      longform: videos.filter((video) => video.format === 'longform').length,
    },
  };
}

export function buildChannelRadar(videos: VideoMetrics[]): ChannelRadarItem[] {
  const groups = new Map<string, VideoMetrics[]>();
  videos.forEach((video) => groups.set(video.channelId, [...(groups.get(video.channelId) ?? []), video]));

  return [...groups.entries()].map(([channelId, channelVideos]) => {
    const representativeVideo = [...channelVideos].sort((a, b) => b.hypeScore - a.hypeScore)[0];
    const averageViews = Math.round(channelVideos.reduce((sum, video) => sum + video.viewCount, 0) / channelVideos.length);
    const averageHypeScore = Math.round(channelVideos.reduce((sum, video) => sum + video.hypeScore, 0) / channelVideos.length);
    const subscriberCount = representativeVideo.subscriberCount;
    return {
      channelId,
      channelTitle: representativeVideo.channelTitle,
      subscriberCount,
      averageViews,
      viewsToSubscriberRatio: subscriberCount ? averageViews / subscriberCount : undefined,
      averageHypeScore,
      uploadCount: channelVideos.length,
      representativeVideo,
    };
  }).sort((a, b) => b.averageHypeScore - a.averageHypeScore).slice(0, 8);
}

export function analyzeTitlePatterns(videos: VideoMetrics[]): TitlePatternAnalysis {
  const structureMap = new Map<string, KeywordScore>();
  const emotionMap = new Map<string, KeywordScore>();
  let questionCount = 0;
  let numberCount = 0;
  const strongExpressionExamples: string[] = [];

  videos.forEach((video) => {
    const title = video.title.trim();
    const lower = title.toLowerCase();
    if (/[?？]|^(why|how|what|when|where|is|are|can|should)\b/.test(lower)) questionCount += 1;
    if (/\d/.test(title)) numberCount += 1;

    const structure = lower
      .replace(/\d+/g, 'X')
      .split(/\s+/)
      .slice(0, 4)
      .join(' ');
    if (structure) pushScore(structureMap, structure, 1);

    EMOTIONAL_WORDS.forEach((word) => {
      if (lower.includes(word)) pushScore(emotionMap, word, 1);
    });
    if (strongExpressionExamples.length < 5 && STRONG_WORDS.some((word) => lower.includes(word))) {
      strongExpressionExamples.push(title);
    }
  });

  const total = Math.max(1, videos.length);
  return {
    commonStructures: [...structureMap.values()].sort((a, b) => b.count - a.count).slice(0, 6),
    emotionalWords: [...emotionMap.values()].sort((a, b) => b.count - a.count).slice(0, 8),
    questionRatio: questionCount / total,
    numberUsageRatio: numberCount / total,
    strongExpressionExamples,
  };
}

export function buildChartData(videos: VideoMetrics[], keywords: KeywordScore[]): ChartData {
  const uploads = new Map<string, number>();
  videos.forEach((video) => {
    const day = new Intl.DateTimeFormat('ko-KR', { month: '2-digit', day: '2-digit' }).format(new Date(video.publishedAt));
    uploads.set(day, (uploads.get(day) ?? 0) + 1);
  });

  const buckets = ['0-20', '21-40', '41-60', '61-80', '81-100'].map((bucket) => ({ bucket, count: 0 }));
  videos.forEach((video) => {
    const index = Math.min(4, Math.floor(video.hypeScore / 21));
    buckets[index].count += 1;
  });

  return {
    uploadsByDay: [...uploads.entries()].map(([day, uploadsCount]) => ({ day, uploads: uploadsCount })),
    keywordMentions: keywords.slice(0, 8).map((keyword) => ({ keyword: keyword.term, mentions: keyword.count })),
    hypeDistribution: buckets,
    formatRatio: [
      { name: 'Shorts', value: videos.filter((video) => video.format === 'shorts').length },
      { name: 'Longform', value: videos.filter((video) => video.format === 'longform').length },
    ],
  };
}

export function buildKeywordAnalysis(videos: VideoMetrics[], keyword: string): KeywordAnalysis {
  const normalized = normalizeHypeScores(videos);
  const relatedKeywords = extractKeywords(normalized, 20, keyword).filter((item) => item.term !== keyword.toLowerCase());
  const coOccurringTerms = extractKeywords(normalized.filter((video) => `${video.title} ${video.description}`.toLowerCase().includes(keyword.toLowerCase())), 12, keyword);
  const risingVideos = [...normalized].sort((a, b) => b.hypeScore - a.hypeScore).slice(0, 12);
  const averageHype = normalized.reduce((sum, video) => sum + video.hypeScore, 0) / Math.max(1, normalized.length);
  const topFormat = normalized.filter((video) => video.format === 'shorts').length > normalized.length / 2 ? 'Shorts' : 'Longform';

  return {
    videos: normalized,
    risingVideos,
    relatedKeywords,
    coOccurringTerms,
    channels: buildChannelRadar(normalized),
    titlePatterns: analyzeTitlePatterns(risingVideos),
    chartData: buildChartData(normalized, relatedKeywords),
    insightSummary: `${keyword} 관련 최근 영상 ${normalized.length}개 기준 평균 Hype Score는 ${Math.round(averageHype)}점이며, 현재 ${topFormat} 비중이 더 높습니다. 상위 키워드는 ${relatedKeywords.slice(0, 3).map((item) => item.term).join(', ') || '부족'}입니다.`,
  };
}
