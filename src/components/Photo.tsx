import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import manifest from '../generated/photoManifest.json';
type Props=Omit<ImgHTMLAttributes<HTMLImageElement>,'src'|'srcSet'|'loading'|'fetchPriority'>&{src:string;priority?:boolean;eager?:boolean;direct?:boolean;onReady?:()=>void;maxWidth?:number;sizes?:string};
const widths=[160,320,480,640,768,960,1200,1600,1920];
const localPhotos=manifest as Record<string,{w:number;path:string}[]>;
let failedCdn=0;
function optimized(src:string,width:number){return 'https://wsrv.nl/?url='+encodeURIComponent(src)+'&w='+width+'&we&output=webp&q=76&maxage=7d'}
function Picture({src,priority=false,eager=false,direct=false,onReady,maxWidth=960,sizes='100vw',className='',alt='',...props}:Props){
 const [status,setStatus]=useState<'local'|'optimized'|'original'|'unavailable'>('local');
 const [loaded,setLoaded]=useState(false);
 const remote=/^https:\/\/(i\.postimg\.cc|images\.unsplash\.com)\//i.test(src||'');
 const available=(localPhotos[src]||[]).filter(x=>x.w<=maxWidth);
 const useLocal=status==='local'&&remote&&maxWidth>=480&&maxWidth<=1600&&available.length>0;
 const useOptimized=!direct&&remote&&(status==='optimized'||(status==='local'&&!useLocal&&failedCdn<3));
 useEffect(()=>{if(!(priority||eager)||!useOptimized||loaded)return;const timeout=window.setTimeout(()=>{setStatus('original');},5000);return()=>window.clearTimeout(timeout);},[priority,eager,useOptimized,loaded]);
 const candidates=Array.from(new Set([...widths.filter(w=>w<=maxWidth),maxWidth]));
 const url=!src||status==='unavailable'?'/photo-unavailable.svg':useLocal?available[available.length-1].path:useOptimized?optimized(src,maxWidth):src;
 const srcSet=useLocal?available.map(x=>x.path+' '+x.w+'w').join(', '):useOptimized?candidates.map(w=>optimized(src,w)+' '+w+'w').join(', '):undefined;
 return <img {...props} alt={alt} src={url} srcSet={srcSet} sizes={srcSet?sizes:undefined} loading={priority||eager?'eager':'lazy'} fetchPriority={priority?'high':eager?'low':'auto'} decoding="async" referrerPolicy="no-referrer" className={className+' ka-photo '+(loaded?'ka-photo-ready':'ka-photo-pending')} onLoad={()=>{if(useOptimized)failedCdn=0;setLoaded(true);if(status!=='unavailable'&&src)onReady?.()}} onError={()=>{if(status==='unavailable')return;setLoaded(false);if(useOptimized)failedCdn++;setStatus(useLocal?(direct||failedCdn>=3?'original':'optimized'):useOptimized?'original':'unavailable')}}/>;
}
export default function Photo(props:Props){return <Picture key={props.src} {...props}/>}
