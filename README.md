# CardPop — 純前端 3D 閃卡製作所

**CardPop** 是一款零後端、可部署於 GitHub Pages 的 3D 集換式閃卡製作網站。使用者只需上傳照片、自由搭配卡面構圖與閃卡工藝、填寫選填效果文字，即可在瀏覽器即時 3D 互動預覽，並一鍵匯出 **MP4 循環短片、GIF 動圖與高畫質 PNG** 分享至各大社群平台。

- **線上體驗（GitHub Pages）**：https://redfire29.github.io/cardpop/
- **原始碼儲存庫**：https://github.com/redfire29/cardpop

---

## 核心特色

- **純前端零後端・隱私安全**
  - 所有照片處理、3D 著色器渲染、影片與 GIF 編碼皆在瀏覽器本機完成，不上傳至任何伺服器。
  - 自動透過 `IndexedDB` 暫存目前編輯草稿，並內建「本機我的卡冊」與 `.cardpop.json` 專案備份匯出／匯入。
- **自由卡面構圖與雙圖層 3D 視差**
  - 支援 **經典半圖框（Classic Framed）** 與 **全圖滿版（Full Art）** 自由切換，內建拖曳定位與縮放。
  - 選配「前景去背圖層（透明 PNG）」，可獨立調整前景視差深度與「破框浮出」效果，轉動卡片時呈現立體前後景層次。
- **6 種 WebGL GLSL 閃卡工藝**
  - **霧面緞光**、**斜紋雷射**、**SAR 精雕細紋壓紋**（數學微浮雕法線）、**星塵閃粉**、**彩虹炫彩**、**24K 鎏金**。
  - 可調整光澤強度、邊框材質（霧銀／香檳金／全息雷射／無邊框）、前景反光獨立開關與 8 種主題色票＋自訂色。
- **全選填卡面文字積木**
  - 卡名、左上副標、右上數值、0～3 組技能欄（能量點數、招式名、數值、多行說明）、底部引言與創作者署名皆為選填，**留空即自動隱藏**不佔版面。
  - 全圖模式提供白字描邊、毛玻璃底襯、漸層暗底三種可讀性選項。
- **SNS 成品匯出三合一**
  - **MP4 循環短片（推薦）**：`720×960` 30fps 全彩無縫循環（優先使用 WebCodecs + `mp4-muxer`，不支援時自動降級 `MediaRecorder`），適合 IG、Threads、X、LINE、Discord。
  - **GIF 動圖**：支援 `480×640` / `600×800` / `720×960` 三段解析度與 **Atkinson 誤差擴散抖色**，有效減輕 256 色階梯色塊。
  - **高畫質靜態 PNG**：`1080×1440` 清晰輸出，支援透明去背舞台背景。
  - 支援多種正面循環運鏡預設（8 字形搖擺、水平掃光、呼吸懸浮）與行動裝置原生分享（Web Share API）＋ 體感陀螺儀轉卡。
- **溫潤日系極簡工作台 & 三語系介面**
  - 支援 **繁體中文／English／日本語** 即時切換。

---

## 技術棧

- **框架**：[Astro](https://astro.build/)（靜態輸出）＋ [Vue 3](https://vuejs.org/)（`@astrojs/vue` Islands + `<script setup>` Composition API）
- **樣式**：[Tailwind CSS 4](https://tailwindcss.com/)（CSS-first `@import "tailwindcss";` + `@theme`）
- **3D 與渲染引擎**：[Three.js](https://threejs.org/) ＋ 自訂 GLSL Fragment Shader ＋ Canvas 2D 合成器
- **前端編碼與儲存**：`mp4-muxer`（搭配瀏覽器 WebCodecs）、`gifenc`（搭配自訂 Atkinson 抖色）、`idb`（IndexedDB 封裝）
- **圖示與語言**：TypeScript、`lucide-vue-next`

---

## 專案結構

```text
src/
├── components/          # Vue 3 互動工作台元件（3D 舞台、圖層、工藝、文字、匯出、卡冊抽屜）
├── composables/         # 三語系 i18n 狀態管理
├── data/                # 預設範例卡與一鍵風格範本
├── engine/
│   ├── shaders/         # GLSL 閃卡光澤著色器（6 種工藝與圓角裁切）
│   ├── CardSceneEngine.ts       # Three.js 3D 場景、視差與逐幀匯出渲染
│   ├── CardTextureCompositor.ts # 2D 卡面圖層與自動收合文字排版合成器
│   └── exporters.ts             # PNG / MP4 / GIF 前端匯出與抖色編碼器
├── i18n/                # 繁體中文 / English / 日本語翻譯字典
├── layouts/             # Astro 全域頁面骨架與字體載入
├── pages/               # 靜態首頁入口
├── storage/             # IndexedDB 草稿、卡冊管理與 JSON 備份讀寫
├── styles/              # Tailwind CSS 4 CSS-first 主題設定
└── types/               # TypeScript 型別定義與主題色表
```

---

## 本地開發與指令

需求環境：Node.js 22+ 與 `pnpm`

```bash
# 1. 安裝相依套件
pnpm install

# 2. 啟動本地開發伺服器（預設 http://localhost:4321）
pnpm run dev

# 3. 執行 Astro 與 Vue TypeScript 型別檢查
pnpm run check

# 4. 建置靜態網站至 dist/
pnpm run build

# 5. 本地預覽建置結果
pnpm run preview
```

---

## GitHub Pages 自動部署

專案已內建 [.github/workflows/deploy.yml](.github/workflows/deploy.yml) 與對應的 `base: '/cardpop'` 設定（[astro.config.mjs](astro.config.mjs)）：

1. 在 GitHub 儲存庫的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
2. 每次推送程式碼到 `main` 分支時，GitHub Actions 會自動執行 `pnpm install --frozen-lockfile`、`pnpm run build` 並發布至 GitHub Pages。
