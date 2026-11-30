const assert=require('node:assert/strict');
const {recoverPocketFrench}=require('./recover-pocket-french.cjs');
const index=require('../data/tcg-cards/index.json');
for(const id of ['B1a','B2']){
const s=index.sets.find(x=>x.id===id),d=require('../'+s.path),e=require('../data/tcg-pocket-fr-'+id+'-review.json');
const languages={en:d.languages.en,fr:{cards:[]}};
recoverPocketFrench(id,languages,e);
assert.deepEqual(languages.fr.cards.map(c=>[c.id,c.name]),d.languages.fr.cards.map(c=>[c.id,c.name]));
assert.equal(languages.fr.actual,d.languages.fr.actual);
assert.throws(()=>recoverPocketFrench(id,{en:d.languages.en},{candidates:e.candidates.slice(1)}));
}
console.log('Pocket recovery regression passed');
