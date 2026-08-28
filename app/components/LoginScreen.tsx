"use client";

import { useState } from "react";
import HomeButton from "./HomeButton";

export type LoggedInUser = { id: string; name: string; licenseNumber: string; facePhoto: string | null };

export default function LoginScreen({ onBack, onSignup, onLogin, onHome, toast }: { onBack: () => void; onSignup: (email?: string) => void; onLogin: (user: LoggedInUser) => void; onHome: () => void; toast: (msg: string) => void }) {
  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function login() {
    setBusy(true); setError(null);
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, password }) });
      const data = await response.json();
      if (!response.ok) {
        if (data.code === "SIGNUP_REQUIRED") { toast("가입 정보가 없어 회원가입으로 이동할게요."); onSignup(id); return; }
        throw new Error(data.error ?? "로그인에 실패했어요.");
      }
      onLogin(data);
    } catch (err) { setError(err instanceof Error ? err.message : "로그인에 실패했어요."); }
    finally { setBusy(false); }
  }

  return <div className="app-main"><div className="page-head"><button className="back-btn" onClick={onBack}>←</button><div className="titles"><div className="scr-title" style={{ fontSize: 17 }}>로그인</div><div className="scr-sub" style={{ fontSize: 12 }}>안전한 탑승을 위해 로그인해주세요</div></div><HomeButton onHome={onHome} /></div><div className="login-intro"><span>🔐</span><div><b>RE:Kick 계정으로 로그인</b><br />등록된 면허와 기준 얼굴 정보를 불러옵니다.</div></div><div className="field"><label className="field-label">이메일</label><input className="text-input" type="email" value={id} onChange={(event) => setId(event.target.value)} placeholder="rider@example.com" autoComplete="email" /></div><div className="field"><label className="field-label">비밀번호</label><input className="text-input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="비밀번호 입력" autoComplete="current-password" onKeyDown={(event) => { if (event.key === "Enter") void login(); }} /></div>{error && <div className="field-hint error">{error}</div>}<button className="btn btn-primary" disabled={busy || !id || !password} onClick={() => void login()}>{busy ? "로그인 중…" : "로그인"}</button><div className="login-divider"><span>또는</span></div><button className="btn google-login" onClick={() => onSignup()}><span className="google-mark">G</span>Google 계정으로 계속하기</button><div className="google-note">Google 간편 로그인 설정 전에는 회원가입으로 안내됩니다.</div><div style={{ flex: 1 }} /><button className="btn-link" onClick={() => onSignup()}>아직 회원이 아니신가요? 회원가입</button></div>;
}
