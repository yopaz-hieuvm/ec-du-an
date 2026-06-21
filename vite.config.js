import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
        ViteImageOptimizer({
            png: {
                quality: 80,
                compressionLevel: 9,
            },
            jpeg: {
                quality: 78,
                progressive: true,
            },
            jpg: {
                quality: 78,
                progressive: true,
            },
            webp: {
                quality: 78,
            },
            avif: {
                quality: 55,
            },
            svg: {
                multipass: true,
                plugins: [
                    {
                        name: 'preset-default',
                    },
                ],
            },
        }),
    ],
    resolve: {
        alias: [
            {
                find: '@/images',
                replacement: fileURLToPath(new URL('./resources/images', import.meta.url)),
            },
            {
                find: '@',
                replacement: fileURLToPath(new URL('./resources/js', import.meta.url)),
            },
        ],
    },
});
