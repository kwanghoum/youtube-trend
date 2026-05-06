export type VideoFormat = 'shorts' | 'longform';
export type AnalysisPeriod = '24h' | '3d' | '7d' | '30d';
export type SortKey = 'hypeScore' | 'views' | 'publishedAt' | 'comments' | 'likes' | 'viewsPerHour' | 'engagementRate';

export interface AppSettings {
  apiKey: string;
  regionCode: string;
  relevanceLanguage: string;
  period: AnalysisPeriod;
  resultsPerSeed: number;
}

export interface KeywordScore {
  term: string;
  count: number;
  score: number;
}

export interface VideoMetrics {
  id: string;
  title: string;
  description: string;
  tags: string[];
  channelId: string;
  channelTitle: string;
  publishedAt: string;
  durationSeconds: number;
  format: VideoFormat;
  thumbnailUrl: string;
  viewCount: number;
  likeCount?: number;
  commentCount: number;
  subscriberCount?: number;
  channelHiddenSubscriberCount?: boolean;
  hoursSinceUpload: number;
  viewsPerHour: number;
  engagementRate: number;
  hypeScore: number;
  url: string;
}

export interface TrendCategory {
  name: string;
  seeds: string[];
  topKeywords: KeywordScore[];
  videos: VideoMetrics[];
  videoCount: number;
  averageViews: number;
  averageAgeHours: number;
  averageHypeScore: number;
  formatBreakdown: { shorts: number; longform: number };
}

export interface ChannelRadarItem {
  channelId: string;
  channelTitle: string;
  subscriberCount?: number;
  averageViews: number;
  viewsToSubscriberRatio?: number;
  averageHypeScore: number;
  uploadCount: number;
  representativeVideo: VideoMetrics;
}

export interface TitlePatternAnalysis {
  commonStructures: KeywordScore[];
  emotionalWords: KeywordScore[];
  questionRatio: number;
  numberUsageRatio: number;
  strongExpressionExamples: string[];
}

export interface ChartData {
  uploadsByDay: Array<{ day: string; uploads: number }>;
  keywordMentions: Array<{ keyword: string; mentions: number }>;
  hypeDistribution: Array<{ bucket: string; count: number }>;
  formatRatio: Array<{ name: string; value: number }>;
}

export interface KeywordAnalysis {
  videos: VideoMetrics[];
  risingVideos: VideoMetrics[];
  relatedKeywords: KeywordScore[];
  coOccurringTerms: KeywordScore[];
  channels: ChannelRadarItem[];
  titlePatterns: TitlePatternAnalysis;
  chartData: ChartData;
  insightSummary: string;
}

export interface QuotaEstimate {
  searchCalls: number;
  videosCalls: number;
  channelsCalls: number;
  totalUnits: number;
}
