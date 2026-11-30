const evidence=require('../data/tcg-physical-fr-release-evidence.json');
function applyFrenchReleaseScope(id,languages){
 const review=evidence.setReviews?.[id],fr=languages.fr;
 if(review?.status!=='checklist-matched'||!fr||fr.status==='unavailable')return;
 const numbers=fr.cards.map(c=>Number(String(c.localId).replace(/^DP/,''))).sort((a,b)=>a-b);
 if(JSON.stringify(numbers)!==JSON.stringify(review.frenchChecklist))return;
 fr.sourceExpected=fr.sourceExpected??fr.expected;
 fr.expected=review.frenchChecklist.length;
 fr.status='matched';
 fr.releaseScope='reviewed-french-checklist';
}
module.exports={applyFrenchReleaseScope};
