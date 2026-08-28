import { NextRequest, NextResponse } from "next/server";
import { analyzeImageWithGemini } from "@/app/lib/gemini";

const PROMPTS: Record<string, string> = {
  helmet:
    '이 사진 속 사람이 자전거/전동킥보드용 안전모(헬멧)를 명확히 착용하고 있는지 판별해줘. 애매하면 미착용으로 판단해. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
  face:
    '이 사진에 사람의 얼굴이 정면으로 또렷하게 보이는지 판별해줘. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
  "face-match":
    '첫 번째는 지금 촬영한 셀피, 두 번째는 가입 시 등록된 기준 셀피야. 두 사진의 얼굴이 같은 사람인지, 두 사진 모두 얼굴이 충분히 또렷한지 비교해줘. 확신이 없으면 pass는 false로 해. 이름이나 신원을 추정하지 마. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
  license:
    '이 사진에 운전면허증이나 신분증처럼 보이는 카드가 카메라에 잡혀 있는지 판별해줘. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
};

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const image = body?.image;
  const referenceImage = body?.referenceImage;
  const mode = body?.mode;

  if (typeof image !== "string" || !image) {
    return NextResponse.json({ error: "이미지가 없어요." }, { status: 400 });
  }
  const prompt = PROMPTS[mode];
  if (!prompt) {
    return NextResponse.json({ error: "알 수 없는 판별 모드예요." }, { status: 400 });
  }
  if (mode === "face-match" && (typeof referenceImage !== "string" || !referenceImage)) {
    return NextResponse.json({ error: "등록된 기준 얼굴 이미지가 없어요." }, { status: 400 });
  }

  try {
    const result = await analyzeImageWithGemini(image, prompt, referenceImage);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "판별 중 오류가 발생했어요.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
