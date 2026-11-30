const overlay=require('../data/tcg-french-image-overlay.json');
function restoreReviewedFrenchImages(id,languages){
 const fr=languages.fr;if(!fr||!['A4','svp'].includes(id))return;
 for(const c of fr.cards){const e=overlay.sets[id]?.[c.id];if(c.image&&c.imageLanguage==='fr')continue;if(e?.language!=='fr'||typeof e.url!=='string')continue;
 const expected='https://assets.tcgdex.net/fr/'+(id==='A4'?'tcgp/A4':'sv/svp')+'/'+c.localId+'/low.webp';
 if(e.url===expected){c.image=e.url;c.imageLanguage='fr';}}
 fr.missingImages=fr.cards.filter(c=>!c.image||c.imageLanguage!=='fr').length;
}
module.exports={restoreReviewedFrenchImages};
