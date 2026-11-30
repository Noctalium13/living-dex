const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const report=require('../data/tcg-french-asset-evidence.json');
(async()=>{
if(report.language!=='fr')throw Error('Incorrect language');
const sets={},seen=new Set(),cache=new Map();let count=0;
for(const p of report.probes.filter(x=>x.status==='available')){
const s=index.sets.find(x=>x.id===p.set);if(!s)throw Error('Unknown set');
if(!cache.has(s.id))cache.set(s.id,JSON.parse(await fs.readFile(s.path,'utf8')));
const c=cache.get(s.id).languages.fr.cards.find(x=>x.id===p.id);
const u=new URL(p.url),key=p.set+'|'+p.id;
if(!c||c.image||p.language!=='fr'||u.protocol!=='https:'||u.hostname!=='assets.tcgdex.net'||!u.pathname.startsWith('/fr/')||seen.has(key))throw Error('Invalid candidate '+key);
seen.add(key);(sets[p.set]??={})[p.id]={url:p.url,language:'fr',source:'TCGdex',status:'http-verified-candidate'};count++;
}
if(count!==report.summary.available)throw Error('Count mismatch');
await fs.writeFile('data/tcg-french-image-overlay.json',JSON.stringify({version:1,language:'fr',count,sets},null,2)+'\n');console.log(JSON.stringify({count}));
})().catch(e=>{console.error(e);process.exitCode=1});
