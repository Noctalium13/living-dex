const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const base='https://raw.githubusercontent.com/PokemonTCG/pokemon-tcg-data/master/';
async function get(path){const r=await fetch(base+path,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(path+': '+r.status);return r.json();}
(async()=>{
 const sets=await get('sets/en.json');
 const report={source:base,language:'en',sets:[]};
 for(let i=0;i<sets.length;i+=4){
  report.sets.push(...await Promise.all(sets.slice(i,i+4).map(async s=>{
   try{
    if(!/^[a-zA-Z0-9_-]+$/.test(s.id))throw Error('Invalid secondary ID');
    const cards=await get('cards/en/'+s.id+'.json');
    const primary=index.sets.find(x=>x.id===s.id&&x.languages.en);
    if(!primary)return {id:s.id,name:s.name,status:'unmapped',secondaryCount:cards.length};
    const data=JSON.parse(await fs.readFile(primary.path,'utf8'));
    const byId=new Map(data.languages.en.cards.map(c=>[c.id,c]));
    const missing=[],images=[],conflicts=[];
    for(const c of cards){
     const p=byId.get(c.id);
     if(!p)missing.push({id:c.id,name:c.name,number:c.number,image:c.images?.large??null});
     else if(p.name!==c.name)conflicts.push({id:c.id,primary:p.name,secondary:c.name});
     else if(!p.image&&c.images?.large)images.push({id:c.id,name:c.name,image:c.images.large});
    }
    return {id:s.id,name:s.name,status:'compared',primaryCount:byId.size,secondaryCount:cards.length,missing,images,conflicts};
   }catch(e){return {id:s.id,status:'error',error:e.message};}
  })));
 }
 await fs.writeFile('data/tcg-secondary-audit.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({sets:report.sets.length,compared:report.sets.filter(s=>s.status==='compared').length,unmapped:report.sets.filter(s=>s.status==='unmapped').length,errors:report.sets.filter(s=>s.status==='error').length,missing:report.sets.reduce((n,s)=>n+(s.missing?.length??0),0),images:report.sets.reduce((n,s)=>n+(s.images?.length??0),0),conflicts:report.sets.reduce((n,s)=>n+(s.conflicts?.length??0),0)}));
})().catch(e=>{console.error(e);process.exitCode=1});
