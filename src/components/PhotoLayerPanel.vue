<script setup lang="ts">
import { ref } from 'vue';
import {
  ImagePlus,
  Layers,
  Maximize2,
  Move,
  RotateCcw,
  Trash2,
} from 'lucide-vue-next';
import { useI18n } from '../composables/useI18n';
import { isBuiltInDemoFg } from '../data/presets';
import type { CardProject, ImageTransform, LayoutMode } from '../types/card';

const props = defineProps<{
  project: CardProject;
}>();

const emit = defineEmits<{
  (e: 'update:project', patch: Partial<CardProject>): void;
  (e: 'notify', message: string): void;
}>();

const { t } = useI18n();

const mainInputRef = ref<HTMLInputElement | null>(null);
const fgInputRef = ref<HTMLInputElement | null>(null);
const isDragMain = ref(false);
const isDragFg = ref(false);

async function fileToOptimizedDataUrl(
  file: File,
  preserveAlpha: boolean
): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode error'));
      el.src = objectUrl;
    });

    const maxEdge = 1400;
    const ratio = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * ratio));
    const h = Math.max(1, Math.round(img.naturalHeight * ratio));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas context missing');
    ctx.drawImage(img, 0, 0, w, h);

    if (preserveAlpha) {
      return canvas.toDataURL('image/png');
    }
    return file.type === 'image/png'
      ? canvas.toDataURL('image/png')
      : canvas.toDataURL('image/webp', 0.92);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function handleFileSelect(file: File | undefined, target: 'main' | 'fg') {
  if (!file) return;
  try {
    const dataUrl = await fileToOptimizedDataUrl(file, target === 'fg');
    if (target === 'main') {
      const patch: Partial<CardProject> = {
        mainImage: dataUrl,
        mainTransform: { x: 0, y: 0, scale: 1 },
      };
      if (isBuiltInDemoFg(props.project.fgImage)) {
        patch.fgImage = null;
      }
      emit('update:project', patch);
    } else {
      emit('update:project', {
        fgImage: dataUrl,
        fgTransform: { x: 0, y: 0, scale: 1 },
      });
    }
  } catch {
    emit('notify', t.value.common.imageTooLarge);
  }
}

function onInputChange(e: Event, target: 'main' | 'fg') {
  const input = e.target as HTMLInputElement;
  handleFileSelect(input.files?.[0], target);
  input.value = '';
}

function onDrop(e: DragEvent, target: 'main' | 'fg') {
  isDragMain.value = false;
  isDragFg.value = false;
  const file = e.dataTransfer?.files?.[0];
  if (file) handleFileSelect(file, target);
}

function startPanDrag(
  e: PointerEvent,
  current: ImageTransform,
  key: 'mainTransform' | 'fgTransform'
) {
  const el = e.currentTarget as HTMLElement;
  el.setPointerCapture(e.pointerId);
  const startX = e.clientX;
  const startY = e.clientY;
  const initX = current.x;
  const initY = current.y;

  const onMove = (ev: PointerEvent) => {
    const dx = (ev.clientX - startX) / 90;
    const dy = (ev.clientY - startY) / 90;
    emit('update:project', {
      [key]: {
        ...current,
        x: Math.max(-1, Math.min(1, initX + dx)),
        y: Math.max(-1, Math.min(1, initY + dy)),
      },
    });
  };

  const onUp = () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerup', onUp);
    el.removeEventListener('pointercancel', onUp);
  };

  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerup', onUp);
  el.addEventListener('pointercancel', onUp);
}

function setLayoutMode(mode: LayoutMode) {
  emit('update:project', { layoutMode: mode });
}
</script>

