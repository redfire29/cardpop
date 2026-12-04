export type LayoutMode = 'framed' | 'full-art';

export type FoilType =
  | 'matte'
  | 'diagonal'
  | 'textured'
  | 'cosmos'
  | 'rainbow'
  | 'gold';

export type BorderStyle = 'silver' | 'gold' | 'holo' | 'none';

export type ThemeId =
  | 'fire'
  | 'water'
  | 'grass'
  | 'electric'
  | 'psychic'
  | 'dark'
  | 'steel'
  | 'fairy'
  | 'custom';

export type TextBackdrop = 'outline' | 'glass' | 'gradient';

export type StageBg =
  | 'dark-glow'
  | 'theme-gradient'
  | 'solid-dark'
  | 'solid-light'
  | 'transparent';

export type MotionPreset = 'figure8' | 'sweep' | 'float';

export type Locale = 'zh-TW' | 'en' | 'ja';

export interface ImageTransform {
  x: number; // -1 to 1 normalized offset
  y: number; // -1 to 1 normalized offset
  scale: number; // 0.3 to 3.0
}

export interface CardSkill {
  id: string;
  name: string;
  damage: string;
  description: string;
  energyCount: number; // 0 to 4
}

export interface CardProject {
  id: string;
  updatedAt: number;
  layoutMode: LayoutMode;
  foilType: FoilType;
  foilIntensity: number; // 0 to 1
  borderStyle: BorderStyle;
  themeId: ThemeId;
  customThemeColor: string;
  showTypeIcon: boolean;

  // Photo layers
  mainImage: string | null;
  mainTransform: ImageTransform;
  fgImage: string | null;
  fgTransform: ImageTransform;
  parallaxDepth: number; // 0 to 1
  popOut: boolean;
  holoOnForeground: boolean;

  // Text blocks (all optional - empty means hidden)
  subTag: string;
  name: string;
  statLabel: string;
  statValue: string;
  skills: CardSkill[];
  flavorText: string;
  illustrator: string;
  textBackdrop: TextBackdrop;

  // Export & Stage preferences
  stageBg: StageBg;
  motionPreset: MotionPreset;
}

export interface CardThemeDef {
  id: ThemeId;
  primary: string;
  secondary: string;
  accent: string;
  gradientStart: string;
  gradientEnd: string;
  textDark: boolean;
}

export const CARD_THEMES: Record<Exclude<ThemeId, 'custom'>, CardThemeDef> = {
  fire: {
    id: 'fire',
    primary: '#F96B3B',
    secondary: '#FFB26B',
    accent: '#FFE29A',
    gradientStart: '#FF7E47',
    gradientEnd: '#D93B2B',
    textDark: false,
  },
  water: {
    id: 'water',
    primary: '#35A7FF',
    secondary: '#7CD4FD',
    accent: '#DDF5FF',
    gradientStart: '#4CC3FF',
    gradientEnd: '#1E6FD9',
    textDark: false,
  },
  grass: {
    id: 'grass',
    primary: '#3CC47C',
    secondary: '#8BE5A8',
    accent: '#E2FCE9',
    gradientStart: '#4DD688',
    gradientEnd: '#1F9456',
    textDark: false,
  },
  electric: {
    id: 'electric',
    primary: '#F7C927',
    secondary: '#FFE770',
    accent: '#FFF6C2',
    gradientStart: '#FFE047',
    gradientEnd: '#E59F10',
    textDark: true,
  },
  psychic: {
    id: 'psychic',
    primary: '#A855F7',
    secondary: '#D8A3FF',
    accent: '#F5E5FF',
    gradientStart: '#B96BFF',
    gradientEnd: '#7126C2',
    textDark: false,
  },
  dark: {
    id: 'dark',
    primary: '#2A3B4C',
    secondary: '#4B6378',
    accent: '#97B0C4',
    gradientStart: '#3D5266',
    gradientEnd: '#16202A',
    textDark: false,
  },
  steel: {
    id: 'steel',
    primary: '#8B9BB4',
    secondary: '#C0CDDF',
    accent: '#EFF4FA',
    gradientStart: '#B0BFD4',
    gradientEnd: '#5D6E87',
    textDark: true,
  },
  fairy: {
    id: 'fairy',
    primary: '#FF6B9E',
    secondary: '#FFA8C8',
    accent: '#FFE5EF',
    gradientStart: '#FF85B3',
    gradientEnd: '#D93B79',
    textDark: false,
  },
};

