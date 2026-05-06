import type { KeywordAnalysis } from '../types';
import { formatNumber } from '../utils/date';
import { TrendCharts } from './Charts';

export function KeywordAnalysisView({ analysis }: { analysis: KeywordAnalysis }) {
  return (
    <div className="analysis-stack">
      <section className="panel insight-panel">
        <p className="eyebrow">Insight</p>
        <h2>요약</h2>
        <p>{analysis.insightSummary}</p>
      </section>

      <section className="panel split-grid">
        <InfoBlock title="급상승 영상" items={analysis.risingVideos.slice(0, 5).map((video) => `${video.title} · Hype ${video.hypeScore}`)} />
        <InfoBlock title="연관 키워드" items={analysis.relatedKeywords.slice(0, 12).map((keyword) => `${keyword.term} (${keyword.count})`)} />
        <InfoBlock title="같이 등장하는 단어" items={analysis.coOccurringTerms.slice(0, 12).map((keyword) => `${keyword.term} (${keyword.count})`)} />
      </section>

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Channel Radar</p>
            <h2>성과 좋은 관련 채널</h2>
          </div>
        </div>
        <div className="channel-grid">
          {analysis.channels.map((channel) => (
            <article className="channel-card" key={channel.channelId}>
              <h3>{channel.channelTitle}</h3>
              <p>대표 영상: {channel.representativeVideo.title}</p>
              <dl>
                <div><dt>평균 조회수</dt><dd>{formatNumber(channel.averageViews)}</dd></div>
                <div><dt>구독자</dt><dd>{formatNumber(channel.subscriberCount)}</dd></div>
                <div><dt>조회/구독</dt><dd>{channel.viewsToSubscriberRatio ? `${(channel.viewsToSubscriberRatio * 100).toFixed(1)}%` : 'N/A'}</dd></div>
                <div><dt>평균 Hype</dt><dd>{channel.averageHypeScore}</dd></div>
                <div><dt>업로드 수</dt><dd>{channel.uploadCount}</dd></div>
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="panel split-grid">
        <div>
          <p className="eyebrow">Title Pattern</p>
          <h2>제목 패턴</h2>
          <p>질문형 제목 비율 {(analysis.titlePatterns.questionRatio * 100).toFixed(0)}%</p>
          <p>숫자 포함 비율 {(analysis.titlePatterns.numberUsageRatio * 100).toFixed(0)}%</p>
        </div>
        <InfoBlock title="반복 구조" items={analysis.titlePatterns.commonStructures.map((item) => `${item.term} (${item.count})`)} />
        <InfoBlock title="감정/강조 단어" items={analysis.titlePatterns.emotionalWords.map((item) => `${item.term} (${item.count})`)} />
        <InfoBlock title="강한 표현 예시" items={analysis.titlePatterns.strongExpressionExamples} />
      </section>

      <TrendCharts data={analysis.chartData} />
    </div>
  );
}

function InfoBlock({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="info-block">
      <h3>{title}</h3>
      <div className="keyword-row vertical">
        {items.length > 0 ? items.map((item) => <span key={item}>{item}</span>) : <span>데이터 부족</span>}
      </div>
    </div>
  );
}
