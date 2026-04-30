import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    dts({
      include: ['src'],
      rollupTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        react: resolve(__dirname, 'src/react/index.ts'),
        vue: resolve(__dirname, 'src/vue/index.ts'),
        svelte: resolve(__dirname, 'src/svelte/index.ts'),
        solid: resolve(__dirname, 'src/solid/index.ts'),
        angular: resolve(__dirname, 'src/angular/index.ts'),
        preact: resolve(__dirname, 'src/preact/index.ts'),
      },
      // Dual-package: ESM + CJS so the library works in modern bundlers,
      // legacy Node, and Jest without extra setup.
      formats: ['es', 'cjs'],
      fileName: (format, entryName) => {
        const ext = format === 'cjs' ? 'cjs' : 'js';
        return `${entryName}.${ext}`;
      },
    },
    outDir: 'dist',
    minify: false,
    sourcemap: true,
    rollupOptions: {
      external: [
        'react',
        'vue',
        'svelte',
        'svelte/store',
        'solid-js',
        '@angular/core',
        'preact',
        'preact/hooks',
      ],
      output: {
        // Keep entries as separate files; don't hoist shared code into a
        // hashed chunk (cleaner package, predictable imports).
        preserveModules: false,
      },
    },
  },
});
