import { NextRequest, NextResponse } from "next/server";
import { analyzeImageWithGemini } from "@/app/lib/gemini";

const PROMPTS: Record<string, string> = {
  helmet:
    '이 사진 속 사람이 자전거/전동킥보드용 안전모(헬멧)를 명확히 착용하고 있는지 판별해줘. 애매하면 미착용으로 판단해. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
  face:
    '이 사진에 사람의 얼굴이 정면으로 또렷하게 보이는지 판별해줘. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자, "reason": 한국어 한 문장 설명}',
  "face-match":
    '너는 엄격한 본인 확인 심사관이야. 첫 번째 사진은 지금 촬영한 셀피, 두 번째는 가입 시 등록된 기준 셀피야. ' +
    '눈 모양·눈썹·코 모양·입 모양·얼굴 윤곽·피부톤·헤어라인 등 세부 특징을 하나씩 비교해서 같은 사람인지 판단해줘. ' +
    '단순히 "둘 다 사람 얼굴이다", "성별·연령대가 비슷하다" 같은 이유로 통과시키면 안 돼. 조금이라도 다른 사람일 가능성이 있으면 반드시 pass는 false로 하고, ' +
    '정말 동일 인물이라고 강하게 확신할 때만 pass를 true로 해. 얼굴이 가려져 있거나 화질이 나빠 비교가 어려운 경우에도 pass는 false로 해. ' +
    '이름이나 신원을 추정하지 마. 반드시 JSON으로만 응답: {"pass": boolean, "confidence": 0~1 사이 숫자(동일 인물이라는 확신 정도), "reason": 한국어 한 문장 설명}',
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
    if (mode === "face-match" && result.pass && result.confidence < 0.85) {
      return NextResponse.json({ ...result, pass: false, reason: "동일 인물이라는 확신이 부족해 통과시키지 않았어요. 다시 정면으로 촬영해주세요." });
    }
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "판별 중 오류가 발생했어요.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
