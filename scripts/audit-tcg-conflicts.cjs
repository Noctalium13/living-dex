const fs=require('node:fs/promises');
const report=require('../data/tcg-card-reconciliation.json');
const missing=require('../data/tcg-missing-review.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
(async()=>{
 const entries=[];
 for(const r of report.results)for(const c of r.review){
 let category=c.reason;
 if(c.reason==='name-conflict'){
 const a=fold(c.primaryName),b=fold(c.secondaryName);
 category=a&&a===b?'format-only':a&&b&&(a.startsWith(b)||b.startsWith(a))?'possible-name-qualifier':'different-name';
 }
 entries.push({...c,primarySet:r.primary,secondarySet:r.id,category});
 }
 const ambiguous=missing.entries.filter(e=>e.status==='ambiguous').map(e=>({...e,category:e.evidence.sameId.length?'id-collision':e.evidence.sameNumber.length?'number-collision':'unmatched-name'}));
 if(entries.length!==report.summary.review||ambiguous.length!==missing.summary.ambiguous)throw Error('Coverage mismatch');
 const counts=a=>a.reduce((o,e)=>(o[e.category]=(o[e.category]||0)+1,o),Object.create(null));
 const summary={conflicts:entries.length,ambiguous:ambiguous.length,conflictCategories:counts(entries),ambiguousCategories:counts(ambiguous)};
 await fs.writeFile('data/tcg-conflict-audit.json',JSON.stringify({language:'en',summary,entries,ambiguous},null,2)+'\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
