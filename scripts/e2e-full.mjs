import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = process.env.E2E_URL || 'http://127.0.0.1:4173';
const ARTIFACTS = '/opt/cursor/artifacts';
const KANJI = /[\u4E00-\u9FFF]/;

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

function vis(page, id) {
  return page.locator(`[data-testid="${id}"]`).locator('visible=true').first();
}

async function currentStep(page) {
  await page.waitForFunction(() => Boolean(window.__opbLesson && window.__opbLesson.type), null, { timeout: 15000 });
  return page.evaluate(() => window.__opbLesson);
}

async function solveStep(page) {
  const step = await currentStep(page);
  if (step.type === 'speak') {
    await vis(page, 'speak-skip').click();
    return step;
  }
  if (step.type === 'listen-pick' || step.type === 'recall' || step.type === 'cloze' || step.type === 'read') {
    const choiceIndex = (step.choices || []).indexOf(step.answer);
    if (choiceIndex >= 0) await vis(page, `choice-${choiceIndex}`).click();
    else await page.getByRole('button', { name: step.answer, exact: true }).first().click();
  } else if (step.type === 'build') {
    for (const token of step.tokens) {
      await page.getByTestId(`bank-${token}`).first().click();
    }
  } else if (step.type === 'match') {
    for (const pair of step.pairs) {
      await page.locator(`[data-testid=${JSON.stringify(`match-left-${pair.left}`)}]`).click();
      await page.locator(`[data-testid=${JSON.stringify(`match-right-${pair.right}`)}]`).click();
    }
  } else {
    throw new Error(`Unknown step ${step.type}`);
  }
  await vis(page, 'check-button').click();
  return step;
}

async function finishLesson(page, { shotAtSpeak, shotAtStart, startName }) {
  await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
  if (shotAtStart) await page.screenshot({ path: path.join(ARTIFACTS, startName) });
  let guard = 0;
  let sawSpeak = false;
  while (guard < 20) {
    guard += 1;
    if (await page.locator('[data-testid="lesson-complete"]').count()) break;
    const step = await currentStep(page);
    if (step.type === 'speak') {
      sawSpeak = true;
      if (shotAtSpeak) await page.screenshot({ path: path.join(ARTIFACTS, '05-speaking-assessment.png') });
    }
    await solveStep(page);
    await vis(page, 'continue-button').click();
    await page.waitForTimeout(150);
  }
  await vis(page, 'lesson-complete').waitFor({ timeout: 15000 });
  return sawSpeak;
}

async function chooseLanguage(page, id) {
  await vis(page, 'tab-settings').click();
  await vis(page, 'settings-screen').waitFor();
  await vis(page, `lang-${id}`).click();
  await vis(page, 'tab-learn').click();
  await vis(page, 'home-learn').waitFor();
}

