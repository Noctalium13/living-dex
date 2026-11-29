const fs=require('node:fs/promises');
const review=require('../data/tcg-missing-review.json');
const index=require('../data/tcg-cards/index.json');
const norm=s=>String(s??'').normalize('NFKC').trim().toLowerCase().replace(/^0+(?=\d)/,'');
(async()=>{
 const sets=Object.create(null),ids=new Set();let count=0;
 for(const e of review.entries){
 if(e.status!=='candidate')continue;
 const set=index.sets.find(s=>s.id===e.primarySet);
 if(!set)throw Error('Unknown set');
 const data=JSON.parse(await fs.readFile(set.path,'utf8'));
 const c=e.card;
 if(!c.id||!c.name||!norm(c.number))throw Error('Invalid candidate');
 const id='secondary:'+c.id;
 if(ids.has(id)||data.languages.en.cards.some(p=>p.id===id||p.id===c.id||norm(p.localId)===norm(c.number)))throw Error('Duplicate candidate');
 const list=sets[e.primarySet]??=[];
 if(list.some(p=>norm(p.localId)===norm(c.number)))throw Error('Duplicate collector number');
 ids.add(id);
 list.push({id,localId:String(c.number),name:c.name,language:'en',source:'PokemonTCG/pokemon-tcg-data',sourceId:c.id,sourceSet:e.secondarySet,status:'candidate',image:null});
 count++;
 }
 if(count!==review.summary.candidate)throw Error('Count mismatch');
 await fs.writeFile('data/tcg-supplemental-cards.json',JSON.stringify({version:1,language:'en',count,sets},null,2)+'\n');
 console.log('Supplemental candidates:',count);
})().catch(e=>{console.error(e);process.exitCode=1});
