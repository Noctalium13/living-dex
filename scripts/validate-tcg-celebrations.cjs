const fs=require('node:fs/promises');
const report=require('../data/tcg-card-reconciliation.json');
const aliases=require('../data/tcg-card-aliases.json');
const resolved=require('../data/tcg-evidence-resolution.json');
const reviewed=require('../data/tcg-reviewed-aliases-validated.json');
const candidates=require('../data/tcg-celebrations-alias-candidates.json');
const key=(s,id)=>JSON.stringify([s,id]);
(async()=>{
const primary=new Set(),secondary=new Set(),accepted=[],rejected=[];
const mark=(s,p,q)=>{primary.add(key(s,p));secondary.add(q)};
for(const r of report.results)for(const c of r.matched)mark(r.primary,c.primary,c.secondary);
for(const [s,cs] of Object.entries(aliases.sets))for(const [p,c] of Object.entries(cs))mark(s,p,c.secondaryId);
for(const e of [...resolved.accepted,...reviewed.accepted])mark(e.primarySet,e.primaryId,e.secondaryId);
const evidence=new Map(resolved.pending.map(e=>[e.secondary.id,e]));
for(const c of candidates.entries){
const e=evidence.get(c.secondaryId);
if(!e||e.primarySet!=='cel25cc'||e.secondarySet!=='cel25c'||e.candidates.length!==1||e.candidates[0].id!==c.primaryId||e.candidates[0].name!==e.secondary.name||primary.has(key(c.primarySet,c.primaryId))||secondary.has(c.secondaryId)){rejected.push(c);continue;}
mark(c.primarySet,c.primaryId,c.secondaryId);accepted.push(c);
}
const covered=new Set([...resolved.accepted,...reviewed.accepted,...accepted].map(e=>e.secondaryId));
const pending=resolved.pending.filter(e=>!covered.has(e.secondary.id));
const summary={celebrationsAccepted:accepted.length,celebrationsRejected:rejected.length,total:resolved.summary.total,covered:covered.size,pending:pending.length};
if(summary.covered+summary.pending!==summary.total)throw Error('Coverage mismatch');
await fs.writeFile('data/tcg-celebrations-aliases-validated.json',JSON.stringify({version:1,language:'en',status:'identity-candidate-collision-checked',summary,accepted,rejected,pending},null,2)+'\n');
console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
