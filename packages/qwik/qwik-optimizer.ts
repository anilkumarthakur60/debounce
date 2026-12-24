import { createOptimizer, type TransformModule } from '@builder.io/qwik/optimizer'
import { basename, dirname } from 'node:path'

const optimizer = createOptimizer()

/**
 * Run Qwik's optimizer over a single module, keeping every QRL inline.
 *
 * `qwikVite()` normally does this, but it doesn't support the Vite version used
 * in this workspace, so the build and the tests call the optimizer directly.
 */
export async function optimize(
  path: string,
  code: string,
  mode: 'lib' | 'dev',
): Promise<TransformModule> {
  const result = await (
    await optimizer
  ).transformModules({
    srcDir: dirname(path),
    input: [{ path: basename(path), code }],
    entryStrategy: { type: 'inline' },
    mode,
    sourceMaps: true,
    transpileTs: true,
    transpileJsx: true,
  })

  const errors = result.diagnostics.filter((d) => d.category === 'error')
  if (errors.length > 0) throw new Error(errors.map((d) => d.message).join('\n'))

  const [output] = result.modules
  if (result.modules.length !== 1 || !output) {
    throw new Error(`Expected one optimized module for ${path}, got ${result.modules.length}`)
  }
  return output
}
