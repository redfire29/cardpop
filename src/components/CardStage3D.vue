<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import {
  Pause,
  Play,
  RotateCcw,
  Smartphone,
  X,
} from 'lucide-vue-next';
import { useI18n } from '../composables/useI18n';
import { CardSceneEngine } from '../engine/CardSceneEngine';
import {
  resolveThemeColors,
  type CardProject,
  type StageBg,
} from '../types/card';

const props = defineProps<{
  project: CardProject;
}>();

const emit = defineEmits<{
  (e: 'update:stageBg', bg: StageBg): void;
  (e: 'remove-fg'): void;
  (e: 'engine-ready', engine: CardSceneEngine): void;
  (e: 'notify', message: string): void;
}>();

const { t } = useI18n();

const stageContainer = ref<HTMLElement | null>(null);
const engineRef = shallowRef<CardSceneEngine | null>(null);
const autoMotion = ref(false);
const gyroEnabled = ref(false);
const isPointerDown = ref(false);
const webglError = ref<string | null>(null);

const stageBgOptions: Array<{ id: StageBg; swatch: string }> = [
  { id: 'dark-glow', swatch: 'radial-gradient(circle, #5e4b8b 0%, #16141e 80%)' },
  { id: 'theme-gradient', swatch: 'linear-gradient(135deg, #2b2738 0%, #7d6b91 100%)' },
  { id: 'solid-dark', swatch: '#141316' },
  { id: 'solid-light', swatch: '#F7F6F3' },
  {
    id: 'transparent',
    swatch:
      'repeating-conic-gradient(#ddd8cf 0% 25%, #ffffff 0% 50%) 50% / 10px 10px',
  },
];

const stageStyle = computed(() => {
  const theme = resolveThemeColors(
    props.project.themeId,
    props.project.customThemeColor
  );
  switch (props.project.stageBg) {
    case 'solid-dark':
      return { background: '#141316' };
    case 'solid-light':
      return { background: '#F7F6F3' };
    case 'theme-gradient':
      return {
        background: `linear-gradient(145deg, #1E1C26 0%, ${theme.primary} 55%, #17151D 100%)`,
      };
    case 'transparent':
      return {
        backgroundColor: '#F7F6F3',
        backgroundImage:
          'linear-gradient(45deg, #E8E4DB 25%, transparent 25%), linear-gradient(-45deg, #E8E4DB 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #E8E4DB 75%), linear-gradient(-45deg, transparent 75%, #E8E4DB 75%)',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
      };
    case 'dark-glow':
    default:
      return {
        background: `radial-gradient(circle at 50% 44%, ${theme.primary}3d 0%, #1F1D28 50%, #141318 100%)`,
      };
  }
});

onMounted(() => {
  if (!stageContainer.value) return;
  try {
    const engine = new CardSceneEngine(stageContainer.value);
    engineRef.value = engine;
    emit('engine-ready', engine);
    engine.updateProject(props.project);
  } catch (err) {
    webglError.value =
      err instanceof Error ? err.message : 'WebGL initialization failed';
  }
});

onBeforeUnmount(() => {
  disableGyro();
  engineRef.value?.dispose();
  engineRef.value = null;
});

watch(
  () => props.project,
  (next) => {
    engineRef.value?.updateProject(next);
  },
  { deep: true }
);

watch(
  () => [autoMotion.value, props.project.motionPreset] as const,
  ([enabled, preset]) => {
    engineRef.value?.setAutoMotion(enabled, preset);
  }
);

