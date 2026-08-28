import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/app/lib/user-store";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { id, password, name, licenseNumber, licenseType, licenseExpiry, facePhoto } = body ?? {};
  if (![id, password, name, licenseNumber, licenseType, licenseExpiry].every((value) => typeof value === "string" && value.trim())) return NextResponse.json({ error: "필수 회원 정보를 입력해주세요." }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(id) || password.length < 8) return NextResponse.json({ error: "이메일 또는 비밀번호 형식을 확인해주세요." }, { status: 400 });
  if (facePhoto !== null && typeof facePhoto !== "string") return NextResponse.json({ error: "얼굴 이미지 형식이 올바르지 않아요." }, { status: 400 });
  try {
    const user = await createUser({ id: id.trim(), password, name: name.trim(), licenseNumber: licenseNumber.replace(/[^a-zA-Z0-9]/g, "").toUpperCase(), licenseType, licenseExpiry, facePhoto });
    return NextResponse.json({ id: user.id, name: user.name, hasFace: Boolean(user.facePhoto) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "회원 저장에 실패했어요." }, { status: 400 });
  }
}
