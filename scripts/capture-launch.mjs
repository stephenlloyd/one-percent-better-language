import { chromium } from 'playwright';
import fs from 'node:fs';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:4174';
const OUT = '/opt/cursor/artifacts';

function vis(page, id) {
  return page.locator(`[data-testid="${id}"]`).locator('visible=true').first();
}

async function solveUntilSpeak(page) {
  for (let i = 0; i < 16; i += 1) {
    await page.waitForFunction(() => Boolean(window.__opbLesson && window.__opbLesson.type), null, { timeout: 15000 });
    const step = await page.evaluate(() => window.__opbLesson);
    if (step.type === 'speak') return;
    if (step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze' || step.type === 'read') {
      const choiceIndex = (step.choices || []).indexOf(step.answer);
      if (choiceIndex >= 0) await vis(page, `choice-${choiceIndex}`).click();
    } else if (step.type === 'build') {
      for (const token of step.tokens) await page.getByTestId(`bank-${token}`).first().click();
    } else if (step.type === 'match') {
      for (const pair of step.pairs) {
        await page.locator(`[data-testid=${JSON.stringify(`match-left-${pair.left}`)}]`).click();
        await page.locator(`[data-testid=${JSON.stringify(`match-right-${pair.right}`)}]`).click();
      }
    }
    await vis(page, 'check-button').click();
    await vis(page, 'continue-button').click();
  }
  throw new Error('speaking drill did not appear');
}

function passedLessons(lang, levels) {
  const progress = {};
  for (const level of levels) {
    for (let n = 1; n <= 30; n += 1) progress[`${lang}:${level}:${n}`] = { passed: true, accuracy: 100 };
  }
  return progress;
}

async function seed(page, state) {
  await page.goto(`${BASE}/?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate((next) => {
    localStorage.setItem('opb-state-v2', JSON.stringify(next));
    sessionStorage.removeItem('opb-qa-access');
  }, state);
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome' });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-GB' });
  const page = await context.newPage();

  await page.goto(`${BASE}/?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(() => {
    localStorage.removeItem('opb-state-v2');
    sessionStorage.removeItem('opb-qa-access');
  });
  await page.goto(`${BASE}/?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
  await vis(page, 'home-learn').waitFor({ timeout: 60000 });
  await page.screenshot({ path: `${OUT}/lesson.png` });

  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
  await solveUntilSpeak(page);
  await vis(page, 'speak-check').waitFor();
  await page.screenshot({ path: `${OUT}/speaking-drill.png` });

  await seed(page, {
    language: 'it-IT',
    level: 1,
    highlightMode: 'new',
    streak: 12,
    bestStreak: 12,
    progress: {
      ...passedLessons('it-IT', [1, 2, 3, 4]),
      ...Object.fromEntries(Array.from({ length: 19 }, (_, index) => [`bridge:bridge-it-un-cavallo-nella-luna-${index + 1}`, { passed: true, accuracy: 100 }])),
    },
  });
  await page.goto(`${BASE}/books?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
  await vis(page, 'books-screen').waitFor({ timeout: 60000 });
  await vis(page, 'book-read-it-un-cavallo-nella-luna').click();
  await vis(page, 'book-reader').waitFor({ timeout: 60000 });
  const known = await vis(page, 'reader-known').innerText();
  if (!/[1-9]/.test(known)) throw new Error(`Italian reader known percent stayed empty: ${known}`);
  const marks = await page.locator('[data-testid^="token-"]:visible').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('aria-label')),
  );
  if (marks.includes('known')) throw new Error('Default reader showed known highlights');
  if (!marks.includes('new')) throw new Error('Reader missing new-word underlines');
  await page.screenshot({ path: `${OUT}/book-reader-it.png` });

  await seed(page, {
    language: 'pt-PT',
    level: 1,
    highlightMode: 'new',
    streak: 30,
    bestStreak: 30,
    progress: passedLessons('pt-PT', [1, 2]),
    bookProgress: { 'pt-o-tesouro': { chapterId: 'ch1', sentenceId: 's1' } },
  });
  await page.goto(`${BASE}/unlock?trialDay=31`, { waitUntil: 'networkidle', timeout: 120000 });
  await vis(page, 'paywall-screen').waitFor({ timeout: 30000 });
  const price = await vis(page, 'paywall-price').innerText();
  if (!price.includes('£15.99')) throw new Error(`Paywall price was ${price}`);
  const words = await vis(page, 'paywall-words-lead').innerText();
  if (!/You learned [1-9]/.test(words)) throw new Error(`Paywall recap was ${words}`);
  await page.screenshot({ path: `${OUT}/paywall.png` });

  await browser.close();
  console.log('Launch screenshots saved', known, words);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
