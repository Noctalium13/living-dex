const fs=require('node:fs/promises');
const candidates=require('../data/tcg-additional-set-candidates.json');
const index=require('../data/tcg-cards/index.json');
const original=require('../data/tcg-set-reconciliation.json');
const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const num=s=>norm(s).replace(/^([a-z]*)0+(?=\d)/,'$1');
(async()=>{
const occupied=new Set(original.entries.filter(e=>e.status==='candidate').map(e=>e.proposed));
const results=[];
for(const e of candidates.entries){
if(occupied.has(e.primarySet))throw Error('Set collision '+e.primarySet);occupied.add(e.primarySet);
const set=index.sets.find(s=>s.id===e.primarySet);if(!set?.languages.en)throw Error('Missing English set '+e.primarySet);
const p=JSON.parse(await fs.readFile(set.path,'utf8')).languages.en.cards;
const res=await fetch('https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/'+encodeURIComponent(e.secondarySet)+'.json',{signal:AbortSignal.timeout(30000)});
if(!res.ok)throw Error('HTTP '+res.status+' '+e.secondarySet);
const cards=await res.json(),matched=[],review=[],missing=[],images=[];
for(const c of cards){
const same=p.filter(x=>num(x.localId)===num(c.number));
const exact=same.filter(x=>norm(x.name)===norm(c.name));
if(exact.length===1&&same.length===1){const x=exact[0];matched.push({primary:x.id,secondary:c.id});if(!x.image&&c.images?.large)images.push({primary:x.id,secondary:c.id,url:c.images.large,language:'en'});}
else if(same.length)review.push({secondary:c.id,name:c.name,number:c.number,candidates:same.map(x=>({id:x.id,name:x.name}))});
else missing.push({id:c.id,name:c.name,number:c.number});
}
const unique=matched.filter(x=>matched.filter(y=>y.primary===x.primary||y.secondary===x.secondary).length===1);
results.push({...e,matched:unique,review,missing,images:images.filter(x=>unique.some(y=>y.primary===x.primary&&y.secondary===x.secondary)),collisions:matched.length-unique.length});
}
const summary={sets:results.length,matched:0,review:0,missing:0,images:0,collisions:0};
for(const r of results){for(const k of ['matched','review','missing','images'])summary[k]+=r[k].length;summary.collisions+=r.collisions;}
await fs.writeFile('data/tcg-additional-set-audit.json',JSON.stringify({version:1,language:'en',summary,results,pending:candidates.pending},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
