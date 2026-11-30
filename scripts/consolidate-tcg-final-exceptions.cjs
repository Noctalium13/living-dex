const fs=require('node:fs/promises');
const report=require('../data/tcg-final-exceptions.json');
const audit=require('../data/tcg-additional-set-audit.json');
const previous=require('../data/tcg-consolidated-aliases.json');
(async()=>{
const entries=[],pending=[],seenP=new Set(),seenS=new Set();
for(const e of previous.entries){seenP.add(e.primarySet+'|'+e.primaryId);seenS.add(e.secondaryId);}
for(const r of audit.results.filter(x=>x.primarySet!=='30th-c'))for(const e of r.matched){seenP.add(r.primarySet+'|'+e.primary);seenS.add(e.secondary);}
for(const [group,primarySet,secondarySet,status] of [[report.classic,'30th-c','me55c','unique-name-candidate'],[report.promos,'svp','svp','candidate']]){
for(const c of group){const key=primarySet+'|'+c.candidates[0];if(c.status!==status||c.candidates.length!==1||seenP.has(key)||seenS.has(c.secondaryId)){pending.push({...c,primarySet,secondarySet});continue;}
seenP.add(key);seenS.add(c.secondaryId);entries.push({primarySet,primaryId:c.candidates[0],secondarySet,secondaryId:c.secondaryId,name:c.name,evidence:status,language:'en'});}
}
const summary={accepted:entries.length,classic:entries.filter(x=>x.primarySet==='30th-c').length,promos:entries.filter(x=>x.primarySet==='svp').length,pending:pending.length};
await fs.writeFile('data/tcg-final-mapping-candidates.json',JSON.stringify({version:1,language:'en',summary,entries,pending,variants:report.variants,promoNameExceptions:report.promoNameExceptions,energy:report.energy},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
