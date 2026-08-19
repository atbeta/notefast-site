import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://notefast.app',
  markdown: {
    shikiConfig: {
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
      defaultColor: false,
    },
  },
});
