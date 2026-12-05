#!/usr/bin/env node
// Renders the six Chess Lab logo directions onto one sheet.
// Usage: node branding/render-concepts.js
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2400, height: 1720 } });
  page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, 'concepts.html'));
  await page.evaluate(() => window.renderConcepts());
  const out = path.join(__dirname, 'chess-lab-konseptler.png');
  await page.locator('#sheet').screenshot({ path: out });
  await browser.close();
  console.log('Hazır:', out);
})().catch((e) => { console.error(e); process.exit(1); });
