import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = fileURLToPath(new URL('../../', import.meta.url));
const folder = path.join(root, 'film/scoop/dist/ui');
const site = path.join(root, 'dist');
const load = async (p) => JSON.parse(await readFile(path.join(root, p), 'utf8'));
const { terms } = await load('dist/terms.json');
const term = terms.find((t) => t.slug === 'decoy-effect');
assert.equal(term.zh, '诱饵效应');
assert.equal(term.id, 284);
const prompts = (await load('data/prompts/content-growth.json'))[term.slug];
assert.equal(prompts.length, 5);
const template = prompts.find((p) => p.id === 'P1420');
assert.equal(template.scenario, '诱饵定价伦理与信任审查');
await mkdir(folder, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const local = 'http://localhost/';
try {
  const page = await browser.newPage({
    viewport: { width: 440, height: 1360 },
    deviceScaleFactor: 5,
    colorScheme: 'light',
    locale: 'zh-CN',
    reducedMotion: 'reduce',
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
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text) => (window.copiedPrompt = text) },
    });
  });
  const grab = (name, locator) => locator.screenshot({
    path: path.join(folder, name + '.png'), animations: 'disabled', caret: 'hide',
  });
  await page.goto(local);
  await page.evaluate(() => document.fonts.ready);
  const field = page.getByRole('searchbox').or(page.getByLabel('搜索专业术语'));
  const query = '性价比';
  const card = page.getByRole('article');
  for (let i = 0; i <= query.length; i++) {
    await field.fill(query.slice(0, i));
    await grab('query' + i, field.locator('..'));
  }
  const title = card.getByRole('heading', { name: term.zh, exact: true });
  await title.waitFor();
  assert.equal(await card.count(), 1);
  assert.ok((await card.innerText()).includes(term.en));
  await grab('result', title.locator('..'));
  await grab('record', card);
  await title.click();
  const dialog = page.getByRole('dialog');
  const bank = dialog.getByLabel('实战提示词库');
  await bank.waitFor();
  assert.equal(new URL(page.url()).searchParams.get('term'), term.slug);
  const choice = bank.getByRole('button', { name: new RegExp(template.scenario) });
  await grab('before', bank);
  await choice.click();
  const panel = bank.getByText(template.id).locator('../../../..');
  const copy = bank.getByRole('button', { name: '复制', exact: true });
  assert.equal(await bank.locator('p').textContent(), template.prompt);
  await grab('bank', bank);
  await grab('choice', choice);
  await grab('panel', panel);
  await grab('button', copy);
  await copy.click();
  const success = bank.getByRole('button', { name: '已复制', exact: true });
  await success.waitFor();
  assert.equal(await page.evaluate(() => window.copiedPrompt), template.prompt);
  await grab('success', success);
  await grab('copied', panel);
  await page.goto(local + '?term=' + term.slug);
  await dialog.getByRole('heading', { name: term.zh, exact: true }).waitFor();
  await bank.getByRole('button', { name: new RegExp(template.scenario) }).waitFor();
  assert.deepEqual(errors, []);
  const proof = { query, matches: 1, id: term.id, zh: term.zh, en: term.en, slug: term.slug, template };
  await writeFile(path.join(folder, 'source.json'), JSON.stringify(proof, null, 2) + '\n');
  console.log('Verified search, detail link and clipboard payload', proof);
} finally {
  await browser.close();
}
