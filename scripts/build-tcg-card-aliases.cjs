const fs=require('node:fs/promises');
const report=require('../data/tcg-card-reconciliation.json');
const audit=require('../data/tcg-conflict-audit.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
(async()=>{
 const sets=Object.create(null),deferred=[];let count=0;
 for(const r of report.results){
 const usedPrimary=new Set(r.matched.map(c=>c.primary)),usedSecondary=new Set(r.matched.map(c=>c.secondary));
 const candidates=audit.entries.filter(c=>c.primarySet===r.primary&&c.secondarySet===r.id&&c.category==='format-only');
 for(const c of candidates){
 if(!c.primary||!c.id||!fold(c.primaryName)||fold(c.primaryName)!==fold(c.secondaryName)||usedPrimary.has(c.primary)||usedSecondary.has(c.id)||candidates.filter(x=>x.primary===c.primary||x.id===c.id).length!==1){deferred.push(c);continue;}
 (sets[r.primary]??=Object.create(null))[c.primary]={secondaryId:c.id,secondarySet:r.id,secondaryName:c.secondaryName,language:'en',source:'PokemonTCG/pokemon-tcg-data',evidence:'normalized-name-and-collector-number'};
 usedPrimary.add(c.primary);usedSecondary.add(c.id);count++;
 }
 }
 if(count+deferred.length!==audit.summary.conflictCategories['format-only'])throw Error('Coverage mismatch');
 await fs.writeFile('data/tcg-card-aliases.json',JSON.stringify({version:1,language:'en',count,sets},null,2)+'\n');
 console.log(JSON.stringify({aliases:count,deferred:deferred.length,remaining:report.summary.review-count}));
})().catch(e=>{console.error(e);process.exitCode=1});
