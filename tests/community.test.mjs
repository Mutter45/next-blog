import test from 'node:test'
import assert from 'node:assert/strict'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { comments, likes, mailUsers, quotas } from '../src/lib/community-schema.ts'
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

  const cn = 'https://mutter.beauty'
  Object.assign(process.env, {
    BLOG_ORIGIN: cn,
    RESEND_API_KEY: 'fake',
    BLOG_MAIL_FROM: 'login@example.com',
    BLOG_MAIL_KEY: randomBytes(32).toString('hex'),
    VERCEL: '1',
  })
  const send = { email: 'reader@example.com' }
  const mail = (body) => call(body, 'slug=a&email=1', cn)
  assert.equal((await mail(send)).status, 404)
  delete process.env.VERCEL
  let code
  let emailPayload
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(url, 'https://api.resend.com/emails')
    emailPayload = JSON.parse(opts.body)
    code = emailPayload.text.match(/[0-9]{6}/)[0]
    return Response.json({ id: 'test' })
  })
  assert.equal((await mail(send)).status, 200)
  assert.equal(emailPayload.from, 'Mutter Blog <login@example.com>')
  assert.equal(emailPayload.subject, 'Mutter｜登录验证码')
  assert.match(emailPayload.html, /你的登录验证码/)
  assert.match(emailPayload.html, new RegExp(code))
  assert.match(emailPayload.html, /5 分钟/)
  assert.equal((await mail(send)).status, 429)
  assert.equal((await mail({ ...send, code: code === '000000' ? '111111' : '000000' })).status, 401)
  const verify = { ...send, code }
  const attempts = await Promise.all([mail(verify), mail(verify)])
  assert.deepEqual(attempts.map((r) => r.status).sort(), [200, 401])
  cookie = 'blog_session=' + attempts.find((r) => r.ok).cookies.get('blog_session').value
  const firstUser = (await orm.select().from(mailUsers))[0]
  assert.match(firstUser.name, /^(奶油小熊|云朵兔兔|桃子熊猫|星星猫咪|软糖狐狸|糯米海獭)\d{2}$/)
  const thread = await (await call(comment, 'slug=a', cn)).json()
  assert.match(thread.login, /^~(?:奶油小熊|云朵兔兔|桃子熊猫|星星猫咪|软糖狐狸|糯米海獭)\d{2}#/)
  assert.equal(JSON.stringify(thread).includes(send.email), false)
  assert.equal((await call(like, 'slug=a', cn)).status, 200)
  assert.equal((await call({ type: 'logout' }, 'slug=a', cn)).status, 200)
  assert.equal((await call(like, 'slug=a', cn)).status, 401)

  await orm.delete(quotas)
  assert.equal((await mail(send)).status, 200)
  const repeatSignIn = await mail({ ...send, code })
  assert.equal(repeatSignIn.status, 200)
  const repeatedUser = (await orm.select().from(mailUsers))[0]
  assert.equal(repeatedUser.id, firstUser.id)
  assert.equal(repeatedUser.name, firstUser.name)

  Object.assign(process.env, { BLOG_ORIGIN: origin, NODE_ENV: 'development' })
  const local = { email: 'local@example.com' }
  assert.equal((await call(local, 'slug=a&email=1')).status, 200)
  assert.equal(emailPayload.from, 'Mutter_blog <login@example.com>')
  const signed = await call({ ...local, code }, 'slug=a&email=1')
  assert.equal(signed.status, 200)
  assert.ok(!signed.cookies.get('blog_session').secure)
  Object.assign(process.env, { NODE_ENV: 'production' })
  assert.equal((await call(local, 'slug=a&email=1')).status, 404)
})
