#!/usr/bin/env node
// Renders the two alternative Chess Lab identities (A: atom knight, B: L-move) to PNG.
// Usage: node branding/render2.js
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2560, height: 4600 } });
  page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, 'brand2.html'));
  await page.evaluate(() => window.renderBrand());
  const shots = { logoA: 'chess-lab-logo-a.png', bannerA: 'chess-lab-banner-a.png', logoB: 'chess-lab-logo-b.png', bannerB: 'chess-lab-banner-b.png' };
  for (const [id, file] of Object.entries(shots)) await page.locator('#' + id).screenshot({ path: path.join(__dirname, file) });
  await browser.close();
  console.log('Hazır:', Object.values(shots).join(', '));
})().catch((e) => { console.error(e); process.exit(1); });
