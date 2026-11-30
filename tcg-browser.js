(function(){
'use strict';
function mount(collection){
const live=collection==='live', label=live?'TCG Live':'TCG physique';
const button=document.createElement('button');button.type='button';button.className='secondary';button.textContent='Cartes Pokémon – '+label;
const menu=document.querySelector('#homeMenu nav');if(!menu)return;menu.append(button);
const dialog=document.createElement('dialog');dialog.style.cssText='width:min(94vw,900px);max-height:90vh;overflow:auto;background:var(--card,#202020);color:inherit;border:1px solid #888;border-radius:12px;padding:16px';
const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const close=make('button','‹ Retour'),heading=make('h2','Cartes Pokémon – '+label),lang=make('select'),set=make('select'),status=make('p'),search=make('input'),grid=make('div');search.type='search';search.placeholder='Rechercher une carte';lang.setAttribute('aria-label','Langue');set.setAttribute('aria-label','Extension');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(125px,1fr));gap:12px';
for(const [id,name] of Object.entries({fr:'Français',en:'English',de:'Deutsch',es:'Español',it:'Italiano',pt:'Português',ja:'日本語',ko:'한국어',pl:'Polski'}))lang.add(new Option(name,id));
dialog.append(close,heading,lang,set,search,status,grid);document.body.append(dialog);close.onclick=()=>dialog.close();
let token=0,cards=[],candidates=[],unverified=false,partial=false;
const candidateSection=make('section');dialog.append(candidateSection);
const storageKey='livingdex.tcg.'+collection+'.v1';
const moduleName='tcg-'+collection;
let owned={},storageError=false;
try{const raw=localStorage.getItem(storageKey);if(raw){const parsed=JSON.parse(raw);if(!validCollection(parsed))throw Error('Invalid collection');owned=parsed;}}catch{storageError=true;}
function validCollection(value){return !!value&&typeof value==='object'&&!Array.isArray(value)&&Object.entries(value).every(([k,v])=>{try{const parts=JSON.parse(k);return Array.isArray(parts)&&parts.length===3&&parts.every(x=>typeof x==='string'&&x.length>0)&&JSON.stringify(parts)===k&&Number.isSafeInteger(v)&&v>0&&v<=999999;}catch{return false;}});}
const backupBar=make('div'),exportBtn=make('button','Exporter la collection'),importBtn=make('button','Importer une sauvegarde'),file=make('input'),backupNotice=make('p');file.type='file';file.accept='.json,application/json';file.hidden=true;backupBar.append(exportBtn,importBtn,file,backupNotice);dialog.insertBefore(backupBar,status);
exportBtn.onclick=()=>{if(storageError||!validCollection(owned)){backupNotice.textContent='Sauvegarde invalide : export bloqué.';return;}const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,module:moduleName,collection:owned,exportedAt:new Date().toISOString()},null,2)],{type:'application/json'}));const a=make('a');a.href=url;a.download='livingdex-'+moduleName+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
importBtn.onclick=()=>file.click();
const cloudSave=make('button','Sauvegarder en ligne'),cloudLoad=make('button','Restaurer depuis le cloud');
backupBar.append(cloudSave,cloudLoad);
let cloudBusy=false,cloudTimer;
const autoKey=storageKey+'.autoAccount',dirtyKey=storageKey+'.pending';
const auto=make('input');auto.type='checkbox';const autoLabel=make('label',' Synchronisation automatique');autoLabel.prepend(auto);backupBar.append(autoLabel);try{auto.checked=!!localStorage.getItem(autoKey);}catch{auto.checked=false;}
function queueSync(){try{localStorage.setItem(dirtyKey,'1');}catch{backupNotice.textContent='Synchronisation suspendue : stockage inaccessible';return;}clearTimeout(cloudTimer);if(auto.checked&&navigator.onLine)cloudTimer=setTimeout(()=>cloudAction(false,true),1200);}
auto.onchange=async()=>{if(!auto.checked){localStorage.removeItem(autoKey);return;}try{const client=globalThis.LivingDexCloudClient;const {data}=await client.auth.getUser();if(!data?.user)throw Error('Connexion requise');localStorage.setItem(autoKey,data.user.id);queueSync();}catch(e){auto.checked=false;backupNotice.textContent=e.message;}};
window.addEventListener('online',()=>{if(auto.checked&&localStorage.getItem(dirtyKey))queueSync();});
async function cloudAction(restore,automatic=false){
if(cloudBusy){if(automatic)cloudTimer=setTimeout(()=>cloudAction(false,true),1500);return;}cloudBusy=true;cloudSave.disabled=cloudLoad.disabled=true;
try{
const client=globalThis.LivingDexCloudClient;if(!client||!globalThis.LivingDexTCGSync)throw Error('Service en ligne indisponible');
const {data,error}=await client.auth.getUser();if(error||!data?.user)throw Error('Connexion au compte requise');
const uid=data.user.id;if(automatic&&localStorage.getItem(autoKey)!==uid)throw Error('Synchronisation suspendue : compte différent');const revisionKey=storageKey+'.cloudRevision.'+uid,remote=await LivingDexTCGSync.pull(client,uid,collection);
if(remote&&!validCollection(remote.collection))throw Error('Sauvegarde distante invalide');
if(restore){
if(!remote)throw Error('Aucune sauvegarde distante');
if(!confirm('Remplacer la collection locale '+label+' par la sauvegarde distante ?'))return;
localStorage.setItem(storageKey,JSON.stringify(remote.collection));owned=remote.collection;localStorage.setItem(revisionKey,remote.revision);localStorage.removeItem(dirtyKey);storageError=false;detail.hidden=true;render();refreshGlobal();backupNotice.textContent='Collection restaurée.';
}else{
if(storageError||!validCollection(owned))throw Error('Sauvegarde locale invalide');
if(remote&&localStorage.getItem(revisionKey)!==remote.revision&&JSON.stringify(remote.collection)!==JSON.stringify(owned))throw Error('Collections différentes : exportez les deux sauvegardes avant résolution. Aucun écrasement effectué.');
const snapshot=JSON.stringify(owned);const result=await LivingDexTCGSync.push(client,uid,collection,JSON.parse(snapshot),remote?.revision??null);
if(result.conflict)throw Error('Conflit détecté : aucune donnée écrasée');
localStorage.setItem(revisionKey,result.revision);if(JSON.stringify(owned)===snapshot)localStorage.removeItem(dirtyKey);else queueSync();backupNotice.textContent='Sauvegarde en ligne réussie.';
}
}catch(e){backupNotice.textContent=e.message;}finally{cloudBusy=false;cloudSave.disabled=cloudLoad.disabled=false;}
}
cloudSave.onclick=()=>cloudAction(false);cloudLoad.onclick=()=>cloudAction(true);
const compare=make('button','Comparer les sauvegardes');backupBar.append(compare);
compare.onclick=async()=>{
if(cloudBusy)return;cloudBusy=true;compare.disabled=true;
try{
const client=globalThis.LivingDexCloudClient;if(!client)throw Error('Service indisponible');
const {data,error}=await client.auth.getUser();if(error||!data?.user)throw Error('Connexion requise');
const uid=data.user.id,remote=await LivingDexTCGSync.pull(client,uid,collection);
if(!remote||!validCollection(remote.collection)||storageError)throw Error('Comparaison indisponible');
const snapshot=JSON.stringify(owned),local=JSON.parse(snapshot),keys=new Set([...Object.keys(local),...Object.keys(remote.collection)]);
let onlyLocal=0,onlyRemote=0,different=0;for(const k of keys){const a=local[k]||0,b=remote.collection[k]||0;if(a&&!b)onlyLocal++;else if(b&&!a)onlyRemote++;else if(a!==b)different++;}
const panel=make('section');panel.append(make('p','Uniquement local : '+onlyLocal+' · Uniquement distant : '+onlyRemote+' · Quantités différentes : '+different));
const download=make('button','Exporter la sauvegarde distante');download.onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,module:moduleName,collection:remote.collection},null,2)],{type:'application/json'}));const a=make('a');a.href=url;a.download='livingdex-'+moduleName+'-cloud.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
const keep=make('button','Conserver la version locale sur le cloud'),cancel=make('button','Fermer la comparaison');
cancel.onclick=()=>panel.remove();keep.onclick=async()=>{
if(cloudBusy)return;if(JSON.stringify(owned)!==snapshot){backupNotice.textContent='Collection modifiée : recommencez la comparaison.';panel.remove();return;}
if(!confirm('Remplacer la sauvegarde distante par la version locale ? Exportez la version distante avant de continuer.'))return;
cloudBusy=true;keep.disabled=true;try{const {data}=await client.auth.getUser();if(data?.user?.id!==uid)throw Error('Compte modifié');const result=await LivingDexTCGSync.push(client,uid,collection,local,remote.revision);if(result.conflict)throw Error('Nouvelle modification distante : recommencez la comparaison');localStorage.setItem(storageKey+'.cloudRevision.'+uid,result.revision);if(JSON.stringify(owned)===snapshot)localStorage.removeItem(dirtyKey);else queueSync();backupNotice.textContent='Version locale sauvegardée.';panel.remove();}catch(e){backupNotice.textContent=e.message;}finally{cloudBusy=false;keep.disabled=false;}
};
panel.append(download,keep,cancel);backupBar.append(panel);
}catch(e){backupNotice.textContent=e.message;}finally{cloudBusy=false;compare.disabled=false;}
};