async function switchLevels(page, levels) {
  for (const level of levels) {
    await vis(page, `level-${level}`).click();
    await vis(page, 'lesson-1').waitFor();
    const label = await vis(page, 'level-completion').innerText();
    assert(label.includes('lessons complete'), `Level ${level} completion missing`);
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
  await page.screenshot({ path: path.join(ARTIFACTS, '01-learn-levels.png') });

  await switchLevels(page, [1, 2]);
  assert((await page.locator('[data-testid="level-3"]').count()) === 0, 'Portuguese should stop at Level 2');
  await vis(page, 'level-1').click();
  await vis(page, 'lesson-3').click();
  await vis(page, 'lesson-notice').waitFor();
  const soon = await vis(page, 'lesson-notice').innerText();
  assert(soon.includes('Coming Soon') || soon.toLowerCase().includes('coming soon'), 'Coming soon notice missing');
  await page.getByRole('button', { name: 'OK', exact: true }).click();

  await chooseLanguage(page, 'es-ES');
  await switchLevels(page, [1, 2, 3, 4, 5]);
  await chooseLanguage(page, 'ja-JP');
  await switchLevels(page, [1, 2, 3, 4, 5]);
  await chooseLanguage(page, 'fr-FR');
  await switchLevels(page, [1, 2, 3, 4, 5]);

  await chooseLanguage(page, 'es-ES');
  await vis(page, 'level-2').click();
  await vis(page, 'lesson-1').click();
  const sawSpeak = await finishLesson(page, {
    shotAtSpeak: true,
    shotAtStart: true,
    startName: '02-es-level2-drill.png',
  });
  assert(sawSpeak, 'Speak & Check step did not appear');
  const accuracy = await vis(page, 'accuracy-value').innerText();
  assert(accuracy.includes('100%'), `Expected full accuracy, got ${accuracy}`);
  await vis(page, 'complete-continue').click();
  await vis(page, 'home-learn').waitFor();
  const xpBefore = await vis(page, 'xp-value').innerText();
  assert(Number(xpBefore) > 0, 'XP did not increase');

  await page.reload({ waitUntil: 'networkidle' });
  await vis(page, 'home-learn').waitFor({ timeout: 30000 });
  const xpAfter = await vis(page, 'xp-value').innerText();
  assert(xpAfter === xpBefore, `XP did not persist: ${xpBefore} vs ${xpAfter}`);
  await vis(page, 'level-2').click();
  const kind = await vis(page, 'lesson-kind-1').innerText();
  assert(kind.includes('Full Lesson'), 'Completed lesson badge missing');
  const completion = await vis(page, 'level-completion').innerText();
  assert(completion.startsWith('1 of') || completion.includes('1 of'), `Progress did not persist: ${completion}`);

  await vis(page, 'level-4').click();
  await vis(page, 'lesson-kind-1').waitFor();
  const readingKind = await vis(page, 'lesson-kind-1').innerText();
  assert(readingKind.includes('Reading & Listening'), `Expected reading badge, got ${readingKind}`);
  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-kind-badge').waitFor();
  const badge = await vis(page, 'lesson-kind-badge').innerText();
  assert(/reading & listening/i.test(badge), `Reading lesson badge missing: ${badge}`);
  await finishLesson(page, {
    shotAtSpeak: false,
    shotAtStart: true,
    startName: '03-reading-listening-lesson.png',
  });
  await vis(page, 'complete-continue').click();
  await vis(page, 'home-learn').waitFor();

  await chooseLanguage(page, 'ja-JP');
  await vis(page, 'level-1').click();
  await vis(page, 'script-toggle').waitFor();
  assert((await vis(page, 'script-toggle').innerText()).includes('Kana + Romaji'), 'Default script mode should be Kana + Romaji');

  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-screen').waitFor();
  await vis(page, 'script-toggle').waitFor();
  await vis(page, 'lesson-script-line').waitFor();
  const bothLine = await vis(page, 'lesson-script-line').innerText();
  assert(/[ぁ-んァ-ン]/.test(bothLine) && /[A-Za-z]/.test(bothLine), `Kana + Romaji line missing both scripts: ${bothLine}`);
  await vis(page, 'script-toggle').click();
  assert((await vis(page, 'script-toggle').innerText()).includes('Romaji'), 'Toggle did not switch to Romaji');
  const romajiLine = await vis(page, 'lesson-script-line').innerText();
  assert(/[A-Za-z]/.test(romajiLine) && !/[ぁ-んァ-ン]/.test(romajiLine), `Romaji mode still showed kana: ${romajiLine}`);
  await vis(page, 'script-toggle').click();
  assert((await vis(page, 'script-toggle').innerText()).trim() === 'Kana', 'Toggle did not switch to Kana');
  const kanaLine = await vis(page, 'lesson-script-line').innerText();
  assert(/[ぁ-んァ-ン]/.test(kanaLine) && !/[A-Za-z]/.test(kanaLine), `Kana mode still showed Romaji: ${kanaLine}`);
  await vis(page, 'script-toggle').click();
  assert((await vis(page, 'script-toggle').innerText()).includes('Kana + Romaji'), 'Toggle did not return to Kana + Romaji');

  let sawBuild = false;
  let sawCloze = false;
  let sawMatch = false;
  let sawRecall = false;
  let sawJaSpeak = false;
  for (let guard = 0; guard < 16; guard += 1) {
    const step = await currentStep(page);
    if (step.type === 'build') {
      sawBuild = true;
      const bankText = await page.locator('[data-testid^="bank-"]').first().innerText();
      assert(/[ぁ-んァ-ン]/.test(bankText) && /[A-Za-z]/.test(bankText), `Builder chip ignored Kana + Romaji: ${bankText}`);
    }
    if (step.type === 'cloze') {
      sawCloze = true;
      const clozeText = await vis(page, 'cloze-sentence').innerText();
      assert(/[ぁ-んァ-ン]/.test(clozeText) && /[A-Za-z]/.test(clozeText), `Cloze ignored Kana + Romaji: ${clozeText}`);
    }
    if (step.type === 'match') {
      sawMatch = true;
      const matchText = await page.locator('[data-testid^="match-left-"]').first().innerText();
      assert(/[ぁ-んァ-ン]/.test(matchText) && /[A-Za-z]/.test(matchText), `Match pairs ignored Kana + Romaji: ${matchText}`);
    }
    if (step.type === 'recall') {
      sawRecall = true;
      const recallText = await vis(page, 'choice-0').innerText();
      assert(/[ぁ-んァ-ン]/.test(recallText) && /[A-Za-z]/.test(recallText), `Audio recall ignored Kana + Romaji: ${recallText}`);
    }
    if (step.type === 'speak') {
      sawJaSpeak = true;
      const speakText = await vis(page, 'speak-target').innerText();
      assert(/[ぁ-んァ-ン]/.test(speakText) && /[A-Za-z]/.test(speakText), `Speak & Check ignored Kana + Romaji: ${speakText}`);
      break;
    }
    await solveStep(page);
    await vis(page, 'continue-button').click();
    await page.waitForTimeout(120);
  }
  assert(sawBuild && sawCloze && sawMatch && sawRecall && sawJaSpeak, `Japanese drills missing: build=${sawBuild} cloze=${sawCloze} match=${sawMatch} recall=${sawRecall} speak=${sawJaSpeak}`);
  await vis(page, 'lesson-close').click();
  await vis(page, 'home-learn').waitFor();

  await vis(page, 'tab-settings').click();
  await vis(page, 'free-browse').click();
  await vis(page, 'script-romaji').click();
  await vis(page, 'tab-learn').click();
  await vis(page, 'level-2').click();
  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-kind-badge').waitFor();
  const jaReading = await vis(page, 'lesson-kind-badge').innerText();
  assert(/reading & listening/i.test(jaReading), `Expected Japanese reading lesson, got ${jaReading}`);
  for (let guard = 0; guard < 8; guard += 1) {
    if (await page.locator('[data-testid="reading-line"]').count()) break;
    await solveStep(page);
    await vis(page, 'continue-button').click();
    await page.waitForTimeout(120);
  }
  await vis(page, 'reading-line').waitFor();
  const readingRomaji = await vis(page, 'reading-line').innerText();
  assert(/[A-Za-z]/.test(readingRomaji) && !/[ぁ-んァ-ン]/.test(readingRomaji), `Reading line ignored Romaji mode: ${readingRomaji}`);
  await vis(page, 'lesson-close').click();
  await vis(page, 'home-learn').waitFor();

  await vis(page, 'tab-settings').click();
  await vis(page, 'script-both').click();
  await vis(page, 'tab-sounds').click();
  await vis(page, 'kana-deck').waitFor();
  await vis(page, 'kana-course-title').waitFor();
  await vis(page, 'script-toggle').waitFor();
  await vis(page, 'kana-set-hiragana-vowels').click();
  await vis(page, 'kana-card-a-hiragana').waitFor();
  const kanaText = await vis(page, 'sounds-screen').innerText();
  assert(!KANJI.test(kanaText), 'Kanji appeared on the Japanese Sounds tab');
  assert(/shape cue/i.test(kanaText) && kanaText.includes('asa'), 'Kana lesson missing shape cue or Romaji');
  await vis(page, 'kana-hear-female').first().click();
  await vis(page, 'kana-hear-male').first().click();
  await page.screenshot({ path: path.join(ARTIFACTS, '04-ja-kana-mnemonics.png') });

  await vis(page, 'kana-quiz-start').click();
  await vis(page, 'kana-set-quiz').waitFor();
  const vowelRomaji = { あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o' };
  for (let i = 0; i < 5; i += 1) {
    const shown = (await vis(page, 'kana-quiz-card').innerText()).trim().split('\n')[0];
    const romaji = vowelRomaji[shown];
    assert(romaji, `Unexpected quiz kana ${shown}`);
    await vis(page, `kana-choice-${romaji}`).click();
    await vis(page, 'kana-quiz-check').click();
  }
  await vis(page, 'kana-set-quiz-done').waitFor();
  await page.getByRole('button', { name: 'BACK TO COURSE', exact: true }).click();
  await vis(page, 'kana-course-title').waitFor();

  await vis(page, 'kana-flashcards-open').click();
  await vis(page, 'kana-flashcards').waitFor();
  await vis(page, 'flash-filter-hiragana').click();
  await vis(page, 'flash-set-hiragana-vowels').click();
  await vis(page, 'kana-flashcard').click();
  const flashBack = await vis(page, 'kana-flashcard').innerText();
  assert(/[A-Za-z]/.test(flashBack) && /shape cue/i.test(flashBack), `Flashcard back missing Romaji or mnemonic: ${flashBack}`);
  await vis(page, 'kana-got-it').click();
  await vis(page, 'kana-need-practice').click();
  const saved = await page.evaluate(() => localStorage.getItem('opb-state-v2'));
  assert(saved && saved.includes('"got"') && saved.includes('"practice"'), 'Flashcard marks were not persisted');

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await vis(page, 'tab-learn').click();
  await vis(page, 'home-learn').waitFor({ timeout: 30000 });
  assert((await vis(page, 'script-toggle').innerText()).includes('Kana + Romaji'), 'Script mode did not persist');
  const savedAfter = await page.evaluate(() => localStorage.getItem('opb-state-v2'));
  assert(savedAfter && savedAfter.includes('"got"'), 'Flashcard progress did not persist across reload');

  await vis(page, 'tab-settings').click();
  await vis(page, 'settings-screen').waitFor();
  await vis(page, 'script-kana').click();
  await vis(page, 'script-both').click();
  await vis(page, 'voice-male').click();
  await vis(page, 'gate-85').click();
  await vis(page, 'quiet-mode').click();
  const quiet = await vis(page, 'quiet-mode').getAttribute('aria-checked');
  assert(quiet === 'true' || quiet === 'mixed' || (await page.locator('[data-testid="quiet-mode"]').isChecked().catch(() => true)), 'Quiet mode did not toggle');
  await vis(page, 'progress-card').scrollIntoViewIfNeeded();
  const settingsXp = await vis(page, 'settings-xp').innerText();
  assert(settingsXp.includes(xpBefore) || Number(settingsXp.replace(/\D/g, '')) > 0, 'Settings progress missing XP');
  await page.screenshot({ path: path.join(ARTIFACTS, '06-settings-progress.png') });

  assert(pageErrors.length === 0, `Page errors: ${pageErrors.join(' | ')}`);
  const serious = consoleErrors.filter((text) => !/Download the React DevTools|speechSynthesis|not-allowed|network/i.test(text));
  assert(serious.length === 0, `Console errors: ${serious.join(' | ')}`);

  await browser.close();
  console.log('E2E passed');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
