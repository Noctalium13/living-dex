const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const evidence=require('../data/tcg-physical-fr-release-evidence.json');
const classification=require('../data/tcg-collection-classification.json');
(async()=>{
const entries=[],resolved=[],partial=[];
for(const s of index.sets){
if(classification.entries[s.id]?.collection!=='physical-candidate')continue;
const m=s.languages.fr;if(m?.releaseScope==='reviewed-french-checklist')resolved.push({id:s.id,sourceExpected:m.sourceExpected,expected:m.expected,actual:m.actual,removedGap:m.sourceExpected-m.expected});
if(m?.status==='partial-reviewed-scope')partial.push({id:s.id,actual:m.actual,sourceExpected:m.sourceExpected,exhaustive:false});
if(!(m?.expected>m?.actual))continue;
const d=JSON.parse(await fs.readFile(s.path,'utf8')),fr=d.languages.fr,en=d.languages.en;
const norm=x=>String(x??'').trim().toLowerCase().replace(/^0+(?=\d)/,'');
const known=new Set(fr.cards.map(c=>norm(c.localId)));
const candidates=(en?.cards||[]).filter(c=>norm(c.localId)&&!known.has(norm(c.localId))).map(c=>({id:c.id,number:c.localId,englishName:c.name,status:(evidence.entries||[]).find(e=>e.set===s.id&&e.id===c.id)?.status||'requires-french-release-evidence'}));
entries.push({id:s.id,expected:fr.expected,actual:fr.cards.length,missing:fr.expected-fr.cards.length,candidates});
}
const summary={recoveredPartial:partial.reduce((n,e)=>n+e.actual,0),resolvedSets:resolved.length,resolvedGap:resolved.reduce((n,e)=>n+e.removedGap,0),sets:entries.length,expectedGap:entries.reduce((n,e)=>n+e.missing,0),candidateNumbers:entries.reduce((n,e)=>n+e.candidates.length,0)};
await fs.writeFile('data/tcg-physical-fr-release-review.json',JSON.stringify({version:2,summary,resolved,partial,entries},null,2)+'\n');console.log(JSON.stringify(summary));console.log(JSON.stringify(entries.map(e=>({id:e.id,missing:e.missing,candidates:e.candidates.length}))));
})().catch(e=>{console.error(e);process.exitCode=1});