<template>
  <div class="space-y-6">
    <!-- 卡面構圖切換 -->
    <section class="space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.photo.layoutTitle }}
      </h3>
      <div class="grid grid-cols-2 gap-3">
        <button
          type="button"
          class="p-3.5 rounded-xl border text-left transition-colors"
          :class="
            project.layoutMode === 'framed'
              ? 'border-ink bg-paper'
              : 'border-line bg-surface hover:border-line-strong'
          "
          @click="setLayoutMode('framed')"
        >
          <div class="flex items-center gap-2 mb-1">
            <div class="w-4 h-6 rounded-[3px] border border-ink bg-surface p-0.5 flex flex-col gap-0.5">
              <div class="h-2.5 bg-surface-muted rounded-[1px] border border-line-strong" />
              <div class="h-0.5 bg-ink-subtle/40 rounded" />
            </div>
            <span class="text-sm font-semibold text-ink">{{ t.photo.framed }}</span>
          </div>
          <p class="text-[11px] leading-relaxed text-ink-muted">
            {{ t.photo.framedDesc }}
          </p>
        </button>

        <button
          type="button"
          class="p-3.5 rounded-xl border text-left transition-colors"
          :class="
            project.layoutMode === 'full-art'
              ? 'border-ink bg-paper'
              : 'border-line bg-surface hover:border-line-strong'
          "
          @click="setLayoutMode('full-art')"
        >
          <div class="flex items-center gap-2 mb-1">
            <div class="w-4 h-6 rounded-[3px] border border-ink bg-ink flex items-center justify-center">
              <Maximize2 class="w-2.5 h-2.5 text-surface" />
            </div>
            <span class="text-sm font-semibold text-ink">{{ t.photo.fullArt }}</span>
          </div>
          <p class="text-[11px] leading-relaxed text-ink-muted">
            {{ t.photo.fullArtDesc }}
          </p>
        </button>
      </div>
    </section>

    <!-- 主照片上傳與定位 -->
    <section class="p-4 rounded-xl bg-paper border border-line space-y-3.5">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-ink flex items-center gap-2">
          <ImagePlus class="w-4 h-4 text-ink-muted" />
          <span>{{ t.photo.mainLayerTitle }}</span>
        </h3>
        <button
          v-if="project.mainImage"
          type="button"
          class="text-xs font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1 transition-colors"
          @click="
            emit('update:project', {
              mainTransform: { x: 0, y: 0, scale: 1 },
            })
          "
        >
          <RotateCcw class="w-3 h-3" />
          {{ t.photo.resetPos }}
        </button>
      </div>

      <input
        ref="mainInputRef"
        type="file"
        accept="image/*"
        class="hidden"
        @change="onInputChange($event, 'main')"
      />

      <div
        class="border border-dashed rounded-xl p-4 text-center cursor-pointer transition-colors"
        :class="
          isDragMain
            ? 'border-ink bg-surface-muted'
            : 'border-line-strong bg-surface hover:border-ink'
        "
        @click="mainInputRef?.click()"
        @dragover.prevent="isDragMain = true"
        @dragleave="isDragMain = false"
        @drop.prevent="onDrop($event, 'main')"
      >
        <div class="flex items-center justify-center gap-3">
          <img
            v-if="project.mainImage"
            :src="project.mainImage"
            alt="Main layer"
            class="w-11 h-14 object-cover rounded-lg border border-line shrink-0"
          />
          <div class="text-left">
            <p class="font-medium text-sm text-ink">
              {{ project.mainImage ? t.photo.replaceMain : t.photo.uploadMain }}
            </p>
            <p class="text-[11px] text-ink-subtle mt-0.5">JPG / PNG / WebP</p>
          </div>
        </div>
      </div>

      <div v-if="project.mainImage" class="grid grid-cols-[88px_1fr] gap-4 items-center pt-1">
        <div
          class="h-20 rounded-xl bg-surface border border-line flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none hover:border-line-strong transition-colors"
          @pointerdown="startPanDrag($event, project.mainTransform, 'mainTransform')"
        >
          <Move class="w-4 h-4 text-ink-muted" />
          <span class="text-[10px] font-medium text-ink-subtle mt-1">
            {{ Math.round(project.mainTransform.x * 100) }}, {{ Math.round(project.mainTransform.y * 100) }}
          </span>
        </div>
        <div class="space-y-2">
          <p class="text-[11px] text-ink-muted">
            {{ t.photo.dragPadHint }}
          </p>
          <div class="flex items-center justify-between text-xs font-medium text-ink">
            <span>{{ t.photo.zoomLabel }}</span>
            <span class="text-ink-muted tabular-nums">{{ Math.round(project.mainTransform.scale * 100) }}%</span>
          </div>
          <input
            type="range"
            class="muji-slider"
            min="0.5"
            max="2.5"
            step="0.02"
            :value="project.mainTransform.scale"
            @input="
              emit('update:project', {
                mainTransform: {
                  ...project.mainTransform,
                  scale: Number(($event.target as HTMLInputElement).value),
                },
              })
            "
          />
        </div>
      </div>
    </section>

    <!-- 選配：雙圖層去背前景（3D 視差＋破框） -->
    <section class="p-4 rounded-xl bg-paper border border-line space-y-3.5">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm font-semibold text-ink flex items-center gap-2">
          <Layers class="w-4 h-4 text-ink-muted" />
          <span>{{ t.photo.fgLayerTitle }}</span>
        </h3>
        <span
          class="px-2 py-0.5 rounded-full bg-surface-muted text-ink-muted text-[10px] font-medium"
        >
          {{ t.photo.fgBadge }}
        </span>
      </div>

      <p class="text-xs text-ink-muted leading-relaxed">
        {{ t.photo.fgHint }}
      </p>

      <input
        ref="fgInputRef"
        type="file"
        accept="image/png,image/webp,image/*"
        class="hidden"
        @change="onInputChange($event, 'fg')"
      />

      <div class="flex items-center gap-2.5">
        <div
          v-if="project.fgImage"
          class="w-11 h-14 rounded-lg border border-line shrink-0 overflow-hidden"
          style="
            background-color: #f7f6f3;
            background-image: linear-gradient(45deg, #e4e0d8 25%, transparent 25%),
              linear-gradient(-45deg, #e4e0d8 25%, transparent 25%),
              linear-gradient(45deg, transparent 75%, #e4e0d8 75%),
              linear-gradient(-45deg, transparent 75%, #e4e0d8 75%);
            background-size: 10px 10px;
            background-position: 0 0, 0 5px, 5px -5px, -5px 0;
          "
        >
          <img
            :src="project.fgImage"
            alt="Foreground layer"
            class="w-full h-full object-contain"
          />
        </div>

        <button
          type="button"
          class="flex-1 py-2.5 px-3 rounded-lg bg-surface border border-line hover:border-ink text-ink text-xs font-medium transition-colors"
          @click="fgInputRef?.click()"
          @dragover.prevent="isDragFg = true"
          @dragleave="isDragFg = false"
          @drop.prevent="onDrop($event, 'fg')"
        >
          {{ project.fgImage ? t.photo.replaceFg : t.photo.uploadFg }}
        </button>

        <button
          v-if="project.fgImage"
          type="button"
          class="py-2.5 px-3 rounded-lg bg-surface border border-accent/40 hover:border-accent text-accent text-xs font-medium inline-flex items-center gap-1 transition-colors"
          @click="emit('update:project', { fgImage: null })"
        >
          <Trash2 class="w-3.5 h-3.5" />
          <span>{{ t.photo.removeFg }}</span>
        </button>
      </div>

      <div v-if="project.fgImage" class="space-y-3.5 pt-1">
        <div class="grid grid-cols-[88px_1fr] gap-4 items-center">
          <div
            class="h-20 rounded-xl bg-surface border border-line flex flex-col items-center justify-center cursor-grab active:cursor-grabbing select-none touch-none hover:border-line-strong transition-colors"
            @pointerdown="startPanDrag($event, project.fgTransform, 'fgTransform')"
          >
            <Move class="w-4 h-4 text-ink-muted" />
            <span class="text-[10px] font-medium text-ink-subtle mt-1">
              {{ Math.round(project.fgTransform.x * 100) }}, {{ Math.round(project.fgTransform.y * 100) }}
            </span>
          </div>
          <div class="space-y-2">
            <div class="flex items-center justify-between text-xs font-medium">
              <span>{{ t.photo.zoomLabel }}</span>
              <button
                type="button"
                class="text-[11px] text-ink-muted hover:text-ink transition-colors"
                @click="
                  emit('update:project', {
                    fgTransform: { x: 0, y: 0, scale: 1 },
                  })
                "
              >
                {{ t.photo.resetPos }}
              </button>
            </div>
            <input
              type="range"
              class="muji-slider"
              min="0.4"
              max="2.5"
              step="0.02"
              :value="project.fgTransform.scale"
              @input="
                emit('update:project', {
                  fgTransform: {
                    ...project.fgTransform,
                    scale: Number(($event.target as HTMLInputElement).value),
                  },
                })
              "
            />
          </div>
        </div>

        <!-- 視差深度 -->
        <div class="space-y-2">
          <div class="flex items-center justify-between text-xs font-medium">
            <span>{{ t.photo.parallaxDepth }}</span>
            <span class="text-ink-muted tabular-nums">{{ Math.round(project.parallaxDepth * 100) }}%</span>
          </div>
          <input
            type="range"
            class="muji-slider"
            min="0"
            max="1"
            step="0.02"
            :value="project.parallaxDepth"
            @input="
              emit('update:project', {
                parallaxDepth: Number(($event.target as HTMLInputElement).value),
              })
            "
          />
        </div>

        <!-- 破框開關 -->
        <label
          class="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface border border-line cursor-pointer hover:border-line-strong transition-colors"
        >
          <div>
            <div class="font-medium text-xs text-ink">{{ t.photo.popOutToggle }}</div>
            <div class="text-[11px] text-ink-muted mt-0.5">{{ t.photo.popOutDesc }}</div>
          </div>
          <input
            type="checkbox"
            class="w-4 h-4 accent-ink cursor-pointer"
            :checked="project.popOut"
            @change="
              emit('update:project', {
                popOut: ($event.target as HTMLInputElement).checked,
              })
            "
          />
        </label>
      </div>
    </section>
  </div>
</template>
