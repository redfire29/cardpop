<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import {
  Download,
  FileDown,
  FileUp,
  Film,
  Image as ImageIcon,
  Share2,
  Sparkles,
  XCircle,
} from 'lucide-vue-next';
import { useI18n } from '../composables/useI18n';
import type { CardSceneEngine } from '../engine/CardSceneEngine';
import {
  GIF_QUALITY_PRESETS,
  canShareResult,
  downloadBlob,
  exportGIF,
  exportMP4,
  exportPNG,
  shareResult,
  type ExportResult,
  type GifQuality,
} from '../engine/exporters';
import { exportProjectJson, importProjectJson } from '../storage/cardStorage';
import type { CardProject, MotionPreset, StageBg } from '../types/card';

const props = defineProps<{
  project: CardProject;
  engine: CardSceneEngine | null;
}>();

const emit = defineEmits<{
  (e: 'update:project', patch: Partial<CardProject>): void;
  (e: 'replace:project', next: CardProject): void;
  (e: 'notify', message: string): void;
}>();

const { t } = useI18n();

const motionOptions: MotionPreset[] = ['figure8', 'sweep', 'float'];
const stageBgOptions: StageBg[] = [
  'dark-glow',
  'theme-gradient',
  'solid-dark',
  'solid-light',
  'transparent',
];

const isExporting = ref(false);
const exportProgress = ref(0);
const exportFormat = ref<'png' | 'mp4' | 'gif' | null>(null);
const abortController = ref<AbortController | null>(null);
const lastResult = ref<ExportResult | null>(null);
const previewUrl = ref<string | null>(null);
const jsonInputRef = ref<HTMLInputElement | null>(null);

const gifQuality = ref<GifQuality>('hd');
const gifDither = ref(true);
const gifQualityOptions: GifQuality[] = ['standard', 'hd', 'ultra'];
const currentGifDims = computed(() => GIF_QUALITY_PRESETS[gifQuality.value]);

const canNativeShare = computed(() =>
  lastResult.value ? canShareResult(lastResult.value) : false
);

function clearPreviewUrl() {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
    previewUrl.value = null;
  }
}

onBeforeUnmount(() => {
  abortController.value?.abort();
  clearPreviewUrl();
});

async function runExport(format: 'png' | 'mp4' | 'gif') {
  if (!props.engine || isExporting.value) return;

  clearPreviewUrl();
  lastResult.value = null;
  isExporting.value = true;
  exportFormat.value = format;
  exportProgress.value = 0;

  const controller = new AbortController();
  abortController.value = controller;

  try {
    let result: ExportResult;
    if (format === 'png') {
      result = await exportPNG(
        props.engine,
        props.project.name,
        props.project.stageBg,
        props.project.motionPreset
      );
      exportProgress.value = 1;
    } else if (format === 'mp4') {
      result = await exportMP4(
        props.engine,
        props.project.name,
        props.project.stageBg,
        props.project.motionPreset,
        {
          signal: controller.signal,
          onProgress: (p) => {
            exportProgress.value = p;
          },
        }
      );
    } else {
      result = await exportGIF(
        props.engine,
        props.project.name,
        props.project.stageBg,
        props.project.motionPreset,
        {
          signal: controller.signal,
          onProgress: (p) => {
            exportProgress.value = p;
          },
        },
        {
          quality: gifQuality.value,
          dither: gifDither.value,
        }
      );
    }

    lastResult.value = result;
    previewUrl.value = URL.createObjectURL(result.blob);
    downloadBlob(result.blob, result.filename);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      emit('notify', t.value.exportPanel.cancelled);
    } else {
      emit('notify', String(err));
    }
  } finally {
    isExporting.value = false;
    abortController.value = null;
  }
}

function cancelExport() {
  abortController.value?.abort();
}

async function handleNativeShare() {
  if (!lastResult.value) return;
  try {
    await shareResult(lastResult.value);
  } catch {
    // 使用者取消系統分享選單
  }
}

