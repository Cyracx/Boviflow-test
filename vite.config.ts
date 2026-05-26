import { wayfinder } from '@laravel/vite-plugin-wayfinder';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';
import { execSync } from 'child_process';

const phpAvailable = (() => {
    try {
        execSync('php -v', { stdio: 'pipe' });
        return true;
    } catch {
        return false;
    }
})();

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            ssr: 'resources/js/ssr.tsx',
            refresh: true,
        }),
        react({
            babel: {
                plugins: ['babel-plugin-react-compiler'],
            },
        }),
        tailwindcss(),
        ...(phpAvailable
            ? [
                  wayfinder({
                      formVariants: true,
                      command:
                          'php artisan wayfinder:generate && node scripts/strip-wayfinder-comments.mjs',
                  }),
              ]
            : []),
    ],
    esbuild: {
        jsx: 'automatic',
        logLevel: 'error',
        target: 'es2020',
    },
    build: {
        target: 'es2020',
        minify: 'esbuild',
        sourcemap: false,
        chunkSizeWarningLimit: 5000,
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor: ['react', 'react-dom'],
                    ui: [
                        '@headlessui/react',
                        '@radix-ui/react-dialog',
                        '@radix-ui/react-select',
                    ],
                },
                inlineDynamicImports: false,
            },
            external: [],
        },
        commonjsOptions: {
            include: /node_modules/,
            transformMixedEsModules: true,
        },
    },
    resolve: {
        dedupe: ['react', 'react-dom'],
    },
});
