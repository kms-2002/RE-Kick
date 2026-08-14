export default function Splash({ onStart, toast }: { onStart: () => void; toast: (msg: string) => void }) {
  return (
    <div className="splash-main">
      <div className="mascot-stage">
        <div className="speed-line" style={{ width: 26, left: 6, top: 70 }}></div>
        <div className="speed-line" style={{ width: 18, left: 2, top: 100, opacity: 0.2 }}></div>
        <svg viewBox="0 0 200 200" fill="none">
          <ellipse cx="100" cy="150" rx="46" ry="8" fill="#3D6FE0" opacity="0.08" />
          <path d="M52 168 L52 178 M148 168 L148 178" stroke="#B9C3E0" strokeWidth="5" strokeLinecap="round" />
          <rect x="40" y="150" width="120" height="12" rx="6" fill="#1B2340" />
          <path d="M148 150 L156 118" stroke="#1B2340" strokeWidth="7" strokeLinecap="round" />
          <path d="M150 118 L166 112" stroke="#1B2340" strokeWidth="6" strokeLinecap="round" />
          <circle cx="52" cy="168" r="13" fill="#2A2F45" />
          <circle cx="52" cy="168" r="5" fill="#5C6690" />
          <circle cx="148" cy="168" r="13" fill="#2A2F45" />
          <circle cx="148" cy="168" r="5" fill="#5C6690" />
          <path d="M92 150 C86 120 88 96 100 84" stroke="#3D6FE0" strokeWidth="14" strokeLinecap="round" fill="none" />
          <ellipse cx="120" cy="118" rx="22" ry="30" fill="#5B8CF0" />
          <ellipse cx="112" cy="128" rx="12" ry="17" fill="#EAF0FF" />
          <path d="M118 96 C108 92 96 96 92 106 C104 104 112 104 118 96Z" fill="#3D6FE0" />
          <path d="M132 60 C110 52 90 64 88 84 C88 98 100 108 118 108 C136 108 148 96 148 80 C148 68 142 62 132 60Z" fill="#5B8CF0" />
          <path d="M92 84 C90 96 98 106 116 108" stroke="#3D6FE0" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M100 56 C96 44 100 34 108 30 C106 40 108 48 114 54Z" fill="#5B8CF0" />
          <circle cx="107" cy="76" r="5.5" fill="#1B2340" />
          <circle cx="133" cy="76" r="5.5" fill="#1B2340" />
          <circle cx="105.5" cy="74" r="1.6" fill="#fff" />
          <circle cx="131.5" cy="74" r="1.6" fill="#fff" />
          <ellipse cx="99" cy="86" rx="5" ry="3.4" fill="#FF8B6B" opacity="0.7" />
          <ellipse cx="141" cy="86" rx="5" ry="3.4" fill="#FF8B6B" opacity="0.7" />
          <path d="M112 86 Q120 92 128 86" stroke="#1B2340" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M118 82 L122 82 L120 86Z" fill="#1B2340" />
          <path d="M78 58 C58 50 42 62 44 80 C46 60 62 52 78 58Z" fill="#FF8B6B" />
          <path d="M136 40 C128 26 132 12 144 8 C138 20 140 32 148 40Z" fill="#2FD9C4" />
          <circle cx="146" cy="8" r="3.2" fill="#2FD9C4" />
          <path d="M96 122 C86 128 82 140 88 148 C92 138 98 130 104 126Z" fill="#5B8CF0" />
          <ellipse cx="88" cy="146" rx="9" ry="6" fill="#EAF0FF" />
        </svg>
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

      <div className="splash-actions">
        <button className="btn btn-primary splash-cta" onClick={onStart}>
          시작하기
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
