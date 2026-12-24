import { readFile } from 'node:fs/promises'
import { defineConfig } from 'tsup'
import { optimize } from './qwik-optimizer'

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: true,
  target: 'es2020',
  external: ['@builder.io/qwik', '@anil-labs/debounce-core'],
  // Consumers' optimizers only process library files named `*.qwik.*`.
  outExtension: ({ format }) => ({ js: format === 'esm' ? '.qwik.mjs' : '.qwik.cjs' }),
  esbuildPlugins: [
    {
      name: 'qwik-optimizer',
      setup(build) {
        build.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, async ({ path }) => {
          const output = await optimize(path, await readFile(path, 'utf8'), 'lib')
          return { contents: output.code, loader: 'js' }
        })
      },
    },
  ],
})
