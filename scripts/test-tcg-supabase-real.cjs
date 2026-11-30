const {createClient}=require('@supabase/supabase-js');
const assert=require('node:assert/strict');
require('../tcg-sync.js');
const sync=globalThis.LivingDexTCGSync;
(async()=>{
const env=process.env;
for(const k of ['TCG_TEST_URL','TCG_TEST_ANON_KEY','TCG_TEST_EMAIL_A','TCG_TEST_PASSWORD_A','TCG_TEST_EMAIL_B','TCG_TEST_PASSWORD_B'])if(!env[k])throw Error('Missing secret: '+k);
const client=()=>createClient(env.TCG_TEST_URL,env.TCG_TEST_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const a=client(),b=client(),second=client();
async function login(c,s){const {data,error}=await c.auth.signInWithPassword({email:env['TCG_TEST_EMAIL_'+s],password:env['TCG_TEST_PASSWORD_'+s]});if(error)throw Error('Test login failed: '+s);return data.user.id;}
const uid=await login(a,'A'),other=await login(b,'B');assert.notEqual(uid,other);assert.equal(await login(second,'A'),uid);
const marker=JSON.stringify(['fr','__integration_test__','__integration_test__']);
const initial=await sync.pull(a,uid,'physical');
if(initial&&Object.keys(initial.collection).some(k=>k!==marker))throw Error('Refusing to modify a non-test collection');
const first=await sync.push(a,uid,'physical',{[marker]:1},initial?.revision??null);assert.equal(first.conflict,false);
assert.deepEqual((await sync.pull(second,uid,'physical')).collection,{[marker]:1});
assert.equal(await sync.pull(b,uid,'physical'),null);
const denied=await sync.push(b,uid,'physical',{[marker]:9},first.revision);assert.equal(denied.conflict,true);
const next=await sync.push(second,uid,'physical',{[marker]:2},first.revision);assert.equal(next.conflict,false);
assert.equal((await sync.push(a,uid,'physical',{[marker]:3},first.revision)).conflict,true);
assert.deepEqual((await sync.pull(a,uid,'physical')).collection,{[marker]:2});
const live=await sync.pull(a,uid,'live');assert.ok(!live||!(marker in live.collection));
const clean=await sync.push(a,uid,'physical',{},next.revision);assert.equal(clean.conflict,false);
console.log('Real Supabase: save, second session restore, RLS isolation, stale revision rejection and cleanup passed');
})().catch(e=>{console.error(e.message||'Integration failed');process.exitCode=1});
