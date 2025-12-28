// vite.config.ts

import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');

  return {
    server: {
      // *** הותאם ל-Nginx Gateway: ***
      port: 5173, // חזר לפורט ברירת המחדל של Vite
      host: '0.0.0.0', // חיוני כדי להיות נגיש על ידי Nginx
      // --- הוסף רק אם יש בעיות ב-HMR! ---
      watch: {
        usePolling: true
      },

    },

    plugins: [react()],
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname),
      },
    },
  };
});