import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Dashboard } from './components/Dashboard';
import { KeywordAnalysisView } from './components/KeywordAnalysisView';
import { SettingsPanel } from './components/SettingsPanel';
import { VideoList } from './components/VideoList';
import { DEFAULT_SETTINGS } from './config';
import { loadDashboard } from './services/dashboardService';
import { analyzeKeyword } from './services/keywordService';
import { loadSettings, saveSettings } from './services/settingsStore';
import type { AppSettings, KeywordAnalysis, SortKey, TrendCategory, VideoFormat } from './types';
import './styles/app.css';

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => (typeof localStorage === 'undefined' ? DEFAULT_SETTINGS : loadSettings()));
  const [categories, setCategories] = useState<TrendCategory[]>([]);
  const [analysis, setAnalysis] = useState<KeywordAnalysis | null>(null);
  const [keyword, setKeyword] = useState('AI agent');
  const [sortKey, setSortKey] = useState<SortKey>('hypeScore');
  const [formatFilter, setFormatFilter] = useState<'all' | VideoFormat>('all');
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [loadingKeyword, setLoadingKeyword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => saveSettings(settings), [settings]);

  const canFetch = settings.apiKey.trim().length > 0;
  const heroStats = useMemo(() => {
    const allVideos = categories.flatMap((category) => category.videos);
    return {
      videos: allVideos.length,
      hype: Math.round(allVideos.reduce((sum, video) => sum + video.hypeScore, 0) / Math.max(1, allVideos.length)),
      shorts: allVideos.filter((video) => video.format === 'shorts').length,
    };
  }, [categories]);

  async function refreshDashboard(force = false) {
    if (!canFetch) {
      setError('YouTube API Key를 먼저 입력하세요.');
      return;
    }
    setError('');
    setLoadingDashboard(true);
    try {
      setCategories(await loadDashboard(settings, force));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '대시보드 수집에 실패했습니다.');
    } finally {
      setLoadingDashboard(false);
    }
  }

  async function runKeywordAnalysis(force = false) {
    if (!canFetch) {
      setError('YouTube API Key를 먼저 입력하세요.');
      return;
    }
    if (!keyword.trim()) return;
    setError('');
    setLoadingKeyword(true);
    try {
      setAnalysis(await analyzeKeyword(keyword, settings, force));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '키워드 분석에 실패했습니다.');
    } finally {
      setLoadingKeyword(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">YouTube Trend Radar</p>
          <h1>빠르게 뜨는 키워드와 영상을 찾는 개인용 리서치 도구</h1>
          <p className="hero-copy">조회수만 보지 않고 업로드 경과 시간, 참여율, 채널 규모를 함께 계산해 Hype Score로 정렬합니다.</p>
        </div>
        <div className="hero-card">
          <span>현재 세션</span>
          <strong>{heroStats.videos}</strong>
          <p>수집 영상 · 평균 Hype {heroStats.hype} · Shorts {heroStats.shorts}</p>
        </div>
      </section>

      <SettingsPanel settings={settings} onChange={setSettings} />
      {error && <div className="error-box">{error}</div>}

      <Dashboard categories={categories} loading={loadingDashboard} onRefresh={() => void refreshDashboard(true)} />

      <section className="panel search-panel">
        <div>
          <p className="eyebrow">Keyword Analysis</p>
          <h2>키워드 검색 분석</h2>
        </div>
        <form onSubmit={(event) => { event.preventDefault(); void runKeywordAnalysis(false); }}>
          <div className="search-box">
            <Search size={20} />
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="예: AI agent, React, 일본 여행" />
            <button disabled={loadingKeyword}>{loadingKeyword ? '분석 중...' : '분석'}</button>
          </div>
        </form>
      </section>

      {analysis && <KeywordAnalysisView analysis={analysis} />}
      {analysis && (
        <VideoList
          videos={analysis.videos}
          sortKey={sortKey}
          formatFilter={formatFilter}
          onSortChange={setSortKey}
          onFormatChange={setFormatFilter}
        />
      )}
    </main>
  );
}
