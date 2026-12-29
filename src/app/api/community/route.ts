import type { NextRequest } from 'next/server'
import { getAllPostSlugs } from '@/lib/posts'
import { community } from '@/lib/community'

async function handle(request: NextRequest) {
  return community(request, await getAllPostSlugs())
}
export { handle as GET, handle as POST }
