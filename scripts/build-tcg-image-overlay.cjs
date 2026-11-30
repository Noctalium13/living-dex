const fs=require('node:fs/promises');
const report=require('../data/tcg-card-reconciliation.json');
const index=require('../data/tcg-cards/index.json');
(async()=>{
 if(report.language!=='en'||report.summary.errors)throw Error('Invalid reconciliation');
 const sets={};let count=0;
 for(const r of report.results){
  const entry=index.sets.find(s=>s.id===r.primary);
  if(!entry)throw Error('Missing set '+r.primary);
  const data=JSON.parse(await fs.readFile(entry.path,'utf8'));
  const cards=new Map(data.languages.en.cards.map(c=>[c.id,c]));
  const matches=new Map(r.matched.map(c=>[c.primary,c.secondary]));
  const images={};
  for(const c of r.images){
   const p=cards.get(c.id);
   if(!p||p.image||matches.get(c.id)!==c.secondaryId||c.language!=='en')throw Error('Invalid image match '+c.id);
   const url=new URL(c.image);
   if(url.protocol!=='https:'||url.hostname!=='images.pokemontcg.io')throw Error('Unexpected image host');
   if(Object.hasOwn(images,c.id))throw Error('Duplicate image');
   images[c.id]={url:c.image,language:'en',source:'PokemonTCG/pokemon-tcg-data',secondaryId:c.secondaryId};
   count++;
  }
  if(Object.keys(images).length)sets[r.primary]=images;
 }
 if(count!==report.summary.images)throw Error('Image count mismatch');
 await fs.writeFile('data/tcg-image-overlay.json',JSON.stringify({version:1,language:'en',count,sets},null,2)+'\n');
 console.log('Image references:',count);
})().catch(e=>{console.error(e);process.exitCode=1});
