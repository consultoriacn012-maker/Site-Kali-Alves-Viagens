import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const data=await readFile(new URL('../src/data/hotelsData.ts',import.meta.url),'utf8');
const urls=[...new Set(Array.from(data.matchAll(/\bimages:\s*\[\s*['"](https:\/\/(?:i\.postimg\.cc|images\.unsplash\.com)\/[^'"]+)['"]/g),m=>m[1]))];
const photos=new URL('../public/photos/',import.meta.url),generated=new URL('../src/generated/',import.meta.url);
await mkdir(photos,{recursive:true});await mkdir(generated,{recursive:true});
const manifest={};const jobs=urls.map(src=>({src,w:640}));
const heroIds=['eco-towers','hot-beach-resorts','sauipe-brisa-grand-premium'];
for(const id of heroIds){const block=data.slice(data.indexOf("id: '"+id+"'"));const m=block.match(/\bimages:\s*\[\s*['"](https:\/\/(?:i\.postimg\.cc|images\.unsplash\.com)\/[^'"]+)['"]/);if(m)jobs.unshift({src:m[1],w:1280});}
let index=0,success=0;
const stop=Date.now()+26000;
async function worker(){while(index<jobs.length&&Date.now()<stop){const {src,w}=jobs[index++];try{const response=await fetch('https://wsrv.nl/?url='+encodeURIComponent(src)+'&w='+w+'&we&output=webp&q=76&maxage=7d',{signal:AbortSignal.timeout(Math.min(6500,Math.max(100,stop-Date.now())))});if(!response.ok||!response.headers.get('content-type')?.includes('image/webp'))continue;const buffer=Buffer.from(await response.arrayBuffer());if(buffer.length>600000||buffer.length<100)continue;const name=createHash('sha256').update(src+'|'+w+'|76').digest('hex').slice(0,24)+'.webp';await writeFile(new URL(name,photos),buffer);(manifest[src]??=[]).push({w,path:'/photos/'+name});success++;}catch{} }}
await Promise.all(Array.from({length:8},worker));for(const entries of Object.values(manifest))entries.sort((a,b)=>a.w-b.w);
await writeFile(new URL('photoManifest.json',generated),JSON.stringify(manifest));
console.log('[Kali Alves] optimized local covers: '+success+'/'+jobs.length+'; missing variants will use CDN or original URLs.');
