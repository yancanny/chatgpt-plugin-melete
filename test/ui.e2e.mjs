// Optional browser + MCP end-to-end test (requires playwright-core and @modelcontextprotocol/sdk
// plus local Chrome; runtime plugin remains zero-dependency).
// Example:
//   node test/ui.e2e.mjs
// Optional env:
//   SAMPLES_DIR=/tmp/melete-samples  (keep exported PNG/HTML and screenshots)

import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'

const req = createRequire(import.meta.url)
let Client, StdioClientTransport, chromium
try {
  ;({Client} = await import(pathToFileURL(req.resolve('@modelcontextprotocol/sdk/client/index.js')).href))
  ;({StdioClientTransport} = await import(pathToFileURL(req.resolve('@modelcontextprotocol/sdk/client/stdio.js')).href))
  ;({chromium} = req('playwright-core'))
} catch (err) {
  console.log('SKIP ui.e2e.mjs (optional dependencies not found):', err.message)
  process.exit(0)
}

const home = mkdtempSync(join(tmpdir(), 'melete-gpt-e2e-'))
const samplesDir = process.env.SAMPLES_DIR || ''
if (samplesDir) mkdirSync(samplesDir, {recursive: true})

const client = new Client({name: 'melete-e2e', version: '1.0.0'})
const browser = await chromium.launch({channel: 'chrome'})
const context = await browser.newContext({viewport: {width: 1280, height: 780}})
const page = await context.newPage()

