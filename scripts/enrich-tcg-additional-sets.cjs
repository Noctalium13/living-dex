const fs=require('node:fs/promises');
const audit=require('../data/tcg-additional-set-audit.json');
const index=require('../data/tcg-cards/index.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const num=s=>fold(s).replace(/^([a-z]*)0+(?=\d)/,'$1');
async function check(url){
try{const u=new URL(url);if(u.protocol!=='https:'||u.hostname!=='images.pokemontcg.io')return 'invalid';
for(let i=0;i<3;i++){try{const r=await fetch(url,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(15000),redirect:'error'});const type=r.headers.get('content-type')||'';await r.body?.cancel();if(r.ok&&type.startsWith('image/'))return 'available';if([404,410].includes(r.status))return 'missing';}catch{}}
}catch{}return 'unverified';
}
(async()=>{
const images=[],missing=[],review=[],sets=[];
for(const r of audit.results){
const set=index.sets.find(s=>s.id===r.primarySet);
const cards=JSON.parse(await fs.readFile(set.path,'utf8')).languages.en.cards;
const used=new Set(r.matched.map(x=>x.primary));
for(const c of r.missing){const sameName=cards.filter(x=>fold(x.name)===fold(c.name));const sameNumber=cards.filter(x=>num(x.localId)===num(c.number));missing.push({...c,primarySet:r.primarySet,secondarySet:r.secondarySet,sameName:sameName.map(x=>x.id),sameNumber:sameNumber.map(x=>x.id),status:sameNumber.length||sameName.some(x=>!used.has(x.id))?'review':'candidate'});}
for(const c of r.review)review.push({...c,primarySet:r.primarySet,secondarySet:r.secondarySet});
for(const c of r.images)images.push({...c,primarySet:r.primarySet});
}
for(let i=0;i<images.length;i+=6)await Promise.all(images.slice(i,i+6).map(async x=>{x.status=await check(x.url)}));
for(const e of audit.pending)sets.push({id:e.id,name:e.name,ranked:e.ranked,status:'manual-review'});
const summary={images:images.length,available:images.filter(x=>x.status==='available').length,missingImages:images.filter(x=>x.status==='missing').length,unverifiedImages:images.filter(x=>!['available','missing'].includes(x.status)).length,missingCards:missing.length,candidateCards:missing.filter(x=>x.status==='candidate').length,reviewCards:missing.filter(x=>x.status==='review').length,divergences:review.length,pendingSets:sets.length};
await fs.writeFile('data/tcg-additional-enrichment.json',JSON.stringify({version:1,language:'en',summary,images,missing,review,sets},null,2)+'\n');
console.log(JSON.stringify(summary));console.log(JSON.stringify({review,sets}));
})().catch(e=>{console.error(e);process.exitCode=1});
