const fs=require('node:fs/promises');
const audit=require('../data/tcg-conflict-audit.json');
const index=require('../data/tcg-cards/index.json');
const aliases=require('../data/tcg-card-aliases.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
(async()=>{
 const cache=new Map(),entries=[];
 const targets=[...audit.entries.filter(e=>e.category!=='format-only'||!aliases.sets[e.primarySet]?.[e.primary]),...audit.ambiguous.map(e=>({...e,id:e.card.id}))];
 for(const e of targets){
 const key=JSON.stringify([e.primarySet,e.secondarySet]);
 if(!cache.has(key)){
 const set=index.sets.find(s=>s.id===e.primarySet);
 if(!set)throw Error('Unknown primary set');
 const primary=JSON.parse(await fs.readFile(set.path,'utf8')).languages.en.cards;
 const url='https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/'+encodeURIComponent(e.secondarySet)+'.json';
 const res=await fetch(url,{signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('Secondary fetch '+res.status);
 cache.set(key,{primary,secondary:await res.json()});
 }
 const {primary,secondary}=cache.get(key);
 const card=secondary.find(c=>c.id===e.id);
 if(!card)throw Error('Missing secondary card '+e.id);
 const candidates=primary.filter(p=>p.id===e.primary||fold(p.localId)===fold(card.number)||fold(p.name)===fold(card.name));
 entries.push({category:e.category,primarySet:e.primarySet,secondarySet:e.secondarySet,secondary:{id:card.id,name:card.name,number:card.number,rarity:card.rarity,supertype:card.supertype,subtypes:card.subtypes,images:card.images},candidates});
 }
 const summary={total:entries.length,uniqueCandidate:entries.filter(e=>e.candidates.length===1).length,noCandidate:entries.filter(e=>!e.candidates.length).length,multipleCandidates:entries.filter(e=>e.candidates.length>1).length};
 await fs.writeFile('data/tcg-unresolved-evidence.json',JSON.stringify({language:'en',summary,entries},null,2)+'\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
