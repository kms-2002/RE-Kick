import { NextRequest, NextResponse } from "next/server";
import { updateUserName } from "@/app/lib/user-store";

export async function PATCH(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const { id, name } = body ?? {};
  if (typeof id !== "string" || !id || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "이름을 입력해주세요." }, { status: 400 });
  }
  try {
    const user = await updateUserName(id, name.trim());
    return NextResponse.json({ id: user.id, name: user.name });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "이름을 저장하지 못했어요." }, { status: 400 });
  }
}
