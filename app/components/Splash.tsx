import { IconHelmet, IconLocate, IconShield } from "./Icons";

export default function Splash({ onStart, toast }: { onStart: () => void; toast: (msg: string) => void }) {
  return (
    <div className="splash-main">
      <div className="splash-accent" aria-hidden="true">
        <span className="dash"></span>
        <span className="dot"></span>
      </div>

      <div className="wordmark">
        <div className="name">
          RE:<span>Kick</span>
        </div>
      </div>
      <div className="splash-sub">
        면허 인증부터 헬멧 착용까지
        <br />
        확인하고 안전하게 출발하세요
      </div>

      <div className="mascot-visual" aria-hidden="true">
        <span className="mascot-chip mascot-chip-a">
          <IconHelmet size={20} />
        </span>
        <span className="mascot-chip mascot-chip-b">
          <IconShield size={20} />
        </span>
        <span className="mascot-chip mascot-chip-c">
          <IconLocate size={20} />
        </span>

        <img src="/rekick-mascot.png" alt="" className="mascot-image" />
      </div>

      <div className="splash-actions">
        <button className="btn btn-primary splash-cta" onClick={onStart}>
          시작하기
          <span className="btn-arrow" aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M3.5 8h9M8.5 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </button>
        <button className="btn splash-kakao" onClick={onStart}>
          카카오로 계속하기
        </button>
        <div className="splash-links">
          <button onClick={() => toast("회원가입은 준비 중이에요")}>처음이신가요? 회원가입</button>
          <span>·</span>
          <button onClick={onStart}>둘러보기</button>
        </div>
      </div>
    </div>
  );
}
