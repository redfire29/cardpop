import type { CardProject, Locale } from '../types/card';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

/**
 * 內建高畫質宇宙夕陽背景 SVG（用於首次範例卡主圖，離線零外部請求）
 */
export function getDemoBackgroundDataUrl(): string {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 756 1056" width="756" height="1056">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#1E1445"/>
      <stop offset="38%" stop-color="#4B257A"/>
      <stop offset="68%" stop-color="#D94B7A"/>
      <stop offset="100%" stop-color="#FFB15E"/>
    </linearGradient>
    <radialGradient id="nebula1" cx="0.25" cy="0.28" r="0.55">
      <stop offset="0%" stop-color="#5DF2D6" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#5DF2D6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="nebula2" cx="0.78" cy="0.48" r="0.5">
      <stop offset="0%" stop-color="#FFD166" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#FF5D73" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="planet" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFE08A"/>
      <stop offset="55%" stop-color="#FF7B89"/>
      <stop offset="100%" stop-color="#7B3FE4"/>
    </linearGradient>
  </defs>
  <rect width="756" height="1056" fill="url(#sky)"/>
  <rect width="756" height="1056" fill="url(#nebula1)"/>
  <rect width="756" height="1056" fill="url(#nebula2)"/>
  <!-- 星光點點 -->
  <g fill="#FFFFFF" opacity="0.85">
    <circle cx="95" cy="110" r="3.5"/><circle cx="210" cy="75" r="2.2"/>
    <circle cx="630" cy="120" r="4"/><circle cx="515" cy="95" r="2.5"/>
    <circle cx="140" cy="240" r="2.8"/><circle cx="670" cy="270" r="3"/>
    <circle cx="88" cy="480" r="3.5"/><circle cx="685" cy="510" r="2.5"/>
    <circle cx="195" cy="640" r="2.5"/><circle cx="590" cy="610" r="3.2"/>
    <circle cx="420" cy="160" r="2.2"/><circle cx="310" cy="215" r="3"/>
  </g>
  <!-- 星芒十字 -->
  <g fill="#FFF9D6">
    <path d="M165 160 L170 176 L186 181 L170 186 L165 202 L160 186 L144 181 L160 176 Z"/>
    <path d="M605 190 L609 202 L621 206 L609 210 L605 222 L601 210 L589 206 L601 202 Z"/>
    <path d="M115 390 L118 400 L128 403 L118 406 L115 416 L112 406 L102 403 L112 400 Z"/>
  </g>
  <!-- 遠景行星與行星環 -->
  <circle cx="560" cy="255" r="102" fill="url(#planet)" opacity="0.92"/>
  <ellipse cx="560" cy="260" rx="175" ry="34" transform="rotate(-18 560 260)" fill="none" stroke="#FFF1C2" stroke-width="10" stroke-opacity="0.65"/>
  <!-- 夢幻雲海山稜 -->
  <path d="M0 780 Q180 680 370 760 T756 720 L756 1056 L0 1056 Z" fill="#2A1759" opacity="0.55"/>
  <path d="M0 855 Q240 770 480 845 T756 815 L756 1056 L0 1056 Z" fill="#180D36" opacity="0.72"/>
</svg>`;
  return svgToDataUrl(svg);
}

/**
 * 內建可愛去背太空柴犬前景 SVG（透明背景，用於展示雙圖層 3D 視差＋破框效果）
 */
export function getDemoForegroundDataUrl(): string {
  const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 756 1056" width="756" height="1056">
  <defs>
    <linearGradient id="fur" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#FFB85C"/>
      <stop offset="100%" stop-color="#E67A2E"/>
    </linearGradient>
    <linearGradient id="suit" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#FFFFFF"/>
      <stop offset="100%" stop-color="#D7E3F8"/>
    </linearGradient>
    <linearGradient id="visor" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#221D42"/>
      <stop offset="50%" stop-color="#562E91"/>
      <stop offset="100%" stop-color="#FF5D9E"/>
    </linearGradient>
  </defs>
  <!-- 漂浮泡泡與小星星 -->
  <g stroke="#1E1B2E" stroke-width="4">
    <circle cx="170" cy="340" r="18" fill="#5DF2D6" opacity="0.9"/>
    <circle cx="595" cy="395" r="14" fill="#FFD166" opacity="0.95"/>
  </g>
  <!-- 太空柴犬身體 -->
  <g transform="translate(378, 490)">
    <!-- 背包 -->
    <rect x="-155" y="10" width="310" height="190" rx="56" fill="#FF5D73" stroke="#1E1B2E" stroke-width="10"/>
    <!-- 太空服軀幹 -->
    <path d="M-125 45 C-125 -25 125 -25 125 45 L140 215 C140 250 -140 250 -140 215 Z" fill="url(#suit)" stroke="#1E1B2E" stroke-width="10"/>
    <!-- 胸口徽章 -->
    <rect x="-56" y="88" width="112" height="58" rx="18" fill="#FFD166" stroke="#1E1B2E" stroke-width="8"/>
    <circle cx="-22" cy="117" r="12" fill="#2EC4B6" stroke="#1E1B2E" stroke-width="5"/>
    <rect x="4" y="108" width="34" height="18" rx="6" fill="#FF5D73" stroke="#1E1B2E" stroke-width="5"/>
    <!-- 雙手揮手 -->
    <ellipse cx="-142" cy="70" rx="44" ry="30" transform="rotate(-32 -142 70)" fill="#FFFFFF" stroke="#1E1B2E" stroke-width="9"/>
    <ellipse cx="148" cy="52" rx="44" ry="30" transform="rotate(35 148 52)" fill="#FFFFFF" stroke="#1E1B2E" stroke-width="9"/>
    <!-- 脖子金屬環 -->
    <rect x="-105" y="-12" width="210" height="34" rx="17" fill="#9BB1D4" stroke="#1E1B2E" stroke-width="9"/>
    <!-- 耳朵 -->
    <path d="M-112 -145 L-145 -265 L-38 -198 Z" fill="url(#fur)" stroke="#1E1B2E" stroke-width="10" stroke-linejoin="round"/>
    <path d="M-104 -165 L-124 -235 L-56 -192 Z" fill="#FFE6C7"/>
    <path d="M112 -145 L145 -265 L38 -198 Z" fill="url(#fur)" stroke="#1E1B2E" stroke-width="10" stroke-linejoin="round"/>
    <path d="M104 -165 L124 -235 L56 -192 Z" fill="#FFE6C7"/>
    <!-- 圓潤大頭 -->
    <ellipse cx="0" cy="-102" rx="146" ry="118" fill="url(#fur)" stroke="#1E1B2E" stroke-width="10"/>
    <!-- 柴犬白臉頰 -->
    <path d="M-135 -84 C-95 -100 -42 -88 0 -62 C42 -88 95 -100 135 -84 C132 -18 75 16 0 16 C-75 16 -132 -18 -135 -84 Z" fill="#FFF7EB"/>
    <!-- 粉嫩腮紅 -->
    <ellipse cx="-82" cy="-54" rx="22" ry="12" fill="#FF8FA3" opacity="0.72"/>
    <ellipse cx="82" cy="-54" rx="22" ry="12" fill="#FF8FA3" opacity="0.72"/>
    <!-- 炫酷太陽眼鏡 -->
    <g>
      <rect x="-112" y="-138" width="96" height="58" rx="18" fill="url(#visor)" stroke="#1E1B2E" stroke-width="8"/>
      <rect x="16" y="-138" width="96" height="58" rx="18" fill="url(#visor)" stroke="#1E1B2E" stroke-width="8"/>
      <rect x="-18" y="-118" width="36" height="12" rx="6" fill="#1E1B2E"/>
      <path d="M-92 -124 L-52 -124 L-76 -92 Z" fill="#FFFFFF" opacity="0.38"/>
      <path d="M36 -124 L76 -124 L52 -92 Z" fill="#FFFFFF" opacity="0.38"/>
    </g>
    <!-- 鼻頭與微笑嘴 -->
    <ellipse cx="0" cy="-58" rx="16" ry="11" fill="#1E1B2E"/>
    <path d="M-24 -36 Q-12 -22 0 -36 Q12 -22 24 -36" fill="none" stroke="#1E1B2E" stroke-width="7" stroke-linecap="round"/>
  </g>
</svg>`;
  return svgToDataUrl(svg);
}

