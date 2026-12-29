import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:4174';
const LANGS = ['pt-PT', 'es-ES', 'fr-FR', 'ja-JP', 'it-IT', 'de-DE'];
const VIEWPORTS = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
];

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function vis(page, id) {
  return page.locator(`[data-testid="${id}"]`).locator('visible=true').first();
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
}

async function tofu(page) {
  return page.evaluate(() => {
    const text = document.body.innerText || '';
    return text.includes('\uFFFD') || text.includes('□');
  });
}

async function check(page, label) {
  assert(!(await overflow(page)), `${label} overflowed`);
  assert(!(await tofu(page)), `${label} showed a missing glyph`);
}

async function chooseLanguage(page, id) {
  await vis(page, 'tab-settings').click();
  await vis(page, 'settings-screen').waitFor();
  await vis(page, `lang-${id}`).click();
}

async function main() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome',
  });
  for (const viewport of VIEWPORTS) {
    const page = await browser.newPage({ viewport });
    await page.goto(`${BASE}/?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
    await page.evaluate(() => {
      localStorage.removeItem('opb-state-v2');
      sessionStorage.removeItem('opb-qa-access');
    });
    await page.goto(`${BASE}/?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
    await vis(page, 'home-learn').waitFor({ timeout: 60000 });

    for (const lang of LANGS) {
      await chooseLanguage(page, lang);
      await vis(page, 'tab-learn').click();
      await vis(page, 'home-learn').waitFor();
      await check(page, `${viewport.name} ${lang} learn`);
      const body = await page.locator('body').innerText();
      assert(!/Coming Soon/i.test(body), `${viewport.name} ${lang} still shows Coming Soon`);

      await vis(page, 'lesson-1').click();
      await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
      await check(page, `${viewport.name} ${lang} lesson`);
      await vis(page, 'lesson-close').click();
      await vis(page, 'home-learn').waitFor();

      await vis(page, 'tab-cards').click();
      await vis(page, 'cards-screen').waitFor();
      await check(page, `${viewport.name} ${lang} cards`);

      await vis(page, 'tab-sounds').click();
      await vis(page, 'sounds-screen').waitFor();
      await check(page, `${viewport.name} ${lang} sounds`);

      await vis(page, 'tab-books').click();
      await vis(page, 'books-screen').waitFor({ timeout: 60000 });
      await check(page, `${viewport.name} ${lang} books`);
      const read = page.locator('[data-testid^="book-read-"]').locator('visible=true').first();
      await read.click();
      await vis(page, 'book-reader').waitFor({ timeout: 60000 });
      await check(page, `${viewport.name} ${lang} reader`);
      const marks = await page.locator('[data-testid^="token-"]:visible').evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute('aria-label')),
      );
      assert(!marks.includes('known'), `${viewport.name} ${lang} reader showed known highlights by default`);
      await vis(page, 'book-back').click();

      await vis(page, 'tab-settings').click();
      await vis(page, 'settings-screen').waitFor();
      await check(page, `${viewport.name} ${lang} settings`);
    }

    await page.goto(`${BASE}/?trialDay=31`, { waitUntil: 'networkidle', timeout: 120000 });
    await vis(page, 'paywall-screen').waitFor({ timeout: 30000 });
    await check(page, `${viewport.name} paywall`);
    await page.close();
  }
  await browser.close();
  fs.mkdirSync('/opt/cursor/artifacts', { recursive: true });
  console.log('Visual QA passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
