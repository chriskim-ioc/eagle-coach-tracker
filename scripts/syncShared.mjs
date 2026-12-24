// Copies shared/src into functions/src/shared so a Firebase deploy includes the shared code.
// Firebase deploys only the functions/ folder, so a relative import to ../shared would break on deploy.
import { cpSync, rmSync, existsSync } from 'node:fs'

const source = new URL('../shared/src', import.meta.url)

if (!existsSync(source)) {
  console.error('shared/src does not exist yet. Nothing to sync.')
  process.exit(0)
}

const target = new URL('../functions/src/shared', import.meta.url)
rmSync(target, { recursive: true, force: true })
cpSync(source, target, {
  recursive: true,
  filter: (source) => !source.endsWith('.test.ts'),
})