const fs=require('node:fs/promises');
const overlay=require('../data/tcg-image-overlay.json');
async function check(set,id,entry){
 for(let attempt=0;attempt<3;attempt++){
 try{
 const u=new URL(entry.url);
 if(u.protocol!=='https:'||u.hostname!=='images.pokemontcg.io')throw Error('Unexpected URL');
 const r=await fetch(u,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(15000),redirect:'error'});
 const type=r.headers.get('content-type')||'';
 if(r.body)await r.body.cancel();
 if(r.ok&&type.startsWith('image/'))return {set,id,status:'available',http:r.status,type};
 if(r.status===404||r.status===410)return {set,id,status:'missing',http:r.status};
 if(attempt===2)return {set,id,status:'unverified',http:r.status,type};
 }catch(e){if(attempt===2)return {set,id,status:'unverified',error:e.message};}
 await new Promise(r=>setTimeout(r,500*(attempt+1)));
 }
}
(async()=>{
 const items=Object.entries(overlay.sets).flatMap(([s,cards])=>Object.entries(cards).map(([id,e])=>[s,id,e]));
 if(items.length!==overlay.count)throw Error('Count mismatch');
 const results=[];
 for(let i=0;i<items.length;i+=6)results.push(...await Promise.all(items.slice(i,i+6).map(x=>check(...x))));
 const summary={total:results.length,available:0,missing:0,unverified:0};
 for(const r of results)summary[r.status]++;
 await fs.writeFile('data/tcg-image-availability.json',JSON.stringify({language:'en',summary,results},null,2)+'\n');
 console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
