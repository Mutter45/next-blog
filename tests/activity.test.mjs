import test from 'node:test'
import assert from 'node:assert/strict'
import { getActivityDays, getCommitStats, groupCommitsByDate } from '../src/lib/github-api.ts'

const commits = [
  { sha: 'a', commit: { author: { date: '2026-01-02T12:00:00Z' } } },
  { sha: 'b', commit: { author: { date: '2026-01-02T13:00:00Z' } } },
  { sha: 'c', commit: { author: { date: '2026-01-01T12:00:00Z' } } },
]

test('activity aggregates only retrieved commits', () => {
  assert.deepEqual(getCommitStats(commits), { totalCommits: 3, uniqueDays: 2 })
  assert.deepEqual(
    groupCommitsByDate(commits).map((day) => day.count),
    [2, 1],
  )
  const days = getActivityDays(commits, new Date('2026-01-02T12:00:00Z'))
  assert.equal(days.length, 365)
  assert.deepEqual(days.at(-1), { date: '2026-01-02', count: 2 })
  assert.deepEqual(days.at(-2), { date: '2026-01-01', count: 1 })
})
