const fs=require('node:fs/promises');
const report=require('../data/tcg-supplemental-validation.json');
const index=require('../data/tcg-cards/index.json');
const fold=s=>String(s??'').normalize('NFKC').trim().toLowerCase();
async function get(set){const r=await fetch('https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/'+encodeURIComponent(set)+'.json',{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(set+' '+r.status);return r.json();}
async function imageStatus(url){if(!url)return 'absent';try{const u=new URL(url);if(u.protocol!=='https:'||u.hostname!=='images.pokemontcg.io')return 'invalid';const r=await fetch(u,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(15000),redirect:'error'});const type=r.headers.get('content-type')||'';await r.body?.cancel();return r.ok&&type.startsWith('image/')?'available':[404,410].includes(r.status)?'missing':'unverified';}catch{return 'unverified';}}
(async()=>{
const cache=new Map(),entries=[];
for(const e of report.entries){
const c=e.card;if(!cache.has(c.sourceSet))cache.set(c.sourceSet,await get(c.sourceSet));
const matches=cache.get(c.sourceSet).filter(x=>x.id===c.sourceId);
if(matches.length!==1)throw Error('Source identity '+c.sourceId);
const x=matches[0],s=index.sets.find(x=>x.id===e.set),primary=JSON.parse(await fs.readFile(s.path,'utf8')).languages.en.cards;
const symbol=String(c.localId),unown=e.set==='ex10'&&/^[A-Z!?]$/.test(symbol)&&fold(x.name)==='unown';
const metadataMatch=fold(x.name)===fold(c.name)&&fold(x.number)===fold(c.localId);
const primaryUnown=unown?primary.filter(p=>/unown/i.test(p.name)): [];
entries.push({set:e.set,card:c,source:{id:x.id,name:x.name,number:x.number,rarity:x.rarity,subtypes:x.subtypes,images:x.images},metadataMatch,primaryUnown:primaryUnown.map(p=>({id:p.id,name:p.name,number:p.localId})),status:unown&&metadataMatch&&!primaryUnown.length?'symbol-candidate':e.reasons.includes('reprint-numbering-review')?'reprint-review':'variant-review',imageStatus:'pending'});
}
for(let i=0;i<entries.length;i+=8)await Promise.all(entries.slice(i,i+8).map(async e=>{e.imageStatus=await imageStatus(e.source.images?.small||e.source.images?.large)}));
const summary={total:entries.length,metadataMatched:entries.filter(e=>e.metadataMatch).length,symbolCandidates:entries.filter(e=>e.status==='symbol-candidate').length,availableImages:entries.filter(e=>e.imageStatus==='available').length,review:entries.filter(e=>e.status!=='symbol-candidate').length};
await fs.writeFile('data/tcg-supplemental-variant-evidence.json',JSON.stringify({version:1,language:'en',summary,entries},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
