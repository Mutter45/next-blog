type CommunityEnvironment = Record<string, string | undefined>

// Vercel Production exclusively uses its connected Neon database. Never fall
// back to the Aliyun connection string in that environment.
export function communityDatabaseUrl(env: CommunityEnvironment, migration = false) {
  if (env.VERCEL === '1' && env.VERCEL_ENV === 'production') {
    return (
      (migration ? env.DATABASE_URL_UNPOOLED || env.DATABASE_URL : env.DATABASE_URL) || undefined
    )
  }
  return env.BLOG_DATABASE_URL
}
