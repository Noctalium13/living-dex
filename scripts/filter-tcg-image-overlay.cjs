const fs=require('node:fs/promises');
const overlay=require('../data/tcg-image-overlay.json');
const audit=require('../data/tcg-image-availability.json');
(async()=>{
 const sets=Object.create(null),seen=new Set();let count=0;
 for(const r of audit.results){
 const key=JSON.stringify([r.set,r.id]);
 if(seen.has(key))throw Error('Duplicate audit result');seen.add(key);
 const entry=overlay.sets[r.set]?.[r.id];
 if(!entry)throw Error('Unknown audit entry');
 if(r.status!=='available')continue;
 if(entry.language!=='en'||!r.type?.startsWith('image/')||r.http<200||r.http>=300)throw Error('Invalid available entry');
 (sets[r.set]??=Object.create(null))[r.id]=entry;count++;
 }
 if(seen.size!==overlay.count||count!==audit.summary.available)throw Error('Coverage mismatch');
 await fs.writeFile('data/tcg-image-overlay-verified.json',JSON.stringify({version:1,language:'en',count,sets},null,2)+'\n');
 console.log('Verified references:',count);
})().catch(e=>{console.error(e);process.exitCode=1});
