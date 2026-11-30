const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const mapping=require('../data/tcg-set-reconciliation.json');
const base='https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/cards/en/';
const name=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
const num=s=>String(s??'').trim().toLowerCase().replace(/^0+(?=\d)/,'');
(async()=>{
 const results=[];
 const entries=mapping.entries.filter(e=>e.status==='candidate'&&e.proposed);
 for(let i=0;i<entries.length;i+=4){
 results.push(...await Promise.all(entries.slice(i,i+4).map(async e=>{
 try{
 const p=index.sets.find(s=>s.id===e.proposed);
 if(!p)throw Error('Missing primary set');
 const data=JSON.parse(await fs.readFile(p.path,'utf8'));
 const primary=data.languages.en.cards;
 const r=await fetch(base+encodeURIComponent(e.id)+'.json',{signal:AbortSignal.timeout(30000)});
 if(!r.ok)throw Error('HTTP '+r.status);
 const secondary=await r.json();
 const byNumber=new Map(),secondaryCounts=new Map();
 for(const c of primary){const n=num(c.localId);if(n)byNumber.set(n,[...(byNumber.get(n)||[]),c]);}
 for(const c of secondary){const n=num(c.number);secondaryCounts.set(n,(secondaryCounts.get(n)||0)+1);}
 const matched=[],missing=[],review=[],images=[];
 for(const c of secondary){
 const n=num(c.number), candidates=byNumber.get(n)||[];
 if(!n||secondaryCounts.get(n)!==1||candidates.length>1){review.push({id:c.id,reason:'ambiguous-number'});continue;}
 if(!candidates.length){missing.push({id:c.id,name:c.name,number:c.number,image:c.images?.large??null});continue;}
 const p=candidates[0];
 if(!name(c.name)||name(p.name)!==name(c.name)){review.push({id:c.id,primary:p.id,primaryName:p.name,secondaryName:c.name,reason:'name-conflict'});continue;}
 matched.push({primary:p.id,secondary:c.id});
 if(!p.image&&c.images?.large)images.push({id:p.id,secondaryId:c.id,image:c.images.large,language:'en'});
 }
 return {id:e.id,primary:e.proposed,matched,missing,review,images,primaryCount:primary.length,secondaryCount:secondary.length};
 }catch(err){return {id:e.id,error:err.message};}
 })));
 }
 const summary={sets:results.length,errors:results.filter(x=>x.error).length};
 for(const k of ['matched','missing','review','images'])summary[k]=results.reduce((n,x)=>n+(x[k]?.length||0),0);
 await fs.writeFile('data/tcg-card-reconciliation.json',JSON.stringify({language:'en',summary,results},null,2)+'\n');
 console.log(JSON.stringify(summary));
 if(summary.errors)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
