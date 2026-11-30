const fs=require('node:fs/promises');
const evidence=require('../data/tcg-unresolved-evidence.json');
const report=require('../data/tcg-card-reconciliation.json');
const aliases=require('../data/tcg-card-aliases.json');
const fold=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const number=s=>fold(s).replace(/^0+(?=\d)/,'');
(async()=>{
 const used=new Set(),secondaryUsed=new Set(),proposals=[],pending=[];
 for(const r of report.results)for(const c of r.matched){used.add(JSON.stringify([r.primary,c.primary]));secondaryUsed.add(c.secondary);}
 for(const [set,cards] of Object.entries(aliases.sets))for(const [id,c] of Object.entries(cards)){used.add(JSON.stringify([set,id]));secondaryUsed.add(c.secondaryId);}
 for(const e of evidence.entries){
 const candidates=e.candidates.filter(p=>fold(p.name)&&fold(p.name)===fold(e.secondary.name)&&number(p.localId)&&number(p.localId)===number(e.secondary.number));
 if(candidates.length!==1){pending.push({...e,reason:'insufficient-identity-evidence'});continue;}
 const p=candidates[0],key=JSON.stringify([e.primarySet,p.id]);
 proposals.push({e,p,key});
 }
 const accepted=[];
 for(const {e,p,key} of proposals){
 if(used.has(key)||secondaryUsed.has(e.secondary.id)||proposals.filter(x=>x.key===key||x.e.secondary.id===e.secondary.id).length!==1){pending.push({...e,reason:'identity-collision'});continue;}
 accepted.push({primarySet:e.primarySet,primaryId:p.id,secondarySet:e.secondarySet,secondaryId:e.secondary.id,language:'en',evidence:'normalized-name-and-number'});
 }
 if(accepted.length+pending.length!==evidence.summary.total)throw Error('Coverage mismatch');
 const summary={total:evidence.summary.total,accepted:accepted.length,pending:pending.length};
 await fs.writeFile('data/tcg-evidence-resolution.json',JSON.stringify({version:1,language:'en',summary,accepted,pending},null,2)+'\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
