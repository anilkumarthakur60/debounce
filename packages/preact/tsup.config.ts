import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2020',
  banner: { js: "'use client'" },
  external: ['preact', 'preact/hooks', '@anil-labs/debounce-core'],
})
