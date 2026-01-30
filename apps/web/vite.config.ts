import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [sveltekit()],
  server: {
    port: 3001,
    host: true,
    allowedHosts: [
      'localhost',
      'ziro.local',
      'www.ziro.local',
      'templates.ziro.local',
      'demo.ziro.local',
      '.ziro.local',
    ],
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
  preview: {
    host: true,
    allowedHosts: [
      'localhost',
      'ziro.local',
      'www.ziro.local',
      'templates.ziro.local',
      'demo.ziro.local',
      'admin.ziro.local',
      '.ziro.local',
    ],
  },
});
