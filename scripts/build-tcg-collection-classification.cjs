const fs=require('node:fs/promises');
const catalog=require('../data/tcg-sets.json');
const pocket=new Set(['A1','A1a','A2','A2a','A2b','A3','A3a','A3b','A4','A4a','B1','B1a','B2','B2a','P-A']);
(async()=>{
const entries={},summary={physicalCandidates:0,pocket:0,review:0,liveVerified:0};
for(const s of catalog.sets){
if(Object.hasOwn(entries,s.id))throw Error('Duplicate set '+s.id);
const kind=pocket.has(s.id)?'pocket':/^(?:[AB][0-9]|P-)/.test(s.id)?'review':'physical-candidate';
entries[s.id]={collection:kind,liveEligibility:kind==='pocket'?'excluded':'unknown',evidence:kind==='pocket'?'explicit-pocket-set-list':'catalog-classification-pending-review'};
summary[kind==='pocket'?'pocket':kind==='review'?'review':'physicalCandidates']++;
}
for(const id of pocket)if(!Object.hasOwn(entries,id))throw Error('Missing known Pocket set '+id);
await fs.writeFile('data/tcg-collection-classification.json',JSON.stringify({version:1,summary,collectionNamespaces:['physical','pocket','live'],entries},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
