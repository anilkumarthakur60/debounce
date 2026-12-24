import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'
import { optimize } from './qwik-optimizer'

const here = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [
    {
      name: 'qwik-optimizer',
      enforce: 'pre',
      async transform(code, id) {
        const path = id.split('?')[0]!
        if (!path.startsWith(here) || path.includes('node_modules') || !/\.tsx?$/.test(path)) return
        const output = await optimize(path, code, 'dev')
        return { code: output.code, map: output.map }
      },
    },
  ],
  resolve: {
    alias: {
      '@anil-labs/debounce-core': fileURLToPath(new URL('../core/src/index.ts', import.meta.url)),
    },
  },
  test: {
    include: ['test/**/*.test.{ts,tsx}'],
  },
})
