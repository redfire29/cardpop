<script setup lang="ts">
import { useI18n } from '../composables/useI18n';
import { CRAFT_PRESETS, type CraftPreset } from '../data/presets';
import {
  CARD_THEMES,
  type BorderStyle,
  type CardProject,
  type FoilType,
  type ThemeId,
} from '../types/card';

const props = defineProps<{
  project: CardProject;
}>();

const emit = defineEmits<{
  (e: 'update:project', patch: Partial<CardProject>): void;
}>();

const { t } = useI18n();

const foilOptions: Array<{ id: FoilType; swatch: string }> = [
  {
    id: 'matte',
    swatch: 'linear-gradient(135deg, #f3efe6 0%, #dcd4c6 100%)',
  },
  {
    id: 'diagonal',
    swatch:
      'repeating-linear-gradient(45deg, #7df9ff 0px, #ff85d1 8px, #ffe875 16px, #72ffad 24px)',
  },
  {
    id: 'textured',
    swatch:
      'repeating-linear-gradient(15deg, rgba(255,255,255,0.45) 0 1.5px, transparent 1.5px 4px), linear-gradient(135deg, #d7dde8 0%, #9b89ff 48%, #7ec8e3 100%)',
  },
  {
    id: 'cosmos',
    swatch:
      'radial-gradient(circle at 30% 35%, #ffffff 0 2px, transparent 3px), radial-gradient(circle at 70% 65%, #ffd166 0 2.5px, transparent 3.5px), linear-gradient(135deg, #1b1847 0%, #5b3cc4 55%, #2ec4b6 100%)',
  },
  {
    id: 'rainbow',
    swatch:
      'conic-gradient(from 45deg, #ff5d73, #ffd166, #2ec4b6, #4ea8de, #9b89ff, #ff5d73)',
  },
  {
    id: 'gold',
    swatch:
      'repeating-linear-gradient(45deg, rgba(255,255,255,0.28) 0 1px, transparent 1px 3px), linear-gradient(135deg, #e0a429 0%, #fff2b2 42%, #d4941c 72%, #fff8dc 100%)',
  },
];

const borderOptions: BorderStyle[] = ['silver', 'gold', 'holo', 'none'];
const themeList = Object.values(CARD_THEMES);

function applyPreset(preset: CraftPreset) {
  emit('update:project', preset.apply(props.project));
}
</script>

