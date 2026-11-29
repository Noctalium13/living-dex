const fs=require('node:fs/promises');
const report=require('../data/tcg-card-reconciliation.json');
const index=require('../data/tcg-cards/index.json');
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim();
const num=s=>norm(s).replace(/^0+(?=\d)/,'');
(async()=>{
 if(report.language!=='en'||report.summary.errors)throw Error('Invalid reconciliation');
 const entries=[];
 for(const r of report.results){
 const set=index.sets.find(s=>s.id===r.primary);
 if(!set)throw Error('Missing set');
 const data=JSON.parse(await fs.readFile(set.path,'utf8'));
 const cards=data.languages.en.cards;
 const matched=new Set(r.matched.map(c=>c.primary));
 for(const c of r.missing){
 const sameNumber=cards.filter(p=>num(p.localId)===num(c.number));
 const sameName=cards.filter(p=>norm(p.name)===norm(c.name));
 const sameId=cards.filter(p=>p.id===c.id);
 const unmatched=cards.filter(p=>!matched.has(p.id));
 const evidence={sameNumber:sameNumber.map(p=>p.id),sameName:sameName.map(p=>p.id),sameId:sameId.map(p=>p.id),unmatchedCount:unmatched.length};
 const status=!num(c.number)||!norm(c.name)||sameNumber.length||sameId.length||sameName.some(p=>!matched.has(p.id))?'ambiguous':'candidate';
 entries.push({primarySet:r.primary,secondarySet:r.id,card:c,evidence,status});
 }
 }
 if(entries.length!==report.summary.missing)throw Error('Count mismatch');
 const summary={total:entries.length,candidate:entries.filter(e=>e.status==='candidate').length,ambiguous:entries.filter(e=>e.status==='ambiguous').length};
 await fs.writeFile('data/tcg-missing-review.json',JSON.stringify({language:'en',summary,entries},null,2)+'\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
