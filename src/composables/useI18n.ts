import { computed, ref } from 'vue';
import { MESSAGES } from '../i18n/messages';
import type { Locale } from '../types/card';

const STORAGE_KEY = 'cardpop-locale';

function detectInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'zh-TW';
  const saved = window.localStorage.getItem(STORAGE_KEY) as Locale | null;
  if (saved && saved in MESSAGES) return saved;
  const navLang = navigator.language.toLowerCase();
  if (navLang.startsWith('ja')) return 'ja';
  if (navLang.startsWith('en')) return 'en';
  return 'zh-TW';
}

const currentLocale = ref<Locale>(detectInitialLocale());

export function useI18n() {
  const t = computed(() => MESSAGES[currentLocale.value]);

  function setLocale(next: Locale) {
    currentLocale.value = next;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.lang = next;
    }
  }

  return {
    locale: currentLocale,
    t,
    setLocale,
  };
}
