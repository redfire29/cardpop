<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import {
  BookOpen,
  Film,
  Image as ImageIcon,
  RotateCcw,
  Share2,
  Sparkles,
  Type,
} from 'lucide-vue-next';
import { useI18n } from '../composables/useI18n';
import { createBlankCard, createDemoCard, isBuiltInDemoFg } from '../data/presets';
import type { CardSceneEngine } from '../engine/CardSceneEngine';
import {
  deleteBinderCard,
  listBinderCards,
  loadActiveDraft,
  saveActiveDraft,
  saveToBinder,
  type BinderEntry,
} from '../storage/cardStorage';
import type { CardProject, Locale, StageBg } from '../types/card';
import BinderDrawer from './BinderDrawer.vue';
import CardStage3D from './CardStage3D.vue';
import ExportPanel from './ExportPanel.vue';
import FoilStylePanel from './FoilStylePanel.vue';
import PhotoLayerPanel from './PhotoLayerPanel.vue';
import TextBlocksPanel from './TextBlocksPanel.vue';

type EditorTab = 'photo' | 'foil' | 'text' | 'export';

const { locale, t, setLocale } = useI18n();

const project = ref<CardProject>(createDemoCard(locale.value));
const activeTab = ref<EditorTab>('photo');
const engineRef = shallowRef<CardSceneEngine | null>(null);
const binderOpen = ref(false);
const binderEntries = ref<BinderEntry[]>([]);
const toastMessage = ref<string | null>(null);

let draftSaveTimer: number | null = null;
let toastTimer: number | null = null;

const localeChoices: Array<{ code: Locale; label: string }> = [
  { code: 'zh-TW', label: '繁中' },
  { code: 'en', label: 'EN' },
  { code: 'ja', label: '日本語' },
];

function showToast(msg: string) {
  toastMessage.value = msg;
  if (toastTimer !== null) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastMessage.value = null;
  }, 2600);
}

function scheduleDraftSave() {
  if (draftSaveTimer !== null) window.clearTimeout(draftSaveTimer);
  draftSaveTimer = window.setTimeout(() => {
    saveActiveDraft(project.value).catch(() => {});
  }, 350);
}

function patchProject(patch: Partial<CardProject>) {
  project.value = {
    ...project.value,
    ...patch,
    updatedAt: Date.now(),
  };
  scheduleDraftSave();
}

function replaceProject(next: CardProject) {
  project.value = next;
  scheduleDraftSave();
}

function updateStageBg(bg: StageBg) {
  patchProject({ stageBg: bg });
}

function onEngineReady(engine: CardSceneEngine) {
  engineRef.value = engine;
}

async function refreshBinder() {
  binderEntries.value = await listBinderCards();
}

async function openBinder() {
  await refreshBinder();
  binderOpen.value = true;
}

async function handleSaveCurrent() {
  const thumb = engineRef.value?.captureThumbnailDataUrl() ?? '';
  await saveToBinder(project.value, thumb);
  await refreshBinder();
  showToast(t.value.binder.savedToast);
}

async function handleSaveAsNew() {
  const copyId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `cp_${Date.now()}`;
  const cloned: CardProject = {
    ...JSON.parse(JSON.stringify(project.value)),
    id: copyId,
    updatedAt: Date.now(),
  };
  project.value = cloned;
  const thumb = engineRef.value?.captureThumbnailDataUrl() ?? '';
  await saveToBinder(cloned, thumb);
  await refreshBinder();
  showToast(t.value.binder.savedToast);
}

function handleNewBlank() {
  replaceProject(createBlankCard());
  binderOpen.value = false;
  activeTab.value = 'photo';
}

function handleNewDemo() {
  replaceProject(createDemoCard(locale.value));
  binderOpen.value = false;
}

function handleLoadEntry(entry: BinderEntry) {
  replaceProject(JSON.parse(JSON.stringify(entry.project)));
  binderOpen.value = false;
  showToast(t.value.binder.loadedToast);
}

async function handleDuplicateEntry(entry: BinderEntry) {
  const copyId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `cp_${Date.now()}`;
  const cloned: CardProject = {
    ...JSON.parse(JSON.stringify(entry.project)),
    id: copyId,
    name: entry.project.name ? `${entry.project.name} (2)` : '',
    updatedAt: Date.now(),
  };
  await saveToBinder(cloned, entry.thumbnail);
  await refreshBinder();
}

async function handleDeleteEntry(id: string) {
  await deleteBinderCard(id);
  await refreshBinder();
}

onMounted(async () => {
  const saved = await loadActiveDraft();
  if (saved) {
    if (isBuiltInDemoFg(saved.fgImage)) {
      saved.fgImage = null;
      saveActiveDraft(saved).catch(() => {});
    }
    project.value = saved;
  }
  await refreshBinder();
});

onBeforeUnmount(() => {
  if (draftSaveTimer !== null) window.clearTimeout(draftSaveTimer);
  if (toastTimer !== null) window.clearTimeout(toastTimer);
});
</script>

