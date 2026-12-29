import { bigint, index, pgTable, primaryKey, text, timestamp, varchar } from 'drizzle-orm/pg-core'

const uid = () => bigint('uid', { mode: 'number' }).notNull()
const time = (name: string) => timestamp(name, { withTimezone: true }).notNull()
export const sessions = pgTable(
  'visitor_sessions',
  {
    token: text('token').primaryKey(),
    uid: uid(),
    login: text('login').notNull(),
    expires: time('expires'),
  },
  (t) => [index('visitor_expiry').on(t.expires)],
)
export const likes = pgTable(
  'article_likes',
  {
    slug: text('slug').notNull(),
    uid: uid(),
  },
  (t) => [primaryKey({ columns: [t.slug, t.uid] })],
)
export const comments = pgTable(
  'article_comments',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
    slug: text('slug').notNull(),
    uid: uid(),
    login: text('login').notNull(),
    body: varchar('body', { length: 1000 }).notNull(),
    created: time('created').defaultNow(),
  },
  (t) => [index('article_thread').on(t.slug, t.id)],
)
export const limits = pgTable('comment_limits', {
  uid: uid().primaryKey(),
  lastPost: time('last_post'),
})
export const mailUsers = pgTable('mail_users', {
  id: bigint('id', { mode: 'number' }).primaryKey().generatedAlwaysAsIdentity(),
  address: text('address_hash').unique().notNull(),
  name: text('name').notNull(),
})
export const codes = pgTable('mail_codes', {
  address: text('address_hash').primaryKey(),
  digest: text('digest').notNull(),
  expires: time('expires'),
  attempts: bigint('attempts', { mode: 'number' }).notNull(),
})
export const quotas = pgTable('mail_quotas', {
  key: text('key').primaryKey(),
  count: bigint('count', { mode: 'number' }).notNull(),
  expires: time('expires'),
})
