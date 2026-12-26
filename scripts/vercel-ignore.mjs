import { spawnSync } from 'node:child_process'

// Vercel skips on 0. Build on missing history, first deploy or manual redeploy.
const previous = process.env.VERCEL_GIT_PREVIOUS_SHA
const ignored = [
  'README.md',
  'CHANGELOG.md',
  'docs/',
  '.github/workflows/',
  'scripts/sync-readme.mjs',
]
let skip = false
if (/^[a-f0-9]{40}$/i.test(previous ?? '') && previous !== process.env.VERCEL_GIT_COMMIT_SHA) {
  const diff = spawnSync('git', [
    'diff',
    '--quiet',
    '--no-renames',
    previous,
    'HEAD',
    '--',
    '.',
    ...ignored.map((path) => ':(exclude,top)' + path),
  ])
  skip = diff.status === 0
}
console.log(skip ? 'Skipping documentation or workflow updates' : 'Building site')
process.exitCode = skip ? 0 : 1
