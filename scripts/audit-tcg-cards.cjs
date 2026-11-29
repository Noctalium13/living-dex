const fs=require('node:fs/promises');
const catalog=require('../data/tcg-sets.json');
async function audit(set,lang,meta){
  const expected=meta.cardCount?.total??null;
  try {
    const r=await fetch('https://api.tcgdex.net/v2/'+lang+'/sets/'+encodeURIComponent(set.id),{signal:AbortSignal.timeout(30000)});
    if(!r.ok)throw Error('HTTP '+r.status);
    const d=await r.json();
    if(!Array.isArray(d.cards))throw Error('Missing cards array');
    const ids=d.cards.map(c=>c.id);
    const valid=d.cards.filter(c=>typeof c.id==='string'&&c.id&&typeof c.name==='string'&&c.name);
    const duplicates=ids.length-new Set(ids).size;
    const missingImages=d.cards.filter(c=>!c.image).length;
    return {set:set.id,lang,expected,actual:ids.length,duplicates,invalid:ids.length-valid.length,missingImages,status:duplicates||valid.length!==ids.length||(expected!==null&&expected!==ids.length)?'incomplete':expected===null?'unverified':'matched'};
  }catch(e){return {set:set.id,lang,expected,status:'unavailable',error:e.message}}
}
(async()=>{
  const tasks=catalog.sets.flatMap(s=>Object.entries(s.localized).map(([l,m])=>[s,l,m]));
  const results=[];
  for(let i=0;i<tasks.length;i+=4)results.push(...await Promise.all(tasks.slice(i,i+4).map(t=>audit(...t))));
  const summary={};
  for(const r of results){const s=summary[r.lang]??={sets:0,cards:0,matched:0,incomplete:0,unverified:0,unavailable:0,missingImages:0};s.sets++;s.cards+=r.actual??0;s[r.status]++;s.missingImages+=r.missingImages??0;}
  await fs.writeFile('data/tcg-card-audit.json',JSON.stringify({source:catalog.source,catalogCoverage:catalog.coverage,summary,results},null,2)+'\n');
  console.log(JSON.stringify(summary,null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
