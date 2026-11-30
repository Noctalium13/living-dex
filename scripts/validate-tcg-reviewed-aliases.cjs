const fs=require('node:fs/promises');
const report=require('../data/tcg-card-reconciliation.json');
const reviewed=require('../data/tcg-reviewed-aliases.json');
const key=(s,id)=>JSON.stringify([s,id]);
(async()=>{
 const p=new Set(),s=new Set(),accepted=[],rejected=[];
 for(const r of report.results)for(const c of r.matched){p.add(key(r.primary,c.primary));s.add(c.secondary);}
 for(const e of reviewed.entries){
 if(p.has(key(e.primarySet,e.primaryId))||s.has(e.secondaryId)){rejected.push(e);continue;}
 p.add(key(e.primarySet,e.primaryId));s.add(e.secondaryId);accepted.push(e);
 }
 if(accepted.length+rejected.length!==reviewed.count)throw Error('Coverage mismatch');
 const summary={accepted:accepted.length,rejected:rejected.length};
 await fs.writeFile('data/tcg-reviewed-aliases-validated.json',JSON.stringify({version:1,language:'en',summary,accepted,rejected},null,2)+'\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
