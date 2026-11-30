const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const catalog=require('../data/tcg-sets.json');
const classification=require('../data/tcg-collection-classification.json');
const pocket=new Set(Object.entries(classification.entries).filter(([,v])=>v.collection==='pocket').map(([id])=>id));
async function check(url){try{const r=await fetch(url,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(12000),redirect:'error'});const type=r.headers.get('content-type')||'';await r.body?.cancel();return r.ok&&type.startsWith('image/')?'available':[404,410].includes(r.status)?'missing':'unverified';}catch{return 'unverified';}}
(async()=>{
const gaps=[],probes=[],excluded=[];
for(const s of index.sets){
if(!s.languages.fr)continue;
const d=JSON.parse(await fs.readFile(s.path,'utf8')),fr=d.languages.fr,en=d.languages.en;
if(fr.expected!==fr.cards.length){const row={id:s.id,name:catalog.sets.find(x=>x.id===s.id)?.localized.fr?.name,expected:fr.expected,actual:fr.cards.length};(pocket.has(s.id)?excluded:gaps).push(row);}
if(pocket.has(s.id))continue;
for(const c of fr.cards.filter(c=>!c.image)){
const match=en?.cards?.filter(x=>x.localId===c.localId)||[];
if(match.length!==1||!match[0].image)continue;
let u;try{u=new URL(match[0].image)}catch{continue}
if(u.protocol!=='https:'||u.hostname!=='assets.tcgdex.net'||!u.pathname.startsWith('/en/'))continue;
u.pathname=u.pathname.replace(/^\/en\//,'/fr/').replace(/\/$/,'')+'/low.webp';
probes.push({set:s.id,id:c.id,url:u.href,language:'fr',status:'pending'});
}
}
for(let i=0;i<probes.length;i+=8)await Promise.all(probes.slice(i,i+8).map(async p=>{p.status=await check(p.url)}));
const summary={gaps:gaps.length,excludedPocket:excluded.length,probes:probes.length,available:probes.filter(x=>x.status==='available').length,missing:probes.filter(x=>x.status==='missing').length,unverified:probes.filter(x=>x.status==='unverified').length};
await fs.writeFile('data/tcg-french-asset-evidence.json',JSON.stringify({version:1,language:'fr',summary,gaps,excluded,probes},null,2)+'\n');console.log(JSON.stringify(summary));console.log(JSON.stringify({gaps,excluded}));
})().catch(e=>{console.error(e);process.exitCode=1});
