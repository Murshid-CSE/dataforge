const { chromium } = require('playwright');
const assert = require('node:assert/strict');

async function checkDeployment() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(60000);
    const base='https://murshid-cse.github.io/dataforge/';
    let path='?experiment=1&seed=73&d=8&N=12&rho=0.7&rule=delta&query=3';
    await page.goto(base+path);
    const share=page.getByRole('link',{name:'Shareable experiment link'});
    assert.equal(await share.getAttribute('href'),path);
    const csv=await page.getByRole('link',{name:'Download sweep CSV'}).getAttribute('href');
    const lines=decodeURIComponent(csv.split(',').slice(1).join(',')).split('\r\n');
    assert.equal(lines.length,65);assert.match(lines[1],/^73,8,0.7,delta,/);
    const fresh=await browser.newPage();await fresh.goto(new URL(await share.getAttribute('href'),base).href);
    assert.equal(await fresh.getByRole('link',{name:'Download sweep CSV'}).getAttribute('href'),csv);
    await page.goto(base+path.replace('N=12','N=9999999'));assert.match(await share.getAttribute('href'),/seed=42&d=16&N=4/);
    console.log('Restored six experiment settings, reproduced identical 64-row CSV in a fresh browser context, and rejected out-of-range URL.');
  } finally {
    await browser.close();
  }
}

checkDeployment().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
