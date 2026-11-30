const fs=require('node:fs/promises');
const catalog=require('../data/tcg-sets.json');
const root='data/tcg-cards';
const {recoverPocketFrench}=require('./recover-pocket-french.cjs');
const {applyFrenchReleaseScope}=require('./apply-french-release-scope.cjs');
const {restoreReviewedFrenchImages}=require('./restore-reviewed-french-images.cjs');
const {recoverJumboFrench}=require('./recover-jumbo-french.cjs');
async function fetchSet(id,lang){
 const url='https://api.tcgdex.net/v2/'+lang+'/sets/'+encodeURIComponent(id);
 for(let attempt=0;attempt<3;attempt++){
  try{const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();if(!Array.isArray(d.cards))throw Error('Invalid cards');return d.cards;}
  catch(e){if(attempt===2)throw e;await new Promise(r=>setTimeout(r,500*(attempt+1)));}
 }
}
(async()=>{
 await fs.mkdir(root,{recursive:true});
 const manifest={version:1,source:'TCGdex',coverage:catalog.coverage,sets:[]};
 for(let i=0;i<catalog.sets.length;i+=4){
  const entries=await Promise.all(catalog.sets.slice(i,i+4).map(async set=>{
   if(typeof set.id!=='string'||!set.id)throw Error('Invalid set id');
   const languages={};
   for(const [lang,meta] of Object.entries(set.localized)){
    try{
     const rows=await fetchSet(set.id,lang),seen=new Set(),cards=[];
     for(const c of rows){if(typeof c.id!=='string'||!c.id||typeof c.name!=='string'||!c.name||seen.has(c.id))continue;seen.add(c.id);cards.push({id:c.id,localId:c.localId??null,name:c.name,image:c.image||null,imageLanguage:c.image?lang:null});}
     const expected=meta.cardCount?.total??null;
     languages[lang]={expected,actual:cards.length,missingImages:cards.filter(c=>!c.image).length,status:expected===null?'unverified':expected===cards.length&&rows.length===cards.length?'matched':'incomplete',cards};
    }catch(e){languages[lang]={status:'unavailable',error:e.message,cards:[]};}
   }
   const path=root+'/set-'+Buffer.from(set.id,'utf8').toString('hex')+'.json';
   if(['B1a','B2'].includes(set.id)){
    let previous;try{previous=JSON.parse(await fs.readFile(path,'utf8')).languages.fr}catch(e){if(e.code!=='ENOENT')throw e;}
    recoverPocketFrench(set.id,languages,JSON.parse(await fs.readFile('data/tcg-pocket-fr-'+set.id+'-review.json','utf8')),previous);
   }
   recoverJumboFrench(set.id,languages);
   applyFrenchReleaseScope(set.id,languages);
   restoreReviewedFrenchImages(set.id,languages);
   await fs.writeFile(path,JSON.stringify({id:set.id,languages})+'\n');
   return {id:set.id,path,languages:Object.fromEntries(Object.entries(languages).map(([l,{cards,...m}])=>[l,m]))};
  }));
  manifest.sets.push(...entries);
 }
 await fs.writeFile(root+'/index.json',JSON.stringify(manifest,null,2)+'\n');
 console.log('Indexed sets:',manifest.sets.length);
})().catch(e=>{console.error(e);process.exitCode=1});
