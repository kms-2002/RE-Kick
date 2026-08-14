import BottomNav, { TabKey } from "./BottomNav";
import { RIDE_HISTORY } from "../data/rides";

export default function HistoryScreen({ onNavigate }: { onNavigate: (tab: TabKey) => void }) {
  return (
    <>
      <div className="app-main">
        <div className="scr-title">이용내역</div>
        <div className="card" style={{ padding: "4px 14px" }}>
          {RIDE_HISTORY.map((r, i) => (
            <div className="history-row" key={i}>
              <div>
                <div className="h1">{r.route}</div>
                <div className="h2">
                  {r.date} · {r.duration} · {r.distance}
                </div>
              </div>
              <div className="price">{r.price.toLocaleString()}원</div>
            </div>
          ))}
        </div>
        <div style={{ flex: 1 }}></div>
      </div>
      <BottomNav active="history" onNavigate={onNavigate} />
    </>
  );
}
