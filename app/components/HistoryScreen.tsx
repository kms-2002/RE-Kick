"use client";

import { useMemo, useState } from "react";
import BottomNav, { TabKey } from "./BottomNav";
import HomeButton from "./HomeButton";
import { RIDE_HISTORY } from "../data/rides";

const CO2_PER_KM = 120; // g, 동일 거리를 자동차로 이동했을 때 대비 추정 절감량

function formatMinutes(total: number) {
  if (total < 60) return `${total}분`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h}시간 ${m}분` : `${h}시간`;
}

function formatCo2(grams: number) {
  return grams >= 1000 ? `${(grams / 1000).toFixed(1)}kg` : `${Math.round(grams)}g`;
}

export default function HistoryScreen({
  onNavigate,
  onHome,
}: {
  onNavigate: (tab: TabKey) => void;
  onHome: () => void;
}) {
  const months = useMemo(() => Array.from(new Set(RIDE_HISTORY.map((r) => r.month))).sort().reverse(), []);
  const [filter, setFilter] = useState<string>("all");

  const filtered = filter === "all" ? RIDE_HISTORY : RIDE_HISTORY.filter((r) => r.month === filter);

  const totalRides = filtered.length;
  const totalKm = filtered.reduce((sum, r) => sum + r.km, 0);
  const totalPrice = filtered.reduce((sum, r) => sum + r.price, 0);
  const totalMinutes = filtered.reduce((sum, r) => sum + r.minutes, 0);
  const co2Saved = totalKm * CO2_PER_KM;

  const trend = useMemo(() => {
    const byMonth = new Map<string, { label: string; count: number }>();
    RIDE_HISTORY.forEach((r) => {
      const cur = byMonth.get(r.month) ?? { label: r.monthLabel, count: 0 };
      cur.count += 1;
      byMonth.set(r.month, cur);
    });
    return Array.from(byMonth.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, v]) => ({ month, ...v }));
  }, []);
  const trendMax = Math.max(...trend.map((t) => t.count));

  let lastMonth = "";

  return (
    <>
      <div className="app-main">
        <div className="scr-header-row">
          <div>
            <div className="scr-title">이용내역</div>
            <div className="scr-sub" style={{ marginTop: -10 }}>
              지금까지의 라이딩 기록이에요
            </div>
          </div>
          <HomeButton onHome={onHome} />
        </div>

        <div className="stat-grid">
          <div className="stat-box">
            <div className="lab">이용 횟수</div>
            <div className="val">{totalRides}회</div>
          </div>
          <div className="stat-box">
            <div className="lab">총 이동 거리</div>
            <div className="val" style={{ color: "var(--teal)" }}>
              {totalKm.toFixed(1)}km
            </div>
          </div>
          <div className="stat-box">
            <div className="lab">총 이용 요금</div>
            <div className="val">{totalPrice.toLocaleString()}원</div>
          </div>
          <div className="stat-box">
            <div className="lab">총 이용 시간</div>
            <div className="val" style={{ color: "var(--accent)" }}>
              {formatMinutes(totalMinutes)}
            </div>
          </div>
        </div>

        <div className="banner pass">🌱 자동차로 같은 거리를 이동했을 때보다 약 {formatCo2(co2Saved)}의 CO2를 줄였어요.</div>

        <div className="card">
          <div className="safety-card-head">
            <span className="lab">월별 이용 횟수</span>
          </div>
          <div className="trend-chart">
            {trend.map((t) => (
              <div className="trend-col" key={t.month}>
                <span className="trend-val">{t.count}회</span>
                <span className="trend-bar teal" style={{ height: `${(t.count / trendMax) * 100}%` }} />
                <span className="trend-year">{t.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="filter-row">
          <button className={"filter-chip" + (filter === "all" ? " active" : "")} onClick={() => setFilter("all")}>
            전체
          </button>
          {months.map((m) => (
            <button key={m} className={"filter-chip" + (filter === m ? " active" : "")} onClick={() => setFilter(m)}>
              {RIDE_HISTORY.find((r) => r.month === m)?.monthLabel}
            </button>
          ))}
        </div>

        <div className="card" style={{ padding: "4px 14px" }}>
          {filtered.map((r, i) => {
            const showDivider = r.month !== lastMonth;
            lastMonth = r.month;
            const safe = r.helmet && r.license;
            return (
              <div key={i}>
                {showDivider && <div className="month-divider">{r.monthLabel}</div>}
                <div className="history-row">
                  <div>
                    <div className="h1">{r.route}</div>
                    <div className="h2">
                      {r.date} · {r.duration} · {r.distance}
                    </div>
                    <div className="history-badges">
                      <span className={"badge " + (safe ? "badge-ok" : "badge-warn")}>
                        {safe ? "✅ 안전 확인 완료" : "⚠️ 헬멧 미착용 기록"}
                      </span>
                      <span className="eco-tag">🌱 {formatCo2(r.km * CO2_PER_KM)} 절감</span>
                    </div>
                  </div>
                  <div className="price">{r.price.toLocaleString()}원</div>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ flex: 1 }}></div>
      </div>
      <BottomNav active="history" onNavigate={onNavigate} />
    </>
  );
}
