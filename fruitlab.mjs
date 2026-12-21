// Node 22 : node --experimental-strip-types tests/fruitlab.mjs
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {styles,worlds,formats,hooks,endings,rewatch,weights,clips,score,timing,ratio,defaults} from '../src/app/catalog.ts';
assert.deepEqual([styles,worlds,formats,hooks,endings,rewatch].map(x=>x.length),[40,37,15,15,8,6]);
assert.equal(ratio('12','10'),'120.0 %');assert.equal(ratio('0','0'),'—');assert.equal(ratio('','10'),'—');assert.equal(ratio('0','100'),'0.0 %');assert.equal(score(weights),'100 / 100 · Très solide');
assert.deepEqual(timing(clips(78).map(seconds=>({seconds})),.3),{raw:78,final:75});
for(let n=8;n<=180;n++)assert.equal(clips(n).reduce((a,b)=>a+b,0),n);
const url='http://localhost:3000/api/';const headers={'x-fruit':'studio','Content-Type':'application/json'};
async function story(config,plot){const r=await fetch(url+'story',{method:'POST',headers,body:JSON.stringify({config,plot,count:10})});assert(r.ok);return r.json()}
for(const extra of [{style:10,count:3},{style:18,camera:styles[34],world:worlds[12]},{format:formats[12],seconds:30}]){const cfg={...defaults,...extra};const plots=await story(cfg);assert.equal(new Set(plots.map(p=>p.pitch)).size,10);const pack=await story(cfg,plots[0]);assert.equal(pack.hooks.length,3);assert.equal(pack.actors.length,cfg.count);assert.equal(timing(pack.scenes,0).raw,cfg.seconds);if(cfg.style===18){assert.equal(pack.plot.world,'Villa des célibataires');assert.match(pack.actors[0].look,/Chat/)}if(cfg.seconds===30)assert(pack.scenes.every(s=>!s.line));}
console.log('Catalogues, score, durées, ratios, variantes locales OK');
const init=async()=> (await fetch(url+'studio')).headers.get('set-cookie').split(';')[0];const a=await init(),b=await init();assert.notEqual(a,b);
const save=cookie=>fetch(url+'studio',{method:'POST',headers:{...headers,cookie},body:JSON.stringify({data:{projects:[],user:'Test isolé'},revision:0})});assert.equal((await save(a)).status,200);assert.equal((await save(a)).status,409);
const get=async cookie=>(await fetch(url+'studio',{headers:{cookie}})).json();assert.equal((await get(a)).data.user,'Test isolé');assert.equal((await get(b)).data.user,undefined);
const file=await fetch(url+'studio',{method:'POST',headers:{...headers,'Content-Type':'image/webp',cookie:a},body:await readFile('public/s0.webp')});assert(file.ok);const {url:asset}=await file.json();for(const cookie of [a,b])assert.equal((await fetch('http://localhost:3000'+asset,{headers:{cookie}})).status,cookie===a?200:404);assert.equal((await fetch(url+'writer',{method:'POST',headers:{...headers,cookie:b}})).status,403);console.log('Révisions, sessions, média et IA non autorisée OK');
