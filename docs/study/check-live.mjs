import { chromium } from 'playwright';
import assert from 'node:assert/strict';

async function checkDeployment() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(60000);
    const base=process.env.LAB_URL || 'https://murshid-cse.github.io/dataforge/';
    const path='?experiment=1&seed=73&d=8&N=12&rho=0.7&rule=delta&query=3&dataset=2';
    await page.goto(base+path);
    await page.waitForSelector('a[download]');
    for (const width of [320, 390, 768, 1280]) {
      await page.setViewportSize({width, height: 844});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'overflow at ' + width);
    }
    const share=page.getByRole('link',{name:'Shareable experiment link'});
    assert.equal(await share.getAttribute('href'),path);
    const csv=await page.getByRole('link',{name:'Download sweep CSV'}).getAttribute('href');
    const lines=decodeURIComponent(csv.split(',').slice(1).join(',')).split('\r\n');
    assert.equal(lines.length,65);assert.match(lines[1],/^73,8,0.7,delta,/);
    assert.ok(Math.abs(Number(lines[12].split(',')[6]) - 0.1479843691143317) < 1e-12);
    const fresh=await browser.newPage();await fresh.goto(new URL(await share.getAttribute('href'),base).href);
    assert.equal(await fresh.getByRole('link',{name:'Download sweep CSV'}).getAttribute('href'),csv);
    await page.goto(base+path.replace('N=12','N=9999999'));await page.getByRole('alert').filter({hasText:'Invalid experiment link'}).waitFor();assert.match(await share.getAttribute('href'),/seed=42&d=16&N=4/);
    const scenario = path + '&scenario=ai-agent';
    await page.goto(base + scenario);
    const scenarioLink = page.getByRole('link', {name:'Share this scenario'});
    assert.equal(await scenarioLink.getAttribute('href'), scenario);
    await page.getByLabel('Scenario seed').fill('81');
    const updated = await scenarioLink.getAttribute('href');
    await fresh.goto(new URL(updated, base).href);
    assert.equal(await fresh.getByLabel('Scenario seed').inputValue(), '81');
    assert.equal(await fresh.getByRole('link', {name:'Share this scenario'}).getAttribute('href'), updated);
    console.log('Restored six experiment settings, reproduced identical 64-row CSV in a fresh browser context, and rejected out-of-range URL.');
  } finally {
    await browser.close();
  }
}

checkDeployment().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
