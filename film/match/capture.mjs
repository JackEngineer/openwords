import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const folder = path.join(root, 'film/match/dist/ui');
const site = path.join(root, 'dist');
const load = async (p) => JSON.parse(await readFile(path.join(root, p), 'utf8'));
const { terms } = await load('dist/terms.json');
const term = terms.find((t) => t.slug === 'match-cut');
const prompts = (await load('data/prompts/graphics-cinema.json'))[term.slug];
const template = prompts.find((p) => p.id === 'P0751');
assert.equal(term.zh, '匹配剪辑');
assert.equal(term.id, 151);
assert.equal(prompts.length, 5);
await mkdir(folder, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const local = 'http://localhost/';
try {
  const page = await browser.newPage({
    viewport: { width: 440, height: 1420 },
    deviceScaleFactor: 4,
    colorScheme: 'light',
    locale: 'zh-CN',
    reducedMotion: 'no-preference',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.setDefaultTimeout(9000);
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin + '/' !== local) return route.abort();
    const file = path.resolve(site, url.pathname.slice(1) || 'index.html');
    if (!file.startsWith(site + path.sep)) return route.abort();
    return route.fulfill({ path: file });
  });
  await page.addInitScript(() => {
    let now = 0;
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text) => (window.copiedPrompt = text) },
    });
    const next = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => next(() => cb(now));
    window.performance.now = () => now;
    window.paintAt = async (ms) => {
      now = ms;
      await new Promise((r) => next(() => next(() => next(r))));
    };
  });
  const paint = (ms) => page.evaluate((v) => window.paintAt(v), ms);
  const grab = async (name, locator) => {
    await locator.screenshot({
      path: path.join(folder, name + '.png'),
      animations: 'disabled', caret: 'hide',
    });
  };
  await page.goto(local);
  await page.evaluate(() => document.fonts.ready);
  const field = page.getByRole('searchbox').or(page.getByLabel('搜索专业术语'));
  const card = page.getByRole('article');
  await field.waitFor();
  const input = field.locator('..');
  for (const [i, value] of ['', '形', '形状'].entries()) {
    await field.fill(value);
    await paint(100 + i * 300);
    await grab('query' + i, input);
  }
  const title = page.getByRole('heading', { name: term.zh, exact: true });
  await title.waitFor();
  assert.equal(await card.count(), 1);
  assert.ok((await card.innerText()).includes(term.en));
  await grab('result', card);
  await title.click();
  const dialog = page.getByRole('dialog');
  const bank = dialog.getByLabel('实战提示词库');
  await bank.waitFor();
  await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await paint(1150);
  assert.equal(new URL(page.url()).searchParams.get('term'), term.slug);
  const panel = bank.getByText(template.id).locator('../../../..');
  const copy = bank.getByRole('button', { name: '复制', exact: true });
  assert.equal(await bank.locator('p').textContent(), template.prompt);
  await grab('library', bank);
  await grab('template', panel);
  await copy.click();
  await bank.getByText('已复制', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.copiedPrompt), template.prompt);
  await grab('copied', panel);
  await page.goto(local + '?term=' + term.slug);
  await dialog.getByRole('heading', { name: term.zh, exact: true }).waitFor();
  await bank.getByText(template.id).waitFor();
  const track = dialog.getByText(term.demo.tracks[0], { exact: true }).locator('../../..');
  await track.scrollIntoViewIfNeeded();
  await paint(1440);
  assert.ok((await track.innerText()).includes(term.demo.tracks[2]));
  for (let i = 0; i < 40; i++) {
    await paint(1600 + i * 80);
    await grab('track' + i, track);
  }
  assert.notDeepEqual(await readFile(path.join(folder, 'track0.png')), await readFile(path.join(folder, 'track10.png')));
  assert.deepEqual(errors, []);
  const proof = { query: '形状', matches: 1, id: term.id, slug: term.slug, template, tracks: term.demo.tracks };
  await writeFile(path.join(folder, 'source.json'), JSON.stringify(proof, null, 2));
  console.log('Verified search, detail link, animation, clipboard payload', proof);
} finally {
  await browser.close();
}
