import { defineConfig } from 'drizzle-kit'
import { communityDatabaseUrl } from './src/lib/community-env'
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/lib/community-schema.ts',
  out: './drizzle',
  dbCredentials: { url: communityDatabaseUrl(process.env, true) ?? '' },
})
