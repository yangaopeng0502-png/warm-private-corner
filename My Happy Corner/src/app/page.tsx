"use client";

import {
  Brush,
  Check,
  Copy,
  Download,
  ImageIcon,
  Link2,
  Moon,
  RefreshCw,
  ScissorsLineDashed,
  Sparkles,
  Sun,
  Trash2,
  Wand2
} from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

type Theme = "light" | "dark";
type ImageSize = "1024x1024" | "1024x1536" | "1536x1024";
type ImageQuality = "low" | "medium" | "high";

type SocialLink = {
  label: string;
  url: string;
};

type Profile = {
  avatar: string;
  nickname: string;
  bio: string;
  socials: SocialLink[];
};

type GeneratedImage = {
  id: string;
  prompt: string;
  style: string;
  imageBase64: string;
  mimeType: string;
  createdAt: string;
};

const STORAGE_KEYS = {
  profile: "wpc.profile",
  theme: "wpc.theme",
  visitCount: "wpc.visitCount",
  quotes: "wpc.quotes",
  generatedImages: "wpc.generatedImages"
} as const;

const defaultProfile: Profile = {
  avatar: "",
  nickname: "你的昵称",
  bio: "在这里写下一句安静的自我介绍。",
  socials: [
    { label: "Blog", url: "" },
    { label: "Mail", url: "" },
    { label: "More", url: "" }
  ]
};

const defaultQuotes = [
  "愿今天有一盏灯，只为你慢慢亮起。",
  "把生活调成柔和模式，再给自己一点余地。",
  "不用急着成为谁，先安稳地做回自己。",
  "小小角落，也可以盛放心事与光。"
];

const styleOptions = [
  "柔和水彩",
  "温暖胶片",
  "极简插画",
  "自然光摄影",
  "低饱和莫兰迪"
];

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") {
    return fallback;
  }

  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(key, JSON.stringify(value));
  }
}

function dataUrl(imageBase64: string, mimeType = "image/png") {
  return `data:${mimeType};base64,${imageBase64}`;
}

function normalizeHex(value: string) {
  const cleaned = value.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split("")
      .map((char) => char + char)
      .join("")}`.toUpperCase();
  }

  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned}`.toUpperCase();
  }

  return "";
}

function hexToRgb(value: string) {
  const hex = normalizeHex(value);
  if (!hex) {
    return "";
  }

  const raw = hex.slice(1);
  const red = parseInt(raw.slice(0, 2), 16);
  const green = parseInt(raw.slice(2, 4), 16);
  const blue = parseInt(raw.slice(4, 6), 16);
  return `rgb(${red}, ${green}, ${blue})`;
}

function rgbToHex(value: string) {
  const match = value.match(/\d{1,3}/g);
  if (!match || match.length < 3) {
    return "";
  }

  const channels = match.slice(0, 3).map((item) => Number(item));
  if (channels.some((channel) => Number.isNaN(channel) || channel < 0 || channel > 255)) {
    return "";
  }

  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
}

