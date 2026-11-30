const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
(async()=>{
const entries=[];
for(const id of ['B1a','B2']){
const s=index.sets.find(x=>x.id===id),d=JSON.parse(await fs.readFile(s.path,'utf8'));
const cards=d.languages.fr.cards;
for(let i=0;i<cards.length;i+=8)await Promise.all(cards.slice(i,i+8).map(async c=>{
const url='https://assets.tcgdex.net/fr/tcgp/'+id+'/'+encodeURIComponent(c.localId)+'/low.webp';
let status='unverified';
try{const r=await fetch(url,{headers:{Range:'bytes=0-31'},redirect:'error',signal:AbortSignal.timeout(12000)});status=r.ok&&(r.headers.get('content-type')||'').startsWith('image/')?'available':[404,410].includes(r.status)?'missing':'unverified';await r.body?.cancel();}catch{}
entries.push({set:id,id:c.id,url,language:'fr',status});
}));
}
entries.sort((a,b)=>a.id.localeCompare(b.id));
const summary={total:entries.length,available:entries.filter(e=>e.status==='available').length,missing:entries.filter(e=>e.status==='missing').length,unverified:entries.filter(e=>e.status==='unverified').length};
await fs.writeFile('data/tcg-pocket-fr-image-evidence.json',JSON.stringify({version:1,summary,entries},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
