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

async function fresh(page, query = '') {
  await page.goto(`${BASE}/${query}`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(() => {
    localStorage.removeItem('opb-state-v2');
    sessionStorage.removeItem('opb-qa-access');
  });
  await page.goto(`${BASE}/${query}`, { waitUntil: 'networkidle', timeout: 120000 });
}

async function overflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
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

  await fresh(page, '?trialDay=1');
  await vis(page, 'home-learn').waitFor({ timeout: 60000 });
  assert((await page.locator('[data-testid="paywall-screen"]:visible').count()) === 0, 'Day 1 showed the paywall');
  assert((await page.locator('[data-testid="trial-banner"]:visible').count()) === 0, 'Day 1 showed a reminder banner');
  await vis(page, 'tab-settings').click();
  await vis(page, 'settings-screen').waitFor();
  const day1 = await vis(page, 'trial-status').innerText();
  assert(day1.includes('Free month · 30 days left'), `Day 1 status was ${day1}`);
  await vis(page, 'settings-unlock').waitFor();
  assert(!(await overflow(page)), 'Day 1 settings overflowed');
  await page.screenshot({ path: path.join(ARTIFACTS, 'trial-day-1-settings.png'), fullPage: true });
  await vis(page, 'settings-unlock').click();
  await vis(page, 'paywall-screen').waitFor();
  await vis(page, 'paywall-close').click();
  await vis(page, 'settings-screen').waitFor();

  await vis(page, 'tab-learn').click();
  await vis(page, 'lesson-1').click();
  await vis(page, 'lesson-screen').waitFor({ timeout: 20000 });
  await vis(page, 'lesson-close').click();
  await vis(page, 'home-learn').waitFor();
  await vis(page, 'tab-cards').click();
  await vis(page, 'cards-screen').waitFor();
  await vis(page, 'start-lesson-1').click();
  await vis(page, 'flash-study').waitFor();
  await vis(page, 'flash-close').click();
  await vis(page, 'tab-books').click();
  await vis(page, 'books-screen').waitFor({ timeout: 30000 });
  await vis(page, 'book-read-pt-o-tesouro').click();
  await vis(page, 'book-reader').waitFor({ timeout: 30000 });
  await vis(page, 'book-back').click();
  await vis(page, 'books-screen').waitFor();

  await fresh(page, '?trialDay=27');
  await vis(page, 'home-learn').waitFor({ timeout: 60000 });
  await vis(page, 'trial-banner').waitFor();
  const banner = await vis(page, 'trial-banner').innerText();
  assert(/4 days left/.test(banner), `Day 27 banner was ${banner}`);
  assert(/Unlock Lifetime/.test(banner), 'Day 27 banner missing unlock option');
  assert((await page.locator('[data-testid="paywall-screen"]:visible').count()) === 0, 'Day 27 locked the app');
  assert(!(await overflow(page)), 'Day 27 banner overflowed');
  await page.screenshot({ path: path.join(ARTIFACTS, 'trial-day-27-banner.png'), fullPage: true });
  await vis(page, 'trial-banner-unlock').click();
  await vis(page, 'paywall-screen').waitFor();
  await vis(page, 'paywall-close').click();
  await vis(page, 'home-learn').waitFor();

  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem('opb-state-v2') || '{}');
    state.xp = 140;
    state.streak = 3;
    state.bestStreak = 5;
    state.progress = {
      'pt-PT:1:1': { bestAccuracy: 100, passed: true, completedAt: '2026-12-01T00:00:00.000Z' },
      'bridge:bridge-pt-o-tesouro-1': { bestAccuracy: 100, passed: true, completedAt: '2026-12-02T00:00:00.000Z' },
    };
    state.bookProgress = { 'pt-o-tesouro': { chapterId: 'ch-2', sentenceId: 'ch-2-p1-s1' } };
    state.knownLemmas = { 'pt-PT:ouro': true };
    localStorage.setItem('opb-state-v2', JSON.stringify(state));
  });

  await freshKeep(page, '?trialDay=31');
  await vis(page, 'paywall-screen').waitFor({ timeout: 30000 });
  const paywall = await vis(page, 'paywall-screen').innerText();
  assert(/One payment of (£15\.99|€17\.99|\$16\.99)/.test(paywall), `Paywall price copy missing: ${paywall}`);
  assert(/Zero subscriptions, ever/.test(paywall), 'Paywall missing no-subscription copy');
  assert(/Unlock Forever — (£15\.99|€17\.99|\$16\.99)/.test(paywall), 'Paywall missing unlock CTA');
  assert(/You learned \d+ words?/.test(paywall), 'Paywall missing learned-words recap');
  const words = await vis(page, 'paywall-words').innerText();
  const lessons = await vis(page, 'paywall-lessons').innerText();
  const streak = await vis(page, 'paywall-streak').innerText();
  const books = await vis(page, 'paywall-books').innerText();
  assert(!/^0 words/.test(words), `Paywall words stayed empty: ${words}`);
  assert(/1 lesson · 1 bridge lesson completed/.test(lessons), `Paywall lessons were ${lessons}`);
  assert(/Streak 3 · best 5/.test(streak), `Paywall streak was ${streak}`);
  assert(/1 book started · 2 chapters read/.test(books), `Paywall books were ${books}`);
  assert((await page.locator('[data-testid="home-learn"]:visible').count()) === 0, 'Day 31 still showed the lesson home');
  assert(!(await overflow(page)), 'Day 31 paywall overflowed');
  await page.screenshot({ path: path.join(ARTIFACTS, 'trial-day-31-paywall.png'), fullPage: true });

  await vis(page, 'paywall-unlock').click();
  await vis(page, 'paywall-feedback').waitFor();
  const unlockFeedback = await vis(page, 'paywall-feedback').innerText();
  assert(/iOS and Android/.test(unlockFeedback), `Web unlock feedback was ${unlockFeedback}`);
  await vis(page, 'paywall-restore').click();
  await vis(page, 'paywall-feedback').waitFor();
  const restoreFeedback = await vis(page, 'paywall-feedback').innerText();
  assert(/Restore Purchase runs/.test(restoreFeedback), `Web restore feedback was ${restoreFeedback}`);

  await fresh(page, '?trialDay=31&lifetime=1');
  await vis(page, 'home-learn').waitFor({ timeout: 60000 });
  assert((await page.locator('[data-testid="paywall-screen"]:visible').count()) === 0, 'Lifetime unlock still showed the paywall');
  await vis(page, 'tab-settings').click();
  await vis(page, 'lifetime-badge').waitFor();
  const badge = await vis(page, 'lifetime-badge').innerText();
  assert(/Lifetime Member/.test(badge), `Lifetime badge was ${badge}`);
  await page.screenshot({ path: path.join(ARTIFACTS, 'trial-lifetime-settings.png'), fullPage: true });

  const body = await page.locator('body').innerText();
  assert(!/pimsleur/i.test(body), 'A forbidden name appeared in the UI');

  const serious = errors.filter((text) => !/Download the React DevTools|speechSynthesis|not-allowed|network|AbortError|net::ERR/i.test(text));
  assert(serious.length === 0, `Console or page errors: ${serious.join(' | ')}`);
  await browser.close();
  console.log('Trial E2E passed');
}

async function freshKeep(page, query) {
  await page.goto(`${BASE}/${query}`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.evaluate(() => sessionStorage.removeItem('opb-qa-access'));
  await page.goto(`${BASE}/${query}`, { waitUntil: 'networkidle', timeout: 120000 });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
