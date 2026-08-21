import BottomNav, { TabKey } from "./BottomNav";
import HomeButton from "./HomeButton";
import { ACCIDENT_CAUSES, ACCIDENT_TREND, HIGHLIGHT_STATS, SAFETY_NEWS } from "../data/safety";

export default function SafetyScreen({
  onNavigate,
  onHome,
}: {
  onNavigate: (tab: TabKey) => void;
  onHome: () => void;
}) {
  const max = Math.max(...ACCIDENT_TREND.map((d) => d.cases));
  const first = ACCIDENT_TREND[0];
  const last = ACCIDENT_TREND[ACCIDENT_TREND.length - 1];
  const growth = (last.cases / first.cases).toFixed(1);

  return (
    <>
      <div className="app-main">
        <div className="scr-header-row">
          <div>
            <div className="scr-title">안전정보</div>
            <div className="scr-sub" style={{ marginTop: -10 }}>
              전동킥보드 사고, 남 일이 아니에요
            </div>
          </div>
          <HomeButton onHome={onHome} />
        </div>

        <div className="banner block">🪖 사고 당시 85%가 헬멧 미착용 상태였어요. 탑승 전 반드시 착용하세요.</div>

        <div className="card">
          <div className="safety-card-head">
            <span className="lab">연도별 전동킥보드 사고 건수</span>
            <span className="src">TAAS</span>
          </div>
          <div className="trend-chart">
            {ACCIDENT_TREND.map((d) => (
              <div className="trend-col" key={d.year}>
                <span className="trend-val">{d.cases.toLocaleString()}</span>
                <span className="trend-bar" style={{ height: `${(d.cases / max) * 100}%` }} />
                <span className="trend-year">{d.year}</span>
              </div>
            ))}
          </div>
          <p className="trend-summary">
            {first.year}년 {first.cases.toLocaleString()}건에서 {last.year}년 {last.cases.toLocaleString()}건으로, 5년간 약 {growth}배 늘었어요.
          </p>
        </div>

        <div className="stat-grid">
          {HIGHLIGHT_STATS.map((s) => (
            <div className="stat-box" key={s.label}>
              <div className="lab">{s.label}</div>
              <div className="val" style={{ color: "var(--block)" }}>
                {s.value}
              </div>
              <div className="stat-note">{s.note}</div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="safety-card-head">
            <span className="lab">주요 사고 원인</span>
          </div>
          <div className="cause-list">
            {ACCIDENT_CAUSES.map((c) => (
              <div className="cause-row" key={c.label}>
                <span className="cause-label">{c.label}</span>
                <div className="cause-track">
                  <span className="cause-fill" style={{ width: `${c.percent}%` }} />
                </div>
                <span className="cause-pct">{c.percent}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ padding: "12px 14px 6px" }}>
          <div className="safety-card-head">
            <span className="lab">오늘의 안전 뉴스</span>
          </div>
          <div className="news-list">
            {SAFETY_NEWS.map((n) => (
              <a className="news-row" key={n.url} href={n.url} target="_blank" rel="noopener noreferrer">
                <span className="news-title">{n.title}</span>
                <span className="news-meta">
                  {n.source} · {n.date}
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="hero-meta" style={{ textAlign: "center" }}>
          통계 출처: 한국도로교통공단(TAAS) · 언론 보도자료 종합
        </div>

        <div style={{ flex: 1 }}></div>
      </div>
      <BottomNav active="safety" onNavigate={onNavigate} />
    </>
  );
}
