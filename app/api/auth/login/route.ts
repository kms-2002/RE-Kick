import { NextRequest, NextResponse } from "next/server";
import { findUser, verifyPassword } from "@/app/lib/user-store";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { id, password } = body ?? {};
  if (typeof id !== "string" || typeof password !== "string" || !id || !password) return NextResponse.json({ error: "이메일과 비밀번호를 입력해주세요." }, { status: 400 });
  if (!await findUser(id.trim())) return NextResponse.json({ error: "가입하지 않은 이메일입니다. 회원가입을 진행할게요.", code: "SIGNUP_REQUIRED" }, { status: 401 });
  const user = await verifyPassword(id.trim(), password);
  if (!user) return NextResponse.json({ error: "비밀번호가 일치하지 않아요." }, { status: 401 });
  return NextResponse.json({ id: user.id, name: user.name, licenseNumber: user.licenseNumber, facePhoto: user.facePhoto });
}