function updateTiltFromPointer(clientX: number, clientY: number) {
  if (!stageContainer.value || !engineRef.value) return;
  if (autoMotion.value) autoMotion.value = false;
  const rect = stageContainer.value.getBoundingClientRect();
  const nx = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
  const ny = ((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
  engineRef.value.setTargetTilt(ny * 0.36, nx * 0.36);
}

function onPointerDown(e: PointerEvent) {
  isPointerDown.value = true;
  updateTiltFromPointer(e.clientX, e.clientY);
}

function onPointerMove(e: PointerEvent) {
  if (e.pointerType === 'mouse' || isPointerDown.value) {
    updateTiltFromPointer(e.clientX, e.clientY);
  }
}

function onPointerUpOrLeave() {
  isPointerDown.value = false;
  if (!gyroEnabled.value && !autoMotion.value) {
    engineRef.value?.resetTilt();
  }
}

function toggleAutoMotion() {
  if (gyroEnabled.value) disableGyro();
  autoMotion.value = !autoMotion.value;
}

function resetTilt() {
  autoMotion.value = false;
  engineRef.value?.resetTilt();
}

function handleDeviceOrientation(e: DeviceOrientationEvent) {
  if (!gyroEnabled.value || !engineRef.value) return;
  const beta = e.beta ?? 0;
  const gamma = e.gamma ?? 0;
  const rx = ((beta - 35) / 45) * 0.36;
  const ry = (gamma / 45) * 0.36;
  engineRef.value.setTargetTilt(rx, ry);
}

async function toggleGyro() {
  if (gyroEnabled.value) {
    disableGyro();
    return;
  }

  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    emit('notify', t.value.stage.gyroUnsupported);
    return;
  }

  const devOrient = DeviceOrientationEvent as unknown as {
    requestPermission?: () => Promise<'granted' | 'denied'>;
  };

  if (typeof devOrient.requestPermission === 'function') {
    try {
      const result = await devOrient.requestPermission();
      if (result !== 'granted') {
        emit('notify', t.value.stage.gyroDenied);
        return;
      }
    } catch {
      emit('notify', t.value.stage.gyroDenied);
      return;
    }
  }

  autoMotion.value = false;
  gyroEnabled.value = true;
  window.addEventListener('deviceorientation', handleDeviceOrientation);
}

function disableGyro() {
  if (!gyroEnabled.value) return;
  gyroEnabled.value = false;
  if (typeof window !== 'undefined') {
    window.removeEventListener('deviceorientation', handleDeviceOrientation);
  }
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <!-- 3D 展示舞台（明確指定響應式高度避免 Canvas 高度塌陷） -->
    <div
      class="relative w-full h-[420px] sm:h-[480px] lg:h-[calc(100vh-8rem)] lg:min-h-[540px] lg:max-h-[760px] rounded-2xl border border-line overflow-hidden select-none touch-none transition-colors duration-300"
      :style="stageStyle"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUpOrLeave"
      @pointerleave="onPointerUpOrLeave"
      @pointercancel="onPointerUpOrLeave"
    >
      <div ref="stageContainer" class="absolute inset-0 w-full h-full" />

      <!-- WebGL 錯誤備援顯示 -->
      <div
        v-if="webglError"
        class="absolute inset-0 flex items-center justify-center p-6 bg-paper/95 text-center"
      >
        <div class="max-w-xs space-y-2">
          <p class="text-sm font-semibold text-ink">無法初始化 3D 預覽畫布</p>
          <p class="text-xs text-ink-muted break-words">{{ webglError }}</p>
        </div>
      </div>

      <!-- 頂部低調提示列 -->
      <div
        class="pointer-events-none absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2"
      >
        <span
          class="inline-flex items-center px-2.5 py-1 rounded-full bg-surface/85 backdrop-blur-md border border-line text-[11px] font-medium text-ink-muted"
        >
          {{ t.stage.dragHint }}
        </span>

        <button
          v-if="project.fgImage"
          type="button"
          class="pointer-events-auto inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface/90 backdrop-blur-md border border-line hover:border-accent text-[11px] font-medium text-ink hover:text-accent transition-colors"
          :title="t.photo.removeFg"
          @pointerdown.stop
          @click.stop="emit('remove-fg')"
        >
          <span>3D Parallax</span>
          <X class="w-3 h-3" />
        </button>
      </div>

      <!-- 底部極簡控制條 -->
      <div
        class="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2"
        @pointerdown.stop
      >
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors backdrop-blur-md"
            :class="
              autoMotion
                ? 'bg-ink text-surface border-ink'
                : 'bg-surface/88 text-ink border-line hover:border-line-strong hover:bg-surface'
            "
            @click="toggleAutoMotion"
          >
            <Pause v-if="autoMotion" class="w-3.5 h-3.5" />
            <Play v-else class="w-3.5 h-3.5" />
            <span>{{ t.stage.autoSpin }}</span>
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-colors backdrop-blur-md sm:hidden"
            :class="
              gyroEnabled
                ? 'bg-ink text-surface border-ink'
                : 'bg-surface/88 text-ink border-line'
            "
            @click="toggleGyro"
          >
            <Smartphone class="w-3.5 h-3.5" />
            <span>{{ t.stage.gyro }}</span>
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface/88 backdrop-blur-md border border-line text-xs font-medium text-ink-muted hover:text-ink hover:border-line-strong transition-colors"
            :title="t.stage.resetTilt"
            @click="resetTilt"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span class="hidden sm:inline">{{ t.stage.resetTilt }}</span>
          </button>
        </div>

        <!-- 背景色切換小圓點 -->
        <div
          class="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-surface/88 backdrop-blur-md border border-line"
        >
          <span class="text-[11px] font-medium text-ink-muted hidden sm:inline mr-0.5">{{
            t.stage.stageBgLabel
          }}</span>
          <button
            v-for="opt in stageBgOptions"
            :key="opt.id"
            type="button"
            class="w-4 h-4 rounded-full border transition-transform"
            :class="
              project.stageBg === opt.id
                ? 'scale-125 border-ink ring-1 ring-ink ring-offset-1'
                : 'border-line-strong hover:scale-110'
            "
            :style="{ background: opt.swatch }"
            :title="t.stage.bgOptions[opt.id]"
            @click="emit('update:stageBg', opt.id)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
