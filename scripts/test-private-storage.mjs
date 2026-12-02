// Read-only HTTP authorization probe. Requires a synthetic object uploaded by an administrator.
const { SUPABASE_URL, SUPABASE_ANON_KEY, PS_OWNER_TOKEN, PS_OTHER_TOKEN, PS_PROBE_PATH } = process.env;
if (![SUPABASE_URL,SUPABASE_ANON_KEY,PS_OWNER_TOKEN,PS_OTHER_TOKEN,PS_PROBE_PATH].every(Boolean)) throw Error('Missing probe environment variables');
const base = new URL(SUPABASE_URL);
if (base.protocol !== 'https:' || !base.hostname.endsWith('.supabase.co')) throw Error('Expected HTTPS Supabase project');
if (!/^[0-9a-f-]{36}\/probe-[a-z0-9-]+\.png$/i.test(PS_PROBE_PATH)) throw Error('Synthetic probe path required');
if (PS_OWNER_TOKEN === PS_OTHER_TOKEN) throw Error('Distinct user tokens required');
for (const bucket of ['pokespheria-originals','pokespheria-optimized']) {
 const path = PS_PROBE_PATH.split('/').map(encodeURIComponent).join('/');
 const url = new URL('/storage/v1/object/authenticated/'+bucket+'/'+path,base);
 for (const [label,token,allowed] of [['owner',PS_OWNER_TOKEN,true],['other',PS_OTHER_TOKEN,false],['anon',null,false]]) {
  const headers = {apikey:SUPABASE_ANON_KEY};
  if(token) headers.Authorization='Bearer '+token;
  const response=await fetch(url,{headers,redirect:'error',signal:AbortSignal.timeout(15000)});
  if(allowed ? !response.ok : ![400,401,403,404].includes(response.status)) throw Error(bucket+' '+label+' unexpected HTTP '+response.status);
  if(response.body) await response.body.cancel();
  console.log(bucket+' '+label+' HTTP '+response.status);
 }
 const publicResponse=await fetch(new URL('/storage/v1/object/public/'+bucket+'/'+path,base),{redirect:'error',signal:AbortSignal.timeout(15000)});
 if(![400,401,403,404].includes(publicResponse.status)) throw Error(bucket+' public endpoint unexpected HTTP '+publicResponse.status);
 if(publicResponse.body) await publicResponse.body.cancel();
 console.log(bucket+' public endpoint HTTP '+publicResponse.status);
}
