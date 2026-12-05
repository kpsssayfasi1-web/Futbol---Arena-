#!/usr/bin/env node
// Renders the six Chess Lab logo directions onto one sheet.
// Usage: node branding/render-concepts.js [2]   (2 = second round, concepts2.html)
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2400, height: 1720 } });
  page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  const round = process.argv[2] === '2' ? '2' : '';
  await page.goto('file://' + path.join(__dirname, `concepts${round}.html`));
  await page.evaluate(() => window.renderConcepts());
  const out = path.join(__dirname, `chess-lab-konseptler${round ? '-' + round : ''}.png`);
  await page.locator('#sheet').screenshot({ path: out });
  await browser.close();
  console.log('Hazır:', out);
})().catch((e) => { console.error(e); process.exit(1); });