export function resolveThemeColors(
  themeId: ThemeId,
  customColor: string
): CardThemeDef {
  if (themeId !== 'custom') {
    return CARD_THEMES[themeId];
  }
  const hex = /^#[0-9A-Fa-f]{6}$/.test(customColor) ? customColor : '#FF5D73';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

  const mix = (c: number, target: number, t: number) =>
    Math.round(c + (target - c) * t)
      .toString(16)
      .padStart(2, '0');

  const lighter = `#${mix(r, 255, 0.38)}${mix(g, 255, 0.38)}${mix(b, 255, 0.38)}`;
  const darker = `#${mix(r, 15, 0.35)}${mix(g, 15, 0.35)}${mix(b, 25, 0.35)}`;
  const accent = `#${mix(r, 255, 0.72)}${mix(g, 255, 0.72)}${mix(b, 255, 0.72)}`;

  return {
    id: 'custom',
    primary: hex,
    secondary: lighter,
    accent,
    gradientStart: lighter,
    gradientEnd: darker,
    textDark: luminance > 0.68,
  };
}

/**
 * 在 Canvas 上繪製主題屬性向量圖示（零外部圖片依賴）
 */
export function drawThemeSymbol(
  ctx: CanvasRenderingContext2D,
  themeId: ThemeId,
  cx: number,
  cy: number,
  radius: number,
  colors: CardThemeDef
): void {
  ctx.save();

  // 外圓底座
  const grad = ctx.createRadialGradient(
    cx - radius * 0.3,
    cy - radius * 0.3,
    radius * 0.1,
    cx,
    cy,
    radius
  );
  grad.addColorStop(0, colors.secondary);
  grad.addColorStop(1, colors.gradientEnd);

  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, radius * 0.12);
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.stroke();

  // 內符號
  ctx.fillStyle = colors.textDark ? '#1E1B2E' : '#FFFFFF';
  ctx.beginPath();
  const r = radius * 0.54;

  switch (themeId) {
    case 'fire': {
      ctx.moveTo(cx, cy - r * 1.05);
      ctx.bezierCurveTo(
        cx + r * 0.9,
        cy - r * 0.2,
        cx + r * 0.85,
        cy + r * 0.9,
        cx,
        cy + r * 0.95
      );
      ctx.bezierCurveTo(
        cx - r * 0.85,
        cy + r * 0.9,
        cx - r * 0.9,
        cy - r * 0.2,
        cx,
        cy - r * 1.05
      );
      break;
    }
    case 'water': {
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r * 0.95, cy + r * 0.25, cx, cy + r * 0.95);
      ctx.quadraticCurveTo(cx - r * 0.95, cy + r * 0.25, cx, cy - r);
      break;
    }
    case 'grass': {
      ctx.moveTo(cx + r * 0.75, cy - r * 0.75);
      ctx.quadraticCurveTo(cx - r * 0.9, cy - r * 0.5, cx - r * 0.65, cy + r * 0.7);
      ctx.quadraticCurveTo(cx + r * 0.7, cy + r * 0.85, cx + r * 0.75, cy - r * 0.75);
      break;
    }
    case 'electric': {
      ctx.moveTo(cx + r * 0.2, cy - r);
      ctx.lineTo(cx - r * 0.6, cy + r * 0.1);
      ctx.lineTo(cx + r * 0.05, cy + r * 0.1);
      ctx.lineTo(cx - r * 0.2, cy + r);
      ctx.lineTo(cx + r * 0.65, cy - r * 0.12);
      ctx.lineTo(cx, cy - r * 0.12);
      ctx.closePath();
      break;
    }
    case 'psychic': {
      ctx.ellipse(cx, cy, r * 0.95, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = colors.primary;
      ctx.arc(cx, cy, r * 0.3, 0, Math.PI * 2);
      break;
    }
    case 'dark': {
      ctx.arc(cx - r * 0.1, cy, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.fillStyle = colors.gradientEnd;
      ctx.arc(cx + r * 0.3, cy - r * 0.15, r * 0.68, 0, Math.PI * 2);
      break;
    }
    case 'steel': {
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + Math.cos(angle) * r * 0.88;
        const py = cy + Math.sin(angle) * r * 0.88;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'fairy':
    case 'custom':
    default: {
      // 四芒星閃耀符號
      ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx, cy, cx + r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy + r);
      ctx.quadraticCurveTo(cx, cy, cx - r, cy);
      ctx.quadraticCurveTo(cx, cy, cx, cy - r);
      break;
    }
  }

  ctx.fill();
  ctx.restore();
}
