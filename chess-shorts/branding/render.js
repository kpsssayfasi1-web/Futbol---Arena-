#!/usr/bin/env node
// Renders the Chess Lab channel logo (800x800) and banner (2560x1440) to PNG.
// Usage: node branding/render.js
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2560, height: 2300 } });
  page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, 'brand.html'));
  await page.evaluate(() => window.renderBrand());
  const out = (n) => path.join(__dirname, n);
  await page.locator('#logo').screenshot({ path: out('chess-lab-logo.png') });
  await page.locator('#banner').screenshot({ path: out('chess-lab-banner.png') });
  await browser.close();
  console.log('Hazır:', out('chess-lab-logo.png'), out('chess-lab-banner.png'));
})().catch((e) => { console.error(e); process.exit(1); });
