import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://redfire29.github.io',
  output: 'static',
  base: process.env.GITHUB_ACTIONS ? '/cardpop' : '/',
  integrations: [vue()],
  vite: {
    plugins: [tailwindcss()],
  },
});
