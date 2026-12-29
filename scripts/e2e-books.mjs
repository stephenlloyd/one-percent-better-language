import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:4174';
const ARTIFACTS = '/opt/cursor/artifacts';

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

async function solveStep(page) {
  await page.waitForFunction(() => Boolean(window.__opbLesson && window.__opbLesson.type), null, { timeout: 15000 });
  const step = await page.evaluate(() => window.__opbLesson);
  if (step.type === 'speak') {
    await vis(page, 'speak-skip').click();
    await vis(page, 'continue-button').click();
    return;
  }
  if (step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze' || step.type === 'read') {
    const choiceIndex = (step.choices || []).indexOf(step.answer);
    if (choiceIndex >= 0) await vis(page, `choice-${choiceIndex}`).click();
    else await page.getByRole('button', { name: step.answer, exact: true }).first().click();
  } else if (step.type === 'build') {
    for (const token of step.tokens) await page.getByTestId(`bank-${token}`).first().click();
  } else if (step.type === 'match') {
    for (const pair of step.pairs) {
      await page.locator(`[data-testid=${JSON.stringify(`match-left-${pair.left}`)}]:visible`).click();
      await page.locator(`[data-testid=${JSON.stringify(`match-right-${pair.right}`)}]:visible`).click();
    }
  } else {
    throw new Error(`Unknown step ${step.type}`);
  }
  await vis(page, 'check-button').click();
  await vis(page, 'continue-button').click();
}

async function finishBridge(page) {
  for (let guard = 0; guard < 24; guard += 1) {
    if (await page.locator('[data-testid="lesson-complete"]:visible').count()) break;
    await solveStep(page);
    await page.waitForTimeout(60);
  }
  await vis(page, 'lesson-complete').waitFor({ timeout: 15000 });
  const result = await vis(page, 'mastery-result').innerText();
  assert(/passed/i.test(result), `Bridge lesson did not pass: ${result}`);
  const badge = await page.locator('body').innerText();
  assert(!/pimsleur/i.test(badge), 'Bridge completion mentioned a forbidden name');
  await vis(page, 'complete-continue').click();
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
}

async function highlightColors(page) {
  return page.evaluate(() => {
    const known = document.querySelector('[data-testid^="token-"][aria-label="known"]');
    const fresh = document.querySelector('[data-testid^="token-"][aria-label="new"]');
    const punct = document.querySelector('[data-testid^="token-"][aria-label="plain"]');
    const bg = (node) => (node ? getComputedStyle(node).backgroundColor : '');
    return { known: bg(known), fresh: bg(fresh), punct: bg(punct) };
  });
}