export function isBuiltInDemoFg(src: string | null): boolean {
  if (!src) return false;
  return (
    src === getDemoForegroundDataUrl() ||
    src.includes('%E5%A4%AA%E7%A9%BA%E6%9F%B4%E7%8A%AC') ||
    (src.startsWith('data:image/svg+xml') && src.includes('id%3D%22visor%22'))
  );
}

function makeId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `cp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createDemoCard(locale: Locale = 'zh-TW'): CardProject {
  const copy = {
    'zh-TW': {
      subTag: 'SAMPLE',
      name: '暮光星夜',
      statLabel: 'HP',
      statValue: '160',
      s1Name: '星塵掠影',
      s1Dmg: '80',
      s1Desc: '上傳你自己的照片即可替換背景，所有文字留空皆會自動隱藏。',
      flavor: '「在群星升起之前，替這一刻留下一點微光。」',
      illustrator: 'CardPop Studio · 2026',
    },
    en: {
      subTag: 'SAMPLE',
      name: 'Twilight Drift',
      statLabel: 'HP',
      statValue: '160',
      s1Name: 'Starlight Sweep',
      s1Dmg: '80',
      s1Desc: 'Upload your own photo anytime; leave any text blank to hide it cleanly.',
      flavor: '"Holding onto a quiet shimmer before the stars arrive."',
      illustrator: 'CardPop Studio · 2026',
    },
    ja: {
      subTag: 'SAMPLE',
      name: 'トワイライト',
      statLabel: 'HP',
      statValue: '160',
      s1Name: '星屑のきらめき',
      s1Dmg: '80',
      s1Desc: 'お気に入りの写真をアップロードして、自由にホロカードをデザインできます。',
      flavor: '「星が昇る前の、静かな余韻をカードに。」',
      illustrator: 'CardPop Studio · 2026',
    },
  }[locale];

  return {
    id: makeId(),
    updatedAt: Date.now(),
    layoutMode: 'full-art',
    foilType: 'cosmos',
    foilIntensity: 0.85,
    borderStyle: 'holo',
    themeId: 'psychic',
    customThemeColor: '#6E6A63',
    showTypeIcon: false,
    mainImage: getDemoBackgroundDataUrl(),
    mainTransform: { x: 0, y: 0, scale: 1 },
    fgImage: null,
    fgTransform: { x: 0, y: 0, scale: 1 },
    parallaxDepth: 0.65,
    popOut: true,
    holoOnForeground: false,
    subTag: copy.subTag,
    name: copy.name,
    statLabel: copy.statLabel,
    statValue: copy.statValue,
    skills: [
      {
        id: makeId(),
        name: copy.s1Name,
        damage: copy.s1Dmg,
        description: copy.s1Desc,
        energyCount: 1,
      },
    ],
    flavorText: copy.flavor,
    illustrator: copy.illustrator,
    textBackdrop: 'glass',
    stageBg: 'dark-glow',
    motionPreset: 'figure8',
  };
}

export function createBlankCard(): CardProject {
  return {
    id: makeId(),
    updatedAt: Date.now(),
    layoutMode: 'framed',
    foilType: 'diagonal',
    foilIntensity: 0.8,
    borderStyle: 'silver',
    themeId: 'water',
    customThemeColor: '#4EA8DE',
    showTypeIcon: false,
    mainImage: null,
    mainTransform: { x: 0, y: 0, scale: 1 },
    fgImage: null,
    fgTransform: { x: 0, y: 0, scale: 1 },
    parallaxDepth: 0.6,
    popOut: true,
    holoOnForeground: false,
    subTag: '',
    name: '',
    statLabel: 'HP',
    statValue: '',
    skills: [],
    flavorText: '',
    illustrator: '',
    textBackdrop: 'outline',
    stageBg: 'dark-glow',
    motionPreset: 'figure8',
  };
}

export interface CraftPreset {
  id: 'classicHolo' | 'sarTextured' | 'cosmosDream' | 'rainbowPrism' | 'goldPalace' | 'purePhoto';
  swatch: string;
  apply: (current: CardProject) => Partial<CardProject>;
}

export const CRAFT_PRESETS: CraftPreset[] = [
  {
    id: 'classicHolo',
    swatch: 'linear-gradient(135deg, #d7e3f8 0%, #68c5ff 50%, #e8f1ff 100%)',
    apply: () => ({
      layoutMode: 'framed',
      foilType: 'diagonal',
      foilIntensity: 0.85,
      borderStyle: 'silver',
      textBackdrop: 'outline',
    }),
  },
  {
    id: 'sarTextured',
    swatch: 'linear-gradient(135deg, #2d325a 0%, #9b89ff 50%, #ff7ea5 100%)',
    apply: () => ({
      layoutMode: 'full-art',
      foilType: 'textured',
      foilIntensity: 0.9,
      borderStyle: 'silver',
      textBackdrop: 'glass',
    }),
  },
  {
    id: 'cosmosDream',
    swatch: 'linear-gradient(135deg, #1b1847 0%, #4d3ca6 45%, #2ec4b6 100%)',
    apply: () => ({
      layoutMode: 'full-art',
      foilType: 'cosmos',
      foilIntensity: 0.92,
      borderStyle: 'holo',
      textBackdrop: 'glass',
    }),
  },
  {
    id: 'rainbowPrism',
    swatch: 'linear-gradient(135deg, #ff5d73 0%, #ffd166 35%, #2ec4b6 70%, #9b89ff 100%)',
    apply: () => ({
      layoutMode: 'full-art',
      foilType: 'rainbow',
      foilIntensity: 0.95,
      borderStyle: 'holo',
      textBackdrop: 'outline',
    }),
  },
  {
    id: 'goldPalace',
    swatch: 'linear-gradient(135deg, #ffd166 0%, #f59e0b 50%, #fff0a8 100%)',
    apply: () => ({
      layoutMode: 'full-art',
      foilType: 'gold',
      foilIntensity: 0.92,
      borderStyle: 'gold',
      textBackdrop: 'gradient',
    }),
  },
  {
    id: 'purePhoto',
    swatch: 'linear-gradient(135deg, #fffbf2 0%, #ffd8df 50%, #d4f4ef 100%)',
    apply: () => ({
      layoutMode: 'full-art',
      foilType: 'textured',
      foilIntensity: 0.68,
      borderStyle: 'none',
      subTag: '',
      name: '',
      statValue: '',
      skills: [],
      flavorText: '',
      illustrator: '',
      showTypeIcon: false,
    }),
  },
];
