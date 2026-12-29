import { defineConfig } from 'drizzle-kit'
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/lib/community-schema.ts',
  out: './drizzle',
  dbCredentials: { url: process.env.BLOG_DATABASE_URL ?? '' },
})
