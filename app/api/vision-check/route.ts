import { NextRequest, NextResponse } from "next/server";
import { analyzeImageWithGemini } from "@/app/lib/gemini";

const PROMPTS: Record<string, string> = {
  helmet:
    '이 사진 속 사람이 자전거/전동킥보드용 안전모(헬멧)를 명확히 착용하고 있는지 판별해줘. 애매하면 미착용으로 판단해. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
  face:
    '이 사진에 사람의 얼굴이 정면으로 또렷하게 보이는지 판별해줘. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
  license:
    '이 사진에 운전면허증이나 신분증처럼 보이는 카드가 카메라에 잡혀 있는지 판별해줘. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
};

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const image = body?.image;
  const mode = body?.mode;

  if (typeof image !== "string" || !image) {
    return NextResponse.json({ error: "이미지가 없어요." }, { status: 400 });
  }
  const prompt = PROMPTS[mode];
  if (!prompt) {
    return NextResponse.json({ error: "알 수 없는 판별 모드예요." }, { status: 400 });
  }

  try {
    const result = await analyzeImageWithGemini(image, prompt);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "판별 중 오류가 발생했어요.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
