const fs=require('node:fs/promises');
const index=require('../data/tcg-cards/index.json');
const french=require('../data/tcg-french-image-overlay.json');
async function check(url){for(let i=0;i<2;i++){try{const r=await fetch(url,{headers:{Range:'bytes=0-31'},signal:AbortSignal.timeout(10000),redirect:'error'});const type=r.headers.get('content-type')||'';await r.body?.cancel();if(r.ok&&type.startsWith('image/'))return 'available';if([404,410].includes(r.status))return 'missing';}catch{}}return 'unverified';}
(async()=>{
const languages={},probes=[],excluded=[];
for(const s of index.sets){
const d=JSON.parse(await fs.readFile(s.path,'utf8'));
if(/^(?:[AB][0-9]|P-)/.test(s.id)){excluded.push(s.id);continue;}
for(const [lang,v] of Object.entries(d.languages)){
if(['en','fr'].includes(lang)||! /^[a-z]{2}$/.test(lang))continue;
const stats=languages[lang]??={missing:0,probes:0,available:0,unverified:0,notFound:0,sets:{}};
for(const c of v.cards.filter(c=>!c.image)){
stats.missing++;
const urls=new Set();
for(const [source,other] of Object.entries(d.languages)){
if(source===lang)continue;
const matches=other.cards.filter(x=>x.localId===c.localId);
if(matches.length!==1||!matches[0].image)continue;
try{const u=new URL(matches[0].image);if(u.protocol!=='https:'||u.hostname!=='assets.tcgdex.net'||!u.pathname.startsWith('/'+source+'/'))continue;
u.pathname=u.pathname.replace(/^\/[a-z]{2}\//,'/'+lang+'/').replace(/\/$/,'').replace(/\/(?:low|high)\.(?:webp|png|jpg)$/,'')+'/low.webp';urls.add(u.href);}catch{}
}
if(urls.size!==1)continue;
stats.probes++;probes.push({lang,set:s.id,id:c.id,url:[...urls][0]});
}
}
}
for(let i=0;i<probes.length;i+=12)await Promise.all(probes.slice(i,i+12).map(async p=>{const t=languages[p.lang],status=await check(p.url);if(status==='available'){t.available++;(t.sets[p.set]??={})[p.id]={url:p.url,language:p.lang,source:'TCGdex',status:'http-verified-candidate'};}else if(status==='missing')t.notFound++;else t.unverified++;}));
const summary=Object.fromEntries(Object.entries(languages).map(([k,{sets,...v}])=>[k,v]));
await fs.writeFile('data/tcg-multilingual-image-overlay.json',JSON.stringify({version:1,status:'http-verified-candidates',languages:{fr:{available:french.count,sets:french.sets},...languages},excluded},null,2)+'\n');console.log(JSON.stringify(summary));console.log('Excluded probable Pocket sets:',excluded.length);
})().catch(e=>{console.error(e);process.exitCode=1});
