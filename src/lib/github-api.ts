import type { GitHubCommit, CommitActivity } from './github'

const username = process.env.GITHUB_USERNAME || 'Mutter45'
const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(process.env.GITHUB_TOKEN ? { Authorization: 'Bearer ' + process.env.GITHUB_TOKEN } : {}),
}
const options = () => ({ headers, next: { revalidate: 3600 }, signal: AbortSignal.timeout(10000) })

export async function getRecentCommits(): Promise<GitHubCommit[]> {
  try {
    const response = await fetch(
      'https://api.github.com/users/' +
        encodeURIComponent(username) +
        '/events/public?per_page=100',
      options(),
    )
    if (!response.ok) throw new Error('GitHub events: ' + response.status)
    const events: Array<{
      type: string
      repo: { name: string }
      payload: { head?: string }
      created_at: string
    }> = await response.json()
    const pushes = events
      .filter(
        (event) =>
          event.type === 'PushEvent' &&
          /^[\w.-]+\/[\w.-]+$/.test(event.repo.name) &&
          /^[a-f0-9]{40}$/i.test(event.payload.head || ''),
      )
      .slice(0, 20)
    const results = await Promise.all(
      pushes.map(async (event): Promise<GitHubCommit | null> => {
        try {
          const response = await fetch(
            'https://api.github.com/repos/' + event.repo.name + '/commits/' + event.payload.head,
            options(),
          )
          if (!response.ok) return null
          const data = await response.json()
          if (!data.sha || !data.commit?.message || !data.html_url) return null
          return {
            sha: data.sha,
            html_url: data.html_url,
            commit: {
              message: data.commit.message,
              author: {
                name: data.commit.author?.name || '',
                email: data.commit.author?.email || '',
                date: data.commit.author?.date || event.created_at,
              },
            },
          }
        } catch {
          return null
        }
      }),
    )
    const seen = new Set<string>()
    return results.filter((commit): commit is GitHubCommit => {
      if (!commit || seen.has(commit.sha)) return false
      seen.add(commit.sha)
      return true
    })
  } catch (error) {
    console.error('Error fetching GitHub activity:', error)
    return []
  }
}

export function groupCommitsByDate(commits: GitHubCommit[]): CommitActivity[] {
  const grouped = new Map<string, GitHubCommit[]>()
  for (const commit of commits) {
    const date = commit.commit.author.date.slice(0, 10)
    grouped.set(date, [...(grouped.get(date) || []), commit])
  }
  return Array.from(grouped, ([date, items]) => ({
    date,
    count: items.length,
    commits: items,
  })).sort((a, b) => b.date.localeCompare(a.date))
}

export function getCommitStats(commits: GitHubCommit[]) {
  return {
    totalCommits: commits.length,
    uniqueDays: new Set(commits.map((commit) => commit.commit.author.date.slice(0, 10))).size,
  }
}

export function getActivityDays(commits: GitHubCommit[], today = new Date()) {
  const counts = new Map(groupCommitsByDate(commits).map((day) => [day.date, day.count]))
  return Array.from({ length: 365 }, (_, index) => {
    const date = new Date(today)
    date.setUTCDate(date.getUTCDate() - (364 - index))
    const key = date.toISOString().slice(0, 10)
    return { date: key, count: counts.get(key) || 0 }
  })
}
