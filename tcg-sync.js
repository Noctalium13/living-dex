(function(root){
'use strict';
async function pull(client,userId,module){
if(!['physical','live'].includes(module))throw Error('Invalid module');
const {data,error}=await client.from('living_dex_tcg').select('collection,revision').eq('user_id',userId).eq('module',module).maybeSingle();
if(error)throw error;return data;
}
async function push(client,userId,module,collection,expectedRevision){
if(!['physical','live'].includes(module))throw Error('Invalid module');
if(!collection||typeof collection!=='object'||Array.isArray(collection))throw Error('Invalid collection');
const revision=crypto.randomUUID();
const table=client.from('living_dex_tcg');
const query=expectedRevision===null?table.insert({user_id:userId,module,collection,revision}):table.update({collection,revision}).eq('user_id',userId).eq('module',module).eq('revision',expectedRevision);
const {data,error}=await query.select('revision').maybeSingle();
if(error){if(error.code==='23505')return {conflict:true};throw error;}
return data?{revision:data.revision,conflict:false}:{conflict:true};
}
root.LivingDexTCGSync=Object.freeze({pull,push});
})(globalThis);
