import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [vue()],
    server: {
        port: 5173,
        proxy: {
            '/api': 'http://localhost:3000',
            '/images': 'http://localhost:3000',
            '/uploads': 'http://localhost:3000',
            '/css': 'http://localhost:3000'
        }
    },
    build: {
        outDir: '../server/public/client',
        emptyOutDir: true
    }
});
