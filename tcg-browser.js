(function(){
'use strict';
const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='Cartes Pokémon – TCG physique';
const menu=document.querySelector('#homeMenu nav');if(!menu)return;menu.append(button);
const dialog=document.createElement('dialog');dialog.style.cssText='width:min(94vw,900px);max-height:90vh;overflow:auto;background:var(--card,#202020);color:inherit;border:1px solid #888;border-radius:12px;padding:16px';
const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const close=make('button','‹ Retour'),heading=make('h2','Cartes Pokémon – TCG physique'),lang=make('select'),set=make('select'),status=make('p'),search=make('input'),grid=make('div');search.type='search';search.placeholder='Rechercher une carte';lang.setAttribute('aria-label','Langue');set.setAttribute('aria-label','Extension');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:12px';
for(const [id,name] of Object.entries({fr:'Français',en:'English',de:'Deutsch',es:'Español',it:'Italiano',pt:'Português',ja:'日本語',ko:'한국어',pl:'Polski'}))lang.add(new Option(name,id));
dialog.append(close,heading,lang,set,search,status,grid);document.body.append(dialog);close.onclick=()=>dialog.close();
let token=0,cards=[];
function render(){const q=search.value.toLowerCase();const found=cards.filter(c=>String(c.name).toLowerCase().includes(q)||String(c.localId).toLowerCase().includes(q));grid.replaceChildren();status.textContent=found.length+' / '+cards.length+' cartes référencées';for(const c of found){const tile=make('div');if(c.image){const img=make('img');img.src=c.image;img.alt=c.name;img.loading='lazy';img.style.width='100%';img.onerror=()=>img.remove();tile.append(img);}tile.append(make('strong',c.name),make('p',String(c.localId)));grid.append(tile);}}
async function loadCards(){const t=++token;cards=[];grid.replaceChildren();status.textContent='Chargement…';if(!set.value){status.textContent='Aucune extension';return;}try{const d=await LivingDexTCGCatalog.cards(set.value,lang.value);if(t!==token)return;cards=d.cards;render();}catch(e){if(t===token)status.textContent='Chargement impossible : '+e.message;}}
async function loadSets(){const t=++token;set.replaceChildren();grid.replaceChildren();cards=[];status.textContent='Chargement…';try{const [list,cat]=await Promise.all([LivingDexTCGCatalog.sets('physical',lang.value),fetch('data/tcg-sets.json').then(r=>{if(!r.ok)throw Error('Catalogue');return r.json()})]);if(t!==token)return;const names=new Map(cat.sets.map(s=>[s.id,s.localized[lang.value]?.name]));for(const s of list.filter(s=>s.localized))set.add(new Option(names.get(s.id)||s.id,s.id));await loadCards();}catch(e){if(t===token)status.textContent='Chargement impossible : '+e.message;}}
button.onclick=()=>{dialog.showModal();loadSets();};lang.onchange=loadSets;set.onchange=loadCards;search.oninput=render;
})();
