const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf('function pocketArtwork(img,c){'),end=html.indexOf('\nfunction pocketKey',start);
const ctx={dexLanguage:()=> 'fr',LivingDexTCGCatalog:{cards:async()=>({cards:[{localId:'001',image:'https://assets.tcgdex.net/fr/tcgp/A4/001/low.webp',imageLanguage:'fr'}]})}};
vm.createContext(ctx);vm.runInContext(html.slice(start,end),ctx);
const img={dataset:{}};ctx.pocketArtwork(img,{set:'A4',number:1,name:'Test'});await new Promise(r=>setImmediate(r));assert.equal(img.dataset.coverLanguage,'fr');assert(img.src.endsWith('/low.webp'));
ctx.LivingDexTCGCatalog.cards=async()=>({cards:[{localId:'001',image:'https://example.com/en.webp',imageLanguage:'en'}]});const fallback={dataset:{}};ctx.pocketArtwork(fallback,{set:'B2',number:1,name:'Test'});await new Promise(r=>setImmediate(r));assert(fallback.src.includes('/fr/'));fallback.onerror();assert.equal(fallback.dataset.coverLanguage,'en');assert(fallback.title.includes('[EN]'));
console.log('Pocket artwork routing passed');
})().catch(e=>{console.error(e);process.exitCode=1});
