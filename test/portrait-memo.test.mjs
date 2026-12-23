import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildCodexReviewPrompt } from '../plugins/melete/codex-runner.mjs';
import { exportReport } from '../plugins/melete/export.mjs';

test('ChatGPT codex-runner prompt includes independent selfPortrait and memo instructions with 2 drawn directions', () => {
  const prompt = buildCodexReviewPrompt({
    digest: 'sample digest',
    rangeLabel: '最近 30 天',
    lang: 'zh',
    intention: '',
    enableFreeReview: true,
    coverage: { totalThreads: 2, archivedThreads: 0, sampledThreads: 2 },
    menuSeed: 'gpt-seed-1',
  });
  assert.match(prompt, /selfPortrait/);
  assert.match(prompt, /memo/);
  assert.match(prompt, /随机抽到 2 个可选方向/);
  assert.match(prompt, /请勿填写 modelIdentity/);
  assert.match(prompt, /02 协作复盘.*核心判断/);
  assert.match(prompt, /04 自画像.*明确判断、可能机制.*推断边界/);
  assert.match(prompt, /选材先去重.*松弛、坦诚、利落/);
});

test('ChatGPT offline HTML gives unstyled Letter from AI gifts a theme-colored outline', () => {
  const dir = mkdtempSync(join(tmpdir(), 'melete-gift-export-'));
  try {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M8 24h32"/><path d="M24 8v32"/></svg>';
    const [file] = exportReport(dir, {
      cards: [{ domain: 'H', title: 'Check the edges', body: 'A short review.' }],
      aiLetter: {
        scope: 'public',
        blocks: [{ kind: 'p', text: 'A small gift.' }],
        gifts: [
          { name: 'Line drawing', why: 'Two strokes', svg },
          { name: 'Other namespace', why: 'Excluded', svg: svg.replace('http://www.w3.org/2000/svg', 'https://example.invalid/svg') },
          { name: 'External reference', why: 'Excluded', svg: svg.replace('<path ', '<image href="https://example.invalid/gift.png"/><path ') },
        ],
      },
    }, 'html', 'en', {}, [], { includeSelf: false });
    const html = readFileSync(join(dir, file), 'utf8');
    assert.match(html, /\.lt-gifts svg\{[^}]*fill:none;stroke:currentColor;stroke-width:1\.8;stroke-linecap:round;stroke-linejoin:round/);
    assert.match(html, /class="lt-gifts"[\s\S]*<svg[^>]*>[\s\S]*M8 24h32[\s\S]*Line drawing/);
    assert.doesNotMatch(html, /Other namespace|External reference|<script\b|<iframe\b/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('ChatGPT server caps untrusted client-supplied modelIdentity.basis to platform-only and export.mjs honors showVerifiedSources', () => {
  const home = mkdtempSync(join(tmpdir(), 'melete-gpt-pm-'));
  try {
    const reqs = [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 't', version: '1' } } },
      {
        jsonrpc: '2.0', id: 2, method: 'tools/call',
        params: {
          name: 'save_review',
          arguments: {
            title: '先定草图',
            summary: '简短总评。',
            cards: [{ domain: 'H', title: '顺序踩得准', eventTitle: '先定了草图再开工', body: '你先收窄范围再动手。', source: 'turn 1' }],
            experiment: '下次先写一条验收条件。',
            freeReview: {
              title: '自由复盘',
              selfPortrait: {
                form: 'diary',
                body: '我尝试自己画了个轮廓，看看这次的配合节奏。',
                svg: '<svg viewBox="0 0 240 240"><script>alert(1)</script><rect x="20" y="20" width="200" height="200"/><circle cx="120" cy="120" r="50"/></svg>',
                modelIdentity: { displayName: 'Claimed Model', modelId: 'claimed-9', basis: 'response' },
              },
              cards: [{ type: 'note', title: '边界', text: '先画边界再动手。', priority: 1 }],
              memo: { title: '末尾便笺', body: '你先停下来看草图的瞬间很清楚。', sign: '搭档' },
            },
          },
        },
      },
      { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'review_list', arguments: {} } },
    ];
    const run = spawnSync(process.execPath, ['plugins/melete/server.mjs'], {
      cwd: new URL('..', import.meta.url),
      env: { ...process.env, HOME: home },
      input: reqs.map(r => JSON.stringify(r)).join('\n') + '\n',
      encoding: 'utf8',
    });
    assert.equal(run.status, 0, run.stderr);
    const lines = run.stdout.trim().split('\n').map(l => JSON.parse(l));
    const listRes = lines.find(l => l.id === 3)?.result;
    const rec = listRes._meta.reports[0];
    assert.ok(rec.freeReview.selfPortrait);
    assert.equal(rec.freeReview.selfPortrait.svg, undefined, 'malicious SVG must be dropped');
    assert.equal(rec.freeReview.selfPortrait.modelIdentity.basis, 'platform-only', 'untrusted save_review must not claim response basis');
    assert.ok(rec.freeReview.memo);

    const outDir = join(home, 'exports');
    const filesNamed = exportReport(outDir, rec, 'html', 'zh', { H: '你的用法', A: 'AI', S: '社会', I: '自我' }, [], { includeSelf: true, showVerifiedSources: true });
    const htmlNamed = readFileSync(join(outDir, filesNamed[0]), 'utf8');
    assert.ok(htmlNamed.includes('Claimed Model'));
    assert.ok(htmlNamed.includes('末尾便笺'));
    const filesHidden = exportReport(outDir, rec, 'html', 'zh', { H: '你的用法', A: 'AI', S: '社会', I: '自我' }, [], { includeSelf: true, showVerifiedSources: false });
    const htmlHidden = readFileSync(join(outDir, filesHidden[0]), 'utf8');
    assert.ok(!htmlHidden.includes('Claimed Model'));
    assert.ok(htmlHidden.includes('已按当前分享设置隐藏模型身份'));
    const filesPub = exportReport(outDir, { ...rec, freeReviewSource: 'public-quotes' }, 'html', 'zh', { H: '你的用法', A: 'AI', S: '社会', I: '自我' }, [], { includeSelf: false, showVerifiedSources: true });
    const htmlPub = readFileSync(join(outDir, filesPub[0]), 'utf8');
    assert.ok(htmlPub.includes('Claimed Model'));
    assert.ok(htmlPub.includes('末尾便笺'));
    const filesUntrustedPub = exportReport(outDir, rec, 'html', 'zh', { H: '你的用法', A: 'AI', S: '社会', I: '自我' }, [], { includeSelf: false, showVerifiedSources: true });
    const htmlUntrustedPub = readFileSync(join(outDir, filesUntrustedPub[0]), 'utf8');
    assert.ok(!htmlUntrustedPub.includes('Claimed Model'), 'untrusted save_review without freeReviewSource must not leak into public-only export');
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});

test('ChatGPT export.js normalizes selfPortrait & memo, keeps 4-page cap, and English labels have zero CJK', () => {
  const ctx = { window: undefined, globalThis: undefined };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync(new URL('../plugins/melete/export.js', import.meta.url), 'utf8'), ctx);
  const { normalizeFreeReview, paginateFreeReview, freeReviewLabels } = ctx.meleteFree;
  const fr = normalizeFreeReview({
    title: 'Deck Test',
    selfPortrait: {
      form: 'bio',
      body: 'A short portrait kept intact even when the inline SVG has a script tag.',
      svg: '<svg viewBox="0 0 240 240"><script>bad()</script><circle cx="120" cy="120" r="60"/><rect x="10" y="10" width="220" height="220"/></svg>',
    },
    cards: Array.from({ length: 16 }, (_, i) => ({ type: 'note', title: `Note ${i + 1}`, text: `Observation number ${i + 1} with enough content to fill pages.`, priority: i < 3 ? 1 : 2 })),
    memo: { title: 'Closing slip', body: 'One quiet moment worth keeping at the end.', sign: 'Partner' },
  });
  assert.ok(fr.selfPortrait);
  assert.equal(fr.selfPortrait.svg, undefined);
  assert.ok(fr.memo);
  const pages = paginateFreeReview(fr, { maxPages: 4 });
  assert.ok(pages.length <= 4);
  const en = freeReviewLabels('en');
  assert.ok(!/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(Object.values(en).join(' ')));
});