<template>
  <div class="space-y-6">
    <!-- 一鍵工藝風格範本 -->
    <section class="space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.foil.quickTemplates }}
      </h3>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="preset in CRAFT_PRESETS"
          :key="preset.id"
          type="button"
          class="px-3 py-1.5 rounded-full bg-paper border border-line hover:border-ink flex items-center gap-2 text-xs font-medium text-ink transition-colors"
          @click="applyPreset(preset)"
        >
          <span
            class="w-3.5 h-3.5 rounded-full border border-ink/25 shrink-0"
            :style="{ background: preset.swatch }"
          />
          <span>{{ t.presets[preset.id] }}</span>
        </button>
      </div>
    </section>

    <!-- 6 種閃卡光澤工藝 -->
    <section class="space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.foil.foilCraftTitle }}
      </h3>
      <div class="grid grid-cols-2 gap-2.5">
        <button
          v-for="opt in foilOptions"
          :key="opt.id"
          type="button"
          class="p-3 rounded-xl border text-left flex items-start gap-2.5 transition-colors"
          :class="
            project.foilType === opt.id
              ? 'border-ink bg-paper'
              : 'border-line bg-surface hover:border-line-strong'
          "
          @click="emit('update:project', { foilType: opt.id })"
        >
          <div
            class="w-8 h-10 rounded-md border border-ink/20 shrink-0"
            :style="{ background: opt.swatch }"
          />
          <div class="min-w-0">
            <div class="font-semibold text-xs text-ink truncate">
              {{ t.foil.foilTypes[opt.id].name }}
            </div>
            <div class="text-[11px] leading-snug text-ink-muted line-clamp-2 mt-0.5">
              {{ t.foil.foilTypes[opt.id].desc }}
            </div>
          </div>
        </button>
      </div>
    </section>

    <!-- 閃光強度滑桿 -->
    <section class="p-4 rounded-xl bg-paper border border-line space-y-2.5">
      <div class="flex items-center justify-between text-xs font-medium">
        <span>{{ t.foil.intensity }}</span>
        <span class="text-ink-muted tabular-nums">{{ Math.round(project.foilIntensity * 100) }}%</span>
      </div>
      <input
        type="range"
        class="muji-slider"
        min="0"
        max="1"
        step="0.02"
        :value="project.foilIntensity"
        @input="
          emit('update:project', {
            foilIntensity: Number(($event.target as HTMLInputElement).value),
          })
        "
      />
    </section>

    <!-- 邊框材質（分段式選擇） -->
    <section class="space-y-2.5">
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.foil.borderTitle }}
      </h3>
      <div class="grid grid-cols-4 gap-1 p-1 rounded-xl bg-surface-muted border border-line">
        <button
          v-for="b in borderOptions"
          :key="b"
          type="button"
          class="py-1.5 px-2 rounded-lg text-xs font-medium text-center transition-colors"
          :class="
            project.borderStyle === b
              ? 'bg-surface text-ink border border-line'
              : 'text-ink-muted hover:text-ink border border-transparent'
          "
          @click="emit('update:project', { borderStyle: b })"
        >
          {{ t.foil.borders[b] }}
        </button>
      </div>
    </section>

    <!-- 前景反光開關 -->
    <label
      v-if="project.fgImage"
      class="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-paper border border-line cursor-pointer hover:border-line-strong transition-colors"
    >
      <div>
        <div class="font-medium text-xs text-ink">{{ t.foil.fgHoloToggle }}</div>
        <div class="text-[11px] text-ink-muted mt-0.5">{{ t.foil.fgHoloDesc }}</div>
      </div>
      <input
        type="checkbox"
        class="w-4 h-4 accent-ink cursor-pointer shrink-0"
        :checked="project.holoOnForeground"
        @change="
          emit('update:project', {
            holoOnForeground: ($event.target as HTMLInputElement).checked,
          })
        "
      />
    </label>

    <!-- 主題色系與屬性符號 -->
    <section class="p-4 rounded-xl bg-paper border border-line space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-xs font-semibold text-ink">
          {{ t.foil.themeTitle }}
        </h3>
        <label class="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted cursor-pointer">
          <input
            type="checkbox"
            class="w-3.5 h-3.5 accent-ink cursor-pointer"
            :checked="project.showTypeIcon"
            @change="
              emit('update:project', {
                showTypeIcon: ($event.target as HTMLInputElement).checked,
              })
            "
          />
          <span>{{ t.foil.showTypeIcon }}</span>
        </label>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <button
          v-for="item in themeList"
          :key="item.id"
          type="button"
          class="w-7 h-7 rounded-full border border-ink/20 transition-transform"
          :class="
            project.themeId === item.id
              ? 'scale-115 ring-2 ring-ink ring-offset-2 ring-offset-paper'
              : 'hover:scale-105'
          "
          :style="{
            background: `linear-gradient(135deg, ${item.gradientStart}, ${item.gradientEnd})`,
          }"
          :title="t.foil.themes[item.id as Exclude<ThemeId, 'custom'>]"
          @click="emit('update:project', { themeId: item.id })"
        />

        <label
          class="relative w-7 h-7 rounded-full border border-ink/30 overflow-hidden cursor-pointer flex items-center justify-center bg-surface"
          :class="
            project.themeId === 'custom'
              ? 'scale-115 ring-2 ring-ink ring-offset-2 ring-offset-paper'
              : 'hover:scale-105'
          "
          :title="t.foil.themes.custom"
        >
          <span
            class="w-full h-full block"
            :style="{ background: project.customThemeColor }"
          />
          <input
            type="color"
            class="absolute inset-0 opacity-0 cursor-pointer"
            :value="project.customThemeColor"
            @input="
              emit('update:project', {
                themeId: 'custom',
                customThemeColor: ($event.target as HTMLInputElement).value,
              })
            "
          />
        </label>
      </div>
    </section>
  </div>
</template>
