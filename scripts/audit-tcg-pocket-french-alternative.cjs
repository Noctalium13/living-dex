const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const base='https://raw.githubusercontent.com/flibustier/pokemon-tcg-pocket-database/main/dist/cards/fr/';
(async()=>{
const entries=[];
for(const id of ['B1a','B2']){
const s=index.sets.find(s=>s.id===id);
const d=JSON.parse(await fs.readFile(s.path,'utf8'));
const existing=new Set(d.languages.fr.cards.map(c=>Number(c.localId)));
try{
const r=await fetch(base+id+'.json',{signal:AbortSignal.timeout(30000)});
if(!r.ok)throw Error('HTTP '+r.status);
const rows=await r.json();if(!Array.isArray(rows))throw Error('Invalid source');
const counts=new Map();for(const c of rows)counts.set(c.number,(counts.get(c.number)||0)+1);
const candidates=rows.filter(c=>c.set===id&&Number.isSafeInteger(c.number)&&c.number>0&&counts.get(c.number)===1&&!existing.has(c.number)&&typeof c.name==='string'&&c.name.trim()).map(c=>({number:c.number,name:c.name,sourceImage:c.image??null}));
entries.push({id,source:base+id+'.json',expected:d.languages.fr.expected,actual:d.languages.fr.cards.length,sourceCount:rows.length,candidates});
}catch(e){entries.push({id,error:e.message,candidates:[]});}
}
const summary=entries.map(({id,expected,actual,sourceCount,candidates,error})=>({id,expected,actual,sourceCount,candidates:candidates.length,error}));
await fs.writeFile('data/tcg-pocket-french-alternative.json',JSON.stringify({version:1,language:'fr',entries},null,2)+'\n');console.log(JSON.stringify(summary)); 
})().catch(e=>{console.error(e);process.exitCode=1});