file.onchange=async()=>{try{const f=file.files[0];if(!f)return;if(f.size>20*1024*1024)throw Error('Fichier trop volumineux');const data=JSON.parse(await f.text());if(data.version!==1||data.module!==moduleName||!validCollection(data.collection))throw Error('Sauvegarde incompatible');if(!confirm('Remplacer uniquement la collection '+label+' par cette sauvegarde ?'))return;localStorage.setItem(storageKey,JSON.stringify(data.collection));owned=data.collection;storageError=false;queueSync();detail.hidden=true;render();refreshGlobal();backupNotice.textContent='Collection importée.';}catch(e){backupNotice.textContent='Import refusé : '+e.message;}finally{file.value='';}};
const key=c=>JSON.stringify([lang.value,set.value,c.id]);
const quantity=c=>owned[key(c)]||0;
const filter=make('select');for(const [v,n] of [['all','Toutes les cartes'],['owned','Obtenues'],['missing','Non obtenues']])filter.add(new Option(n,v));dialog.insertBefore(filter,status);filter.onchange=()=>render();
const globalSummary=make('p');dialog.insertBefore(globalSummary,status);let statsToken=0;
async function refreshGlobal(){const t=++statsToken;if(storageError){globalSummary.textContent='Collection globale : sauvegarde inaccessible';return;}globalSummary.textContent='Calcul de la collection globale…';try{const d=await LivingDexTCGCatalog.collectionStats(collection,lang.value,owned);if(t!==statsToken)return;globalSummary.textContent='Collection '+label+' ('+lang.options[lang.selectedIndex].text+') : '+d.obtained+' / '+d.total+' cartes référencées · '+d.missing+' manquantes · '+d.copies+' exemplaires · '+d.sets+' extensions · '+(d.total?Math.round(d.obtained/d.total*100):0)+' %';}catch(e){if(t===statsToken)globalSummary.textContent='Statistiques globales indisponibles : '+e.message;}}
const summary=make('p');summary.setAttribute('aria-live','polite');dialog.insertBefore(summary,status);
const clearSearch=make('button','Effacer la recherche');clearSearch.onclick=()=>{search.value='';render();};dialog.insertBefore(clearSearch,status);
const normalize=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const detail=make('section');detail.hidden=true;dialog.insertBefore(detail,grid);
function showDetail(c){detail.replaceChildren();detail.hidden=false;const back=make('button','Fermer la fiche');back.onclick=()=>{detail.hidden=true;};detail.append(back,make('h3',c.name),make('p','Numéro : '+c.localId),make('p','Langue : '+lang.options[lang.selectedIndex].text));if(c.variant==='jumbo')detail.append(make('p','Format Jumbo · '+c.baseSet+' · '+c.localId));if(!c.image)detail.append(make('p','Illustration non disponible'));if(c.image){const img=make('img');img.src=c.image;img.alt=c.name;img.style.cssText='max-width:220px;width:100%';detail.append(img);}
const label=make('label','Quantité possédée '),input=make('input');input.type='number';input.min='0';input.max='999999';input.step='1';input.value=String(quantity(c));label.append(input);const save=make('button','Enregistrer'),notice=make('p');save.disabled=storageError||unverified;if(unverified)notice.textContent='Disponibilité numérique non confirmée : saisie désactivée.'; if(storageError)notice.textContent='Sauvegarde inaccessible ou invalide : modification bloquée.';
const detailKey=key(c);save.onclick=()=>{if(detailKey!==key(c)||unverified||storageError){notice.textContent='Fiche obsolète ou sauvegarde indisponible';return;}const n=Number(input.value);if(input.value===''||!Number.isSafeInteger(n)||n<0||n>999999){notice.textContent='Quantité invalide';return;}const next={...owned};if(n)next[detailKey]=n;else delete next[detailKey];try{localStorage.setItem(storageKey,JSON.stringify(next));owned=next;queueSync();notice.textContent='Enregistré';render();refreshGlobal();}catch{notice.textContent='Échec de la sauvegarde';}};detail.append(label,save,notice);detail.scrollIntoView({block:'nearest'});}

