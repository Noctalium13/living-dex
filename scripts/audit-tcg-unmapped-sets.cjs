const fs=require('node:fs/promises');
const report=require('../data/tcg-set-reconciliation.json');
const index=require('../data/tcg-cards/index.json');
const catalog=require('../data/tcg-sets.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
(async()=>{
const occupied=new Set(report.entries.filter(e=>e.status==='candidate').map(e=>e.proposed));
const pool=[];
for(const s of index.sets){if(occupied.has(s.id)||!s.languages.en)continue;const d=JSON.parse(await fs.readFile(s.path,'utf8'));pool.push({id:s.id,name:catalog.sets.find(x=>x.id===s.id)?.localized.en?.name,cards:d.languages.en.cards});}
const entries=[];
for(const e of report.entries.filter(e=>e.status!=='candidate')){
const res=await fetch('https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/'+encodeURIComponent(e.id)+'.json',{signal:AbortSignal.timeout(30000)});
if(!res.ok)throw Error(e.id+' HTTP '+res.status);
const cards=await res.json();const names=new Set(cards.map(c=>fold(c.name)).filter(Boolean));
const ranked=pool.map(p=>{const pn=new Set(p.cards.map(c=>fold(c.name)).filter(Boolean));const overlap=[...names].filter(n=>pn.has(n)).length;return {id:p.id,name:p.name,count:p.cards.length,overlap,score:overlap/Math.max(1,new Set([...names,...pn]).size)};}).sort((a,b)=>b.score-a.score||b.overlap-a.overlap).slice(0,5);
entries.push({id:e.id,name:e.name,count:cards.length,previousStatus:e.status,ranked});
}
const summary={total:entries.length,withOverlap:entries.filter(e=>e.ranked[0]?.overlap>0).length};
await fs.writeFile('data/tcg-unmapped-set-evidence.json',JSON.stringify({version:1,language:'en',summary,entries},null,2)+'\n');console.log(JSON.stringify(summary));console.log(JSON.stringify(entries));
})().catch(e=>{console.error(e);process.exitCode=1});
