function recoverPocketFrench(id,languages,evidence,previousFrench){
if(!['B1a','B2'].includes(id))return;
const en=languages.en?.cards||[], by=new Map(en.map(c=>[c.id,c]));
if(!Array.isArray(evidence?.candidates)||!en.length||by.size!==en.length||evidence.candidates.length!==en.length)throw Error('Incomplete Pocket recovery evidence '+id);
const previous=new Map((previousFrench?.cards||[]).map(c=>[c.id,c]));for(const c of languages.fr?.cards||[]){const old=previous.get(c.id);previous.set(c.id,{...c,image:c.image||old?.image||null,imageLanguage:c.image?c.imageLanguage:old?.imageLanguage||null});}
const seen=new Set(),cards=evidence.candidates.map(c=>{
const p=by.get(c.primaryId);if(!p||seen.has(p.id)||Number(p.localId)!==c.number||typeof c.name!=='string'||!c.name.trim())throw Error('Invalid Pocket recovery identity '+id);
seen.add(p.id);const old=previous.get(p.id);
return {id:p.id,localId:p.localId,name:old?.name||c.name,image:old?.imageLanguage==='fr'?old.image:null,imageLanguage:old?.imageLanguage==='fr'&&old.image?'fr':null};
});
languages.fr={expected:cards.length,actual:cards.length,missingImages:cards.filter(c=>!c.image).length,status:'matched',source:'French Pocket alternate catalog; matched primary IDs',cards};
}
module.exports={recoverPocketFrench};
