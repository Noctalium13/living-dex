const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const enrichment=require('../data/tcg-enrichment-consolidated.json');
const mappings=require('../data/tcg-english-mappings.json');
const classification=require('../data/tcg-collection-classification.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
const num=s=>fold(s).replace(/^0+(?=\d)/,'');
(async()=>{
const entries=[],seen=new Set();
for(const [set,cards] of Object.entries(enrichment.supplemental.sets)){
const s=index.sets.find(x=>x.id===set);if(!s)throw Error('Missing set '+set);
const primary=JSON.parse(await fs.readFile(s.path,'utf8')).languages.en.cards;
for(const c of cards){
const reasons=[],sameNumber=primary.filter(x=>num(x.localId)===num(c.localId)),sameName=primary.filter(x=>fold(x.name)===fold(c.name)),variant=primary.filter(x=>num(x.localId)===num(c.localId).replace(/[a-z]+$/,''));
if(classification.entries[set]?.collection!=='physical-candidate')reasons.push('collection');
if(seen.has(c.sourceId)||mappings.entries.some(x=>x.secondaryId===c.sourceId))reasons.push('duplicate-source');
if(sameNumber.length)reasons.push('number-collision');
if(sameName.length)reasons.push('name-match-review');
if(variant.length)reasons.push('possible-numbered-variant');
if(['30th-c','cel25cc'].includes(set))reasons.push('reprint-numbering-review');
if(!c.name||!c.localId||c.language!=='en')reasons.push('invalid-metadata');
seen.add(c.sourceId);
entries.push({set,card:c,status:reasons.length?'review':'structurally-distinct-candidate',reasons,evidence:{sameNumber:sameNumber.map(x=>x.id),sameName:sameName.map(x=>x.id),variant:variant.map(x=>x.id)}});
}}
const summary={total:entries.length,distinct:entries.filter(x=>x.status==='structurally-distinct-candidate').length,review:entries.filter(x=>x.status==='review').length};
if(summary.total!==enrichment.supplemental.count)throw Error('Count mismatch');
await fs.writeFile('data/tcg-supplemental-validation.json',JSON.stringify({version:1,language:'en',summary,entries},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