async function handleImportJson(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  try {
    const imported = await importProjectJson(file);
    emit('replace:project', imported);
    emit('notify', t.value.binder.loadedToast);
  } catch {
    emit('notify', t.value.exportPanel.importError);
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- 動態運鏡選擇 -->
    <section class="space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.exportPanel.motionTitle }}
      </h3>
      <div class="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-muted border border-line">
        <button
          v-for="m in motionOptions"
          :key="m"
          type="button"
          class="py-1.5 px-2 rounded-lg text-xs font-medium text-center transition-colors"
          :class="
            project.motionPreset === m
              ? 'bg-surface text-ink border border-line'
              : 'text-ink-muted hover:text-ink border border-transparent'
          "
          @click="emit('update:project', { motionPreset: m })"
        >
          {{ t.exportPanel.motions[m] }}
        </button>
      </div>
    </section>

    <!-- 舞台背景選擇 -->
    <section class="space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.exportPanel.stageTitle }}
      </h3>
      <div class="grid grid-cols-3 sm:grid-cols-5 gap-1 p-1 rounded-xl bg-surface-muted border border-line">
        <button
          v-for="bg in stageBgOptions"
          :key="bg"
          type="button"
          class="py-1.5 px-1.5 rounded-lg text-[11px] font-medium text-center transition-colors"
          :class="
            project.stageBg === bg
              ? 'bg-surface text-ink border border-line'
              : 'text-ink-muted hover:text-ink border border-transparent'
          "
          @click="emit('update:project', { stageBg: bg })"
        >
          {{ t.stage.bgOptions[bg] }}
        </button>
      </div>
    </section>

    <!-- 匯出進度條 -->
    <div
      v-if="isExporting"
      class="p-4 rounded-xl bg-paper border border-line space-y-2.5"
    >
      <div class="flex items-center justify-between text-xs font-medium text-ink">
        <span>{{ t.exportPanel.rendering }}</span>
        <span class="tabular-nums text-ink-muted">{{ Math.round(exportProgress * 100) }}%</span>
      </div>
      <div class="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
        <div
          class="h-full bg-ink transition-all duration-150"
          :style="{ width: `${Math.round(exportProgress * 100)}%` }"
        />
      </div>
      <div class="flex justify-end">
        <button
          type="button"
          class="px-2.5 py-1 rounded-lg bg-surface border border-line text-xs font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1 transition-colors"
          @click="cancelExport"
        >
          <XCircle class="w-3.5 h-3.5" />
          <span>{{ t.exportPanel.cancel }}</span>
        </button>
      </div>
    </div>

    <!-- 完成成品即時預覽 -->
    <div
      v-if="lastResult && previewUrl && !isExporting"
      class="p-4 rounded-xl bg-paper border border-line space-y-3"
    >
      <div class="flex items-center justify-between gap-2">
        <span class="font-semibold text-sm text-ink">
          {{ t.exportPanel.doneTitle }}
        </span>
        <span class="text-[11px] font-medium px-2 py-0.5 rounded-full bg-surface border border-line text-ink-muted tabular-nums">
          {{ (lastResult.blob.size / 1024).toFixed(0) }} KB
        </span>
      </div>

      <p
        v-if="lastResult.isFallbackWebm"
        class="text-[11px] text-ink-muted"
      >
        {{ t.exportPanel.fallbackWebmNote }}
      </p>

      <div class="flex justify-center py-1">
        <video
          v-if="lastResult.mimeType.startsWith('video/')"
          :src="previewUrl"
          autoplay
          loop
          muted
          playsinline
          class="max-h-56 rounded-xl border border-line"
        />
        <img
          v-else
          :src="previewUrl"
          alt="Exported card"
          class="max-h-56 rounded-xl border border-line"
        />
      </div>

      <div class="flex gap-2">
        <button
          type="button"
          class="flex-1 py-2 px-3 rounded-lg bg-surface border border-line hover:border-ink text-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          @click="lastResult && downloadBlob(lastResult.blob, lastResult.filename)"
        >
          <Download class="w-3.5 h-3.5" />
          <span>{{ t.exportPanel.downloadAgain }}</span>
        </button>

        <button
          v-if="canNativeShare"
          type="button"
          class="flex-1 py-2 px-3 rounded-lg bg-ink hover:bg-ink/90 text-surface text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
          @click="handleNativeShare"
        >
          <Share2 class="w-3.5 h-3.5" />
          <span>{{ t.exportPanel.shareNative }}</span>
        </button>
      </div>
    </div>

    <!-- 三合一匯出格式按鈕 -->
    <section class="space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.exportPanel.actionsTitle }}
      </h3>

      <!-- MP4 短片 (SNS 主推) -->
      <div class="p-3.5 rounded-xl bg-surface border border-line flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <Film class="w-4 h-4 text-ink shrink-0" />
            <span class="font-semibold text-sm text-ink">{{
              t.exportPanel.mp4Title
            }}</span>
            <span class="px-2 py-0.5 rounded-full bg-surface-muted text-ink-muted text-[10px] font-medium">
              {{ t.exportPanel.mp4Badge }}
            </span>
          </div>
          <p class="text-[11px] text-ink-muted mt-1">{{ t.exportPanel.mp4Desc }}</p>
        </div>
        <button
          type="button"
          class="shrink-0 px-3.5 py-2 rounded-lg bg-ink hover:bg-ink/90 text-surface text-xs font-medium disabled:opacity-45 transition-colors"
          :disabled="isExporting || !engine"
          @click="runExport('mp4')"
        >
          {{ t.exportPanel.mp4Btn }}
        </button>
      </div>

      <!-- GIF 動圖（高解析度＋抖色選項） -->
      <div class="p-3.5 rounded-xl bg-surface border border-line space-y-3">
        <div class="flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <Sparkles class="w-4 h-4 text-ink-muted shrink-0" />
              <span class="font-semibold text-sm text-ink">{{
                t.exportPanel.gifTitle
              }}</span>
              <span class="text-[11px] text-ink-subtle tabular-nums">
                {{ currentGifDims.width }}×{{ currentGifDims.height }}
              </span>
            </div>
            <p class="text-[11px] text-ink-muted mt-1">{{ t.exportPanel.gifDesc }}</p>
          </div>
          <button
            type="button"
            class="shrink-0 px-3.5 py-2 rounded-lg bg-paper border border-line hover:border-ink text-ink text-xs font-medium disabled:opacity-45 transition-colors"
            :disabled="isExporting || !engine"
            @click="runExport('gif')"
          >
            {{ t.exportPanel.gifBtn }}
          </button>
        </div>

        <div class="pt-2 border-t border-line/70 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <span class="text-[11px] font-medium text-ink-muted">{{
              t.exportPanel.gifQualityLabel
            }}</span>
            <div class="inline-flex p-0.5 rounded-lg bg-surface-muted border border-line">
              <button
                v-for="q in gifQualityOptions"
                :key="q"
                type="button"
                class="px-2 py-1 rounded-md text-[11px] font-medium transition-colors"
                :class="
                  gifQuality === q
                    ? 'bg-surface text-ink border border-line'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                "
                @click="gifQuality = q"
              >
                {{ t.exportPanel.gifQualities[q] }}
              </button>
            </div>
          </div>

          <label class="flex items-center justify-between gap-2 text-[11px] text-ink-muted cursor-pointer">
            <span>{{ t.exportPanel.gifDitherToggle }}</span>
            <input
              v-model="gifDither"
              type="checkbox"
              class="w-3.5 h-3.5 accent-ink cursor-pointer"
            />
          </label>

          <p class="text-[11px] text-ink-subtle leading-relaxed">
            {{ t.exportPanel.gifColorTip }}
          </p>
        </div>
      </div>

      <!-- PNG 高畫質靜態 -->
      <div class="p-3.5 rounded-xl bg-surface border border-line flex items-center justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <ImageIcon class="w-4 h-4 text-ink-muted shrink-0" />
            <span class="font-semibold text-sm text-ink">{{
              t.exportPanel.pngTitle
            }}</span>
          </div>
          <p class="text-[11px] text-ink-muted mt-1">{{ t.exportPanel.pngDesc }}</p>
        </div>
        <button
          type="button"
          class="shrink-0 px-3.5 py-2 rounded-lg bg-paper border border-line hover:border-ink text-ink text-xs font-medium disabled:opacity-45 transition-colors"
          :disabled="isExporting || !engine"
          @click="runExport('png')"
        >
          {{ t.exportPanel.pngBtn }}
        </button>
      </div>
    </section>

    <!-- 專案檔 JSON 匯出匯入 -->
    <section class="p-4 rounded-xl bg-paper border border-line space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted">
        {{ t.exportPanel.projectFileTitle }}
      </h3>
      <input
        ref="jsonInputRef"
        type="file"
        accept=".json,application/json"
        class="hidden"
        @change="handleImportJson"
      />
      <div class="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          class="py-2 px-3 rounded-lg bg-surface border border-line hover:border-ink text-xs font-medium text-ink inline-flex items-center justify-center gap-1.5 transition-colors"
          @click="exportProjectJson(project)"
        >
          <FileDown class="w-3.5 h-3.5 text-ink-muted" />
          <span>{{ t.exportPanel.exportJson }}</span>
        </button>
        <button
          type="button"
          class="py-2 px-3 rounded-lg bg-surface border border-line hover:border-ink text-xs font-medium text-ink inline-flex items-center justify-center gap-1.5 transition-colors"
          @click="jsonInputRef?.click()"
        >
          <FileUp class="w-3.5 h-3.5 text-ink-muted" />
          <span>{{ t.exportPanel.importJson }}</span>
        </button>
      </div>
    </section>
  </div>
</template>
