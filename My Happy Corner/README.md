# Warm Private Corner 暖心私隅

一款通用、轻量、可复用的休闲个人站点模板。它使用 Next.js 14 App Router、Tailwind CSS 和 TypeScript 构建，适合部署到 Vercel 免费环境。

## 功能

- 可编辑头像、昵称、个人短句、社交链接。
- 本地访客计数，刷新后自动累加。
- 文本大小写、标题化、首尾整理、空行清理与复制。
- HEX 与 RGB 色值互转。
- 可编辑随心语录池，随机展示。
- GPT AI 生图面板，支持描述、风格、尺寸、质量选择、页面内预览与本地下载。
- 浅色/暗色柔和模式切换。
- 所有个人内容、语录、访客计数、生成图片记录都保存在浏览器 LocalStorage。

## 隐私说明

个人站点内容默认只保存在当前浏览器的 LocalStorage，不上传到数据库或第三方存储。

生图功能会把你输入的图像描述发送到本项目的服务端 API Route，再由服务端调用 OpenAI Images API。项目不会保存请求或生成结果；图片返回浏览器后仅本地留存。

## 本地启动

如果当前电脑已经安装 Node.js 和 npm，运行：

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。

如果当前环境没有 npm，也可以用零依赖预览服务先打开页面：

```bash
node local-preview-server.mjs
```

打开 `http://127.0.0.1:8080`。这个预览服务同样支持 `/api/generate-image`，但仍需要 `OPENAI_API_KEY`。

Windows 环境也可以双击或运行：

```bash
start-preview.cmd
```

在 Codex 当前环境中，推荐使用：

```powershell
powershell -ExecutionPolicy Bypass -File .\start-preview.ps1
```

然后打开 `http://127.0.0.1:9100`。

如需使用 GPT 生图，请创建 `.env.local`：

```bash
OPENAI_API_KEY=你的 OpenAI API Key
```

如当前账号暂不支持默认模型，也可以额外指定：

```bash
OPENAI_IMAGE_MODEL=gpt-image-1
```

然后重启开发服务器。

## 常用修改位置

- 页面结构与交互：`src/app/page.tsx`
- 生图接口：`src/app/api/generate-image/route.ts`
- 颜色、磨砂、暗色模式、动画：`src/app/globals.css`
- Tailwind 扩展色板：`tailwind.config.ts`
- 页面标题与描述：`src/app/layout.tsx`

LocalStorage key：

- `wpc.profile`
- `wpc.theme`
- `wpc.visitCount`
- `wpc.quotes`
- `wpc.generatedImages`

## Vercel 免费部署流程

1. 在 GitHub 创建一个新仓库。
2. 将本项目代码推送到仓库。
3. 登录 [Vercel](https://vercel.com)，选择 Add New Project。
4. 导入刚才的 GitHub 仓库。
5. Framework Preset 选择 Next.js，其他构建配置可保持默认。
6. 在 Environment Variables 添加：

```bash
OPENAI_API_KEY=你的 OpenAI API Key
```

可选：如果需要切换图像模型，添加 `OPENAI_IMAGE_MODEL`。

7. 点击 Deploy，等待构建完成。

部署后，首页和本地工具可直接使用；GPT 生图依赖有效的 OpenAI API Key 和账户额度。

## 构建检查

```bash
npm run lint
npm run build
```

本项目不使用数据库、登录、云存储或外部 UI 组件库，方便任意用户复制后改成自己的私密角落。
