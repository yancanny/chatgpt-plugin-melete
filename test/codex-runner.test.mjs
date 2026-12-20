import { test } from 'node:test'
import assert from 'node:assert/strict'
import { collectCodexHistory, redactText, runIndependentReview } from '../plugins/melete/codex-runner.mjs'

function makeFakeClient({ activePages, archivedPages, turnsByThread, onRunTurn }) {
  const listeners = new Set()
  const calls = []
  return {
    calls,
    async start() {},
    close() {},
    onNotification(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    async request(method, params) {
      calls.push({ method, params })
      if (method === 'thread/list') {
        assert.equal(params.currentAccountOnly, true)
        const pages = params.archived ? archivedPages : activePages
        const idx = params.cursor ? Number(params.cursor) : 0
        const data = pages[idx] || []
        const nextCursor = idx + 1 < pages.length ? String(idx + 1) : null
        return { data, nextCursor }
      }
      if (method === 'thread/turns/list') {
        assert.equal(params.itemsView, 'full')
        if (turnsByThread[params.threadId] === 'THROW') throw new Error('corrupt-rollout')
        const pages = turnsByThread[params.threadId] || []
        const idx = params.cursor ? Number(params.cursor) : 0
        const data = pages[idx] || []
        const nextCursor = idx + 1 < pages.length ? String(idx + 1) : null
        return { data, nextCursor }
      }
      if (method === 'thread/start') {
        assert.equal(params.ephemeral, true)
        assert.equal(params.sandbox, 'read-only')
        assert.equal(params.approvalPolicy, 'never')
        return { thread: { id: 'ephemeral-review-1' } }
      }
      if (method === 'turn/start') {
        const reply = onRunTurn(params)
        setImmediate(() => {
          for (const fn of listeners) {
            fn({ method: 'item/agentMessage/delta', params: { threadId: params.threadId, delta: reply } })
            fn({ method: 'turn/completed', params: { threadId: params.threadId, turn: { id: 'turn-ephemeral-1', status: 'completed' } } })
          }
        })
        return { turn: { id: 'turn-ephemeral-1' } }
      }
      throw new Error('unexpected:' + method)
    },
  }
}

test('redactText removes keys, emails, phones, and home paths', () => {
  const out = redactText('key sk-1234567890abcdef email a@b.com phone +86 13800138000 path /Users/alice/project')
  assert.ok(!out.includes('sk-1234567890abcdef'))
  assert.ok(!out.includes('a@b.com'))
  assert.ok(!out.includes('13800138000'))
  assert.ok(!out.includes('/Users/alice'))
})

test('collectCodexHistory paginates >24 active + archived threads, handles bad threads, and never drops tail', async () => {
  const now = Date.parse('2026-12-20T10:00:00Z')
  const makeThread = (i, archived = false) => ({
    id: `thread-${String(i).padStart(4, '0')}`,
    updatedAt: Math.floor((now - i * 3600_000) / 1000),
    createdAt: Math.floor((now - i * 3600_000) / 1000),
    archived,
  })
  const active = Array.from({ length: 26 }, (_, i) => makeThread(i + 1, false))
  const archived = [makeThread(27, true), makeThread(28, true)]
  const turnsByThread = {}
  for (const th of [...active, ...archived]) {
    turnsByThread[th.id] = [
      [{ createdAt: th.updatedAt, items: [{ type: 'userMessage', content: [{ text: `开头问题 ${th.id}` }] }] }],
      [{ createdAt: th.updatedAt, items: [{ type: 'agentMessage', text: `回复 ${th.id}` }, { type: 'userMessage', content: [{ text: `不对，撤回，保留尾句 TAIL_${th.id} ${'x'.repeat(200)}` }] }] }],
    ]
  }
  // One duplicate thread ID across pages + one corrupt thread
  archived.push(active[0])
  turnsByThread[active[2].id] = 'THROW'

  const progressEvents = []
  const client = makeFakeClient({
    activePages: [active.slice(0, 15), active.slice(15)],
    archivedPages: [archived],
    turnsByThread,
  })
  const res = await collectCodexHistory(client, {
    since: now - 30 * 86400_000,
    until: now + 1000,
    maxChars: 60000,
    onProgress: e => progressEvents.push(e),
  })
  assert.equal(res.coverage.totalThreads, 28)
  assert.equal(res.coverage.archivedThreads, 2)
  assert.equal(res.coverage.skippedThreads, 1)
  assert.equal(res.coverage.readThreads, 27)
  assert.ok(res.coverage.sampledThreads >= 25, 'must exceed old 24-thread hard limit')
  assert.ok(res.digest.includes('TAIL_thread-0001'), 'tail message must be kept')
  assert.equal(res.coverage.partial, true)
  assert.ok(progressEvents.some(e => e.phase === 'scanning'))
  assert.ok(progressEvents.some(e => e.phase === 'reading'))
  assert.ok(progressEvents.some(e => e.phase === 'digesting'))
})

test('runIndependentReview uses ephemeral read-only thread and returns Prisma Pro kaleidoscope report', async () => {
  const now = Date.parse('2026-12-20T10:00:00Z')
  const client = makeFakeClient({
    activePages: [[{ id: 't-100', updatedAt: Math.floor(now / 1000) }]],
    archivedPages: [[]],
    turnsByThread: {
      't-100': [[{ createdAt: Math.floor(now / 1000), items: [{ type: 'userMessage', content: [{ text: '先不要改插件，先给我草图。' }] }, { type: 'agentMessage', text: '好的，先给你草图。' }] }]],
    },
    onRunTurn: params => {
      assert.ok(params.input[0].text.includes('云端补充规则'))
      assert.ok(params.input[0].text.includes('先不要改插件'))
      return JSON.stringify({
        title: '先停在这里',
        coverKind: 'book',
        summary: '两句话精悍总评。',
        cards: [{ domain: 'H', title: '审慎边界型协作者', eventTitle: '先要草图再决定改动', body: '未定稿前不让 AI 动代码。', source: '2026-12-20 · 会话 t-100 #1' }],
        experiment: '下次开工先写一句停手线。',
        freeReview: {
          title: '这一段里的底色',
          voice: 'candid-partner',
          tasteProfile: { heading: '底色', items: [{ label: '偏好', text: '先看纸面', evidence: '要草图' }] },
          cards: [
            { type: 'stamp', tone: 'rose', text: '先不要改插件，先给我草图。', date: '12 月', priority: 1 },
            { type: 'customDiagram', tone: 'sky', title: '恶意脚本测试', svg: '<svg viewBox="0 0 100 100"><script>x()</script></svg>', caption: 'SAFE_CAPTION', priority: 2 },
          ],
        },
      })
    },
  })
  const report = await runIndependentReview({
    since: now - 7 * 86400_000,
    until: now + 1000,
    lang: 'zh',
    enableFreeReview: true,
    clientFactory: () => client,
  })
  assert.equal(report.title, '先停在这里')
  assert.equal(report.coverKind, 'book')
  assert.equal(report.cards.length, 1)
  assert.equal(report.freeReview.mode, 'kaleidoscope')
  assert.ok(['editorial', 'bento', 'masonry'].includes(report.freeReview.layout))
  assert.equal(report.freeReview.cards[1].type, 'note')
  assert.equal(report.freeReview.cards[1].text, 'SAFE_CAPTION')
  assert.ok(report.coverage.note.includes('1/1'))
})
