const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 const page=await browser.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',route=>{const url=new URL(route.request().url());return url.hostname==='127.0.0.1'?route.continue():route.abort()});
 await page.goto('http://127.0.0.1:8765/#physical');
 await page.locator('#physicalList article').first().waitFor();
 assert.equal(await page.locator('#physicalDialog').isVisible(),true);
 await page.locator('#physicalSearch').fill('Rouge');
 await page.locator('#physicalList article').first().waitFor();
 const first=page.locator('#physicalList article').first();
 await first.locator('input[type=checkbox]').first().check();
 assert.equal(await first.locator('input[type=checkbox]').first().isChecked(),true);
 await page.reload();
 await page.locator('#physicalList article').first().waitFor();
 await page.locator('#physicalSearch').fill('Rouge');
 assert.equal(await page.locator('#physicalList article').first().locator('input[type=checkbox]').first().isChecked(),true);
 await page.locator('#physicalSearch').fill('');
 await page.locator('#physicalConsoles').click();
 await page.locator('#physicalRegionButtons button').filter({hasText:'Japon'}).click();
 assert.ok(await page.locator('#physicalList article').count()>0);
 await page.locator('#physicalStats summary').click();
 assert.ok(await page.locator('#physicalStatsContent progress').count()>0);
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
