const evidence=require('../data/tcg-jumbo-fr-review.json');
function recoverJumboFrench(id,languages){
 if(id!=='jumbo')return;
 const old=languages.fr||{},cards=new Map((old.cards||[]).map(c=>[c.id,c]));
 for(const e of evidence.entries){
 if(e.status!=='documented-french-release'||!e.baseSet||!e.baseId||!e.name)continue;
 const id='jumbo-fr-'+e.baseId;
 if(!cards.has(id))cards.set(id,{id,localId:e.number,name:e.name,image:null,imageLanguage:null,variant:'jumbo',baseSet:e.baseSet,baseId:e.baseId,releaseEvidence:evidence.source});
 }
 const rows=[...cards.values()];
 languages.fr={...old,sourceExpected:old.sourceExpected??old.expected??null,expected:Math.max(old.expected||0,rows.length),actual:rows.length,missingImages:rows.filter(c=>!c.image||c.imageLanguage!=='fr').length,status:'partial-reviewed-scope',cards:rows};
}
module.exports={recoverJumboFrench};
