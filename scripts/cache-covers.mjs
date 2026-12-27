import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const data=await readFile(new URL('../src/data/hotelsData.ts',import.meta.url),'utf8');
const urls=[...new Set(Array.from(data.matchAll(/\bimages:\s*\[\s*['"](https:\/\/(?:i\.postimg\.cc|images\.unsplash\.com)\/[^'"]+)['"]/g),m=>m[1]))];
const photos=new URL('../public/photos/',import.meta.url),generated=new URL('../src/generated/',import.meta.url);
await mkdir(photos,{recursive:true});await mkdir(generated,{recursive:true});
const manifest={};const hero=new Set();for(const id of ['eco-towers','hot-beach-resorts','sauipe-brisa-grand-premium']){const start=data.indexOf("id: '"+id+"'");if(start<0)continue;const m=data.slice(start).match(/\bimages:\s*\[\s*['"](https:\/\/(?:i\.postimg\.cc|images\.unsplash\.com)\/[^'"]+)['"]/);if(m)hero.add(m[1]);}
const previews=new Set();for(const id of ["hot-beach-resorts","sauipe-brisa-grand-premium","wam-buzios-beach-resort","wam-ondas-praia-resort","salinas-maceio","japaratinga-lounge","salinas-maragogi"]){const start=data.indexOf("id: '"+id+"'");if(start<0)continue;const block=data.slice(start).match(/\bimages:\s*\[([^\]]*)\]/);if(block){for(const m of Array.from(block[1].matchAll(/['"](https:\/\/(?:i\.postimg\.cc|images\.unsplash\.com)\/[^'"]+)['"]/g)).slice(0,5))previews.add(m[1]);}}
const ordered=[...new Set([...hero,...urls,...previews])];let direct=0,cdn=0,failed=0;const errors={};
function record(e){const k=String(e?.cause?.code||e?.message||e).slice(0,140);errors[k]=(errors[k]||0)+1;}
async function readImage(url,ms,maxBytes){const res=await fetch(url,{signal:AbortSignal.timeout(ms),headers:{Accept:'image/webp,image/jpeg,image/png,image/*','User-Agent':'KaliAlvesDestinos/1.0'}});if(!res.ok)throw new Error('HTTP '+res.status);if(!/^image\//i.test(res.headers.get('content-type')||''))throw new Error('not image');if(Number(res.headers.get('content-length'))>maxBytes)throw new Error('large image');const chunks=[];let size=0;for await(const chunk of res.body){size+=chunk.length;if(size>maxBytes)throw new Error('large image');chunks.push(chunk);}return {buffer:Buffer.concat(chunks),type:res.headers.get('content-type')};}
async function save(src,w,buffer,actualWidth=w){if(buffer.length>600000||buffer.length<100)return false;const name=createHash('sha256').update(buffer).digest('hex').slice(0,24)+'.webp';await writeFile(new URL(name,photos),buffer);(manifest[src]??=[]).push({w:actualWidth,path:'/photos/'+name});return true;}
let sharp=null,probe=null;
if(ordered.length){try{probe=await readImage(ordered[0],5000,12*1024*1024);console.log('[Kali Alves] original image origin reachable.');const toolsDir=new URL('../.photo-tools/',import.meta.url);await mkdir(toolsDir,{recursive:true});const install=spawnSync('npm',['install','--prefix',fileURLToPath(toolsDir),'--no-save','--package-lock=false','--no-audit','--no-fund','--ignore-scripts','sharp@0.35.6'],{stdio:'inherit',timeout:40000});if(install.status===0){const require=createRequire(new URL('package.json',toolsDir));sharp=require('sharp');sharp.concurrency(1);}}catch(e){record(e);console.log('[Kali Alves] direct image processing not available: '+String(e?.cause?.code||e?.message||e));}}
let index=0;const stop=Date.now()+60000;
async function worker(){while(index<ordered.length&&Date.now()<stop){const src=ordered[index++];const widths=hero.has(src)?[640,1280,1600]:[640];let original=null;if(sharp){try{original=(src===ordered[0]&&probe?probe:await readImage(src,Math.min(5500,Math.max(150,stop-Date.now())),12*1024*1024)).buffer;}catch(e){record(e);}}
for(const w of widths){if(Date.now()>=stop)break;try{if(original&&sharp){const out=await sharp(original,{limitInputPixels:50000000}).autoOrient().resize({width:w,withoutEnlargement:true}).webp({quality:76,effort:3}).toBuffer({resolveWithObject:true});if(await save(src,w,out.data,out.info.width)){direct++;continue;}}}catch(e){record(e);}
try{const result=await readImage('https://wsrv.nl/?url='+encodeURIComponent(src)+'&w='+w+'&we&output=webp&q=76&maxage=7d',Math.min(5500,Math.max(150,stop-Date.now())),600000);if(!result.type.includes('image/webp'))throw new Error('CDN not WebP');if(await save(src,w,result.buffer)){cdn++;continue;}}catch(e){record(e);}failed++;}}}
await Promise.all(Array.from({length:6},worker));for(const entries of Object.values(manifest)){entries.sort((a,b)=>a.w-b.w);}
await writeFile(new URL('photoManifest.json',generated),JSON.stringify(manifest));
console.log('[Kali Alves] local covers: '+(direct+cdn)+' (direct WebP '+direct+', CDN '+cdn+'); unsuccessful '+failed+'; diagnostics '+JSON.stringify(errors));
