const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true});try{
const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
await page.goto('http://127.0.0.1:8765/#physical');
await page.locator('#physicalList article').first().waitFor();
await page.locator('#physicalSearch').fill('Rouge');
await page.locator('#physicalList article input[type=checkbox]').first().check();
const before=await page.evaluate(()=>localStorage.getItem('livingDex.physical.v1'));
for(const [lang,label] of [['en','Games'],['de','Spiele'],['ja','ゲーム'],['fr','Jeux']]){
await page.evaluate(l=>localStorage.setItem('living-dex-ui-language',l),lang);
await page.reload();await page.locator('#physicalList article').first().waitFor();
assert.equal(await page.locator('#physicalGames').textContent(),label);
assert.equal(await page.evaluate(()=>window.livingDexLanguage()),lang);
assert.equal(await page.evaluate(()=>localStorage.getItem('livingDex.physical.v1')),before);
}
await page.locator('#physicalClose').click();
await page.locator('#homeMenu summary').click();
await page.locator('#languageOpen').click();
await page.locator('#languageChoices button[lang="en"]').click();
assert.equal(await page.evaluate(()=>window.livingDexLanguage()),'en');
assert.equal(await page.evaluate(()=>localStorage.getItem('living-dex-ui-language')),'en');
await page.locator('#languageChoices button[lang="fr"]').click();
await page.locator('#languageClose').click();
assert.equal(await page.evaluate(()=>window.livingDexLanguage()),'fr');
assert.equal(await page.evaluate(()=>localStorage.getItem('livingDex.physical.v1')),before);
assert.deepEqual(errors,[]);
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
