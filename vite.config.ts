import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    plugins: [dts({ include: 'src' })],
    build: {
        lib: {
            entry: {
                core: resolve(__dirname, 'src/core/index.ts'),
                react: resolve(__dirname, 'src/integrations/react.ts'),
                vue: resolve(__dirname, 'src/integrations/vue.ts'),
            },
            name: 'DebounceKit',
            formats: ['es'],
        },
        outDir: 'dist',
        minify: false,
        sourcemap: true,
    },
});