export default function Home() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [visitCount, setVisitCount] = useState(1);
  const [textInput, setTextInput] = useState("A quiet little note for today.");
  const [textOutput, setTextOutput] = useState("");
  const [copied, setCopied] = useState("");
  const [hexValue, setHexValue] = useState("#BFAE9E");
  const [rgbValue, setRgbValue] = useState("rgb(191, 174, 158)");
  const [quotes, setQuotes] = useState(defaultQuotes);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [prompt, setPrompt] = useState("");
  const [imageStyle, setImageStyle] = useState(styleOptions[0]);
  const [imageSize, setImageSize] = useState<ImageSize>("1024x1024");
  const [imageQuality, setImageQuality] = useState<ImageQuality>("medium");
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageError, setImageError] = useState("");
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);

  useEffect(() => {
    const storedTheme = readJson<Theme>(STORAGE_KEYS.theme, "light");
    const storedProfile = readJson<Profile>(STORAGE_KEYS.profile, defaultProfile);
    const storedQuotes = readJson<string[]>(STORAGE_KEYS.quotes, defaultQuotes);
    const storedImages = readJson<GeneratedImage[]>(STORAGE_KEYS.generatedImages, []);
    const nextVisitCount = Number(window.localStorage.getItem(STORAGE_KEYS.visitCount) || "0") + 1;

    setTheme(storedTheme);
    setProfile(storedProfile);
    setQuotes(storedQuotes.length ? storedQuotes : defaultQuotes);
    setGeneratedImages(storedImages);
    setVisitCount(nextVisitCount);
    setMounted(true);

    window.localStorage.setItem(STORAGE_KEYS.visitCount, String(nextVisitCount));
  }, []);

  useEffect(() => {
    if (!mounted) {
      return;
    }

    document.documentElement.classList.toggle("dark", theme === "dark");
    writeJson(STORAGE_KEYS.theme, theme);
  }, [mounted, theme]);

  useEffect(() => {
    if (mounted) {
      writeJson(STORAGE_KEYS.profile, profile);
    }
  }, [mounted, profile]);

  useEffect(() => {
    if (mounted) {
      writeJson(STORAGE_KEYS.quotes, quotes);
    }
  }, [mounted, quotes]);

  useEffect(() => {
    if (mounted) {
      writeJson(STORAGE_KEYS.generatedImages, generatedImages.slice(0, 4));
    }
  }, [mounted, generatedImages]);

  const currentQuote = useMemo(() => {
    return quotes[quoteIndex % Math.max(quotes.length, 1)] || defaultQuotes[0];
  }, [quoteIndex, quotes]);

  function updateSocial(index: number, field: keyof SocialLink, value: string) {
    setProfile((current) => ({
      ...current,
      socials: current.socials.map((social, socialIndex) =>
        socialIndex === index ? { ...social, [field]: value } : social
      )
    }));
  }

  function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setProfile((current) => ({ ...current, avatar: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  }

  async function copyToClipboard(value: string, label: string) {
    if (!value) {
      return;
    }

    await navigator.clipboard.writeText(value);
    setCopied(label);
    window.setTimeout(() => setCopied(""), 1600);
  }

  function convertText(mode: "upper" | "lower" | "title" | "trim" | "compact") {
    const converters = {
      upper: textInput.toUpperCase(),
      lower: textInput.toLowerCase(),
      title: textInput
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase()),
      trim: textInput.trim(),
      compact: textInput
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .join("\n")
    };

    setTextOutput(converters[mode]);
  }

  function handleHexChange(value: string) {
    setHexValue(value);
    const rgb = hexToRgb(value);
    if (rgb) {
      setRgbValue(rgb);
    }
  }

  function handleRgbChange(value: string) {
    setRgbValue(value);
    const hex = rgbToHex(value);
    if (hex) {
      setHexValue(hex);
    }
  }

  function updateQuote(value: string, index: number) {
    setQuotes((current) => current.map((quote, quoteIndex) => (quoteIndex === index ? value : quote)));
  }

  function addQuote() {
    setQuotes((current) => [...current, "写下一句新的随心语录。"]);
    setQuoteIndex(quotes.length);
  }

  function removeQuote(index: number) {
    setQuotes((current) => current.filter((_, quoteIndex) => quoteIndex !== index));
    setQuoteIndex(0);
  }

  async function generateImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanPrompt = prompt.trim();

    if (!cleanPrompt) {
      setImageError("请先写下一段图像描述。");
      return;
    }

    setIsGenerating(true);
    setImageError("");

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: cleanPrompt,
          style: imageStyle,
          size: imageSize,
          quality: imageQuality
        })
      });

      const payload = (await response.json()) as {
        imageBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!response.ok || !payload.imageBase64) {
        throw new Error(payload.error || "生成失败，请稍后再试。");
      }

      const nextImage: GeneratedImage = {
        id: crypto.randomUUID(),
        prompt: cleanPrompt,
        style: imageStyle,
        imageBase64: payload.imageBase64,
        mimeType: payload.mimeType || "image/png",
        createdAt: new Date().toISOString()
      };

      setGeneratedImages((current) => [nextImage, ...current].slice(0, 4));
    } catch (error) {
      setImageError(error instanceof Error ? error.message : "生成失败，请稍后再试。");
    } finally {
      setIsGenerating(false);
    }
  }

  function downloadImage(image: GeneratedImage) {
    const link = document.createElement("a");
    link.href = dataUrl(image.imageBase64, image.mimeType);
    link.download = `warm-private-corner-${image.id}.png`;
    link.click();
  }

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-6 text-[color:var(--text-main)] transition-colors duration-500 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_12%,rgba(216,184,170,0.38),transparent_34%),radial-gradient(circle_at_82%_16%,rgba(168,176,162,0.26),transparent_32%),linear-gradient(135deg,rgba(244,239,231,0.96),rgba(232,222,209,0.62))] dark:bg-[radial-gradient(circle_at_22%_10%,rgba(139,119,102,0.32),transparent_34%),radial-gradient(circle_at_80%_18%,rgba(168,176,162,0.18),transparent_32%),linear-gradient(135deg,#292521,#36302b)]" />
        <div className="absolute left-[12%] top-24 h-72 w-72 rounded-full bg-rose-milk/30 blur-3xl animate-breathe dark:bg-tea/20" />
        <div className="absolute bottom-10 right-[8%] h-80 w-80 rounded-full bg-sage/20 blur-3xl animate-float" />
        <div className="absolute inset-0 shadow-[inset_0_0_160px_rgba(80,63,49,0.18)] dark:shadow-[inset_0_0_180px_rgba(0,0,0,0.32)]" />
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-[28px] px-1 py-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm tracking-[0.2em] text-[color:var(--text-muted)]">WARM PRIVATE CORNER</p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-5xl">暖心私隅</h1>
          </div>

          <button
            className="soft-button w-full px-5 text-sm sm:w-auto"
            type="button"
            onClick={() => setTheme((current) => (current === "light" ? "dark" : "light"))}
            aria-label="切换浅色和暗色模式"
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
            {theme === "light" ? "柔和暗色" : "浅色晨光"}
          </button>
        </header>

        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="glass-panel rounded-[32px] p-5 sm:p-8">
            <div className="flex flex-col gap-6 md:flex-row">
              <label className="group flex h-32 w-32 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[32px] border border-[color:var(--line)] bg-white/35 text-center text-sm text-[color:var(--text-muted)] transition hover:shadow-soft dark:bg-white/5">
                {profile.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={profile.avatar} alt="自定义头像" className="h-full w-full object-cover" />
                ) : (
                  <span className="px-4">上传头像</span>
                )}
                <input className="hidden" type="file" accept="image/*" onChange={handleAvatarUpload} />
              </label>

              <div className="min-w-0 flex-1 space-y-4">
                <input
                  className="field px-4 py-3 text-2xl font-semibold sm:text-3xl"
                  value={profile.nickname}
                  onChange={(event) => setProfile((current) => ({ ...current, nickname: event.target.value }))}
                  aria-label="昵称"
                />
                <textarea
                  className="field min-h-28 resize-none px-4 py-3 leading-7 text-[color:var(--text-muted)]"
                  value={profile.bio}
                  onChange={(event) => setProfile((current) => ({ ...current, bio: event.target.value }))}
                  aria-label="个人短句简介"
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  {profile.socials.map((social, index) => (
                    <div key={index} className="space-y-2">
                      <input
                        className="field px-3 py-2 text-sm"
                        value={social.label}
                        onChange={(event) => updateSocial(index, "label", event.target.value)}
                        aria-label={`社交链接 ${index + 1} 名称`}
                      />
                      <input
                        className="field px-3 py-2 text-sm"
                        value={social.url}
                        placeholder="https://"
                        onChange={(event) => updateSocial(index, "url", event.target.value)}
                        aria-label={`社交链接 ${index + 1} 地址`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-[color:var(--text-muted)]">
              <span className="rounded-full border border-[color:var(--line)] px-4 py-2">本地访问 {visitCount} 次</span>
              {profile.socials
                .filter((social) => social.url.trim())
                .map((social, index) => (
                  <a
                    key={`${social.label}-${index}`}
                    className="soft-button min-h-0 px-4 py-2"
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Link2 size={15} />
                    {social.label || "Link"}
                  </a>
                ))}
            </div>
          </div>

          <div className="glass-panel flex min-h-[320px] flex-col justify-between rounded-[32px] p-5 sm:p-8">
            <div>
              <div className="flex items-center gap-2 text-sm text-[color:var(--text-muted)]">
                <Sparkles size={17} />
                随心语录
              </div>
              <p className="mt-8 break-words text-3xl font-medium leading-snug sm:text-4xl">{currentQuote}</p>
            </div>
            <button className="soft-button mt-8 w-full px-5" type="button" onClick={() => setQuoteIndex((current) => current + 1)}>
              <RefreshCw size={17} />
              换一句
            </button>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <article className="glass-panel rounded-[28px] p-5">
            <div className="mb-4 flex items-center gap-2">
              <ScissorsLineDashed size={18} />
              <h2 className="text-xl font-semibold">文本格式转换</h2>
            </div>
            <textarea
              className="field min-h-32 resize-none px-4 py-3"
              value={textInput}
              onChange={(event) => setTextInput(event.target.value)}
              aria-label="待转换文本"
            />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="soft-button px-3 text-sm" type="button" onClick={() => convertText("upper")}>
                大写
              </button>
              <button className="soft-button px-3 text-sm" type="button" onClick={() => convertText("lower")}>
                小写
              </button>
              <button className="soft-button px-3 text-sm" type="button" onClick={() => convertText("title")}>
                首字母
              </button>
              <button className="soft-button px-3 text-sm" type="button" onClick={() => convertText("trim")}>
                首尾整理
              </button>
            </div>
            <button className="soft-button mt-2 w-full px-3 text-sm" type="button" onClick={() => convertText("compact")}>
              清理空行
            </button>
            <div className="mt-4 rounded-[20px] border border-[color:var(--line)] bg-white/25 p-4 text-sm leading-6 dark:bg-white/5">
              <p className="min-h-16 whitespace-pre-wrap break-words text-[color:var(--text-muted)]">{textOutput || "转换结果会出现在这里。"}</p>
              <button
                className="soft-button mt-3 w-full px-3 text-sm"
                type="button"
                onClick={() => copyToClipboard(textOutput, "text")}
                disabled={!textOutput}
              >
                {copied === "text" ? <Check size={16} /> : <Copy size={16} />}
                复制结果
              </button>
            </div>
          </article>

          <article className="glass-panel rounded-[28px] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Brush size={18} />
              <h2 className="text-xl font-semibold">色值转换</h2>
            </div>
            <div className="space-y-4">
              <label className="block text-sm text-[color:var(--text-muted)]">
                HEX
                <input className="field mt-2 px-4 py-3" value={hexValue} onChange={(event) => handleHexChange(event.target.value)} />
              </label>
              <label className="block text-sm text-[color:var(--text-muted)]">
                RGB
                <input className="field mt-2 px-4 py-3" value={rgbValue} onChange={(event) => handleRgbChange(event.target.value)} />
              </label>
              <div
                className="h-28 rounded-[22px] border border-[color:var(--line)]"
                style={{ background: normalizeHex(hexValue) || "#BFAE9E" }}
                aria-label="颜色预览"
              />
              <div className="grid grid-cols-2 gap-2">
                <button className="soft-button px-3 text-sm" type="button" onClick={() => copyToClipboard(hexValue, "hex")}>
                  {copied === "hex" ? <Check size={16} /> : <Copy size={16} />}
                  HEX
                </button>
                <button className="soft-button px-3 text-sm" type="button" onClick={() => copyToClipboard(rgbValue, "rgb")}>
                  {copied === "rgb" ? <Check size={16} /> : <Copy size={16} />}
                  RGB
                </button>
              </div>
            </div>
          </article>

          <article className="glass-panel rounded-[28px] p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">语录编辑</h2>
              <button className="soft-button min-h-0 px-3 py-2 text-sm" type="button" onClick={addQuote}>
                添加
              </button>
            </div>
            <div className="space-y-3">
              {quotes.map((quote, index) => (
                <div key={index} className="flex gap-2">
                  <input
                    className="field px-3 py-2 text-sm"
                    value={quote}
                    onChange={(event) => updateQuote(event.target.value, index)}
                    aria-label={`语录 ${index + 1}`}
                  />
                  <button
                    className="soft-button aspect-square min-h-0 w-10 shrink-0"
                    type="button"
                    onClick={() => removeQuote(index)}
                    aria-label="删除语录"
                    disabled={quotes.length <= 1}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </article>
        </section>

        <section className="glass-panel rounded-[32px] p-5 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
            <form className="space-y-5" onSubmit={generateImage}>
              <div>
                <div className="flex items-center gap-2">
                  <Wand2 size={20} />
                  <h2 className="text-2xl font-semibold">GPT AI 生图</h2>
                </div>
                <p className="mt-2 text-sm leading-6 text-[color:var(--text-muted)]">
                  描述会发送给服务端 API 生成图像；生成结果只在当前浏览器本地保存。
                </p>
              </div>

              <textarea
                className="field min-h-36 resize-none px-4 py-3 leading-7"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="例如：窗边一杯温茶，柔和晨光，低饱和胶片感"
                aria-label="生图描述"
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <label className="block text-sm text-[color:var(--text-muted)]">
                  风格
                  <select className="field mt-2 px-3 py-3" value={imageStyle} onChange={(event) => setImageStyle(event.target.value)}>
                    {styleOptions.map((style) => (
                      <option key={style}>{style}</option>
                    ))}
                  </select>
                </label>
                <label className="block text-sm text-[color:var(--text-muted)]">
                  尺寸
                  <select className="field mt-2 px-3 py-3" value={imageSize} onChange={(event) => setImageSize(event.target.value as ImageSize)}>
                    <option value="1024x1024">方图</option>
                    <option value="1024x1536">竖图</option>
                    <option value="1536x1024">横图</option>
                  </select>
                </label>
                <label className="block text-sm text-[color:var(--text-muted)]">
                  质量
                  <select
                    className="field mt-2 px-3 py-3"
                    value={imageQuality}
                    onChange={(event) => setImageQuality(event.target.value as ImageQuality)}
                  >
                    <option value="low">轻量</option>
                    <option value="medium">均衡</option>
                    <option value="high">精细</option>
                  </select>
                </label>
              </div>

              {imageError ? <p className="rounded-2xl border border-rose-300/40 bg-rose-200/20 px-4 py-3 text-sm">{imageError}</p> : null}

              <button className="soft-button w-full px-5" type="submit" disabled={isGenerating}>
                {isGenerating ? <RefreshCw className="animate-spin" size={17} /> : <Sparkles size={17} />}
                {isGenerating ? "正在慢慢生成..." : "生成图像"}
              </button>
            </form>

            <div className="min-h-[420px] rounded-[28px] border border-[color:var(--line)] bg-white/25 p-4 dark:bg-white/5">
              {generatedImages[0] ? (
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-[24px] border border-[color:var(--line)] bg-black/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dataUrl(generatedImages[0].imageBase64, generatedImages[0].mimeType)}
                      alt={generatedImages[0].prompt}
                      className="aspect-square w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="min-w-0 break-words text-sm text-[color:var(--text-muted)]">{generatedImages[0].prompt}</p>
                    <button className="soft-button shrink-0 px-4 text-sm" type="button" onClick={() => downloadImage(generatedImages[0])}>
                      <Download size={16} />
                      下载
                    </button>
                  </div>
                  {generatedImages.length > 1 ? (
                    <div className="grid grid-cols-3 gap-3">
                      {generatedImages.slice(1).map((image) => (
                        <button
                          key={image.id}
                          className="overflow-hidden rounded-[18px] border border-[color:var(--line)]"
                          type="button"
                          onClick={() => setGeneratedImages((current) => [image, ...current.filter((item) => item.id !== image.id)])}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={dataUrl(image.imageBase64, image.mimeType)} alt={image.prompt} className="aspect-square w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex h-full min-h-[390px] flex-col items-center justify-center rounded-[24px] border border-dashed border-[color:var(--line)] text-center text-[color:var(--text-muted)]">
                  <ImageIcon size={42} />
                  <p className="mt-4 max-w-sm leading-7">生成后的图像会安静地出现在这里，并只保存在这台设备的浏览器中。</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
