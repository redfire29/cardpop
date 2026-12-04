import { GIFEncoder, applyPalette, quantize } from 'gifenc';
import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type { MotionPreset, StageBg } from '../types/card';
import type { CardSceneEngine } from './CardSceneEngine';

export interface ExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  isFallbackWebm?: boolean;
}

export interface ExportCallbacks {
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw new DOMException('Export aborted', 'AbortError');
  }
}

function sanitizeFileName(name: string): string {
  const trimmed = name.trim().replace(/[\\/:*?"<>|]+/g, '-');
  return trimmed || 'cardpop-card';
}

export async function exportPNG(
  engine: CardSceneEngine,
  cardName: string,
  stageBg: StageBg,
  motionPreset: MotionPreset
): Promise<ExportResult> {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;

  engine.renderDeterministicFrames(canvas, stageBg, motionPreset, null, () => {});

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to encode PNG'));
      },
      'image/png',
      1
    );
  });

  return {
    blob,
    filename: `${sanitizeFileName(cardName)}.png`,
    mimeType: 'image/png',
  };
}

async function pickSupportedH264Codec(
  width: number,
  height: number,
  fps: number
): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }
  const candidates = ['avc1.640028', 'avc1.4d002a', 'avc1.42001f'];
  for (const codec of candidates) {
    try {
      const support = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate: 4_500_000,
        framerate: fps,
      });
      if (support.supported) return codec;
    } catch {
      // 繼續嘗試下一個 profile
    }
  }
  return null;
}

export async function exportMP4(
  engine: CardSceneEngine,
  cardName: string,
  stageBg: StageBg,
  motionPreset: MotionPreset,
  callbacks: ExportCallbacks = {}
): Promise<ExportResult> {
  const { onProgress, signal } = callbacks;
  const width = 720;
  const height = 960;
  const fps = 30;
  const totalFrames = 108; // 3.6 秒無縫循環
  const effectiveBg: StageBg = stageBg === 'transparent' ? 'dark-glow' : stageBg;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const h264Codec = await pickSupportedH264Codec(width, height, fps);

  if (h264Codec) {
    const restoreViewport = engine.prepareExportViewport(width, height);
    let encoder: VideoEncoder | null = null;

    try {
      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: {
          codec: 'avc',
          width,
          height,
          frameRate: fps,
        },
        fastStart: 'in-memory',
      });

      let encodeError: Error | null = null;
      encoder = new VideoEncoder({
        output: (chunk, meta) => {
          muxer.addVideoChunk(chunk, meta);
        },
        error: (err) => {
          encodeError = err instanceof Error ? err : new Error(String(err));
        },
      });

      encoder.configure({
        codec: h264Codec,
        width,
        height,
        bitrate: 4_500_000,
        framerate: fps,
      });

      const frameDurationUs = Math.round(1_000_000 / fps);

      for (let i = 0; i < totalFrames; i++) {
        throwIfAborted(signal);
        if (encodeError) throw encodeError;

        const phase = i / totalFrames;
        engine.renderSingleExportFrame(canvas, effectiveBg, motionPreset, phase);

        const timestampUs = i * frameDurationUs;
        const frame = new VideoFrame(canvas, {
          timestamp: timestampUs,
          duration: frameDurationUs,
        });
        encoder.encode(frame, { keyFrame: i % 30 === 0 });
        frame.close();

        onProgress?.((i + 1) / totalFrames);
        if (i % 3 === 0) {
          await yieldFrame();
        }
      }

      throwIfAborted(signal);
      await encoder.flush();
      if (encodeError) throw encodeError;
      muxer.finalize();

      const blob = new Blob([target.buffer], { type: 'video/mp4' });
      return {
        blob,
        filename: `${sanitizeFileName(cardName)}.mp4`,
        mimeType: 'video/mp4',
        isFallbackWebm: false,
      };
    } finally {
      try {
        if (encoder && encoder.state !== 'closed') {
          encoder.close();
        }
      } catch {
        // 忽略關閉錯誤
      }
      restoreViewport();
    }
  }

  // 自動降級路徑：MediaRecorder
  return exportWithMediaRecorder(
    engine,
    cardName,
    effectiveBg,
    motionPreset,
    canvas,
    fps,
    totalFrames,
    callbacks
  );
}

async function exportWithMediaRecorder(
  engine: CardSceneEngine,
  cardName: string,
  stageBg: StageBg,
  motionPreset: MotionPreset,
  canvas: HTMLCanvasElement,
  fps: number,
  totalFrames: number,
  callbacks: ExportCallbacks
): Promise<ExportResult> {
  const { onProgress, signal } = callbacks;
  const mimeCandidates = [
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  const mimeType =
    mimeCandidates.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)) ??
    'video/webm';

  const restoreViewport = engine.prepareExportViewport(canvas.width, canvas.height);

  try {
    const stream = canvas.captureStream(fps);
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 4_000_000,
    });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };

    const stopped = new Promise<void>((resolve) => {
      recorder.onstop = () => resolve();
    });

    recorder.start();
    const intervalMs = 1000 / fps;

    for (let i = 0; i < totalFrames; i++) {
      throwIfAborted(signal);
      const phase = i / totalFrames;
      engine.renderSingleExportFrame(canvas, stageBg, motionPreset, phase);
      onProgress?.((i + 1) / totalFrames);
      await new Promise((r) => setTimeout(r, intervalMs));
    }

    recorder.stop();
    await stopped;

    const isMp4 = mimeType.includes('mp4');
    const ext = isMp4 ? 'mp4' : 'webm';
    return {
      blob: new Blob(chunks, { type: mimeType }),
      filename: `${sanitizeFileName(cardName)}.${ext}`,
      mimeType,
      isFallbackWebm: !isMp4,
    };
  } finally {
    restoreViewport();
  }
}

