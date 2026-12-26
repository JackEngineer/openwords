import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || 'playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'dist', 'ui');
const site = path.resolve(here, '..', 'dist');
const read = (rel) => readFile(path.join(site, rel));
const catalog = JSON.parse(await read('terms.json'));
const term = catalog.terms.find((t) => t.slug === 'coyote-time');
const dpr = 3;
const boxes = { dpr };
const browser = await chromium.launch({
  channel: process.env.CHROME_CHANNEL || 'chrome',
  headless: true,
});
try {
  await mkdir(out, { recursive: true });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1120 },
    deviceScaleFactor: dpr,
    colorScheme: 'light',
    locale: 'zh-CN',
    reducedMotion: 'no-preference',
  });
  const local = 'http://localhost/';
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.origin + '/' !== local) return route.abort();
    const file = path.resolve(site, url.pathname.slice(1) || 'index.html');
    if (!file.startsWith(site + path.sep)) return route.abort();
    return route.fulfill({ path: file });
  });
  await page.addInitScript(() => {
    let capturedText;
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text) => {
          capturedText = text;
        },
      },
    });
    window.readCapturedPrompt = () => capturedText;
    let time = 0;
    const tick = window.requestAnimationFrame.bind(window);
    window.paintAt = async (v) => {
      time = v;
      await new Promise((done) => tick(() => tick(() => tick(done))));
    };
    window.requestAnimationFrame = (fn) => tick(() => fn(time));
    window.performance.now = () => time;
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(local);
  const detail = page.getByRole('dialog');
  const search = page.getByRole('searchbox').or(page.getByLabel('搜索专业术语'));
  const hit = page.getByRole('heading', { name: term.zh, exact: true }).first();
  const paint = (ms) => page.evaluate((v) => window.paintAt(v), ms);
  const box = async (key, locator) => {
    await locator.waitFor({ state: 'visible' });
    boxes[key] = await locator.boundingBox();
    assert.ok(boxes[key], key);
  };
  const shot = (name, clip) =>
    page.screenshot({
      path: path.join(out, name + '.png'),
      animations: 'disabled',
      caret: 'hide',
      clip,
    });
  await search.waitFor();
  await page.evaluate(() => document.fonts.ready);
  await paint(1352);
  await box('search', search);
  await shot('home');
  const query = '边缘起跳';
  for (let i = 1; i <= query.length; i++) {
    await search.fill(query.slice(0, i));
    await paint(1352);
    await shot('search' + i);
  }
  await box('result', hit);
  assert.equal(await page.getByRole('article').count(), 1);
  await hit.click();
  const on = detail.getByRole('button', { name: '开启土狼时间' });
  const off = detail.getByRole('button', { name: '关闭对比' });
  await detail.getByLabel('实战提示词库').waitFor();
  await detail.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
  await paint(1930);
  await box('dialog', detail);
  await box('title', detail.getByRole('heading', { name: term.zh, exact: true }));
  await box('on', on);
  await box('off', off);
  const demo = detail.getByRole('img', { name: term.en });
  await box('demo', demo);
  const prompt = detail.getByText('直接这样问 AI', { exact: true }).locator('../..');
  const copy = prompt.getByRole('button', { name: '复制', exact: true });
  await box('copy', copy);
  await box('ask', prompt.locator('..'));
  await shot('term');
  const { x, y, width, height } = boxes.demo;
  boxes.clip = {
    x: Math.floor(x) - 1,
    y: Math.floor(y) - 1,
    width: Math.ceil(width) + 2,
    height: Math.ceil(height) + 2,
  };
  for (const [mode, toggle, t] of [
    ['off', off, 3000],
    ['on', on, 6000],
  ]) {
    await paint(t);
    await toggle.click();
    await paint(t);
    await shot(mode);
    for (let i = 0; i < 51; i++) {
      await paint(t + (i + 1) * 50);
      await shot(mode + i, boxes.clip);
    }
    const status = await demo.textContent();
    assert.match(status, mode === 'on' ? /成功登台/ : /失足掉落/);
    console.log(mode, status);
  }
  await copy.click();
  await detail.getByText('已复制', { exact: true }).waitFor();
  assert.equal(await page.evaluate(() => window.readCapturedPrompt()), term.promptExample);
  await shot('copied');
  assert.deepEqual(errors, []);
  await writeFile(path.join(out, 'boxes.json'), JSON.stringify(boxes, null, 2));
  console.log('Verified', term.promptExample);
} finally {
  await browser.close();
}