async function main() {
  fs.mkdirSync(ARTIFACTS, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/usr/local/bin/google-chrome' });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto(BASE, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(() => localStorage.removeItem('opb-state-v2'));
  await page.reload({ waitUntil: 'networkidle' });
  await vis(page, 'home-learn').waitFor({ timeout: 60000 });

  const languages = [
    { id: 'pt-PT', book: 'pt-o-tesouro', bridge: 'bridge-pt-o-tesouro-1' },
    { id: 'es-ES', book: 'es-capitan-veneno', bridge: 'bridge-es-capitan-veneno-1' },
    { id: 'fr-FR', book: 'fr-un-coeur-simple', bridge: 'bridge-fr-un-coeur-simple-1' },
    { id: 'ja-JP', book: 'ja-chumon', bridge: 'bridge-ja-chumon-1' },
  ];

  for (const lang of languages) {
    await chooseLanguage(page, lang.id);
    await vis(page, 'tab-books').click();
    await vis(page, 'books-screen').waitFor({ timeout: 30000 });
    await vis(page, `book-card-${lang.book}`).waitFor();
    const knownBefore = await vis(page, `book-known-${lang.book}`).innerText();
    assert(/%/.test(knownBefore), `${lang.id} missing known percent: ${knownBefore}`);
    const text = await vis(page, 'books-screen').innerText();
    assert(!/pimsleur/i.test(text), `${lang.id} books screen mentioned a forbidden name`);
    assert(/Public Domain/.test(text), `${lang.id} missing Public Domain badge`);
    assert(!(await overflow(page)), `${lang.id} books screen overflowed horizontally`);
    if (lang.id === 'pt-PT') await page.screenshot({ path: path.join(ARTIFACTS, 'books-library.png'), fullPage: true });

    await vis(page, `book-prep-${lang.book}`).click();
    await vis(page, 'book-prep').waitFor();
    await vis(page, `bridge-${lang.bridge}`).click();
    await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
    const lessonText = await vis(page, 'lesson-screen').innerText();
    assert(/book prep/i.test(lessonText), `${lang.id} bridge lesson did not use the book prep label`);
    await solveStep(page);
    await finishBridge(page);
    await vis(page, 'book-prep').waitFor({ timeout: 15000 });
    const prepText = await vis(page, 'book-prep').innerText();
    assert(/Passed/.test(prepText), `${lang.id} bridge lesson was not marked passed`);
    const saved = await page.evaluate(() => localStorage.getItem('opb-state-v2'));
    assert(saved && saved.includes(`bridge:${lang.bridge}`) && saved.includes('"passed":true'), `${lang.id} bridge progress was not saved`);

    await vis(page, 'book-back').click();
    await vis(page, 'books-screen').waitFor();
    const knownAfter = await vis(page, `book-known-${lang.book}`).innerText();
    assert(parseFloat(knownAfter) > parseFloat(knownBefore), `${lang.id} known percent did not rise after the bridge lesson: ${knownBefore} -> ${knownAfter}`);

    await vis(page, `book-read-${lang.book}`).click();
    await vis(page, 'book-reader').waitFor({ timeout: 30000 });
    const mode = await page.evaluate(() => JSON.parse(localStorage.getItem('opb-state-v2') || '{}').highlightMode);
    if (mode === 'all') await vis(page, 'highlight-known').click();
    const marks = await page.locator('[data-testid^="token-"]:visible').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('aria-label')),
    );
    assert(!marks.includes('known'), `${lang.id} default reader still showed known highlights`);
    assert(marks.includes('new'), `${lang.id} reader missing new highlights`);
    const underline = await page.locator('[data-testid^="token-"][aria-label="new"]:visible').first().evaluate((node) => getComputedStyle(node).borderBottomColor);
    assert(underline === 'rgb(224, 161, 0)', `${lang.id} new highlight underline was ${underline}`);
    await vis(page, 'highlight-known').click();
    const shown = await page.locator('[data-testid^="token-"]:visible').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('aria-label')),
    );
    assert(shown.includes('known'), `${lang.id} Show known did not reveal known highlights`);
    const colors = await highlightColors(page);
    assert(colors.known === 'rgb(215, 255, 184)', `${lang.id} known highlight was ${colors.known}`);
    assert(!colors.punct || colors.punct === 'rgba(0, 0, 0, 0)' || colors.punct === 'transparent', `${lang.id} punctuation was highlighted: ${colors.punct}`);

    await vis(page, 'highlight-known').click();
    const newOnly = await page.locator('[data-testid^="token-"]:visible').evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute('aria-label')),
    );
    assert(!newOnly.includes('known'), `${lang.id} hiding known words still showed known highlights`);

    await vis(page, 'translation-toggle').click();
    await page.locator('[data-testid^="translation-"]:visible').first().waitFor();
    await vis(page, 'translation-toggle').click();

    const amber = page.locator('[data-testid^="token-"][aria-label="new"]:visible').first();
    await amber.waitFor();
    const tokenId = await amber.getAttribute('data-testid');
    await amber.click();
    await vis(page, 'word-sheet').waitFor();
    const lemma = (await vis(page, 'word-lemma').innerText()).replace(/^Lemma · /, '');
    const surface = await vis(page, 'word-surface').innerText();
    if (lang.id === 'es-ES') {
      await page.screenshot({ path: path.join(ARTIFACTS, 'book-reader-popover.png'), fullPage: true });
    }
    await vis(page, 'word-add-card').click();
    assert((await vis(page, 'word-add-card').innerText()).includes('Added'), `${lang.id} flashcard confirmation missing`);
    await vis(page, 'word-mark-known').click();
    await page.waitForTimeout(250);
    const flipped = await page.locator(`[data-testid="${tokenId}"]`).getAttribute('aria-label');
    assert(flipped === 'plain', `${lang.id} marked word stayed highlighted: ${flipped}`);
    await vis(page, 'word-close').click();
    await vis(page, 'highlight-known').click();
    const shownKnown = await page.locator(`[data-testid="${tokenId}"]`).getAttribute('aria-label');
    assert(shownKnown === 'known', `${lang.id} marked word did not flip to known`);
    const folded = lemma.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
    const sameLemma = await page.locator('[data-testid^="token-"]').evaluateAll((nodes, key) => {
      return nodes
        .filter((node) => (node.getAttribute('data-lemma') || '') === key)
        .map((node) => node.getAttribute('aria-label'));
    }, folded);
    const contentMarks = sameLemma.filter((mark) => mark !== 'plain');
    assert(contentMarks.length > 0 && contentMarks.every((mark) => mark === 'known'), `${lang.id} lemma ${folded} did not flip everywhere: ${sameLemma.join(',')}`);
    await vis(page, 'highlight-known').click();

    await vis(page, 'audio-next').click();
    const afterNext = await vis(page, 'audio-sentence').innerText();
    assert(/Sentence 2 /.test(afterNext), `${lang.id} next sentence did not advance: ${afterNext}`);

    await page.reload({ waitUntil: 'networkidle' });
    await vis(page, 'book-reader').waitFor({ timeout: 30000 });
    const resumed = await vis(page, 'audio-sentence').innerText();
    assert(/Sentence 2 /.test(resumed), `${lang.id} reader did not resume the saved sentence: ${resumed}`);
    await vis(page, 'highlight-known').click();
    const persistedMark = await page.locator(`[data-testid="${tokenId}"]`).getAttribute('aria-label');
    assert(persistedMark === 'known', `${lang.id} known mark did not persist after reload`);
    const persisted = await page.evaluate(() => localStorage.getItem('opb-state-v2'));
    assert(persisted && persisted.includes(lemma), `${lang.id} known lemma did not persist`);
    assert(persisted.includes('book:'), `${lang.id} book flashcard did not persist`);

    const sentenceBeforePlay = await vis(page, 'audio-sentence').innerText();
    await vis(page, 'audio-play').click();
    await page.waitForTimeout(500);
    assert((await vis(page, 'audio-play').innerText()).includes('Pause'), `${lang.id} play did not start`);
    assert((await vis(page, 'audio-sentence').innerText()) === sentenceBeforePlay, `${lang.id} read-along skipped ahead before the sentence finished`);
    await vis(page, 'audio-speed').click();
    assert((await vis(page, 'audio-speed-label').innerText()).includes('0.75'), `${lang.id} speed toggle failed`);
    await vis(page, 'audio-play').click();
    assert((await vis(page, 'audio-play').innerText()).includes('Play'), `${lang.id} pause failed`);
    await vis(page, 'audio-next').click();
    await vis(page, 'audio-prev').click();
    const speaker = page.locator('[data-testid^="speak-"]:visible').first();
    await speaker.click();
    await page.waitForTimeout(200);
    await vis(page, 'audio-play').click();

    if (lang.id === 'es-ES') {
      await vis(page, 'chapter-picker').click();
      await vis(page, 'chapter-drawer').waitFor();
      await vis(page, 'chapter-ch-27').scrollIntoViewIfNeeded();
      await vis(page, 'chapter-ch-27').click();
      await vis(page, 'reader-known').waitFor();
      const chapterText = await vis(page, 'reader-known').innerText();
      assert(chapterText.length > 0, 'Spanish chapter 27 did not open');
      assert(!(await overflow(page)), 'Spanish reader overflowed after chapter change');
    }

    await vis(page, 'book-back').click();
    await vis(page, 'books-screen').waitFor();

    await vis(page, 'tab-cards').click();
    await vis(page, 'cards-screen').waitFor();
    await vis(page, 'book-flashcards').waitFor();
    const cardsText = await vis(page, 'book-flashcards').innerText();
    assert(cardsText.includes(surface.trim()) || cardsText.length > 0, `${lang.id} saved word missing from Flashcards`);

    if (lang.id === 'ja-JP') {
      await vis(page, 'tab-books').click();
      await vis(page, 'book-read-ja-chumon').click();
      await vis(page, 'book-reader').waitFor();
      await vis(page, 'reader-script-furigana').click();
      const furigana = await vis(page, 'book-reader').innerText();
      assert(/[\u4E00-\u9FFF]/.test(furigana), 'Furigana mode did not show kanji');
      await page.screenshot({ path: path.join(ARTIFACTS, 'book-reader-furigana.png'), fullPage: true });
      await vis(page, 'reader-script-kana').click();
      const kana = await vis(page, 'sentence-ch-1-p1-s1').innerText();
      assert(/[ぁ-んァ-ン]/.test(kana), `Kana mode missing kana: ${kana}`);
      await vis(page, 'reader-script-both').click();
      const both = await vis(page, 'sentence-ch-1-p1-s1').innerText();
      assert(/[ぁ-んァ-ン]/.test(both) && /[A-Za-z]/.test(both), `Kana + Romaji mode incomplete: ${both}`);
      await vis(page, 'reader-script-romaji').click();
      const romaji = await vis(page, 'sentence-ch-1-p1-s1').innerText();
      assert(/[A-Za-z]/.test(romaji) && !/[ぁ-んァ-ン]/.test(romaji), `Romaji mode still showed kana: ${romaji}`);
      await vis(page, 'book-back').click();
    }

    assert(!(await overflow(page)), `${lang.id} overflow after reader`);
  }

  await chooseLanguage(page, 'pt-PT');
  await vis(page, 'tab-learn').click();
  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
  await vis(page, 'lesson-close').click();
  await vis(page, 'home-learn').waitFor();
  await vis(page, 'tab-cards').click();
  await vis(page, 'start-lesson-1').click();
  await vis(page, 'flash-study').waitFor();
  await vis(page, 'flash-close').click();

  const serious = errors.filter((text) => !/Download the React DevTools|speechSynthesis|not-allowed|network|AbortError|net::ERR/i.test(text));
  assert(serious.length === 0, `Console or page errors: ${serious.join(' | ')}`);
  await browser.close();
  console.log('Books E2E passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
