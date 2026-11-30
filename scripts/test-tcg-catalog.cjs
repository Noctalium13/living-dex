const assert=require('node:assert/strict'),fs=require('node:fs/promises'),vm=require('node:vm');
(async()=>{
const requests=[];let simulateRebuild=false;const ctx={URL,fetch:async path=>{requests.push(path);try{const data=JSON.parse(await fs.readFile(path,'utf8'));if(simulateRebuild&&['A4','svp'].includes(data.id))for(const c of data.languages.fr.cards){c.image=null;c.imageLanguage=null;}return {ok:true,json:async()=>data};}catch{return {ok:false,status:404};}}};
vm.createContext(ctx);vm.runInContext(await fs.readFile('tcg-catalog.js','utf8'),ctx);
const api=ctx.LivingDexTCGCatalog;
const physical=await api.sets('physical','fr'),pocket=await api.sets('pocket','fr'),live=await api.sets('live','fr');
assert.equal(physical.length,409);assert.equal(pocket.length,15);assert.equal(live.length,0);
assert(!physical.some(s=>pocket.some(p=>p.id===s.id)));
assert(!requests.some(p=>p.startsWith('data/tcg-cards/set-')));
for(const lang of ['fr','en','de','es','it','pt','ja','ko','pl']){
const sets=await api.sets('physical',lang);const s=sets.find(x=>x.localized?.actual>0);if(!s)continue;
const d=await api.cards(s.id,lang);assert.equal(d.cards.length,s.localized.actual);
for(const c of d.cards){assert.equal(c.collection,'physical');if(c.image){assert.equal(c.imageLanguage,lang);assert.equal(new URL(c.image).protocol,'https:');}}
}
simulateRebuild=true;
const pocketA4=await api.cards('A4','fr','pocket');assert.equal(pocketA4.cards.length,241);assert(pocketA4.cards.every(c=>c.imageLanguage==='fr'&&c.image?.startsWith('https://assets.tcgdex.net/fr/tcgp/A4/')));
const promos=await api.cards('svp','fr');for(const id of ['svp-179','svp-183','svp-184','svp-193'])assert(promos.cards.some(c=>c.id===id&&c.imageLanguage==='fr'&&c.image));
for(const [id,count] of [['B1a',103],['B2',234]]){const fr=await api.cards(id,'fr','pocket'),en=await api.cards(id,'en','pocket');assert.equal(fr.cards.length,count);assert.equal(new Set(fr.cards.map(c=>c.id)).size,count);assert(fr.cards.every(c=>en.cards.some(e=>e.id===c.id)&&c.name&&(!c.image||c.imageLanguage==='fr')));}
const wizards=physical.find(s=>s.id==='basep');assert.equal(wizards.localized.expected,26);assert.equal(wizards.localized.sourceExpected,53);assert.equal((await api.cards('basep','fr')).cards.length,26);
const {applyFrenchReleaseScope}=require('./apply-french-release-scope.cjs');const fixture={fr:{expected:53,status:'incomplete',cards:(await api.cards('basep','fr')).cards}};applyFrenchReleaseScope('basep',fixture);assert.equal(fixture.fr.expected,26);fixture.fr.cards=fixture.fr.cards.slice(1);fixture.fr.expected=53;applyFrenchReleaseScope('basep',fixture);assert.equal(fixture.fr.expected,53);
assert.equal(physical.find(s=>s.id==='dpp').localized.expected,42);assert.equal((await api.cards('dpp','fr')).cards.length,42);
const {restoreReviewedFrenchImages}=require('./restore-reviewed-french-images.cjs');
for(const [id,collection] of [['A4','pocket'],['svp','physical']]){const rows=(await api.cards(id,'fr',collection)).cards.map(c=>({...c,image:null,imageLanguage:null}));const fixture={fr:{cards:rows}};restoreReviewedFrenchImages(id,fixture);assert.equal(rows.filter(c=>c.image).length,id==='A4'?241:4);}
const jumbo=await api.cards('jumbo','fr');assert.equal(jumbo.cards.length,160);assert.equal(jumbo.status,'partial-reviewed-scope');assert.equal(new Set(jumbo.cards.map(c=>c.id)).size,160);assert(jumbo.cards.every(c=>c.variant==='jumbo'&&c.id!==c.baseId&&c.image===null));
const {recoverJumboFrench}=require('./recover-jumbo-french.cjs');const jf={fr:{expected:160,cards:[]}};recoverJumboFrench('jumbo',jf);recoverJumboFrench('jumbo',jf);assert.equal(jf.fr.actual,160);
assert.equal(physical.find(s=>s.id==='rc').localized.expected,0);assert.equal((await api.cards('rc','fr')).cards.length,0);
const j=jumbo.cards[0], jk=JSON.stringify(['fr','jumbo',j.id]), bk=JSON.stringify(['fr',j.baseSet,j.baseId]);const js=await api.collectionStats('physical','fr',{[jk]:2,[bk]:3});assert.equal(js.obtained,2);assert.equal(js.copies,5);
const base=await api.cards('base1','en');assert(base.cards.length>0);
const k=JSON.stringify(['en','base1',base.cards[0].id]);
const stats=await api.collectionStats('physical','en',{[k]:3,[JSON.stringify(['fr','base1',base.cards[0].id])]:9,[JSON.stringify(['en','base1','__unknown__'])]:7});
assert.equal(stats.obtained,1);assert.equal(stats.copies,3);assert.equal(stats.missing,stats.total-1);
assert(Array.isArray(base.candidates));
assert(base.candidates.every(c=>c.candidate===true&&!base.cards.some(p=>p.id===c.id)));
const supplemental=JSON.parse(await fs.readFile('data/tcg-supplemental-consolidated.json','utf8'));
for(const id of Object.keys(supplemental.sets)){if(!physical.some(s=>s.id===id))continue;const d=await api.cards(id,'en');if(d.status==='language-unavailable')continue;assert(d.candidates.every(c=>c.candidate===true&&!d.cards.some(p=>p.id===c.id)));}

await assert.rejects(api.cards('A1','en','physical'));
await assert.rejects(api.sets('invalid','en'));
const html=await fs.readFile('index.html','utf8');assert(html.includes('src="tcg-catalog.js"'));assert(html.includes('src="tcg-browser.js"'));assert(html.includes('id="pocketOpen"'));
console.log('Catalog checks passed: physical='+physical.length+', pocket='+pocket.length+', live='+live.length+', base='+base.cards.length);
})().catch(e=>{console.error(e);process.exitCode=1});
