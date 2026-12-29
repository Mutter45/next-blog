import test from 'node:test'
import assert from 'node:assert/strict'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { comments, likes } from '../src/lib/community-schema.ts'
import { randomBytes } from 'node:crypto'
import { Client } from 'pg'
import { NextRequest } from 'next/server.js'
import { community } from '../src/lib/community.ts'

test('GitHub session and persistent article interactions', async (t) => {
  const url = new URL(process.env.BLOG_TEST_DATABASE_URL)
  assert.ok(['localhost', '127.0.0.1'].includes(url.hostname))
  const schema = 'test_' + randomBytes(8).toString('hex')
  const db = new Client({ connectionString: url.href })
  await db.connect()
  await db.query('CREATE SCHEMA ' + schema)
  t.after(async () => {
    await db.query('DROP SCHEMA ' + schema + ' CASCADE')
    await db.end()
  })
  await db.query('SET search_path TO ' + schema)
  const orm = drizzle(db)
  const config = { migrationsFolder: 'drizzle', migrationsSchema: schema }
  await migrate(orm, config)
  await migrate(orm, config)
  url.searchParams.set('options', '-c search_path=' + schema)
  const origin = 'http://localhost:3000'
  Object.assign(process.env, {
    BLOG_DATABASE_URL: url.href,
    BLOG_ORIGIN: origin,
    BLOG_GITHUB_ID: 'test',
    BLOG_GITHUB_SECRET: 'test',
  })
  let cookie = ''
  const call = (body, query = 'slug=a', source = origin) =>
    community(
      new NextRequest(origin + '/api/community?' + query, {
        method: body ? 'POST' : 'GET',
        headers: { cookie, origin: source, 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      }),
      ['a', 'b'],
    )
  const like = { type: 'like', liked: true }
  const comment = { type: 'comment', body: '你好 <script> & world', login: 'fake' }
  assert.equal((await call(like)).status, 401)
  assert.equal((await call(comment)).status, 401)
  assert.equal((await call(null, 'slug=bad')).status, 404)
  const login = await call(null, 'slug=a&login=en')
  const state = new URL(login.headers.get('location')).searchParams.get('state')
  cookie = 'blog_flow=' + login.cookies.get('blog_flow').value
  assert.equal((await call(null, 'state=bad&code=x')).status, 400)
  const mock = t.mock.method(globalThis, 'fetch', async (url) => {
    if (url === 'https://github.com/login/oauth/access_token')
      return Response.json({ access_token: 'mock' })
    assert.equal(url, 'https://api.github.com/user')
    return Response.json({ id: 123, login: 'reader' })
  })
  const session = await call(null, 'state=' + state + '&code=x')
  assert.equal(session.headers.get('location'), origin + '/en/blog/a#community')
  assert.equal(mock.mock.callCount(), 2)
  cookie = 'blog_session=' + session.cookies.get('blog_session').value
  assert.equal((await call(like, 'slug=a', 'https://example.org')).status, 403)
  for (const response of await Promise.all([call(like), call(like), call(like)]))
    assert.equal((await response.json()).likes, 1)
  assert.equal((await call({ ...comment, body: '  ' })).status, 400)
  assert.equal((await call(comment)).status, 200)
  assert.equal((await call(comment)).status, 429)
  assert.equal((await orm.select().from(comments))[0].login, 'reader')
  assert.equal(await orm.$count(likes), 1)
  assert.equal((await (await call(null, 'slug=b')).json()).likes, 0)
  assert.equal((await (await call({ ...like, liked: false })).json()).likes, 0)
  assert.equal((await call({ type: 'logout' })).status, 200)
  assert.equal((await call(like)).status, 401)
  const guest = await (await call()).json()
  assert.equal(guest.login, null)
  assert.equal(guest.comments[0].body, comment.body)
})
