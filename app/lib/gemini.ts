// 서버에서만 호출되는 Gemini 비전 판별 헬퍼 (API 키는 절대 클라이언트로 내려보내지 않음)

const DEFAULT_MODEL = "gemini-3.6-flash";

export type VisionCheckResult = {
  pass: boolean;
  confidence: number;
  reason: string;
};

function extractBase64(dataUrlOrBase64: string) {
  const commaIndex = dataUrlOrBase64.indexOf(",");
  return dataUrlOrBase64.startsWith("data:") && commaIndex !== -1 ? dataUrlOrBase64.slice(commaIndex + 1) : dataUrlOrBase64;
}

export async function analyzeImageWithGemini(image: string, prompt: string, referenceImage?: string): Promise<VisionCheckResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY가 설정되지 않았어요. .env.local에 키를 추가한 뒤 서버를 재시작해주세요.");
  }
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            { inlineData: { mimeType: "image/jpeg", data: extractBase64(image) } },
            ...(referenceImage ? [{ inlineData: { mimeType: "image/jpeg", data: extractBase64(referenceImage) } }] : []),
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            pass: { type: "boolean" },
            confidence: { type: "number" },
            reason: { type: "string" },
          },
          required: ["pass", "confidence", "reason"],
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini 요청이 실패했어요 (${res.status}): ${errText.slice(0, 300)}`);
  }

  const json = await res.json();
  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("Gemini 응답을 해석할 수 없어요.");
  }

  const parsed = JSON.parse(text);
  return {
    pass: Boolean(parsed.pass),
    confidence: typeof parsed.confidence === "number" ? parsed.confidence : 0,
    reason: typeof parsed.reason === "string" ? parsed.reason : "",
  };
}