const pageErrors = []
const networkRequests = []
page.on('pageerror', e => pageErrors.push(e.message))
page.on('request', r => {
  const url = r.url()
  if (/^https?:\/\//i.test(url)) networkRequests.push(url)
})

let hostRejectMode = '' // '' | 'start' | 'export' | 'list'
let hostDisconnect = false
const prompts = []
const startRequests = []
let completedReportId

try {
  const serverCwd = resolve('plugins/melete')
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: ['server.mjs'],
    cwd: serverCwd,
    env: {...process.env, HOME: home, USERPROFILE: home}
  }))

  const {tools} = await client.listTools()
  const uri = tools[0]._meta.ui.resourceUri
  const html = (await client.readResource({uri})).contents[0].text

  await page.exposeFunction('hostRpc', async ({method, params}) => {
    if (hostDisconnect) return {__error: {code: -32000, message: 'Host disconnected'}}
    if (method === 'ui/initialize') {
      return {
        hostContext: {locale: 'zh-CN', theme: 'light'},
        hostCapabilities: {message: {}},
        protocolVersion: '2026-01-26'
      }
    }
    if (method === 'tools/call') {
      if (params.name === 'review_start') {
        if (hostRejectMode === 'start') return {isError: true, content: [{type: 'text', text: 'Denied'}]}
        startRequests.push(params.arguments)
        return {structuredContent: {jobId: 'synthetic-job', phase: 'scanning'}}
      }
      if (params.name === 'review_status') {
        return {structuredContent: completedReportId
          ? {status: 'done', reportId: completedReportId}
          : {status: 'running', phase: 'reading'}}
      }
      if (hostRejectMode === 'list' && params.name === 'review_list') return {isError: true, content: [{type: 'text', text: 'Denied'}]}
      if (hostRejectMode === 'export' && params.name === 'review_export') return {isError: true, content: [{type: 'text', text: 'Export denied'}]}
      return client.callTool(params)
    }
    if (method === 'ui/message') {
      if (hostRejectMode === 'start') return {__error: {code: -32001, message: 'Host rejected message'}}
      prompts.push(params.content[0].text)
      return {}
    }
    return {}
  })

  await page.setContent('<iframe style="width:100vw;height:100vh;border:none;display:block"></iframe><style>html,body{margin:0;height:100%;overflow:hidden}</style>')
  await page.evaluate(src => {
    window.onmessage = async ({data: m, source}) => {
      if (!m || !m.id) return
      const res = await window.hostRpc(m)
      if (res && res.__error) source.postMessage({jsonrpc: '2.0', id: m.id, error: res.__error}, '*')
      else source.postMessage({jsonrpc: '2.0', id: m.id, result: res}, '*')
    }
    document.querySelector('iframe').srcdoc = src
  }, html)

  const frame = page.frames()[1]
  const q = sel => frame.locator(sel)
  const click = sel => q(sel).first().click({timeout: 4000})
  const sendCtx = ctx => page.evaluate(c => {
    document.querySelector('iframe').contentWindow.postMessage({
      jsonrpc: '2.0', method: 'ui/notifications/host-context-changed', params: c
    }, '*')
  }, ctx)
  const shot = async name => {
    if (samplesDir) await page.screenshot({path: join(samplesDir, name + '.png')})
  }

  // 1. Home initial load (zh, light, 1280)
  await q('.mel-btn-start-hero').waitFor({timeout: 5000})
  await frame.waitForFunction(() => window.melete.locale() === 'zh', null, {timeout: 3000})
  await shot('01-home-1280-light-zh')

  // Verify no personal names & no "不自动选模"
  const homeText = await q('body').innerText()
  assert.ok(!/Yan Canny/i.test(homeText))
  assert.ok(!homeText.includes('不自动选模'))

  // 2. Voices modal & Escape keyboard close (hover pauses waterfall, then click)
  await q('.mel-waterfall-window').hover()
  await click('.mel-voice-card')
  await q('.mel-modal-backdrop').waitFor({timeout: 3000})
  await shot('02-voice-modal-light')
  await frame.locator('.mel-modal-close').focus()
  await page.keyboard.press('Escape')
  await q('.mel-modal-backdrop').waitFor({state: 'hidden', timeout: 3000})

  // 3. Dark theme sync via host-context-changed
  await sendCtx({theme: 'dark'})
  await frame.waitForFunction(() => document.documentElement.dataset.theme === 'dark', null, {timeout: 2000})
  await shot('03-home-1280-dark-zh')

  // 4. Multi-width responsive checks (320, 390, 640, 979, 980, 1280) + equal-width Start & More
  await click('.mel-adv-head') // open More
  for (const width of [320, 390, 640, 979, 980, 1280]) {
    await page.setViewportSize({width, height: 760})
    await frame.waitForTimeout(120)
    const metrics = await frame.evaluate(() => {
      const root = document.querySelector('#app')
      const cta = document.querySelector('.mel-cta-hero-box')
      const adv = document.querySelector('.mel-adv-box')
      return {
        overflow: root.scrollWidth - root.clientWidth,
        widthDiff: Math.abs(cta.getBoundingClientRect().width - adv.getBoundingClientRect().width),
        dataW: root.getAttribute('data-w')
      }
    })
    assert.equal(metrics.overflow, 0, `Horizontal overflow at ${width}: ${JSON.stringify(metrics)}`)
    assert.ok(metrics.widthDiff <= 1, `Start vs More width mismatch at ${width}: ${JSON.stringify(metrics)}`)
    if (width === 320 || width === 390 || width === 979 || width === 980) {
      await shot(`04-home-${width}-dark-more`)
    }
  }
  await page.setViewportSize({width: 1120, height: 780})

  // 5. Empty records check
  await q('.mel-tab').nth(1).click()
  await q('.mel-state-title').waitFor({timeout: 3000})
  await shot('05-reviews-empty')

  // 6. Start review with intention -> host rejection -> retry success -> save & refresh
  await q('.mel-tab').nth(0).click()
  await q('.mel-textarea').fill('synthetic intention check')
  hostRejectMode = 'start'
  await click('.mel-btn-start-hero')
  await q('.mel-banner.is-err').waitFor({timeout: 3000})
  hostRejectMode = ''
  await click('.mel-banner.is-err .mel-btn')
  await q('.mel-banner.is-ok').waitFor({timeout: 3000})
  assert.equal(startRequests[0]?.intention, 'synthetic intention check')
  assert.deepEqual(prompts, [], 'Independent review must not post a follow-up message')

  // 7. Save rich synthetic multi-page report (sentinel per domain, emoji, Japanese, German, unspaced long word, XSS attempt, plus Free Review)
  const longToken = 'Donaudampfschifffahrtsgesellschaftskapitaensmuetzenabzeichen_UNSPACED_SUPERLONGWORD_0123456789'
  const bigReport = {
    title: 'SENTINEL_SUMMARY_TITLE',
    summary: 'SENTINEL_SUMMARY_TEXT\n\nSecond paragraph of summary.',
    experiment: 'SENTINEL_EXPERIMENT_TEXT: Try checking one step earlier.',
    rangeKind: 'year',
    year: 2026,
    freeReview: {
      title: 'FREE_SENTINEL_TITLE',
      subtitle: 'FREE_SENTINEL_SUBTITLE',
      blocks: [
        { type: 'prose', text: 'FREE_SENTINEL_BODY: Written independently from the selected material without private notes.' },
        { type: 'unsupported-future-widget', text: 'FREE_FALLBACK_TEXT: Unknown layouts fall back safely to prose.' }
      ],
      profileCard: { heading: 'FREE_CARD_HEAD', items: [{ label: 'Habit', text: 'Verify before shipping.' }] }
    },
    cards: [
      {
        domain: 'H',
        title: 'H_SENTINEL_TITLE · 明確な境界設定',
        eventTitle: 'H_EVENT_UNIQUE_ONCE: 日本語と絵文字🧭✨のテスト',
        body: 'H_BODY_P1: 最初の段落です。改行と長文の折り返しを確認します。\n\n' + '日本語の長い説明文を続けて複数ページにわたる描画と末尾の欠けがないか確認します。'.repeat(16) + ' ' + longToken + ' H_TAIL_END_OK',
        source: '<img src=x onerror=alert(1)> H_SOURCE_SECRET'
      },
      {
        domain: 'A',
        title: 'A_SENTINEL_TITLE · Überprüfung erforderlich',
        eventTitle: 'A_EVENT_UNIQUE_ONCE: Prüfung der Zahlen vor Freigabe',
        body: 'A_BODY_P1: Deutsche Umlaute äöüß und lange Wörter wie ' + longToken + '.\n\n' + 'Zweiter Absatz mit vielen Details, um mehrseitigen PNG-Export zu erzwingen und das Seitenende sauber zu prüfen. '.repeat(14) + 'A_TAIL_END_OK',
        source: 'Turn 4: A_SOURCE_SECRET'
      },
      {
        domain: 'S',
        title: 'S_SENTINEL_TITLE · Shared clarity 🌍',
        eventTitle: 'S_EVENT_UNIQUE_ONCE: Handing off docs cleanly',
        body: 'S_BODY_P1: Line one.\nLine two with emoji 🚀🧪.\n\n' + 'Third paragraph verifying pagination and clean wrapping across cards. '.repeat(18) + 'S_TAIL_END_OK',
        source: 'Turn 7: S_SOURCE_SECRET'
      },
      {
        domain: 'H',
        title: 'H2_SENTINEL_TITLE · Second H card for multi-page',
        eventTitle: 'H2_EVENT_UNIQUE_ONCE: Testing page break tail',
        body: 'H2_BODY_P1:\n\n' + 'Additional long text block to guarantee at least two PNG pages with clean footer spacing and zero clipped lines. '.repeat(16) + 'H2_TAIL_END_OK',
        source: 'Turn 9: H2_SOURCE_SECRET'
      },
      {
        domain: 'I',
        title: 'I_PRIVATE_TITLE_MUST_NOT_EXPORT',
        eventTitle: 'I_PRIVATE_EVENT_MUST_NOT_EXPORT',
        body: 'I_PRIVATE_BODY_MUST_NOT_EXPORT',
        source: 'I_PRIVATE_SOURCE_MUST_NOT_EXPORT'
      }
    ]
  }
  const savedBig = await client.callTool({name: 'save_review', arguments: bigReport})
  assert.ok(savedBig.structuredContent.id)

  // Completing the independent job opens the new report in Reviews.
  completedReportId = savedBig.structuredContent.id
  await q('.mel-domains').waitFor({timeout: 4000})
  await shot('06-reviews-1120-dark')

  // Verify eventTitle appears ONCE on screen (deduped from body)
  const reviewScreenText = await q('.mel-panel').innerText()
  assert.equal(reviewScreenText.split('H_EVENT_UNIQUE_ONCE').length - 1, 1, 'eventTitle duplicated in UI')

  // Verify in-place expand of card + XSS safety
  await click('.mel-observation .mel-evidence-link')
  await q('.mel-detail .mel-quote').waitFor({timeout: 3000})
  assert.equal(await q('.mel-detail img').count(), 0, 'XSS img must not render')
  await shot('07-review-card-expanded')

  // Switch across all 5 domains (H, A, S, I, F)
  assert.equal(await q('.mel-dom').count(), 5, 'Expected 5 domain tabs including Free reflection F')
  for (let i = 0; i < 4; i++) {
    await q('.mel-dom').nth(i).click()
    await q('.mel-observation').first().waitFor({timeout: 3000})
  }
  await q('.mel-dom').nth(4).click()
  await q('[data-melete-free-page="true"]').waitFor({timeout: 3000})
  const freeText = await q('[data-melete-free-page="true"]').innerText()
  assert.ok(freeText.includes('FREE_SENTINEL_TITLE') && freeText.includes('FREE_FALLBACK_TEXT'))
  await q('.mel-dom').nth(0).click()

  // 8. Export error + Retry + Real HTML (default includeSelf=true & explicit public includeSelf=false) & Multi-page PNG export!
  hostRejectMode = 'export'
  await click('[data-export-format="html"]')
  await q('.mel-export-card .mel-banner.is-err').waitFor({timeout: 3000})
  hostRejectMode = ''
  await click('.mel-export-card .mel-banner.is-err .mel-btn')
  await q('.mel-export-card .mel-banner.is-ok').waitFor({timeout: 5000})
  const defaultHtmlFiles = await q('.mel-export-files li').allInnerTexts()
  assert.equal(defaultHtmlFiles.length, 1)
  const defaultHtmlPath = join(home, '.melete', 'chatgpt', 'exports', defaultHtmlFiles[0])
  const defaultHtml = readFileSync(defaultHtmlPath, 'utf8')
  assert.ok(defaultHtml.includes('I_PRIVATE_TITLE_MUST_NOT_EXPORT'), 'default HTML export (includeSelf=true) keeps authorized I card')
  for (const leak of ['H_SOURCE_SECRET', 'A_SOURCE_SECRET', 'S_SOURCE_SECRET', 'SENTINEL_SUMMARY_TITLE', 'SENTINEL_SUMMARY_TEXT', 'SENTINEL_EXPERIMENT_TEXT', '<img']) {
    assert.ok(!defaultHtml.includes(leak), 'default HTML export leaked: ' + leak)
  }

  // Uncheck includeSelf checkbox -> explicit public HTML export excludes I and keeps derived public free section
  await q('[data-export-include-self="1"]').uncheck()
  await click('[data-export-format="html"]')
  await frame.waitForFunction((prev) => {
    const li = document.querySelector('.mel-export-files li')
    return li && li.textContent !== prev
  }, defaultHtmlFiles[0], {timeout: 5000})
  const htmlFiles = await q('.mel-export-files li').allInnerTexts()
  assert.equal(htmlFiles.length, 1)
  const htmlExportPath = join(home, '.melete', 'chatgpt', 'exports', htmlFiles[0])
  const exportedHtml = readFileSync(htmlExportPath, 'utf8')
  assert.ok(exportedHtml.includes('id="domain-F"'), 'public HTML export must include derived public free section')
  for (const ok of ['H_SENTINEL_TITLE', 'H_EVENT_UNIQUE_ONCE', 'H_TAIL_END_OK', 'A_SENTINEL_TITLE', 'A_TAIL_END_OK', 'S_SENTINEL_TITLE', 'S_TAIL_END_OK', 'H2_TAIL_END_OK', longToken]) {
    assert.ok(exportedHtml.includes(ok), 'HTML export missing: ' + ok)
  }
  assert.equal(exportedHtml.split('H_EVENT_UNIQUE_ONCE').length - 1, 1, 'HTML export duplicated eventTitle')
  for (const leak of ['I_PRIVATE_TITLE_MUST_NOT_EXPORT', 'I_PRIVATE_BODY_MUST_NOT_EXPORT', 'H_SOURCE_SECRET', 'A_SOURCE_SECRET', 'S_SOURCE_SECRET', 'SENTINEL_SUMMARY_TITLE', 'SENTINEL_SUMMARY_TEXT', 'SENTINEL_EXPERIMENT_TEXT', '<img']) {
    assert.ok(!exportedHtml.includes(leak), 'HTML export leaked: ' + leak)
  }
  if (samplesDir) copyFileSync(htmlExportPath, join(samplesDir, 'sample-export.html'))

  // Open exported HTML in a separate page to verify zero errors & zero external network requests
  const htmlPage = await context.newPage()
  const htmlPageErrors = []
  htmlPage.on('pageerror', e => htmlPageErrors.push(e.message))
  await htmlPage.setContent(exportedHtml)
  await htmlPage.setViewportSize({width: 390, height: 760})
  const htmlOverflow = await htmlPage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  assert.equal(htmlOverflow, 0, 'Exported HTML overflow at 390px: ' + htmlOverflow)
  assert.deepEqual(htmlPageErrors, [])
  if (samplesDir) await htmlPage.screenshot({path: join(samplesDir, '08-exported-html-390.png')})
  await htmlPage.close()

  // Export real multi-page PNG via UI button!
  await frame.evaluate(() => {
    const draw=CanvasRenderingContext2D.prototype.fillText
    window.auditPngText=[]
    CanvasRenderingContext2D.prototype.fillText=function(text,...args){
      window.auditPngText.push(String(text))
      return draw.call(this,text,...args)
    }
  })
  await click('[data-export-format="png"]')
  await q('.mel-export-card .mel-banner.is-ok').waitFor({timeout: 10000})
  const publicPngText=await frame.evaluate(()=>window.auditPngText.join('\n'))
  assert.ok(!publicPngText.includes('FREE_SENTINEL_TITLE'))
  assert.ok(!publicPngText.includes('I_PRIVATE_TITLE_MUST_NOT_EXPORT'))

  await q('[data-export-include-self="1"]').check()
  await frame.evaluate(()=>{window.auditPngText=[]})
  await click('[data-export-format="png"]')
  await q('.mel-export-card .mel-banner.is-ok').waitFor({timeout: 10000})
  const fullPngText=await frame.evaluate(()=>window.auditPngText.join('\n'))
  assert.ok(fullPngText.includes('FREE_SENTINEL_TITLE'),'default PNG keeps the full Free reflection')
  assert.ok(!fullPngText.includes('I_PRIVATE_TITLE_MUST_NOT_EXPORT'))
  const pngFiles = await q('.mel-export-files li').allInnerTexts()
  assert.ok(pngFiles.length >= 2, 'Expected multi-page PNG (>=2 pages), got ' + pngFiles.length)
  for (let i = 0; i < pngFiles.length; i++) {
    const p = join(home, '.melete', 'chatgpt', 'exports', pngFiles[i])
    const buf = readFileSync(p)
    assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal(buf.readUInt32BE(16), 1080)
    const h = buf.readUInt32BE(20)
    assert.ok(h > 300 && h <= 4096, 'Invalid PNG height: ' + h)
    if (samplesDir) copyFileSync(p, join(samplesDir, `sample-export-page-${i + 1}.png`))
  }
  await shot('09-reviews-export-ok')

  // 9. Only-I report hides export card
  const onlyIRes = await client.callTool({
    name: 'save_review',
    arguments: {
      title: 'Private only', summary: 'Private summary', experiment: 'Private exp',
      cards: [{domain: 'I', title: 'Quiet note', eventTitle: 'Thought alone.', body: 'Private only body.', source: 'Turn 1'}]
    }
  })
  assert.ok(onlyIRes.structuredContent.id)
  await click('.mel-rev-bar .mel-btn') // refresh
  await q('.mel-rev-select-wrap select').waitFor({timeout: 3000})
  await q('.mel-rev-select-wrap select').selectOption(onlyIRes.structuredContent.id)
  assert.equal(await q('.mel-export-card').count(), 0, 'Export card must be hidden when only I domain exists')

  // 10. Your New World (28 methods)
  await q('.mel-tab').nth(2).click()
  await q('.mel-ultra-card').first().waitFor({timeout: 4000})
  assert.equal(await q('.mel-ultra-card').count(), 28)
  await shot('10-world-dark')

  // 11. Settings: 8 Civilizations switcher, 9 languages auto/manual/auto, cancel & confirm clear
  await q('.mel-tab').nth(3).click()
  await q('.mel-swatches').waitFor({timeout: 3000})
  await sendCtx({theme: 'light'})
  await frame.waitForFunction(() => document.documentElement.dataset.theme === 'light', null, {timeout: 2000})
  const styleBtns = q('.mel-sw')
  assert.equal(await styleBtns.count(), 9) // auto + 8 civilizations
  for (let i = 1; i <= 8; i++) {
    await styleBtns.nth(i).click()
  }
  await styleBtns.nth(4).click() // Indian (orange-green gradient!)
  assert.equal(await q('#app').getAttribute('data-style'), 'indian')
  await shot('11-settings-light-indian')
  await q('.mel-tab').nth(0).click()
  await shot('12-home-indian-light')

  // 9 languages: manual override -> back to auto -> host locale change
  await q('.mel-tab').nth(3).click()
  await q('.mel-set select').selectOption('ja')
  await frame.waitForFunction(() => document.documentElement.lang === 'ja', null, {timeout: 2000})
  await sendCtx({locale: 'de-DE'}) // should NOT override manual ja
  await frame.waitForTimeout(100)
  assert.equal(await frame.evaluate(() => document.documentElement.lang), 'ja')
  await q('.mel-set select').selectOption('auto') // back to auto -> follows de-DE!
  await frame.waitForFunction(() => document.documentElement.lang === 'de', null, {timeout: 2000})
  for (const loc of ['zh', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt']) {
    await sendCtx({locale: loc})
    await frame.waitForFunction(l => document.documentElement.lang.startsWith(l), loc, {timeout: 2000})
    const setText = await q('.mel-card').innerText()
    assert.ok(setText.length > 40)
  }

  // Main tabs keep the same position on short and long pages.
  const tabPositions = () => q('.mel-tab').evaluateAll(tabs =>
    tabs.map(tab => {
      const {left, top} = tab.getBoundingClientRect()
      return [left, top]
    }))
  await sendCtx({locale: 'en'})
  await frame.waitForFunction(() => document.documentElement.lang === 'en')
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 760})
    await q('.mel-tab').nth(0).click()
    const initial = await tabPositions()
    for (const index of [1, 2, 3, 0]) {
      await q('.mel-tab').nth(index).click()
      assert.equal(await q('.mel-tab').nth(index).getAttribute('aria-current'), 'page')
      assert.deepEqual(await tabPositions(), initial, `Tab position changed at ${width}px`)
    }
  }
  await q('.mel-tab').nth(3).click()

  // Cancel clear -> keeps reports; Confirm clear -> empties reports
  await click('.mel-btn-danger')
  await q('.mel-confirm-box').waitFor({timeout: 3000})
  await click('.mel-confirm-box .mel-btn:not(.mel-btn-danger)')
  await q('.mel-confirm-box').waitFor({state: 'hidden', timeout: 3000})
  assert.equal((await client.callTool({name: 'review_list'}))._meta.reports.length, 2)

  await click('.mel-btn-danger')
  await click('.mel-confirm-box .mel-btn-danger')
  await q('.mel-banner.is-ok').waitFor({timeout: 3000})
  assert.equal((await client.callTool({name: 'review_list'}))._meta.reports.length, 0)

  // 12. Host disconnect handling
  hostDisconnect = true
  await q('.mel-tab').nth(1).click()
  await click('.mel-card .mel-btn:not(.mel-btn-primary)') // refresh -> disconnect error
  await q('.mel-banner.is-err').waitFor({timeout: 3000})

  assert.deepEqual(pageErrors, [], 'Page errors: ' + pageErrors.join('; '))
  assert.deepEqual(networkRequests, [], 'Unexpected external requests: ' + networkRequests.join(', '))
  console.log('E2E PASS:', {pngPages: pngFiles.length, htmlFiles, prompts: prompts.length})
} finally {
  await client.close()
  await browser.close()
  rmSync(home, {recursive: true, force: true})
}
