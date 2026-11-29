const fs=require('node:fs/promises');
const primary=require('../data/tcg-sets.json');
const url='https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/sets/en.json';
const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
(async()=>{
 const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);
 const secondary=await r.json();
 const entries=secondary.map(s=>{
  const exact=primary.sets.filter(p=>p.id===s.id&&p.localized.en);
  const names=primary.sets.filter(p=>p.localized.en&&norm(p.localized.en.name)===norm(s.name)&&norm(s.name));
  const candidates=[...new Map([...exact,...names].map(p=>[p.id,p])).values()].map(p=>({id:p.id,name:p.localized.en.name,total:p.localized.en.cardCount?.total??null,idMatch:p.id===s.id,nameMatch:norm(p.localized.en.name)===norm(s.name),countMatch:p.localized.en.cardCount?.total===s.total}));
  const strong=candidates.filter(c=>c.nameMatch&&c.countMatch);
  return {id:s.id,name:s.name,total:s.total,candidates,status:strong.length===1?'candidate':candidates.length?'review':'unmapped',proposed:strong.length===1?strong[0].id:null};
 });
 const counts=new Map();for(const e of entries)if(e.proposed)counts.set(e.proposed,(counts.get(e.proposed)||0)+1);
 for(const e of entries)if(e.proposed&&counts.get(e.proposed)>1){e.status='review';e.proposed=null;}
 await fs.writeFile('data/tcg-set-reconciliation.json',JSON.stringify({language:'en',source:url,entries},null,2)+'\n');
 console.log(JSON.stringify({total:entries.length,candidate:entries.filter(e=>e.status==='candidate').length,review:entries.filter(e=>e.status==='review').length,unmapped:entries.filter(e=>e.status==='unmapped').length}));
})().catch(e=>{console.error(e);process.exitCode=1});
