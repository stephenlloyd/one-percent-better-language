import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lessons = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/lessons.json'), 'utf8'));
const BASE = process.env.E2E_URL || 'http://127.0.0.1:4173';
const ARTIFACTS = '/opt/cursor/artifacts';

const KANJI = /[\u4E00-\u9FFF]/;

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function vis(page, id) {
  return page.locator(`[data-testid="${id}"]`).locator('visible=true').first();
}

async function clickChoice(page, text) {
  const button = page.getByRole('button', { name: text, exact: true }).first();
  await button.click();
}

async function solveStep(page, step) {
  if (step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze') {
    await clickChoice(page, step.answer);
  } else if (step.type === 'build') {
    for (const token of step.tokens) {
      await page.getByTestId(`bank-${token}`).click();
    }
  } else if (step.type === 'match') {
    for (const pair of step.pairs) {
      await page.getByTestId(`match-left-${pair.left}`).click();
      await page.getByTestId(`match-right-${pair.right}`).click();
    }
  } else {
    throw new Error(`Unknown step ${step.type}`);
  }
}

async function main() {
  fs.mkdirSync(ARTIFACTS, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome',
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await vis(page, 'home-learn').waitFor({ timeout: 30000 });
  await page.screenshot({ path: path.join(ARTIFACTS, '01-home-learn.png') });

  const check = vis(page, 'check-button');
  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-screen').waitFor();

  const steps = [...lessons['pt-PT'].lesson, ...lessons['pt-PT'].mastery];
  assert(steps.length === 16, `expected 16 steps, got ${steps.length}`);

  // CHECK starts disabled
  assert(await check.isDisabled(), 'CHECK should start disabled');

  // First drill is listening
  await vis(page, 'audio-normal').click();
  await page.waitForTimeout(400);
  await vis(page, 'audio-slow').click();
  await page.waitForTimeout(400);
  const audio = await page.evaluate(() => window.__opbAudio);
  assert(audio && audio.plays >= 1, 'audio playback did not trigger');
  assert(!audio.lastError, `audio error: ${audio.lastError}`);
  await page.screenshot({ path: path.join(ARTIFACTS, '02-lesson1-listening.png') });

  for (let i = 0; i < steps.length; i += 1) {
    const step = steps[i];
    if (i === 2) {
      await vis(page, 'sentence-tray').waitFor();
      await page.screenshot({ path: path.join(ARTIFACTS, '03-lesson1-sentence-builder.png') });
    }
    await solveStep(page, step);
    assert(!(await check.isDisabled()), `CHECK stayed disabled on step ${i + 1}`);
    await check.click();
    await vis(page, 'feedback-banner').waitFor();
    await page.waitForTimeout(350);
    if (i === 0) {
      await page.screenshot({ path: path.join(ARTIFACTS, '04-lesson1-feedback-banner.png') });
    }
    const banner = await vis(page, 'feedback-banner').innerText();
    assert(banner.includes('Nice!'), `expected Nice! on step ${i + 1}, got ${banner}`);
    await vis(page, 'continue-button').click();
  }

  await vis(page, 'lesson-complete').waitFor();
  const progress = await vis(page, 'progress-complete').innerText();
  assert(progress.includes('100%'), `progress did not reach 100%: ${progress}`);
  await page.screenshot({ path: path.join(ARTIFACTS, '05-lesson1-complete.png') });

  await vis(page, 'complete-continue').click();
  await vis(page, 'home-learn').waitFor();

  await vis(page, 'tab-settings').click();
  await vis(page, 'settings-screen').waitFor();
  await vis(page, 'lang-es-ES').click();
  await vis(page, 'voice-male').click();
  await vis(page, 'voice-female').click();
  await vis(page, 'lang-ja-JP').click();
  await vis(page, 'tab-learn').click();
  await vis(page, 'home-learn').waitFor();
  const learnText = await page.locator('body').innerText();
  assert(!KANJI.test(learnText), 'Kanji found on Japanese Learn screen');

  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-screen').waitFor();
  const lessonText = await page.locator('body').innerText();
  assert(!KANJI.test(lessonText), 'Kanji found in Japanese Lesson 1');
  await vis(page, 'lesson-close').click();

  await vis(page, 'tab-sounds').click();
  await vis(page, 'sounds-screen').waitFor();
  const soundsText = await page.locator('body').innerText();
  assert(!KANJI.test(soundsText), 'Kanji found on Japanese Sounds screen');
  await vis(page, 'audio-normal').click();
  await page.waitForTimeout(300);

  await vis(page, 'tab-settings').click();
  await vis(page, 'lang-es-ES').click();
  const settingsText = await page.locator('body').innerText();
  assert(settingsText.includes('Castilian Spanish'), 'Castilian Spanish missing after switch');

  const noisy = consoleErrors.filter(
    (text) =>
      !text.includes('Download the React DevTools') &&
      !text.includes('Require cycle'),
  );
  assert(pageErrors.length === 0, `page errors: ${pageErrors.join(' | ')}`);
  assert(noisy.length === 0, `console errors: ${noisy.join(' | ')}`);

  console.log(JSON.stringify({
    ok: true,
    steps: steps.length,
    audioPlays: (await page.evaluate(() => window.__opbAudio?.plays)) ?? 0,
    screenshots: [
      '01-home-learn.png',
      '02-lesson1-listening.png',
      '03-lesson1-sentence-builder.png',
      '04-lesson1-feedback-banner.png',
      '05-lesson1-complete.png',
    ],
  }, null, 2));

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
