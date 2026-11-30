const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const report=require('../data/tcg-enrichment-consolidated.json');
const audit=require('../data/tcg-additional-set-audit.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const num=s=>fold(s).replace(/^([a-z]*)0+(?=\d)/,'$1');
async function primary(id){const s=index.sets.find(x=>x.id===id);return JSON.parse(await fs.readFile(s.path,'utf8')).languages.en.cards;}
async function secondary(id){const r=await fetch('https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/'+id+'.json',{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(id+' '+r.status);return r.json();}
(async()=>{
const p=await primary('30th-c'),s=await secondary('me55c'),classic=[];
for(const c of s){const matches=p.filter(x=>fold(x.name)===fold(c.name));classic.push({secondaryId:c.id,name:c.name,number:c.number,candidates:matches.map(x=>x.id),status:matches.length===1&&s.filter(x=>fold(x.name)===fold(c.name)).length===1?'unique-name-candidate':'review'});}
const pp=await primary('svp'),ss=await secondary('svp'),promos=[];
for(const c of ss){const matches=pp.filter(x=>num(x.localId)===num(c.number)&&fold(x.name)===fold(c.name));promos.push({secondaryId:c.id,name:c.name,number:c.number,candidates:matches.map(x=>x.id),status:matches.length===1?'candidate':'review'});}
const summary={classic:classic.length,classicCandidates:classic.filter(x=>x.status==='unique-name-candidate').length,promos:promos.length,promoCandidates:promos.filter(x=>x.status==='candidate').length};
await fs.writeFile('data/tcg-final-exceptions.json',JSON.stringify({version:1,language:'en',summary,classic,promos,variants:report.pending.cards.filter(x=>x.primarySet==='ecard2'),promoNameExceptions:report.pending.divergences.filter(x=>x.primarySet==='swshp'),energy:{secondarySet:'sve',rejectedCandidate:'mee',reason:'different series; shared energy names do not establish identity'}},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
