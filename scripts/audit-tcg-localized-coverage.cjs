const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
(async()=>{
const languages={},sets=[];
for(const s of index.sets){
const d=JSON.parse(await fs.readFile(s.path,'utf8'));
const row={id:s.id,languages:{}};
for(const [lang,v] of Object.entries(d.languages)){
const t=languages[lang]??={sets:0,cards:0,expected:0,missingImages:0,unknownExpected:0,incompleteSets:0};
const cards=v.cards||[],missingImages=cards.filter(c=>!c.image||c.imageLanguage!==lang).length;
const expected=typeof v.expected==='number'?v.expected:null;
t.sets++;t.cards+=cards.length;t.missingImages+=missingImages;if(expected===null)t.unknownExpected++;else{t.expected+=expected;if(expected!==cards.length)t.incompleteSets++;}
row.languages[lang]={actual:cards.length,expected,missingImages,missingImageIds:cards.filter(c=>!c.image||c.imageLanguage!==lang).map(c=>c.id)};
}
sets.push(row);
}
await fs.writeFile('data/tcg-localized-coverage.json',JSON.stringify({version:1,languages,sets},null,2)+'\n');console.log(JSON.stringify(languages));
})().catch(e=>{console.error(e);process.exitCode=1});
