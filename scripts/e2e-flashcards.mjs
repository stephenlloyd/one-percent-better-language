import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:4174';
const ARTIFACTS = '/opt/cursor/artifacts';
const KANJI = /[\u4E00-\u9FFF]/;

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function vis(page, id) {
  return page.locator(`[data-testid="${id}"]:visible`).first();
}

async function chooseLanguage(page, id) {
  await vis(page, 'tab-settings').click();
  await vis(page, 'settings-screen').waitFor();
  await vis(page, `lang-${id}`).click();
}

async function openCards(page) {
  await vis(page, 'tab-cards').click();
  await vis(page, 'cards-screen').waitFor({ timeout: 20000 });
}

async function audioPlays(page) {
  return page.evaluate(() => window.__opbAudio?.plays ?? 0);
}

async function studyLanguage(page, lang, shot) {
  await chooseLanguage(page, lang);
  await openCards(page);
  const screen = await vis(page, 'cards-screen').innerText();
  assert(!/pimsleur/i.test(screen), `${lang} flashcards mentioned a forbidden name`);
  assert(!KANJI.test(screen), `${lang} flashcards showed Kanji`);

  await vis(page, 'mode-lesson').click();
  await vis(page, 'start-lesson-1').click();
  await vis(page, 'flash-study').waitFor();
  await vis(page, 'direction-target').click();
  await vis(page, 'flash-card').waitFor();

  const front = await vis(page, 'flash-target').innerText();
  assert(front.trim().length > 0, `${lang} card front was empty`);

  const before = await audioPlays(page);
  await vis(page, 'flashcard-audio').click();
  await page.waitForTimeout(1200);
  const after = await audioPlays(page);
  assert(after > before, `${lang} audio did not start`);

  await vis(page, 'flash-card').click();
  await vis(page, 'flash-english').waitFor();
  const back = await vis(page, 'flash-english').innerText();
  assert(back.trim().length > 0, `${lang} card back was empty`);
  await vis(page, 'grade-again').waitFor();
  if (shot) await page.screenshot({ path: path.join(ARTIFACTS, shot), fullPage: true });

  await vis(page, 'grade-again').click();
  await vis(page, 'flash-card').waitFor();
  await vis(page, 'flash-flip').click();
  await vis(page, 'grade-good').click();

  await vis(page, 'direction-english').click();
  await vis(page, 'flash-english').waitFor();
  await vis(page, 'flash-card').click();
  await vis(page, 'flash-target').waitFor();
  await vis(page, 'flashcard-audio').click();
  await vis(page, 'grade-good').click();

  const saved = await page.evaluate(() => localStorage.getItem('opb-state-v2'));
  assert(saved && saved.includes('"srs"') && saved.includes('"again"') && saved.includes('"good"'), `${lang} grades were not persisted`);

  await vis(page, 'flash-close').click();
  await vis(page, 'cards-screen').waitFor();
  await vis(page, 'mode-due').click();
  const due = Number(await vis(page, 'due-count').innerText());
  assert(due >= 1, `${lang} due count did not update after study`);
  assert(due <= 20, `${lang} due queue exceeded the cap`);
}

async function main() {
  fs.mkdirSync(ARTIFACTS, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 420, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));

  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120000 });
  await vis(page, 'home-learn').waitFor({ timeout: 60000 });
  await vis(page, 'home-flashcards').waitFor();
  await vis(page, 'home-flashcards').click();
  await vis(page, 'cards-screen').waitFor();

  await studyLanguage(page, 'pt-PT', 'flashcards-portuguese.png');
  await studyLanguage(page, 'es-ES', 'flashcards-spanish.png');
  await studyLanguage(page, 'fr-FR');

  await chooseLanguage(page, 'ja-JP');
  await vis(page, 'tab-settings').click();
  await vis(page, 'script-both').click();
  await openCards(page);
  await vis(page, 'deck-phrases').waitFor();
  await vis(page, 'start-lesson-1').click();
  await vis(page, 'flash-study').waitFor();
  await vis(page, 'direction-target').click();
  const both = await vis(page, 'flash-card').innerText();
  assert(/[ぁ-んァ-ン]/.test(both) && /[A-Za-z]/.test(both), `Japanese card ignored Kana + Romaji: ${both}`);
  assert(!KANJI.test(both), 'Japanese flashcard showed Kanji');
  await vis(page, 'flashcard-audio').click();
  await vis(page, 'flash-card').click();
  await vis(page, 'grade-again').click();
  await vis(page, 'flash-flip').click();
  await vis(page, 'grade-good').click();
  await vis(page, 'direction-english').click();
  await vis(page, 'flash-english').waitFor();
  await vis(page, 'direction-target').click();

  const studyToggle = page.locator('[data-testid="flash-study"] [data-testid="script-toggle"]');
  await studyToggle.click();
  const mode = await studyToggle.innerText();
  const switched = await vis(page, 'flash-card').innerText();
  if (mode.includes('Romaji') && !mode.includes('Kana')) {
    assert(/[A-Za-z]/.test(switched) && !/[ぁ-んァ-ン]/.test(switched), `Romaji mode still showed Kana: ${switched}`);
  } else if (mode.trim() === 'Kana') {
    assert(/[ぁ-んァ-ン]/.test(switched) && !/[A-Za-z]/.test(switched), `Kana mode still showed Romaji: ${switched}`);
  }
  await page.screenshot({ path: path.join(ARTIFACTS, 'flashcards-japanese.png'), fullPage: true });

  await vis(page, 'flash-close').click();
  await vis(page, 'deck-kana').click();
  await vis(page, 'kana-flashcards').waitFor();
  await vis(page, 'kana-flashcard').click();
  const kanaBack = await vis(page, 'kana-flashcard').innerText();
  assert(/shape cue/i.test(kanaBack), `Kana flashcards were not reachable: ${kanaBack}`);

  assert(errors.length === 0, `Page errors: ${errors.join(' | ')}`);
  await browser.close();
  console.log('Flashcard E2E passed');
}

main().catch(async (error) => {
  console.error(error);
  process.exit(1);
});