export type GifQuality = 'standard' | 'hd' | 'ultra';

export const GIF_QUALITY_PRESETS: Record<
  GifQuality,
  { width: number; height: number; fps: number; totalFrames: number }
> = {
  standard: { width: 480, height: 640, fps: 18, totalFrames: 54 },
  hd: { width: 600, height: 800, fps: 20, totalFrames: 60 },
  ultra: { width: 720, height: 960, fps: 24, totalFrames: 72 },
};

/**
 * Atkinson 誤差擴散抖色（僅擴散 6/8 誤差），有效消除 GIF 256 色漸層色塊與膚色斷層
 */
function applyPaletteDithered(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  palette: number[][]
): Uint8Array {
  const pixelCount = width * height;
  const indices = new Uint8Array(pixelCount);
  const buf = new Float32Array(pixelCount * 3);

  for (let i = 0; i < pixelCount; i++) {
    const srcIdx = i * 4;
    const dstIdx = i * 3;
    buf[dstIdx] = rgba[srcIdx];
    buf[dstIdx + 1] = rgba[srcIdx + 1];
    buf[dstIdx + 2] = rgba[srcIdx + 2];
  }

  const cache = new Int16Array(65536).fill(-1);
  const palLen = palette.length;

  const findNearest = (r: number, g: number, b: number): number => {
    const key = ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3);
    const cached = cache[key];
    if (cached !== -1) return cached;

    let best = 0;
    let minDist = 1e12;
    for (let k = 0; k < palLen; k++) {
      const c = palette[k];
      const dr = r - c[0];
      const dg = g - c[1];
      const db = b - c[2];
      const dist = dr * dr + dg * dg + db * db;
      if (dist < minDist) {
        minDist = dist;
        best = k;
      }
    }
    cache[key] = best;
    return best;
  };

  const diffuse = (nx: number, ny: number, er: number, eg: number, eb: number) => {
    if (nx < 0 || nx >= width || ny >= height) return;
    const idx = (ny * width + nx) * 3;
    buf[idx] += er;
    buf[idx + 1] += eg;
    buf[idx + 2] += eb;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = y * width + x;
      const off = p * 3;
      const r = buf[off] < 0 ? 0 : buf[off] > 255 ? 255 : Math.round(buf[off]);
      const g = buf[off + 1] < 0 ? 0 : buf[off + 1] > 255 ? 255 : Math.round(buf[off + 1]);
      const b = buf[off + 2] < 0 ? 0 : buf[off + 2] > 255 ? 255 : Math.round(buf[off + 2]);

      const palIdx = findNearest(r, g, b);
      indices[p] = palIdx;

      const chosen = palette[palIdx];
      const er = (r - chosen[0]) * 0.125;
      const eg = (g - chosen[1]) * 0.125;
      const eb = (b - chosen[2]) * 0.125;

      diffuse(x + 1, y, er, eg, eb);
      diffuse(x + 2, y, er, eg, eb);
      diffuse(x - 1, y + 1, er, eg, eb);
      diffuse(x, y + 1, er, eg, eb);
      diffuse(x + 1, y + 1, er, eg, eb);
      diffuse(x, y + 2, er, eg, eb);
    }
  }

  return indices;
}

export async function exportGIF(
  engine: CardSceneEngine,
  cardName: string,
  stageBg: StageBg,
  motionPreset: MotionPreset,
  callbacks: ExportCallbacks = {},
  options: { quality?: GifQuality; dither?: boolean } = {}
): Promise<ExportResult> {
  const { onProgress, signal } = callbacks;
  const quality = options.quality ?? 'hd';
  const dither = options.dither ?? true;
  const { width, height, fps, totalFrames } = GIF_QUALITY_PRESETS[quality];
  const delayMs = Math.round(1000 / fps);
  const effectiveBg: StageBg = stageBg === 'transparent' ? 'dark-glow' : stageBg;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Failed to create GIF canvas context');
  }

  const restoreViewport = engine.prepareExportViewport(width, height);

  try {
    const gif = GIFEncoder();

    for (let i = 0; i < totalFrames; i++) {
      throwIfAborted(signal);

      const phase = i / totalFrames;
      engine.renderSingleExportFrame(canvas, effectiveBg, motionPreset, phase);

      const { data } = ctx.getImageData(0, 0, width, height);
      const palette = quantize(data, 256, { format: 'rgb565' });
      const index = dither
        ? applyPaletteDithered(data, width, height, palette)
        : applyPalette(data, palette, 'rgb565');

      gif.writeFrame(index, width, height, {
        palette,
        delay: delayMs,
        repeat: 0,
      });

      onProgress?.((i + 1) / totalFrames);
      await yieldFrame();
    }

    throwIfAborted(signal);
    gif.finish();

    const bytes = new Uint8Array(gif.bytesView());
    const blob = new Blob([bytes], { type: 'image/gif' });
    return {
      blob,
      filename: `${sanitizeFileName(cardName)}.gif`,
      mimeType: 'image/gif',
    };
  } finally {
    restoreViewport();
  }
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function canShareResult(result: ExportResult): boolean {
  if (typeof navigator === 'undefined' || !navigator.canShare || !navigator.share) {
    return false;
  }
  try {
    const file = new File([result.blob], result.filename, { type: result.mimeType });
    return navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export async function shareResult(result: ExportResult): Promise<void> {
  const file = new File([result.blob], result.filename, { type: result.mimeType });
  await navigator.share({
    files: [file],
    title: 'CardPop',
  });
}
