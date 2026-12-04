import {
  drawThemeSymbol,
  resolveThemeColors,
  type BorderStyle,
  type CardProject,
  type CardSkill,
  type CardThemeDef,
  type ImageTransform,
} from '../types/card';

export const CARD_TEX_WIDTH = 756;
export const CARD_TEX_HEIGHT = 1056;

const OUTER_RADIUS = 38;
const BORDER_THICKNESS = 28;
const ART_FRAME = {
  x: 56,
  y: 120,
  w: CARD_TEX_WIDTH - 112, // 644
  h: 432,
  r: 14,
};

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapMultilineText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  const paragraphs = text.split(/\r?\n/);

  for (const para of paragraphs) {
    if (!para) {
      lines.push('');
      continue;
    }
    let current = '';
    for (const char of para) {
      const test = current + char;
      if (ctx.measureText(test).width > maxWidth && current.length > 0) {
        // 若斷行處剛好在英文單字中間，試著退回最後一個空白
        const lastSpace = current.lastIndexOf(' ');
        if (lastSpace > current.length * 0.45 && /[A-Za-z0-9]/.test(char)) {
          lines.push(current.slice(0, lastSpace));
          current = current.slice(lastSpace + 1) + char;
        } else {
          lines.push(current);
          current = char;
        }
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

export class CardTextureCompositor {
  public readonly baseCanvas: HTMLCanvasElement;
  public readonly fgCanvas: HTMLCanvasElement;
  public readonly uiCanvas: HTMLCanvasElement;

  private baseCtx: CanvasRenderingContext2D;
  private fgCtx: CanvasRenderingContext2D;
  private uiCtx: CanvasRenderingContext2D;

  private imageCache = new Map<string, HTMLImageElement>();
  private loadingPromises = new Map<string, Promise<HTMLImageElement | null>>();

  constructor() {
    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = CARD_TEX_WIDTH;
    this.baseCanvas.height = CARD_TEX_HEIGHT;

    this.fgCanvas = document.createElement('canvas');
    this.fgCanvas.width = CARD_TEX_WIDTH;
    this.fgCanvas.height = CARD_TEX_HEIGHT;

    this.uiCanvas = document.createElement('canvas');
    this.uiCanvas.width = CARD_TEX_WIDTH;
    this.uiCanvas.height = CARD_TEX_HEIGHT;

    const bCtx = this.baseCanvas.getContext('2d');
    const fCtx = this.fgCanvas.getContext('2d');
    const uCtx = this.uiCanvas.getContext('2d');
    if (!bCtx || !fCtx || !uCtx) {
      throw new Error('Failed to initialize 2D canvas contexts');
    }
    this.baseCtx = bCtx;
    this.fgCtx = fCtx;
    this.uiCtx = uCtx;
  }

  public async preloadImages(project: CardProject): Promise<void> {
    const tasks: Promise<unknown>[] = [];
    if (project.mainImage && !this.imageCache.has(project.mainImage)) {
      tasks.push(this.loadImage(project.mainImage));
    }
    if (project.fgImage && !this.imageCache.has(project.fgImage)) {
      tasks.push(this.loadImage(project.fgImage));
    }
    if (tasks.length > 0) {
      await Promise.all(tasks);
    }
  }

  private loadImage(src: string): Promise<HTMLImageElement | null> {
    const cached = this.imageCache.get(src);
    if (cached) return Promise.resolve(cached);

    const inflight = this.loadingPromises.get(src);
    if (inflight) return inflight;

    const promise = new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        // 控制記憶體，快取上限 12 張
        if (this.imageCache.size > 12) {
          const oldest = this.imageCache.keys().next().value;
          if (oldest) this.imageCache.delete(oldest);
        }
        this.imageCache.set(src, img);
        this.loadingPromises.delete(src);
        resolve(img);
      };
      img.onerror = () => {
        this.loadingPromises.delete(src);
        resolve(null);
      };
      img.src = src;
    });

    this.loadingPromises.set(src, promise);
    return promise;
  }

  public composeAll(project: CardProject): void {
    const colors = resolveThemeColors(project.themeId, project.customThemeColor);
    this.composeBase(project, colors);
    this.composeForeground(project);
    this.composeUI(project, colors);
  }

  private drawTransformedImage(
    ctx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    box: { x: number; y: number; w: number; h: number },
    transform: ImageTransform,
    mode: 'cover' | 'contain'
  ): void {
    const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
    const boxRatio = box.w / box.h;

    let drawW: number;
    let drawH: number;
    if (mode === 'cover') {
      if (imgRatio > boxRatio) {
        drawH = box.h;
        drawW = drawH * imgRatio;
      } else {
        drawW = box.w;
        drawH = drawW / imgRatio;
      }
    } else {
      if (imgRatio > boxRatio) {
        drawW = box.w;
        drawH = drawW / imgRatio;
      } else {
        drawH = box.h;
        drawW = drawH * imgRatio;
      }
    }

    drawW *= transform.scale;
    drawH *= transform.scale;

    const cx = box.x + box.w / 2 + transform.x * (box.w * 0.5);
    const cy = box.y + box.h / 2 + transform.y * (box.h * 0.5);

    ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  }

  private drawOuterBorder(
    ctx: CanvasRenderingContext2D,
    style: BorderStyle,
    fullArt: boolean
  ): void {
    if (style === 'none') return;

    const thickness = fullArt ? 18 : BORDER_THICKNESS;
    ctx.save();

    let grad: CanvasGradient;
    if (style === 'gold') {
      grad = ctx.createLinearGradient(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);
      grad.addColorStop(0, '#FFF1A8');
      grad.addColorStop(0.28, '#E6B422');
      grad.addColorStop(0.52, '#FFF7CC');
      grad.addColorStop(0.76, '#C98A12');
      grad.addColorStop(1, '#FFE680');
    } else if (style === 'holo') {
      grad = ctx.createLinearGradient(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);
      grad.addColorStop(0, '#7DF9FF');
      grad.addColorStop(0.25, '#FF85D1');
      grad.addColorStop(0.5, '#FFE875');
      grad.addColorStop(0.75, '#72FFAD');
      grad.addColorStop(1, '#8F9BFF');
    } else {
      // silver
      grad = ctx.createLinearGradient(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);
      grad.addColorStop(0, '#F5F7FA');
      grad.addColorStop(0.3, '#C4CDD8');
      grad.addColorStop(0.55, '#FFFFFF');
      grad.addColorStop(0.8, '#9AA6B5');
      grad.addColorStop(1, '#E3E8EF');
    }

    // 使用 even-odd 填充挖空中間卡面
    ctx.beginPath();
    ctx.rect(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);
    const innerX = thickness;
    const innerY = thickness;
    const innerW = CARD_TEX_WIDTH - thickness * 2;
    const innerH = CARD_TEX_HEIGHT - thickness * 2;
    const innerR = Math.max(10, OUTER_RADIUS - thickness * 0.5);

    ctx.moveTo(innerX + innerR, innerY);
    ctx.lineTo(innerX + innerW - innerR, innerY);
    ctx.quadraticCurveTo(innerX + innerW, innerY, innerX + innerW, innerY + innerR);
    ctx.lineTo(innerX + innerW, innerY + innerH - innerR);
    ctx.quadraticCurveTo(
      innerX + innerW,
      innerY + innerH,
      innerX + innerW - innerR,
      innerY + innerH
    );
    ctx.lineTo(innerX + innerR, innerY + innerH);
    ctx.quadraticCurveTo(innerX, innerY + innerH, innerX, innerY + innerH - innerR);
    ctx.lineTo(innerX, innerY + innerR);
    ctx.quadraticCurveTo(innerX, innerY, innerX + innerR, innerY);
    ctx.closePath();

    ctx.fillStyle = grad;
    ctx.fill('evenodd');

    // 內緣高光細線
    drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, innerR);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.stroke();

    ctx.restore();
  }

  private composeBase(project: CardProject, colors: CardThemeDef): void {
    const ctx = this.baseCtx;
    ctx.clearRect(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);

    const mainImg = project.mainImage
      ? this.imageCache.get(project.mainImage) ?? null
      : null;

    if (project.layoutMode === 'full-art') {
      // 全圖背景底色
      const bgGrad = ctx.createLinearGradient(0, 0, 0, CARD_TEX_HEIGHT);
      bgGrad.addColorStop(0, colors.gradientStart);
      bgGrad.addColorStop(1, colors.gradientEnd);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);

      if (mainImg) {
        this.drawTransformedImage(
          ctx,
          mainImg,
          { x: 0, y: 0, w: CARD_TEX_WIDTH, h: CARD_TEX_HEIGHT },
          project.mainTransform,
          'cover'
        );
      } else {
        this.drawEmptyPlaceholder(ctx, { x: 0, y: 0, w: CARD_TEX_WIDTH, h: CARD_TEX_HEIGHT }, colors);
      }

      this.drawOuterBorder(ctx, project.borderStyle, true);
      return;
    }

    // 經典半圖框模式 (framed)
    const bodyGrad = ctx.createLinearGradient(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);
    bodyGrad.addColorStop(0, colors.secondary);
    bodyGrad.addColorStop(0.5, colors.primary);
    bodyGrad.addColorStop(1, colors.gradientEnd);
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);

    // 細緻卡面幾何底紋
    ctx.save();
    ctx.globalAlpha = 0.09;
    ctx.fillStyle = '#FFFFFF';
    for (let y = 0; y < CARD_TEX_HEIGHT; y += 28) {
      for (let x = (y % 56 === 0 ? 0 : 14); x < CARD_TEX_WIDTH; x += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 卡身內部柔光面板
    ctx.save();
    drawRoundedRectPath(ctx, 42, 42, CARD_TEX_WIDTH - 84, CARD_TEX_HEIGHT - 84, 22);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    ctx.restore();

    // 上半部相框區域
    ctx.save();
    drawRoundedRectPath(ctx, ART_FRAME.x, ART_FRAME.y, ART_FRAME.w, ART_FRAME.h, ART_FRAME.r);
    ctx.clip();

    // 相框暗色底
    ctx.fillStyle = '#181429';
    ctx.fillRect(ART_FRAME.x, ART_FRAME.y, ART_FRAME.w, ART_FRAME.h);

    if (mainImg) {
      this.drawTransformedImage(ctx, mainImg, ART_FRAME, project.mainTransform, 'cover');
    } else {
      this.drawEmptyPlaceholder(ctx, ART_FRAME, colors);
    }
    ctx.restore();

    // 立體金屬內框
    ctx.save();
    drawRoundedRectPath(ctx, ART_FRAME.x, ART_FRAME.y, ART_FRAME.w, ART_FRAME.h, ART_FRAME.r);
    const frameMetal = ctx.createLinearGradient(
      ART_FRAME.x,
      ART_FRAME.y,
      ART_FRAME.x + ART_FRAME.w,
      ART_FRAME.y + ART_FRAME.h
    );
    frameMetal.addColorStop(0, '#FFFFFF');
    frameMetal.addColorStop(0.5, project.borderStyle === 'gold' ? '#F3C64F' : '#B7C4D6');
    frameMetal.addColorStop(1, '#4C566A');
    ctx.lineWidth = 8;
    ctx.strokeStyle = frameMetal;
    ctx.stroke();
    ctx.restore();

    this.drawOuterBorder(ctx, project.borderStyle, false);
  }

  private drawEmptyPlaceholder(
    ctx: CanvasRenderingContext2D,
    box: { x: number; y: number; w: number; h: number },
    colors: CardThemeDef
  ): void {
    ctx.save();
    const g = ctx.createLinearGradient(box.x, box.y, box.x + box.w, box.y + box.h);
    g.addColorStop(0, '#2B244D');
    g.addColorStop(1, colors.gradientEnd);
    ctx.fillStyle = g;
    ctx.fillRect(box.x, box.y, box.w, box.h);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 10]);
    ctx.strokeRect(box.x + 28, box.y + 28, box.w - 56, box.h - 56);

    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '700 30px "Plus Jakarta Sans", "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CardPop Photo', box.x + box.w / 2, box.y + box.h / 2);
    ctx.restore();
  }

  private composeForeground(project: CardProject): void {
    const ctx = this.fgCtx;
    ctx.clearRect(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);

    if (!project.fgImage) return;
    const fgImg = this.imageCache.get(project.fgImage);
    if (!fgImg) return;

    ctx.save();
    // 若非破框且為經典半圖框，裁切在相框內部形成景深盒
    if (!project.popOut && project.layoutMode === 'framed') {
      drawRoundedRectPath(ctx, ART_FRAME.x, ART_FRAME.y, ART_FRAME.w, ART_FRAME.h, ART_FRAME.r);
      ctx.clip();
    }

    const box =
      project.layoutMode === 'framed' && !project.popOut
        ? ART_FRAME
        : { x: 0, y: 0, w: CARD_TEX_WIDTH, h: CARD_TEX_HEIGHT };

    this.drawTransformedImage(ctx, fgImg, box, project.fgTransform, 'contain');
    ctx.restore();
  }

  private composeUI(project: CardProject, colors: CardThemeDef): void {
    const ctx = this.uiCtx;
    ctx.clearRect(0, 0, CARD_TEX_WIDTH, CARD_TEX_HEIGHT);

    const isFullArt = project.layoutMode === 'full-art';
    const hasSubTag = project.subTag.trim().length > 0;
    const hasName = project.name.trim().length > 0;
    const hasStat = project.statValue.trim().length > 0;
    const activeSkills = project.skills.filter(
      (s) => s.name.trim() || s.description.trim() || s.damage.trim()
    );
    const hasFlavor = project.flavorText.trim().length > 0;
    const hasIllustrator = project.illustrator.trim().length > 0;

    // 計算文字色彩與底襯策略
    const useLightText = isFullArt || !colors.textDark;
    const mainTextColor = useLightText ? '#FFFFFF' : '#1E1B2E';
    const strokeColor = useLightText ? 'rgba(18, 14, 34, 0.88)' : 'rgba(255, 255, 255, 0.85)';

    // 若全圖模式且選用漸層暗底，在底部與頂部加柔順暗底提升對比
    const hasBottomBlock = activeSkills.length > 0 || hasFlavor || hasIllustrator;
    const hasHeaderBlock = hasSubTag || hasName || hasStat || project.showTypeIcon;

    if (isFullArt && project.textBackdrop === 'gradient') {
      if (hasHeaderBlock) {
        const topGrad = ctx.createLinearGradient(0, 0, 0, 175);
        topGrad.addColorStop(0, 'rgba(16, 13, 30, 0.72)');
        topGrad.addColorStop(1, 'rgba(16, 13, 30, 0)');
        ctx.fillStyle = topGrad;
        ctx.fillRect(0, 0, CARD_TEX_WIDTH, 175);
      }
      if (hasBottomBlock) {
        const bottomGrad = ctx.createLinearGradient(0, CARD_TEX_HEIGHT - 480, 0, CARD_TEX_HEIGHT);
        bottomGrad.addColorStop(0, 'rgba(14, 11, 28, 0)');
        bottomGrad.addColorStop(0.35, 'rgba(14, 11, 28, 0.62)');
        bottomGrad.addColorStop(1, 'rgba(14, 11, 28, 0.88)');
        ctx.fillStyle = bottomGrad;
        ctx.fillRect(0, CARD_TEX_HEIGHT - 480, CARD_TEX_WIDTH, 480);
      }
    }

    // 1. 繪製頂部列（僅在有任一頂部元素時）
    if (hasHeaderBlock) {
      const headerY = isFullArt ? 52 : 54;
      let leftCursorX = 56;

      if (isFullArt && project.textBackdrop === 'glass' && (hasSubTag || hasName || hasStat)) {
        ctx.save();
        drawRoundedRectPath(ctx, 40, headerY - 8, CARD_TEX_WIDTH - 80, 62, 18);
        ctx.fillStyle = 'rgba(18, 15, 34, 0.56)';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.stroke();
        ctx.restore();
      }

      // 左上副標膠囊
      if (hasSubTag) {
        ctx.save();
        ctx.font = '700 20px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
        const tagText = project.subTag.trim();
        const tagW = Math.min(180, ctx.measureText(tagText).width + 26);
        drawRoundedRectPath(ctx, leftCursorX, headerY + 6, tagW, 34, 17);
        ctx.fillStyle = colors.accent;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#1E1B2E';
        ctx.stroke();

        ctx.fillStyle = '#1E1B2E';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tagText, leftCursorX + tagW / 2, headerY + 23, tagW - 14);
        leftCursorX += tagW + 14;
        ctx.restore();
      }

      // 右側屬性圖示與數值
      let rightCursorX = CARD_TEX_WIDTH - 56;
      if (project.showTypeIcon) {
        drawThemeSymbol(ctx, project.themeId, rightCursorX - 20, headerY + 23, 22, colors);
        rightCursorX -= 54;
      }

      if (hasStat) {
        ctx.save();
        ctx.textAlign = 'right';
        ctx.textBaseline = 'alphabetic';

        const valText = project.statValue.trim();
        ctx.font = '800 40px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
        const valW = ctx.measureText(valText).width;

        this.drawStyledText(
          ctx,
          valText,
          rightCursorX,
          headerY + 35,
          mainTextColor,
          strokeColor,
          isFullArt && project.textBackdrop === 'outline' ? 6 : 3
        );

        if (project.statLabel.trim()) {
          ctx.font = '700 20px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
          this.drawStyledText(
            ctx,
            project.statLabel.trim(),
            rightCursorX - valW - 5,
            headerY + 35,
            mainTextColor,
            strokeColor,
            isFullArt && project.textBackdrop === 'outline' ? 4 : 2
          );
          rightCursorX -= valW + ctx.measureText(project.statLabel.trim()).width + 18;
        } else {
          rightCursorX -= valW + 14;
        }
        ctx.restore();
      }

      // 卡片名稱
      if (hasName) {
        ctx.save();
        const maxTitleW = Math.max(120, rightCursorX - leftCursorX - 10);
        ctx.font = '800 38px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
        this.drawStyledText(
          ctx,
          project.name.trim(),
          leftCursorX,
          headerY + 35,
          mainTextColor,
          strokeColor,
          isFullArt && project.textBackdrop === 'outline' ? 6 : 3,
          maxTitleW
        );
        ctx.restore();
      }
    }

    // 2. 由底部向上計算署名、引言與技能欄排版
    let bottomCursorY = CARD_TEX_HEIGHT - (isFullArt ? 38 : 46);

    if (hasIllustrator) {
      ctx.save();
      ctx.font = '600 18px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'alphabetic';
      this.drawStyledText(
        ctx,
        project.illustrator.trim(),
        CARD_TEX_WIDTH - 56,
        bottomCursorY,
        isFullArt ? 'rgba(255,255,255,0.88)' : mainTextColor,
        strokeColor,
        isFullArt ? 4 : 0
      );
      ctx.restore();
      bottomCursorY -= 26;
    }

    if (hasFlavor) {
      ctx.save();
      ctx.font = 'italic 500 19px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
      const flavorLines = wrapMultilineText(ctx, project.flavorText.trim(), CARD_TEX_WIDTH - 140).slice(0, 2);
      const boxH = flavorLines.length * 25 + 16;
      const boxY = bottomCursorY - boxH;

      drawRoundedRectPath(ctx, 56, boxY, CARD_TEX_WIDTH - 112, boxH, 10);
      ctx.fillStyle = isFullArt
        ? 'rgba(18, 14, 34, 0.52)'
        : 'rgba(255, 255, 255, 0.25)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isFullArt
        ? 'rgba(255,255,255,0.22)'
        : 'rgba(30,27,46,0.2)';
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      flavorLines.forEach((line, idx) => {
        this.drawStyledText(
          ctx,
          line,
          72,
          boxY + 8 + idx * 25,
          isFullArt ? '#F7F5FF' : '#1E1B2E',
          strokeColor,
          isFullArt && project.textBackdrop === 'outline' ? 3 : 0
        );
      });
      ctx.restore();
      bottomCursorY = boxY - 16;
    }

    // 3. 技能／效果文字欄（0～3 筆，留空自動隱藏）
    if (activeSkills.length > 0) {
      this.drawSkillsSection(
        ctx,
        activeSkills,
        bottomCursorY,
        isFullArt,
        project.textBackdrop,
        colors,
        mainTextColor,
        strokeColor
      );
    }
  }

  private drawSkillsSection(
    ctx: CanvasRenderingContext2D,
    skills: CardSkill[],
    bottomY: number,
    isFullArt: boolean,
    backdrop: CardProject['textBackdrop'],
    colors: CardThemeDef,
    mainTextColor: string,
    strokeColor: string
  ): void {
    const paddingX = 58;
    const contentW = CARD_TEX_WIDTH - paddingX * 2;
    const minTopY = isFullArt ? 545 : 574;

    // 預先計算每個技能需要的高度
    const layouts = skills.map((skill) => {
      ctx.font = '500 22px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
      const descLines = skill.description.trim()
        ? wrapMultilineText(ctx, skill.description.trim(), contentW - 12).slice(0, 3)
        : [];
      const hasTitle = skill.name.trim().length > 0 || skill.damage.trim().length > 0 || skill.energyCount > 0;
      const titleH = hasTitle ? 40 : 0;
      const descH = descLines.length * 29;
      const blockH = titleH + descH + 16;
      return { skill, descLines, hasTitle, titleH, blockH };
    });

    const totalH = layouts.reduce((acc, item) => acc + item.blockH, 0) + (layouts.length - 1) * 10 + 18;
    const topY = Math.max(minTopY, bottomY - totalH);

    // 若是全圖＋毛玻璃或半圖框底板，繪製統一技能底框
    if (isFullArt && backdrop === 'glass') {
      ctx.save();
      drawRoundedRectPath(ctx, 42, topY - 12, CARD_TEX_WIDTH - 84, bottomY - topY + 14, 20);
      ctx.fillStyle = 'rgba(18, 15, 34, 0.58)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.stroke();
      ctx.restore();
    } else if (!isFullArt) {
      ctx.save();
      drawRoundedRectPath(ctx, 48, topY - 10, CARD_TEX_WIDTH - 96, bottomY - topY + 12, 16);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.fill();
      ctx.restore();
    }

    let cursorY = topY;
    for (let i = 0; i < layouts.length; i++) {
      const item = layouts[i];
      const { skill, descLines, hasTitle } = item;

      if (i > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(paddingX, cursorY - 6);
        ctx.lineTo(CARD_TEX_WIDTH - paddingX, cursorY - 6);
        ctx.strokeStyle = isFullArt ? 'rgba(255,255,255,0.24)' : 'rgba(30,27,46,0.18)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      if (hasTitle) {
        let nameX = paddingX;
        // 繪製能量圓點
        const dotCount = Math.max(0, Math.min(4, skill.energyCount));
        for (let d = 0; d < dotCount; d++) {
          drawThemeSymbol(ctx, colors.id, nameX + 14, cursorY + 18, 13, colors);
          nameX += 32;
        }
        if (dotCount > 0) nameX += 6;

        // 右側傷害數值
        let dmgW = 0;
        if (skill.damage.trim()) {
          ctx.save();
          ctx.font = '800 32px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'top';
          dmgW = ctx.measureText(skill.damage.trim()).width + 16;
          this.drawStyledText(
            ctx,
            skill.damage.trim(),
            CARD_TEX_WIDTH - paddingX,
            cursorY + 2,
            mainTextColor,
            strokeColor,
            isFullArt && backdrop === 'outline' ? 5 : 2
          );
          ctx.restore();
        }

        // 招式名稱
        if (skill.name.trim()) {
          ctx.save();
          ctx.font = '800 28px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          const maxSkillNameW = Math.max(100, CARD_TEX_WIDTH - paddingX - nameX - dmgW);
          this.drawStyledText(
            ctx,
            skill.name.trim(),
            nameX,
            cursorY + 3,
            mainTextColor,
            strokeColor,
            isFullArt && backdrop === 'outline' ? 5 : 2,
            maxSkillNameW
          );
          ctx.restore();
        }
      }

      if (descLines.length > 0) {
        const descStartY = cursorY + item.titleH;
        ctx.save();
        ctx.font = '500 22px "Plus Jakarta Sans", "Noto Sans TC", "Noto Sans JP", sans-serif';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        descLines.forEach((line, lineIdx) => {
          this.drawStyledText(
            ctx,
            line,
            paddingX + 4,
            descStartY + lineIdx * 29,
            isFullArt ? '#F8F7FF' : mainTextColor,
            strokeColor,
            isFullArt && backdrop === 'outline' ? 4 : 0
          );
        });
        ctx.restore();
      }

      cursorY += item.blockH + 10;
    }
  }

  private drawStyledText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    fillColor: string,
    strokeColor: string,
    strokeWidth: number,
    maxWidth?: number
  ): void {
    if (strokeWidth > 0) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = strokeColor;
      ctx.strokeText(text, x, y, maxWidth);
      ctx.restore();
    }
    ctx.fillStyle = fillColor;
    ctx.fillText(text, x, y, maxWidth);
  }
}
