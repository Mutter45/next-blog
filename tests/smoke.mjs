import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { setTimeout as delay } from 'node:timers/promises'

const socket = createServer()
await new Promise((resolve) => socket.listen(0, '127.0.0.1', resolve))
const { port } = socket.address()
await new Promise((resolve) => socket.close(resolve))
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', String(port)],
  {
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    stdio: 'pipe',
  },
)
let output = ''
server.stdout.on('data', (chunk) => {
  output += chunk
})
server.stderr.on('data', (chunk) => {
  output += chunk
})
try {
  const base = 'http://127.0.0.1:' + port
  let ready = false
  for (let i = 0; i < 100 && server.exitCode === null; i++) {
    try {
      await fetch(base + '/zh')
      ready = true
      break
    } catch {
      await delay(300)
    }
  }
  assert.ok(ready, 'Server did not start: ' + output)
  for (const [path, status, text] of [
    ['/zh', 200, '代码与成长'],
    ['/en', 200, 'Code &amp; Growth'],
    ['/en/blog?category=leetcode', 200, 'Two Sum'],
    ['/en/blog/leetcode-reverse-list', 200, 'Reverse Linked List'],
    ['/zh/blog/missing-post', 404, ''],
    ['/en/about', 200, 'About'],
    ['/en/feed.xml', 200, '<rss'],
    ['/sitemap.xml', 200, '<urlset'],
    ['/robots.txt', 200, 'Sitemap:'],
  ]) {
    const response = await fetch(base + path)
    assert.equal(response.status, status, path)
    assert.ok((await response.text()).includes(text), path + ' missing ' + text)
    console.log('PASS', path)
  }
} finally {
  server.kill()
}
