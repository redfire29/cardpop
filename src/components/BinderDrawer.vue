<script setup lang="ts">
import {
  BookOpen,
  Copy,
  FilePlus2,
  Save,
  Sparkles,
  Trash2,
  X,
} from 'lucide-vue-next';
import { useI18n } from '../composables/useI18n';
import type { BinderEntry } from '../storage/cardStorage';

defineProps<{
  open: boolean;
  entries: BinderEntry[];
  activeId: string;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save-current'): void;
  (e: 'save-as-new'): void;
  (e: 'new-blank'): void;
  (e: 'new-demo'): void;
  (e: 'load-entry', entry: BinderEntry): void;
  (e: 'duplicate-entry', entry: BinderEntry): void;
  (e: 'delete-entry', id: string): void;
}>();

const { t } = useI18n();

function formatDate(ts: number): string {
  try {
    return new Date(ts).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex justify-end bg-ink/30 backdrop-blur-[2px]"
      @click.self="emit('close')"
    >
      <aside
        class="w-full max-w-md h-full bg-surface border-l border-line flex flex-col"
      >
        <!-- Header -->
        <div class="p-4 border-b border-line bg-paper flex items-center justify-between gap-2">
          <div>
            <h2 class="font-semibold text-base text-ink flex items-center gap-2">
              <BookOpen class="w-4 h-4 text-ink-muted" />
              <span>{{ t.binder.title }}</span>
            </h2>
            <p class="text-[11px] text-ink-muted mt-0.5">
              {{ t.binder.subtitle }}
            </p>
          </div>
          <button
            type="button"
            class="p-1.5 rounded-lg bg-surface border border-line hover:border-ink text-ink-muted hover:text-ink transition-colors"
            :aria-label="t.common.close"
            @click="emit('close')"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <!-- Action Bar -->
        <div class="p-3.5 border-b border-line bg-surface grid grid-cols-2 gap-2">
          <button
            type="button"
            class="py-2 px-3 rounded-lg bg-ink hover:bg-ink/90 text-surface text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            @click="emit('save-current')"
          >
            <Save class="w-3.5 h-3.5" />
            <span>{{ t.binder.saveCurrent }}</span>
          </button>
          <button
            type="button"
            class="py-2 px-3 rounded-lg bg-paper border border-line hover:border-ink text-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            @click="emit('save-as-new')"
          >
            <Copy class="w-3.5 h-3.5 text-ink-muted" />
            <span>{{ t.binder.saveAsNew }}</span>
          </button>
          <button
            type="button"
            class="py-2 px-3 rounded-lg bg-surface border border-line hover:border-ink text-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            @click="emit('new-blank')"
          >
            <FilePlus2 class="w-3.5 h-3.5 text-ink-muted" />
            <span>{{ t.binder.newBlank }}</span>
          </button>
          <button
            type="button"
            class="py-2 px-3 rounded-lg bg-surface border border-line hover:border-ink text-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
            @click="emit('new-demo')"
          >
            <Sparkles class="w-3.5 h-3.5 text-ink-muted" />
            <span>{{ t.binder.newDemo }}</span>
          </button>
        </div>

        <!-- Saved Cards List -->
        <div class="flex-1 overflow-y-auto muji-scroll p-4 space-y-2.5 bg-paper/50">
          <div
            v-if="entries.length === 0"
            class="p-8 text-center rounded-xl bg-surface border border-dashed border-line-strong text-xs text-ink-muted"
          >
            {{ t.binder.empty }}
          </div>

          <div
            v-for="entry in entries"
            :key="entry.id"
            class="p-3 rounded-xl bg-surface border flex items-center gap-3 transition-colors"
            :class="entry.id === activeId ? 'border-ink' : 'border-line'"
          >
            <img
              v-if="entry.thumbnail"
              :src="entry.thumbnail"
              alt="Card thumbnail"
              class="w-12 h-17 object-cover rounded-md border border-line shrink-0 bg-ink"
            />
            <div class="flex-1 min-w-0">
              <div class="font-semibold text-sm text-ink truncate">
                {{ entry.project.name || t.binder.untitled }}
              </div>
              <div class="text-[11px] text-ink-subtle mt-0.5">
                {{ formatDate(entry.updatedAt) }}
              </div>
              <div class="flex flex-wrap gap-1.5 mt-2">
                <button
                  type="button"
                  class="px-2.5 py-1 rounded-md bg-paper border border-line hover:border-ink text-[11px] font-medium text-ink transition-colors"
                  @click="emit('load-entry', entry)"
                >
                  {{ t.binder.load }}
                </button>
                <button
                  type="button"
                  class="px-2 py-1 rounded-md bg-surface border border-line hover:border-ink text-[11px] text-ink-muted hover:text-ink transition-colors"
                  :title="t.binder.duplicate"
                  @click="emit('duplicate-entry', entry)"
                >
                  <Copy class="w-3 h-3" />
                </button>
                <button
                  type="button"
                  class="px-2 py-1 rounded-md bg-surface border border-line hover:border-accent text-[11px] text-ink-muted hover:text-accent transition-colors"
                  :title="t.binder.delete"
                  @click="emit('delete-entry', entry.id)"
                >
                  <Trash2 class="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </Teleport>
</template>
