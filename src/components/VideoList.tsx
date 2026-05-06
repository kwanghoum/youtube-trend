import type { SortKey, VideoFormat, VideoMetrics } from '../types';
import { compactAge, formatNumber } from '../utils/date';

interface VideoListProps {
  videos: VideoMetrics[];
  sortKey: SortKey;
  formatFilter: 'all' | VideoFormat;
  onSortChange: (sortKey: SortKey) => void;
  onFormatChange: (format: 'all' | VideoFormat) => void;
}

const sortLabels: Array<[SortKey, string]> = [
  ['hypeScore', 'Hype Score'],
  ['views', '조회수'],
  ['publishedAt', '최신순'],
  ['comments', '댓글'],
  ['likes', '좋아요'],
  ['viewsPerHour', '조회수/시간'],
  ['engagementRate', '참여율'],
];

export function VideoList({ videos, sortKey, formatFilter, onSortChange, onFormatChange }: VideoListProps) {
  const sorted = [...videos]
    .filter((video) => formatFilter === 'all' || video.format === formatFilter)
    .sort((a, b) => getSortValue(b, sortKey) - getSortValue(a, sortKey));

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <p className="eyebrow">Video Radar</p>
          <h2>관련 인기 영상</h2>
        </div>
        <div className="controls-row">
          <select value={sortKey} onChange={(event) => onSortChange(event.target.value as SortKey)}>
            {sortLabels.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
          <select value={formatFilter} onChange={(event) => onFormatChange(event.target.value as 'all' | VideoFormat)}>
            <option value="all">전체</option>
            <option value="shorts">Shorts</option>
            <option value="longform">Longform</option>
          </select>
        </div>
      </div>
      <div className="video-list">
        {sorted.map((video) => <VideoCard key={video.id} video={video} />)}
      </div>
    </section>
  );
}

function getSortValue(video: VideoMetrics, sortKey: SortKey): number {
  const map: Record<SortKey, number> = {
    hypeScore: video.hypeScore,
    views: video.viewCount,
    publishedAt: new Date(video.publishedAt).getTime(),
    comments: video.commentCount,
    likes: video.likeCount ?? 0,
    viewsPerHour: video.viewsPerHour,
    engagementRate: video.engagementRate,
  };
  return map[sortKey];
}

function VideoCard({ video }: { video: VideoMetrics }) {
  return (
    <article className="video-card">
      <img src={video.thumbnailUrl} alt="" loading="lazy" />
      <div className="video-body">
        <div className="video-topline">
          <span className={`badge ${video.format}`}>{video.format === 'shorts' ? 'Shorts' : 'Longform'}</span>
          <strong>Hype {video.hypeScore}</strong>
        </div>
        <h3>{video.title}</h3>
        <p>{video.channelTitle} · {compactAge(video.hoursSinceUpload)} 전 업로드</p>
        <div className="metric-strip">
          <span>조회 {formatNumber(video.viewCount)}</span>
          <span>좋아요 {formatNumber(video.likeCount)}</span>
          <span>댓글 {formatNumber(video.commentCount)}</span>
          <span>{formatNumber(Math.round(video.viewsPerHour))}/h</span>
        </div>
        <a href={video.url} target="_blank" rel="noreferrer">YouTube에서 보기</a>
      </div>
    </article>
  );
}
