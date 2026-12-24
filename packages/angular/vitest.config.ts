import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

const core = fileURLToPath(new URL('../core/src/index.ts', import.meta.url))
const test = {
  environment: 'happy-dom',
  include: ['test/**/*.test.{ts,tsx}'],
}

export default defineConfig({
  test: {
    // Angular 16-18 reject signal writes inside effects, later versions don't,
    // so the same suite runs against both behaviours.
    projects: [
      {
        resolve: { alias: { '@anil-labs/debounce-core': core } },
        test: { ...test, name: 'angular-latest' },
      },
      {
        resolve: {
          alias: { '@anil-labs/debounce-core': core, '@angular/core': 'angular-core-18' },
        },
        test: { ...test, name: 'angular-18' },
      },
    ],
  },
})
