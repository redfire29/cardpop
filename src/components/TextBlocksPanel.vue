<script setup lang="ts">
import { Eraser, Info, Plus, Trash2 } from 'lucide-vue-next';
import { useI18n } from '../composables/useI18n';
import type { CardProject, CardSkill, TextBackdrop } from '../types/card';

const props = defineProps<{
  project: CardProject;
}>();

const emit = defineEmits<{
  (e: 'update:project', patch: Partial<CardProject>): void;
}>();

const { t } = useI18n();

const backdropOptions: TextBackdrop[] = ['outline', 'glass', 'gradient'];

function addSkill() {
  if (props.project.skills.length >= 3) return;
  const newSkill: CardSkill = {
    id:
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sk_${Date.now()}`,
    name: '',
    damage: '',
    description: '',
    energyCount: 1,
  };
  emit('update:project', {
    skills: [...props.project.skills, newSkill],
  });
}

function updateSkill(index: number, patch: Partial<CardSkill>) {
  const next = props.project.skills.map((skill, i) =>
    i === index ? { ...skill, ...patch } : skill
  );
  emit('update:project', { skills: next });
}

function removeSkill(index: number) {
  emit('update:project', {
    skills: props.project.skills.filter((_, i) => i !== index),
  });
}

function clearAllText() {
  emit('update:project', {
    subTag: '',
    name: '',
    statValue: '',
    skills: [],
    flavorText: '',
    illustrator: '',
    showTypeIcon: false,
  });
}
</script>

<template>
  <div class="space-y-6">
    <!-- 選填說明與一鍵清空 -->
    <div
      class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-paper border border-line"
    >
      <div class="flex items-start gap-2 text-xs text-ink-muted">
        <Info class="w-4 h-4 shrink-0 mt-0.5 text-ink-subtle" />
        <span>{{ t.text.optionalNotice }}</span>
      </div>
      <button
        type="button"
        class="shrink-0 px-2.5 py-1 rounded-lg text-xs font-medium text-ink-muted hover:text-accent hover:bg-surface border border-transparent hover:border-line inline-flex items-center gap-1 transition-colors"
        @click="clearAllText"
      >
        <Eraser class="w-3.5 h-3.5" />
        <span>{{ t.text.clearAllText }}</span>
      </button>
    </div>

    <!-- 全圖文字底襯樣式 -->
    <section
      v-if="project.layoutMode === 'full-art'"
      class="space-y-2.5"
    >
      <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
        {{ t.text.backdropTitle }}
      </h3>
      <div class="grid grid-cols-3 gap-1 p-1 rounded-xl bg-surface-muted border border-line">
        <button
          v-for="mode in backdropOptions"
          :key="mode"
          type="button"
          class="py-1.5 px-2 rounded-lg text-xs font-medium transition-colors"
          :class="
            project.textBackdrop === mode
              ? 'bg-surface text-ink border border-line'
              : 'text-ink-muted hover:text-ink border border-transparent'
          "
          @click="emit('update:project', { textBackdrop: mode })"
        >
          {{ t.text.backdrops[mode] }}
        </button>
      </div>
    </section>

    <!-- 頂部基本資訊 -->
    <section class="p-4 rounded-xl bg-paper border border-line space-y-3.5">
      <h3 class="text-xs font-semibold text-ink">
        {{ t.text.basicInfoTitle }}
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label class="block text-[11px] font-medium text-ink-muted mb-1">{{
            t.text.subTag
          }}</label>
          <input
            type="text"
            class="w-full px-3 py-2 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
            :placeholder="t.text.subTagPlaceholder"
            :value="project.subTag"
            @input="
              emit('update:project', {
                subTag: ($event.target as HTMLInputElement).value,
              })
            "
          />
        </div>

        <div>
          <label class="block text-[11px] font-medium text-ink-muted mb-1">{{
            t.text.cardName
          }}</label>
          <input
            type="text"
            class="w-full px-3 py-2 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
            :placeholder="t.text.cardNamePlaceholder"
            :value="project.name"
            @input="
              emit('update:project', {
                name: ($event.target as HTMLInputElement).value,
              })
            "
          />
        </div>
      </div>

      <div class="grid grid-cols-[100px_1fr] gap-3">
        <div>
          <label class="block text-[11px] font-medium text-ink-muted mb-1">{{
            t.text.statLabel
          }}</label>
          <input
            type="text"
            maxlength="8"
            class="w-full px-3 py-2 rounded-lg bg-surface border border-line text-sm text-ink focus:outline-none focus:border-ink transition-colors"
            :value="project.statLabel"
            @input="
              emit('update:project', {
                statLabel: ($event.target as HTMLInputElement).value,
              })
            "
          />
        </div>
        <div>
          <label class="block text-[11px] font-medium text-ink-muted mb-1">{{
            t.text.statValue
          }}</label>
          <input
            type="text"
            maxlength="8"
            placeholder="180"
            class="w-full px-3 py-2 rounded-lg bg-surface border border-line text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
            :value="project.statValue"
            @input="
              emit('update:project', {
                statValue: ($event.target as HTMLInputElement).value,
              })
            "
          />
        </div>
      </div>
    </section>

    <!-- 技能 / 效果文字欄 -->
    <section class="space-y-3">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-xs font-semibold text-ink-muted tracking-wide">
          {{ t.text.skillsTitle }}
        </h3>
        <button
          type="button"
          class="px-2.5 py-1.5 rounded-lg text-xs font-medium border inline-flex items-center gap-1 transition-colors"
          :class="
            project.skills.length >= 3
              ? 'bg-surface-muted text-ink-subtle border-line cursor-not-allowed'
              : 'bg-surface text-ink border-line hover:border-ink'
          "
          :disabled="project.skills.length >= 3"
          @click="addSkill"
        >
          <Plus class="w-3.5 h-3.5" />
          <span>{{
            project.skills.length >= 3 ? t.text.maxSkills : t.text.addSkill
          }}</span>
        </button>
      </div>

      <div
        v-for="(skill, idx) in project.skills"
        :key="skill.id"
        class="p-3.5 rounded-xl bg-paper border border-line space-y-2.5"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-medium text-ink-muted">{{
              t.text.energyCount
            }}</span>
            <div class="inline-flex p-0.5 rounded-lg bg-surface-muted border border-line">
              <button
                v-for="count in [0, 1, 2, 3, 4]"
                :key="count"
                type="button"
                class="w-6 h-6 rounded-md text-xs font-medium transition-colors"
                :class="
                  skill.energyCount === count
                    ? 'bg-surface text-ink border border-line'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                "
                @click="updateSkill(idx, { energyCount: count })"
              >
                {{ count }}
              </button>
            </div>
          </div>

          <button
            type="button"
            class="p-1.5 rounded-lg text-ink-muted hover:text-accent hover:bg-surface transition-colors"
            @click="removeSkill(idx)"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>

        <div class="grid grid-cols-[1fr_92px] gap-2">
          <input
            type="text"
            class="px-3 py-1.5 rounded-lg bg-surface border border-line text-sm font-medium text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
            :placeholder="t.text.skillNamePlaceholder"
            :value="skill.name"
            @input="
              updateSkill(idx, {
                name: ($event.target as HTMLInputElement).value,
              })
            "
          />
          <input
            type="text"
            maxlength="8"
            class="px-3 py-1.5 rounded-lg bg-surface border border-line text-sm font-medium text-right text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
            :placeholder="t.text.skillDamage"
            :value="skill.damage"
            @input="
              updateSkill(idx, {
                damage: ($event.target as HTMLInputElement).value,
              })
            "
          />
        </div>

        <textarea
          rows="2"
          class="w-full px-3 py-2 rounded-lg bg-surface border border-line text-xs text-ink placeholder:text-ink-subtle resize-none focus:outline-none focus:border-ink transition-colors"
          :placeholder="t.text.skillDescPlaceholder"
          :value="skill.description"
          @input="
            updateSkill(idx, {
              description: ($event.target as HTMLTextAreaElement).value,
            })
          "
        />
      </div>
    </section>

    <!-- 底部引言與署名 -->
    <section class="p-4 rounded-xl bg-paper border border-line space-y-3">
      <h3 class="text-xs font-semibold text-ink">
        {{ t.text.footerTitle }}
      </h3>
      <div>
        <label class="block text-[11px] font-medium text-ink-muted mb-1">{{
          t.text.flavorText
        }}</label>
        <textarea
          rows="2"
          class="w-full px-3 py-2 rounded-lg bg-surface border border-line text-xs text-ink placeholder:text-ink-subtle resize-none focus:outline-none focus:border-ink transition-colors"
          :placeholder="t.text.flavorPlaceholder"
          :value="project.flavorText"
          @input="
            emit('update:project', {
              flavorText: ($event.target as HTMLTextAreaElement).value,
            })
          "
        />
      </div>
      <div>
        <label class="block text-[11px] font-medium text-ink-muted mb-1">{{
          t.text.illustrator
        }}</label>
        <input
          type="text"
          class="w-full px-3 py-2 rounded-lg bg-surface border border-line text-xs text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink transition-colors"
          :placeholder="t.text.illustratorPlaceholder"
          :value="project.illustrator"
          @input="
            emit('update:project', {
              illustrator: ($event.target as HTMLInputElement).value,
            })
          "
        />
      </div>
    </section>
  </div>
</template>
