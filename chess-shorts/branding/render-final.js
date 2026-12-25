#!/usr/bin/env node
// Renders the banners (dark + light) and a knight-only profile picture from the
// channel's own logo. Usage: node branding/render-final.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 2560, height: 3800 } });
  page.on('pageerror', (e) => { console.error(e); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, 'brand-final.html'));
  const logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'chess-lab-logo-final.png')).toString('base64');
  await page.evaluate((src) => window.renderFinal(src), logo);
  const shots = { dark: 'chess-lab-banner-siyah.png', light: 'chess-lab-banner-beyaz.png', profile: 'chess-lab-profil.png' };
  for (const [id, file] of Object.entries(shots)) await page.locator('#' + id).screenshot({ path: path.join(__dirname, file) });
  await browser.close();
  console.log('Hazır:', Object.values(shots).join(', '));
})().catch((e) => { console.error(e); process.exit(1); });
