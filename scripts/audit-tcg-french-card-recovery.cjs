const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const classification=require('../data/tcg-collection-classification.json');
const normalize=v=>String(v??'').trim().toLowerCase().replace(/^0+(?=\d)/,'');
(async()=>{
const entries=[];
for(const s of index.sets){
const kind=classification.entries[s.id]?.collection;
if(!['physical-candidate','pocket'].includes(kind))continue;
const d=JSON.parse(await fs.readFile(s.path,'utf8')),fr=d.languages.fr,en=d.languages.en;
if(!fr||!Number.isInteger(fr.expected)||fr.expected<=fr.cards.length)continue;
const existing=new Set(fr.cards.map(c=>normalize(c.localId)));
const candidates=(en?.cards||[]).filter(c=>normalize(c.localId)&&!existing.has(normalize(c.localId)));
const result={id:s.id,collection:kind,expected:fr.expected,actual:fr.cards.length,candidates:[],unresolved:fr.expected-fr.cards.length};
for(let i=0;i<candidates.length;i+=6)await Promise.all(candidates.slice(i,i+6).map(async c=>{
let status='unverified',card=null;
try{const r=await fetch('https://api.tcgdex.net/v2/fr/cards/'+encodeURIComponent(c.id),{signal:AbortSignal.timeout(15000)});
if(r.status===404)status='not-found';else if(r.ok){const v=await r.json();if(v.id===c.id&&v.set?.id===s.id&&normalize(v.localId)===normalize(c.localId)&&typeof v.name==='string'&&v.name.trim()){status='localized-candidate';card={id:v.id,localId:v.localId,name:v.name,image:v.image||null,imageLanguage:v.image?'fr':null};}else status='identity-conflict';}}catch{}
result.candidates.push({id:c.id,status,card});
}));
result.candidates.sort((a,b)=>a.id.localeCompare(b.id));entries.push(result);
}
const summary={sets:entries.length,missing:entries.reduce((n,e)=>n+e.unresolved,0),localizedCandidates:entries.reduce((n,e)=>n+e.candidates.filter(c=>c.status==='localized-candidate').length,0)};
await fs.writeFile('data/tcg-french-card-recovery.json',JSON.stringify({version:1,language:'fr',summary,entries},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
