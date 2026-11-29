const fs=require('node:fs/promises');
const langs=['en','fr','de','es','it','pt','ja','ko','zh','pl'];
async function get(lang,path){const r=await fetch('https://api.tcgdex.net/v2/'+lang+'/'+path,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(lang+'/'+path+': '+r.status);return r.json()}
(async()=>{const sets=new Map(),coverage={};for(const lang of langs){try{const rows=await get(lang,'sets');if(!Array.isArray(rows))throw Error('Invalid sets');coverage[lang]={sets:rows.length,status:'ok'};for(const row of rows){if(typeof row.id!=='string'||!row.name)continue;const entry=sets.get(row.id)||{id:row.id,localized:{},liveEligibility:'unknown'};entry.localized[lang]={name:row.name,logo:row.logo||null,symbol:row.symbol||null,cardCount:row.cardCount||null};sets.set(row.id,entry)}}catch(e){coverage[lang]={status:'unavailable',error:e.message};if(lang==='en')throw e}}
if(!sets.has('base1'))throw Error('Base Set missing');
await fs.mkdir('data',{recursive:true});await fs.writeFile('data/tcg-sets.json',JSON.stringify({version:1,source:'TCGdex',coverage,sets:[...sets.values()].sort((a,b)=>a.id.localeCompare(b.id))},null,2)+'\n');
console.log('Sets:',sets.size,coverage);
})().catch(e=>{console.error(e);process.exitCode=1});
