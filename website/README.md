# Jumpcode 官网

使用 Node.js 24，在本目录运行以下命令。

```sh
npm ci
npm run dev
```

访问 http://localhost:4321/jumpcode/ 。运行 `npm run build` 生成静态站点并检查站内链接和章节锚点，使用 `npm run preview` 预览构建结果。

## 内容维护

- 根入口优先使用手动选择的语言（localStorage 中的 jumpcode.language），其次使用浏览器首选语言。中文进入 `/jumpcode/zh/`，其他语言进入 `/jumpcode/en/`。明确语言的链接始终按路径展示。旧中文文档链接会转到对应中文页面。双语首页共用 `src/pages/[locale].astro`。
- 安装步骤、命令和下载版本取自根目录的两份 README。发版时同步更新两种语言，并在 `docs/releases/` 保留对应版本的双语说明。发布前确认 GitHub Release 已提供两个压缩包和 SHA256SUMS。
- `npm run dev` 和 `npm run build` 启动时会将使用、架构、开发和版本文档转换到 `src/content/docs/`。修改原文后重启开发服务器，避免编辑生成文件。架构页提供简要连接流程和 GitHub 原图链接。

## 发布

首次部署时，在 GitHub 仓库 Settings → Pages → Build and deployment 中选择 GitHub Actions。将改动合并到 main，或在 Actions 中手动运行 Website。拉取请求只构建和检查，main 发布 `website/dist/`。默认地址为 https://pi12138.github.io/jumpcode/ 。仓库根目录的 dist 用于 Go 发布包，与官网独立。

## 更新工作流对比动画

`public/workflow-{zh,en}.{png,mp4}` 是已经生成的封面和视频。日常构建无需视频依赖。修改 `video/render.cjs` 后，可在本目录用 Node 24 和支持 libx264 的 FFmpeg 重新生成。将 Open Sans 和 Noto Sans SC 的字体文件按脚本开头的相对路径放在 FONT_DIR 下。

```sh
tools=$(mktemp -d)
npm install --prefix "$tools" @napi-rs/canvas@1.2.1
export NODE_PATH="$tools/node_modules"
export FONT_DIR=/path/to/fonts
node video/render.cjs zh
node video/render.cjs en
npm run build
```

视频时长或示例命令变化时，同步更新首页的链接文字和图注。
