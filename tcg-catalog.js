(function(root){
'use strict';
const cache=new Map();
async function read(path){if(!cache.has(path)){cache.set(path,fetch(path).then(r=>{if(!r.ok)throw Error('HTTP '+r.status+' '+path);return r.json()}).catch(e=>{cache.delete(path);throw e}));}return cache.get(path);}
const index=()=>read('data/tcg-cards/index.json');
const classification=()=>read('data/tcg-collection-classification.json');
async function sets(collection,lang){if(!['physical','pocket','live'].includes(collection))throw Error('Unknown collection');const [i,c]=await Promise.all([index(),classification()]);return i.sets.filter(s=>collection==='live'?c.entries[s.id]?.liveEligibility==='verified':c.entries[s.id]?.collection===(collection==='physical'?'physical-candidate':'pocket')).map(s=>({...s,localized:s.languages[lang]||null}));}
function asset(url){if(!url)return null;try{const u=new URL(url);if(u.protocol!=='https:')return null;if(u.hostname==='assets.tcgdex.net'&&!/\.(webp|png|jpg|jpeg)$/i.test(u.pathname))u.pathname=u.pathname.replace(/\/$/,'')+'/low.webp';return u.href;}catch{return null;}}
async function cards(set,lang,collection='physical'){const list=await sets(collection,lang),s=list.find(x=>x.id===set);if(!s)throw Error('Set not classified for collection');const d=await read(s.path),local=d.languages[lang];if(!local)return {cards:[],status:'language-unavailable'};const [multi,en]=await Promise.all([read('data/tcg-multilingual-image-overlay.json'),read('data/tcg-enrichment-consolidated.json')]);const overlay=lang==='en'?en.images.sets[set]:multi.languages[lang]?.sets?.[set];return {status:local.status,cards:local.cards.map(c=>{const extra=overlay?.[c.id];const own=c.imageLanguage===lang?asset(c.image):null;return {...c,image:own||(extra?.language===lang?asset(extra.url):null),imageLanguage:own||extra?.language===lang&&asset(extra.url)?lang:null,collection};})};}
root.LivingDexTCGCatalog=Object.freeze({sets,cards});
})(globalThis);
