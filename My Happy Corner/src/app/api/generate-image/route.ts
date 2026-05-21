import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ImageRequest = {
  prompt?: string;
  style?: string;
  size?: "1024x1024" | "1024x1536" | "1536x1024";
  quality?: "low" | "medium" | "high";
};

const allowedSizes = new Set(["1024x1024", "1024x1536", "1536x1024"]);
const allowedQuality = new Set(["low", "medium", "high"]);

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      {
        error: "服务端尚未配置 OPENAI_API_KEY。请在 .env.local 或 Vercel 环境变量中配置后重试。"
      },
      { status: 500 }
    );
  }

  let body: ImageRequest;

  try {
    body = (await request.json()) as ImageRequest;
  } catch {
    return NextResponse.json({ error: "请求内容无法解析。" }, { status: 400 });
  }

  const prompt = body.prompt?.trim();
  const style = body.style?.trim() || "柔和水彩";
  const size = body.size && allowedSizes.has(body.size) ? body.size : "1024x1024";
  const quality = body.quality && allowedQuality.has(body.quality) ? body.quality : "medium";

  if (!prompt) {
    return NextResponse.json({ error: "请提供图像描述。" }, { status: 400 });
  }

  const composedPrompt = [
    prompt,
    `画面风格：${style}`,
    "低饱和、温润、干净克制、适合个人私密站点氛围，不包含文字水印。"
  ].join("\n");

  try {
    const openaiResponse = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1.5",
        prompt: composedPrompt,
        size,
        quality
      })
    });

    const payload = (await openaiResponse.json()) as {
      data?: Array<{ b64_json?: string; revised_prompt?: string }>;
      error?: { message?: string };
    };

    if (!openaiResponse.ok) {
      return NextResponse.json(
        {
          error: payload.error?.message || "OpenAI 图像生成失败。"
        },
        { status: openaiResponse.status }
      );
    }

    const imageBase64 = payload.data?.[0]?.b64_json;

    if (!imageBase64) {
      return NextResponse.json({ error: "OpenAI 未返回可用图像。" }, { status: 502 });
    }

    return NextResponse.json({
      imageBase64,
      mimeType: "image/png",
      revisedPrompt: payload.data?.[0]?.revised_prompt
    });
  } catch {
    return NextResponse.json({ error: "网络请求失败，请稍后再试。" }, { status: 502 });
  }
}
