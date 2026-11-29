const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync('index.html','utf8');
test('inline classic scripts parse',()=>{for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(/\bsrc\s*=|type\s*=\s*["'](?:module|application\/json)/i.test(m[1]))continue;new vm.Script(m[2])}});
test('species index has stable IDs and French English German names',()=>{const d=JSON.parse(fs.readFileSync('data/species-names.json'));assert.equal(Object.keys(d).length,1025);for(let i=1;i<=1025;i++){assert.ok(d[i]?.fr);assert.ok(d[i]?.en)}assert.equal(d[6].fr,'Dracaufeu');assert.equal(d[6].en,'Charizard');assert.equal(d[6].de,'Glurak')});
test('physical translation rows have equal lengths',()=>{const d=JSON.parse(html.match(/const physicalTranslations=(\{[^\n]+\});/)[1]);assert.equal(Object.keys(d).length,10);for(const row of Object.values(d))assert.equal(row.split('|').length,d.fr.split('|').length)});