<template>
  <div class="min-h-screen flex flex-col bg-paper text-ink">
    <!-- Top Navbar（溫潤極簡單列） -->
    <header
      class="sticky top-0 z-30 bg-paper/90 backdrop-blur-md border-b border-line px-4 sm:px-8 h-14 flex items-center"
    >
      <div class="max-w-6xl w-full mx-auto flex items-center justify-between gap-3">
        <!-- Brand -->
        <div class="flex items-baseline gap-2.5 min-w-0">
          <h1 class="text-base sm:text-lg font-bold tracking-tight text-ink">
            CardPop
          </h1>
          <span class="text-xs text-ink-subtle truncate hidden sm:inline">
            {{ t.brandTagline }}
          </span>
        </div>

        <!-- Right Controls -->
        <div class="flex items-center gap-2">
          <!-- 三語系分段切換 -->
          <div
            class="inline-flex items-center p-0.5 rounded-lg bg-surface-muted border border-line"
          >
            <button
              v-for="loc in localeChoices"
              :key="loc.code"
              type="button"
              class="px-2 py-1 rounded-md text-[11px] font-medium transition-colors"
              :class="
                locale === loc.code
                  ? 'bg-surface text-ink border border-line/80'
                  : 'text-ink-muted hover:text-ink border border-transparent'
              "
              @click="setLocale(loc.code)"
            >
              {{ loc.label }}
            </button>
          </div>

          <button
            type="button"
            class="px-2.5 py-1.5 rounded-lg text-xs font-medium text-ink-muted hover:text-ink hover:bg-surface-muted transition-colors hidden md:inline-flex items-center gap-1.5"
            @click="handleNewDemo"
          >
            <RotateCcw class="w-3.5 h-3.5" />
            <span>{{ t.nav.resetDemo }}</span>
          </button>

          <button
            type="button"
            class="px-3 py-1.5 rounded-lg bg-surface border border-line hover:border-line-strong text-xs font-medium text-ink inline-flex items-center gap-1.5 transition-colors"
            @click="openBinder"
          >
            <BookOpen class="w-3.5 h-3.5 text-ink-muted" />
            <span class="hidden sm:inline">{{ t.nav.binder }}</span>
            <span
              v-if="binderEntries.length > 0"
              class="px-1.5 py-0.2 rounded-full bg-surface-muted text-ink-muted text-[10px] font-semibold"
            >
              {{ binderEntries.length }}
            </span>
          </button>

          <button
            type="button"
            class="px-3.5 py-1.5 rounded-lg bg-ink hover:bg-ink/90 text-surface text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
            @click="activeTab = 'export'"
          >
            <Share2 class="w-3.5 h-3.5" />
            <span>{{ t.nav.exportBtn }}</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Studio Workspace -->
    <main class="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-5 sm:py-7">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <!-- 左側：3D 即時預覽舞台 -->
        <div class="lg:col-span-6 lg:sticky lg:top-20">
          <CardStage3D
            :project="project"
            @update:stage-bg="updateStageBg"
            @remove-fg="patchProject({ fgImage: null })"
            @engine-ready="onEngineReady"
            @notify="showToast"
          />
        </div>

        <!-- 右側：無印極簡分頁工作面板 -->
        <div
          class="lg:col-span-6 bg-surface border border-line rounded-2xl overflow-hidden flex flex-col"
        >
          <!-- Segmented Tab Navigation -->
          <div class="p-2 border-b border-line bg-paper/60">
            <nav class="grid grid-cols-4 gap-1 p-1 rounded-xl bg-surface-muted">
              <button
                type="button"
                class="py-2 px-2 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1.5 text-[11px] sm:text-xs font-medium transition-colors"
                :class="
                  activeTab === 'photo'
                    ? 'bg-surface text-ink border border-line'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                "
                @click="activeTab = 'photo'"
              >
                <ImageIcon class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">{{ t.tabs.photo }}</span>
              </button>

              <button
                type="button"
                class="py-2 px-2 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1.5 text-[11px] sm:text-xs font-medium transition-colors"
                :class="
                  activeTab === 'foil'
                    ? 'bg-surface text-ink border border-line'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                "
                @click="activeTab = 'foil'"
              >
                <Sparkles class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">{{ t.tabs.foil }}</span>
              </button>

              <button
                type="button"
                class="py-2 px-2 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1.5 text-[11px] sm:text-xs font-medium transition-colors"
                :class="
                  activeTab === 'text'
                    ? 'bg-surface text-ink border border-line'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                "
                @click="activeTab = 'text'"
              >
                <Type class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">{{ t.tabs.text }}</span>
              </button>

              <button
                type="button"
                class="py-2 px-2 rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1.5 text-[11px] sm:text-xs font-medium transition-colors"
                :class="
                  activeTab === 'export'
                    ? 'bg-ink text-surface border border-ink'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                "
                @click="activeTab = 'export'"
              >
                <Film class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">{{ t.tabs.export }}</span>
              </button>
            </nav>
          </div>

          <!-- Tab Content -->
          <div class="p-5 sm:p-6 lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto muji-scroll">
            <PhotoLayerPanel
              v-if="activeTab === 'photo'"
              :project="project"
              @update:project="patchProject"
              @notify="showToast"
            />
            <FoilStylePanel
              v-else-if="activeTab === 'foil'"
              :project="project"
              @update:project="patchProject"
            />
            <TextBlocksPanel
              v-else-if="activeTab === 'text'"
              :project="project"
              @update:project="patchProject"
            />
            <ExportPanel
              v-else
              :project="project"
              :engine="engineRef"
              @update:project="patchProject"
              @replace:project="replaceProject"
              @notify="showToast"
            />
          </div>
        </div>
      </div>
    </main>

    <!-- 我的卡冊抽屜 -->
    <BinderDrawer
      :open="binderOpen"
      :entries="binderEntries"
      :active-id="project.id"
      @close="binderOpen = false"
      @save-current="handleSaveCurrent"
      @save-as-new="handleSaveAsNew"
      @new-blank="handleNewBlank"
      @new-demo="handleNewDemo"
      @load-entry="handleLoadEntry"
      @duplicate-entry="handleDuplicateEntry"
      @delete-entry="handleDeleteEntry"
    />

    <!-- 極簡浮動 Toast -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-3 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-3 opacity-0"
    >
      <div
        v-if="toastMessage"
        class="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-ink text-surface text-xs font-medium whitespace-nowrap"
      >
        {{ toastMessage }}
      </div>
    </Transition>
  </div>
</template>
