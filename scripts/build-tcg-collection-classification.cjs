const fs=require('node:fs/promises');
const catalog=require('../data/tcg-sets.json');
const pocket=new Set(['A1','A1a','A2','A2a','A2b','A3','A3a','A3b','A4','A4a','B1','B1a','B2','B2a','P-A']);
(async()=>{
const entries={},summary={physicalCandidates:0,pocket:0,review:0,liveVerified:0,liveCandidates:0,liveExcluded:0};
for(const s of catalog.sets){
if(Object.hasOwn(entries,s.id))throw Error('Duplicate set '+s.id);
const kind=pocket.has(s.id)?'pocket':/^(?:[AB][0-9]|P-)/.test(s.id)?'review':'physical-candidate';
entries[s.id]={collection:kind,liveEligibility:kind==='pocket'?'excluded':'unknown',evidence:kind==='pocket'?'explicit-pocket-set-list':'catalog-classification-pending-review'};
if(kind==='physical-candidate'){
const name=s.localized.en?.name||'';
if(/McDonald/i.test(name)||/^(?:hgss|col|base|neo|gym|ecard|dp|pl|ex|pop)(?:[0-9]|p$)/i.test(s.id)){entries[s.id].liveEligibility='excluded';entries[s.id].evidence='official-migration-exclusions';}
else if(/^(?:(?:bw|xy|sm|swsh|sv|me)[0-9]+(?:\.[0-9]+)?(?:tg|gg|sv|b|w)?|bwp|xyp|smp|swshp|svp|mep|sma|cel25|cel25cc|det1|dc1|dv1|g1|xya|rc|30th|30th-c)$/i.test(s.id)&&s.localized.en){entries[s.id].liveEligibility='candidate';entries[s.id].evidence='international-series candidate; individual digital cards pending verification';}
}
summary[kind==='pocket'?'pocket':kind==='review'?'review':'physicalCandidates']++;
}
for(const e of Object.values(entries)){if(e.liveEligibility==='candidate')summary.liveCandidates++;if(e.liveEligibility==='excluded')summary.liveExcluded++;}
for(const id of pocket)if(!Object.hasOwn(entries,id))throw Error('Missing known Pocket set '+id);
await fs.writeFile('data/tcg-collection-classification.json',JSON.stringify({version:1,summary,collectionNamespaces:['physical','pocket','live'],entries},null,2)+'\n');console.log(JSON.stringify(summary));
})().catch(e=>{console.error(e);process.exitCode=1});
