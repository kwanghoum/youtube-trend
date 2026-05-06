import type { AppSettings, AnalysisPeriod } from '../types';
import { clearTrendCache } from '../services/cacheStore';

interface SettingsPanelProps {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
}

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <section className="panel settings-panel">
      <div>
        <p className="eyebrow">Settings</p>
        <h2>YouTube API 설정</h2>
        <p className="muted">API Key는 이 브라우저의 localStorage에만 저장됩니다. GitHub Pages 배포 후에는 Google Cloud에서 HTTP referrer 제한을 걸어두세요.</p>
      </div>
      <label>
        API Key
        <input type="password" value={settings.apiKey} placeholder="AIza..." onChange={(event) => onChange({ ...settings, apiKey: event.target.value })} />
      </label>
      <div className="settings-grid">
        <label>
          국가
          <input value={settings.regionCode} onChange={(event) => onChange({ ...settings, regionCode: event.target.value.toUpperCase() })} />
        </label>
        <label>
          언어
          <input value={settings.relevanceLanguage} onChange={(event) => onChange({ ...settings, relevanceLanguage: event.target.value })} />
        </label>
        <label>
          분석 기간
          <select value={settings.period} onChange={(event) => onChange({ ...settings, period: event.target.value as AnalysisPeriod })}>
            <option value="24h">24시간</option>
            <option value="3d">3일</option>
            <option value="7d">7일</option>
            <option value="30d">30일</option>
          </select>
        </label>
        <label>
          seed당 결과 수
          <input type="number" min="5" max="50" value={settings.resultsPerSeed} onChange={(event) => onChange({ ...settings, resultsPerSeed: Number(event.target.value) })} />
        </label>
      </div>
      <div className="quota-box">
        <strong>대시보드 예상 quota</strong>
        <span>검색 {settings.resultsPerSeed}개 x seed 31개 기준 약 3,100+ units</span>
        <span>키워드 검색 1회 약 102 units</span>
      </div>
      <button className="secondary" onClick={clearTrendCache}>캐시 비우기</button>
    </section>
  );
}