function renderCandidates(q){candidateSection.replaceChildren();if(!candidates.length)return;candidateSection.append(make('h3','Variantes supplémentaires à vérifier ('+candidates.length+')'),make('p','Non incluses dans les compteurs ni dans la collection principale.'));for(const c of candidates.filter(c=>normalize(c.name).includes(q)||normalize(c.localId).includes(q))){const item=make('p',String(c.name||c.id)+' · '+String(c.localId||c.id));candidateSection.append(item);}}
function render(){const q=normalize(search.value.trim());const found=cards.filter(c=>(normalize(c.name).includes(q)||normalize(c.localId).includes(q))&&(filter.value==='all'||(filter.value==='owned'?quantity(c)>0:quantity(c)===0)));const obtained=cards.filter(c=>quantity(c)>0).length;const total=cards.reduce((n,c)=>n+quantity(c),0);summary.textContent=unverified?'Catalogue indicatif — exclu des statistiques Live':obtained+' / '+cards.length+' cartes différentes obtenues · '+(cards.length-obtained)+' manquantes · '+total+' exemplaires · '+(cards.length?Math.round(obtained/cards.length*100):0)+' %';grid.replaceChildren();renderCandidates(q);status.textContent=(partial?'Catalogue partiel — exhaustivité non confirmée · ':'')+(unverified?'Disponibilité non confirmée · ':'')+found.length+' / '+cards.length+' cartes référencées · '+cards.filter(c=>quantity(c)>0).length+' obtenues';for(const c of found){const tile=make('button');tile.type='button';tile.className='secondary';tile.onclick=()=>showDetail(c);if(c.image){const img=make('img');img.src=c.image;img.alt=c.name;img.loading='lazy';img.style.width='100%';img.onerror=()=>img.remove();tile.append(img);}if(c.variant==='jumbo')tile.append(make('p','Jumbo · '+c.baseSet));if(!c.image)tile.append(make('p','Illustration indisponible'));tile.append(make('strong',c.name),make('p',String(c.localId)),make('p',unverified?'À vérifier':quantity(c)>0?'Obtenu × '+quantity(c):'Non obtenu'));grid.append(tile);}}
async function loadCards(){const t=++token;partial=false;detail.hidden=true;summary.textContent='';cards=[];candidates=[];candidateSection.replaceChildren();grid.replaceChildren();status.textContent='Chargement…';if(!set.value){status.textContent=live?'Aucune extension Live vérifiée pour cette langue. Le catalogue physique ne sera pas utilisé comme substitut.':'Aucune extension';return;}try{const d=await LivingDexTCGCatalog.cards(set.value,lang.value,collection,live);if(t!==token)return;unverified=live&&d.liveEligibility!=='verified';partial=d.status==='partial-reviewed-scope';cards=d.cards;candidates=d.candidates||[];render();}catch(e){if(t===token)status.textContent='Chargement impossible : '+e.message;}}
async function loadSets(){refreshGlobal();const t=++token;detail.hidden=true;summary.textContent='';set.replaceChildren();grid.replaceChildren();cards=[];candidates=[];candidateSection.replaceChildren();status.textContent='Chargement…';try{const [list,cat]=await Promise.all([LivingDexTCGCatalog.sets(collection,lang.value,live),fetch('data/tcg-sets.json').then(r=>{if(!r.ok)throw Error('Catalogue');return r.json()})]);if(t!==token)return;const names=new Map(cat.sets.map(s=>[s.id,s.localized[lang.value]?.name]));for(const s of list.filter(s=>s.localized))set.add(new Option((names.get(s.id)||s.id)+(live&&s.liveEligibility!=='verified'?' — à vérifier':''),s.id));await loadCards();}catch(e){if(t===token)status.textContent='Chargement impossible : '+e.message;}}
button.onclick=()=>{dialog.showModal();loadSets();if(auto.checked&&localStorage.getItem(dirtyKey))queueSync();};lang.onchange=loadSets;set.onchange=loadCards;search.oninput=render;
}
mount('physical');
mount('live');
})();
