import type { TrendCategory } from '../types';
import { compactAge, formatNumber } from '../utils/date';

export function Dashboard({ categories, loading, onRefresh }: { categories: TrendCategory[]; loading: boolean; onRefresh: () => void }) {
  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h2>카테고리별 트렌드</h2>
        </div>
        <button className="secondary" onClick={onRefresh} disabled={loading}>{loading ? '수집 중...' : '대시보드 갱신'}</button>
      </div>
      <div className="category-grid">
        {categories.map((category) => (
          <article className="category-card" key={category.name}>
            <div className="category-title">
              <h3>{category.name}</h3>
              <span>Hype {category.averageHypeScore}</span>
            </div>
            <div className="keyword-row">
              {category.topKeywords.slice(0, 5).map((keyword) => <span key={keyword.term}>{keyword.term}</span>)}
            </div>
            <dl>
              <div><dt>최근 영상 수</dt><dd>{category.videoCount}</dd></div>
              <div><dt>평균 조회수</dt><dd>{formatNumber(category.averageViews)}</dd></div>
              <div><dt>평균 경과</dt><dd>{compactAge(category.averageAgeHours)}</dd></div>
              <div><dt>Shorts / Long</dt><dd>{category.formatBreakdown.shorts} / {category.formatBreakdown.longform}</dd></div>
            </dl>
          </article>
        ))}
        {!loading && categories.length === 0 && <p className="empty">API Key를 저장한 뒤 대시보드를 갱신하세요.</p>}
      </div>
    </section>
  );
}
