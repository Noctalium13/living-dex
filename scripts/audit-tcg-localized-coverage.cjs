const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const vm=require('node:vm');
const classification=require('../data/tcg-collection-classification.json');
(async()=>{
const ctx={URL,fetch:async path=>({ok:true,json:async()=>JSON.parse(await fs.readFile(path,'utf8'))})};
vm.createContext(ctx);vm.runInContext(await fs.readFile('tcg-catalog.js','utf8'),ctx);
const api=ctx.LivingDexTCGCatalog;
const languages={},sets=[],collections={};
for(const s of index.sets){
const d=JSON.parse(await fs.readFile(s.path,'utf8'));
const row={id:s.id,languages:{}};
for(const [lang,v] of Object.entries(d.languages)){
const t=languages[lang]??={sets:0,cards:0,expected:0,missingImages:0,unknownExpected:0,incompleteSets:0};
const kind=classification.entries[s.id]?.collection;
const collection=kind==='physical-candidate'?'physical':kind==='pocket'?'pocket':null;
const raw=v.cards||[];
const cards=collection?(await api.cards(s.id,lang,collection)).cards:raw;
const missingImages=cards.filter(c=>!c.image||c.imageLanguage!==lang).length;
const rawMissingImages=raw.filter(c=>!c.image||c.imageLanguage!==lang).length;
t.rawMissingImages=(t.rawMissingImages||0)+rawMissingImages;
if(collection){const ct=(collections[collection]??={})[lang]??=((collections[collection])[lang]={cards:0,expected:0,missingImages:0,rawMissingImages:0,unknownExpected:0});ct.cards+=cards.length;ct.missingImages+=missingImages;ct.rawMissingImages+=rawMissingImages;if(typeof v.expected==='number')ct.expected+=v.expected;else ct.unknownExpected++;}
const expected=typeof v.expected==='number'?v.expected:null;
t.sets++;t.cards+=cards.length;t.missingImages+=missingImages;if(expected===null)t.unknownExpected++;else{t.expected+=expected;if(expected!==cards.length)t.incompleteSets++;}
row.languages[lang]={sourceExpected:v.sourceExpected??expected,releaseScope:v.releaseScope??null,actual:cards.length,expected,missingImages,rawMissingImages,missingImageIds:cards.filter(c=>!c.image||c.imageLanguage!==lang).map(c=>c.id)};
}
sets.push(row);
}
await fs.writeFile('data/tcg-localized-coverage.json',JSON.stringify({version:2,languages,collections,sets},null,2)+'\n');console.log(JSON.stringify({languages,collections}));
})().catch(e=>{console.error(e);process.exitCode=1});
