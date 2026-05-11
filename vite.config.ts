import { defineConfig, type Plugin } from 'vite';
import dts from 'vite-plugin-dts';
import { copyFileSync, existsSync, readdirSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Emit a `.d.cts` alongside each `.d.ts` so the CJS `require` condition in
 * package.json's exports map points to its own file. publint flags packages
 * that reuse `.d.ts` for both `import` and `require` because TypeScript with
 * `node16`/`bundler` resolution treats the file as ESM-typed.
 */
function dualDts(outDir: string): Plugin {
  return {
    name: 'dual-dts',
    // vite-plugin-dts writes .d.ts files to disk in its own closeBundle hook.
    // Run after it so the files are present, then duplicate each as .d.cts.
    closeBundle: {
      order: 'post',
      sequential: true,
      handler() {
        if (!existsSync(outDir)) return;
        for (const file of readdirSync(outDir)) {
          if (!file.endsWith('.d.ts')) continue;
          const src = join(outDir, file);
          const dst = join(outDir, file.replace(/\.d\.ts$/, '.d.cts'));
          copyFileSync(src, dst);
        }
      },
    },
  };
}

/**
 * Prepend `"use client";` to chunks that need it so React Server Component
 * consumers (Next.js 14+, etc.) don't get a runtime error on the hook entries.
 * The directive must be the *first* line of the emitted file.
 */
function useClientBanner(entries: string[]): Plugin {
  return {
    name: 'use-client-banner',
    generateBundle(_, bundle) {
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'chunk') continue;
        const matches = entries.some(
          (e) => chunk.fileName === `${e}.js` || chunk.fileName === `${e}.cjs`
        );
        if (!matches) continue;
        if (chunk.code.startsWith(`'use client'`) || chunk.code.startsWith(`"use client"`)) continue;
        chunk.code = `'use client';\n${chunk.code}`;
      }
    },
  };
}

export default defineConfig({
  plugins: [
    dts({
      include: ['src'],
      rollupTypes: true,
    }),
    dualDts(resolve(__dirname, 'dist')),
    useClientBanner(['react', 'preact']),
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
        qwik: resolve(__dirname, 'src/qwik/index.ts'),
        lit: resolve(__dirname, 'src/lit/index.ts'),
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
        '@builder.io/qwik',
        'lit',
      ],
      output: {
        // Hoist all framework-agnostic core code into one shared chunk that
        // every adapter can import. Hash-suffixed filename for cache busting;
        // the actual import path is opaque to consumers.
        manualChunks: (id) => {
          if (id.includes('/src/core/') || id.includes('/src/types/')) {
            return 'core';
          }
          return undefined;
        },
        preserveModules: false,
      },
    },
  },
});
