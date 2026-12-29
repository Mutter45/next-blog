import assert from 'node:assert/strict'
import test from 'node:test'
import { communityDatabaseUrl } from '../src/lib/community-env.ts'

const aliyun = 'postgresql://local.example/blog'
const neon = 'postgresql://neon-pool.example/blog'
const direct = 'postgresql://neon-direct.example/blog'

test('Aliyun and local always use the explicit database URL', () => {
  assert.equal(communityDatabaseUrl({ BLOG_DATABASE_URL: aliyun, DATABASE_URL: neon }), aliyun)
  assert.equal(communityDatabaseUrl({ DATABASE_URL: neon }), undefined)
})

test('Vercel production uses the integrated database, never the Aliyun fallback', () => {
  const env = {
    VERCEL: '1',
    VERCEL_ENV: 'production',
    BLOG_DATABASE_URL: aliyun,
    DATABASE_URL: neon,
    DATABASE_URL_UNPOOLED: direct,
  }
  assert.equal(communityDatabaseUrl(env), neon)
  assert.equal(communityDatabaseUrl(env, true), direct)
  assert.equal(communityDatabaseUrl({ ...env, DATABASE_URL_UNPOOLED: undefined }, true), neon)
  assert.equal(communityDatabaseUrl({ ...env, DATABASE_URL: undefined }), undefined)
})

test('preview never implicitly uses the production integration', () => {
  assert.equal(
    communityDatabaseUrl({ VERCEL: '1', VERCEL_ENV: 'preview', DATABASE_URL: neon }),
    undefined,
  )
})
