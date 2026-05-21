import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";

const argPort = process.argv.find((arg) => arg.startsWith("--port="))?.split("=")[1];
const port = Number(argPort || process.env.PORT || 8080);
const root = process.cwd();

const types = {
  ".html": "text/html;charset=utf-8",
  ".css": "text/css;charset=utf-8",
  ".js": "text/javascript;charset=utf-8",
  ".json": "application/json;charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp"
};

function json(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json;charset=utf-8" });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

async function generateImage(req, res) {
  if (!process.env.OPENAI_API_KEY) {
    json(res, 500, {
      error: "本地预览服务尚未配置 OPENAI_API_KEY。页面其余功能可正常使用。"
    });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    json(res, 400, { error: "请求内容无法解析。" });
    return;
  }

  const prompt = String(body.prompt || "").trim();
  if (!prompt) {
    json(res, 400, { error: "请提供图像描述。" });
    return;
  }

  const style = String(body.style || "柔和水彩").trim();
  const size = ["1024x1024", "1024x1536", "1536x1024"].includes(body.size) ? body.size : "1024x1024";
  const quality = ["low", "medium", "high"].includes(body.quality) ? body.quality : "medium";
  const model = process.env.OPENAI_IMAGE_MODEL || "gpt-image-1.5";
  const composedPrompt = `${prompt}\n画面风格：${style}\n低饱和、温润、干净克制、适合个人私密站点氛围，不包含文字水印。`;

  try {
    const upstream = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ model, prompt: composedPrompt, size, quality })
    });
    const payload = await upstream.json();

    if (!upstream.ok) {
      json(res, upstream.status, { error: payload?.error?.message || "OpenAI 图像生成失败。" });
      return;
    }

    const imageBase64 = payload?.data?.[0]?.b64_json;
    if (!imageBase64) {
      json(res, 502, { error: "OpenAI 未返回可用图像。" });
      return;
    }

    json(res, 200, {
      imageBase64,
      mimeType: "image/png",
      revisedPrompt: payload?.data?.[0]?.revised_prompt
    });
  } catch {
    json(res, 502, { error: "网络请求失败，请稍后再试。" });
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://127.0.0.1:${port}`);

  if (req.method === "POST" && url.pathname === "/api/generate-image") {
    await generateImage(req, res);
    return;
  }

  if (req.method !== "GET") {
    res.writeHead(405);
    res.end("Method not allowed");
    return;
  }

  const requested = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = normalize(join(root, decodeURIComponent(requested)));

  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const content = await readFile(filePath);
    res.writeHead(200, { "Content-Type": types[extname(filePath)] || "application/octet-stream" });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end("Not found");
  }
}).listen(port, "127.0.0.1");
