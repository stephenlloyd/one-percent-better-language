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
  const label = id === 'it-IT' ? 'Italian (Italy)' : id === 'de-DE' ? 'German (Germany)' : null;
  if (label) {
    const settings = await vis(page, 'settings-screen').innerText();
    assert(settings.includes(label), `Settings missing ${label}`);
  }
  await vis(page, `lang-${id}`).click();
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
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
  for (let guard = 0; guard < 28; guard += 1) {
    if (await page.locator('[data-testid="lesson-complete"]:visible').count()) break;
    await solveStep(page);
    await page.waitForTimeout(60);
  }
  await vis(page, 'lesson-complete').waitFor({ timeout: 15000 });
  const result = await vis(page, 'mastery-result').innerText();
  assert(/passed/i.test(result), `Bridge lesson did not pass: ${result}`);
  await vis(page, 'complete-continue').click();
}

async function openReaderFlow(page, lang, bookId, { full }) {
  await vis(page, `book-read-${bookId}`).click();
  await vis(page, 'book-reader').waitFor({ timeout: 60000 });
  const mode = await page.evaluate(() => JSON.parse(localStorage.getItem('opb-state-v2') || '{}').highlightMode);
  if (mode === 'all') await vis(page, 'highlight-known').click();
  if (full) {
    const shot = lang === 'it-IT' ? 'italian-reader.png' : lang === 'de-DE' ? 'german-reader.png' : null;
    if (shot) await page.screenshot({ path: path.join(ARTIFACTS, shot), fullPage: true });
  }
  const marks = await page.locator('[data-testid^="token-"]:visible').evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('aria-label')),
  );
  assert(!marks.includes('known'), `${lang} ${bookId} default reader still showed known highlights`);
  assert(marks.includes('new'), `${lang} ${bookId} reader missing new highlights`);
  assert(!(await overflow(page)), `${lang} ${bookId} reader overflowed`);
  if (!full) {
    await vis(page, 'book-back').click();
    await vis(page, 'books-screen').waitFor();
    return;
  }

  await vis(page, 'translation-toggle').click();
  await page.locator('[data-testid^="translation-"]:visible').first().waitFor();
  await vis(page, 'translation-toggle').click();

  const amber = page.locator('[data-testid^="token-"][aria-label="new"]:visible').first();
  await amber.waitFor();
  const tokenId = await amber.getAttribute('data-testid');
  await amber.click();
  await vis(page, 'word-sheet').waitFor();
  const lemma = (await vis(page, 'word-lemma').innerText()).replace(/^Lemma · /, '');
  await vis(page, 'word-add-card').click();
  assert((await vis(page, 'word-add-card').innerText()).includes('Added'), `${lang} flashcard confirmation missing`);
  await vis(page, 'word-mark-known').click();
  await page.waitForTimeout(250);
  const flipped = await page.locator(`[data-testid="${tokenId}"]`).getAttribute('aria-label');
  assert(flipped === 'plain', `${lang} marked word stayed highlighted: ${flipped}`);
  await vis(page, 'word-close').click();
  await vis(page, 'highlight-known').click();
  const shownKnown = await page.locator(`[data-testid="${tokenId}"]`).getAttribute('aria-label');
  assert(shownKnown === 'known', `${lang} marked word did not flip to known`);

  await vis(page, 'audio-next').click();
  const afterNext = await vis(page, 'audio-sentence').innerText();
  assert(/Sentence 2 /.test(afterNext), `${lang} next sentence did not advance: ${afterNext}`);
  await vis(page, 'audio-play').click();
  await page.waitForTimeout(400);
  assert((await vis(page, 'audio-play').innerText()).includes('Pause'), `${lang} play did not start`);
  await vis(page, 'audio-play').click();
  assert((await vis(page, 'audio-play').innerText()).includes('Play'), `${lang} pause failed`);

  await page.reload({ waitUntil: 'networkidle' });
  await vis(page, 'book-reader').waitFor({ timeout: 60000 });
  const resumed = await vis(page, 'audio-sentence').innerText();
  assert(/Sentence 2 /.test(resumed), `${lang} reader did not resume: ${resumed}`);
  let persistedMark = await page.locator(`[data-testid="${tokenId}"]`).getAttribute('aria-label');
  if (persistedMark !== 'known') {
    await vis(page, 'highlight-known').click();
    persistedMark = await page.locator(`[data-testid="${tokenId}"]`).getAttribute('aria-label');
  }
  assert(persistedMark === 'known', `${lang} known mark did not persist after reload`);
  const persisted = await page.evaluate(() => localStorage.getItem('opb-state-v2'));
  assert(persisted && persisted.includes(lemma), `${lang} known lemma did not persist`);
  assert(persisted.includes(`book:${lang}:`), `${lang} book flashcard did not persist`);

  await vis(page, 'book-back').click();
  await vis(page, 'books-screen').waitFor();
  await vis(page, 'tab-cards').click();
  await vis(page, 'cards-screen').waitFor();
  await vis(page, 'book-flashcards').waitFor();
  await vis(page, 'tab-books').click();
  await vis(page, 'books-screen').waitFor();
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

  await page.goto(`${BASE}/?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(() => {
    localStorage.removeItem('opb-state-v2');
    sessionStorage.removeItem('opb-qa-access');
  });
  await page.goto(`${BASE}/?trialDay=1`, { waitUntil: 'networkidle', timeout: 120000 });
  await vis(page, 'home-learn').waitFor({ timeout: 60000 });

  const newcomers = [
    {
      id: 'it-IT',
      label: 'Italian (Italy)',
      lesson: 'Buongiorno',
      sound: 'sound-it-gli',
      books: [
        { id: 'it-un-cavallo-nella-luna', title: 'Un cavallo nella luna', bridge: 'bridge-it-un-cavallo-nella-luna-1', full: true },
        { id: 'it-donna-mimma', title: 'Donna Mimma', bridge: 'bridge-it-donna-mimma-1', full: false },
      ],
      shot: 'italian-books.png',
    },
    {
      id: 'de-DE',
      label: 'German (Germany)',
      lesson: 'Guten Morgen',
      sound: 'sound-de-sch',
      books: [
        { id: 'de-vier-maerchen', title: 'Vier Deutsche Märchen', bridge: 'bridge-de-vier-maerchen-1', full: true },
        { id: 'de-die-verwandlung', title: 'Die Verwandlung', bridge: 'bridge-de-die-verwandlung-1', full: false },
      ],
      shot: 'german-books.png',
    },
  ];

  for (const lang of newcomers) {
    await chooseLanguage(page, lang.id);
    await vis(page, 'tab-learn').click();
    await vis(page, 'home-learn').waitFor();
    const badge = await vis(page, 'language-badge').innerText();
    assert(badge.trim() === (lang.id === 'it-IT' ? 'IT' : 'DE'), `${lang.id} home badge was ${badge}`);
    await vis(page, 'lesson-1').waitFor();
    assert(!(await overflow(page)), `${lang.id} learn screen overflowed`);
    await vis(page, 'lesson-1').click();
    await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
    const lessonText = await vis(page, 'lesson-screen').innerText();
    assert(/level 1 · lesson 1/i.test(lessonText), `${lang.id} lesson 1 did not open: ${lessonText.slice(0, 160)}`);
    assert(lessonText.includes('Good morning'), `${lang.id} lesson 1 used the wrong curriculum`);
    const opened = await page.evaluate(() => window.__opbLesson);
    assert(opened && opened.type, `${lang.id} lesson 1 did not expose a drill step`);
    await solveStep(page);
    await vis(page, 'lesson-close').click();
    await vis(page, 'home-learn').waitFor();

    await vis(page, 'tab-sounds').click();
    await vis(page, 'sounds-screen').waitFor();
    await vis(page, `sound-card-${lang.sound}`).waitFor();
    assert(!(await overflow(page)), `${lang.id} sounds screen overflowed`);

    await vis(page, 'tab-cards').click();
    await vis(page, 'cards-screen').waitFor();
    await vis(page, 'start-lesson-1').click();
    await vis(page, 'flash-study').waitFor();
    await vis(page, 'flash-close').click();

    await vis(page, 'tab-books').click();
    await vis(page, 'books-screen').waitFor({ timeout: 60000 });
    const booksText = await vis(page, 'books-screen').innerText();
    assert(!/pimsleur/i.test(booksText), `${lang.id} books screen mentioned a forbidden name`);
    for (const book of lang.books) {
      await vis(page, `book-card-${book.id}`).waitFor();
      assert(booksText.includes(book.title), `${lang.id} missing ${book.title}`);
      const known = await vis(page, `book-known-${book.id}`).innerText();
      assert(/%/.test(known), `${lang.id} ${book.id} missing known percent`);
    }
    assert(!(await overflow(page)), `${lang.id} books screen overflowed`);
    await page.screenshot({ path: path.join(ARTIFACTS, lang.shot), fullPage: true });

    const primary = lang.books[0];
    await vis(page, `book-prep-${primary.id}`).click();
    await vis(page, 'book-prep').waitFor();
    await vis(page, `bridge-${primary.bridge}`).click();
    await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
    await solveStep(page);
    await finishBridge(page);
    await vis(page, 'book-prep').waitFor({ timeout: 15000 });
    await vis(page, 'book-back').click();
    await vis(page, 'books-screen').waitFor();

    await openReaderFlow(page, lang.id, primary.id, { full: true });

    const second = lang.books[1];
    await vis(page, `book-prep-${second.id}`).click();
    await vis(page, 'book-prep').waitFor();
    await vis(page, `bridge-${second.bridge}`).click();
    await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
    await solveStep(page);
    await finishBridge(page);
    await vis(page, 'book-back').click();
    await vis(page, 'books-screen').waitFor();
    await openReaderFlow(page, lang.id, second.id, { full: false });
  }

  const regression = [
    { id: 'pt-PT', book: 'pt-o-tesouro' },
    { id: 'es-ES', book: 'es-capitan-veneno' },
    { id: 'fr-FR', book: 'fr-un-coeur-simple' },
    { id: 'ja-JP', book: 'ja-chumon' },
  ];
  for (const lang of regression) {
    await chooseLanguage(page, lang.id);
    await vis(page, 'tab-learn').click();
    await vis(page, 'lesson-1').waitFor();
    await vis(page, 'lesson-1').click();
    await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
    await vis(page, 'lesson-close').click();
    await vis(page, 'tab-books').click();
    await vis(page, 'books-screen').waitFor({ timeout: 60000 });
    await vis(page, `book-card-${lang.book}`).waitFor();
    await vis(page, `book-read-${lang.book}`).click();
    await vis(page, 'book-reader').waitFor({ timeout: 60000 });
    assert(!(await overflow(page)), `${lang.id} regression reader overflowed`);
    await vis(page, 'book-back').click();
    await vis(page, 'tab-cards').click();
    await vis(page, 'start-lesson-1').click();
    await vis(page, 'flash-study').waitFor();
    await vis(page, 'flash-close').click();
  }

  await page.goto(`${BASE}/?trialDay=31`, { waitUntil: 'networkidle', timeout: 120000 });
  await vis(page, 'paywall-screen').waitFor({ timeout: 30000 });
  const paywall = await vis(page, 'paywall-screen').innerText();
  assert(/One payment of (£15\.99|€17\.99|\$16\.99)/.test(paywall), 'Day 31 paywall missing price copy');
  assert(/You learned \d+ words?/.test(paywall), 'Day 31 paywall missing learned-words recap');
  assert(/Zero subscriptions, ever/.test(paywall), 'Day 31 paywall missing no-subscription copy');
  await page.screenshot({ path: path.join(ARTIFACTS, 'six-languages-day-31.png'), fullPage: true });

  const body = await page.locator('body').innerText();
  assert(!/pimsleur/i.test(body), 'A forbidden name appeared in the UI');
  const serious = errors.filter((text) => !/Download the React DevTools|speechSynthesis|not-allowed|network|AbortError|net::ERR/i.test(text));
  assert(serious.length === 0, `Console or page errors: ${serious.join(' | ')}`);
  await browser.close();
  console.log('Six-language E2E passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
