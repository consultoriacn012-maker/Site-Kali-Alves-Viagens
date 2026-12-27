import { useEffect, useRef, useState } from 'react';
import Photo from './Photo';

const FIRST_HOLD_MS=2400;
const PHOTO_HOLD_MS=4500;

type Props={images:string[];alt?:string;selected?:number;hovered?:boolean;priority?:boolean;sizes?:string;maxWidth?:number;onDisplayedChange?:(index:number)=>void};

// A stable stack of decoded photographs. Keep the current photo visible until
// another is ready; no remote-CDN wait is introduced for the hover sequence.
export default function HoverGallery({images,alt='',selected=0,hovered,priority=false,sizes='100vw',maxWidth=960,onDisplayedChange}:Props){
 const [internalHover,setInternalHover]=useState(false);
 const hover=hovered??internalHover;
 const base=images[selected]?selected:0;
 const [preview,setPreview]=useState(base);
 const [prepared,setPrepared]=useState(false);
 const [version,bump]=useState(0);
 const ready=useRef(new Set<string>());
 const advanced=useRef(false);
 const frameIndices=Array.from(new Set([base,...Array.from({length:Math.min(5,images.length)},(_,i)=>(base+i)%images.length)])).filter(i=>!!images[i]);
 const candidateKey=frameIndices.map(i=>images[i]).join('|');
 const displayed=hover&&frameIndices.includes(preview)&&ready.current.has(images[preview])?preview:base;
 useEffect(()=>{setPreview(base);advanced.current=false;if(hover)setPrepared(true)},[hover,base,candidateKey]);
 useEffect(()=>{
   if(!hover||frameIndices.length<2)return;
   const position=frameIndices.indexOf(displayed);
   let next=displayed;
   for(let step=1;step<frameIndices.length;step++){const i=frameIndices[(position+step)%frameIndices.length];if(ready.current.has(images[i])){next=i;break;}}
   if(next===displayed)return;
   const timer=window.setTimeout(()=>{advanced.current=true;setPreview(next)},advanced.current?PHOTO_HOLD_MS:FIRST_HOLD_MS);
   return()=>window.clearTimeout(timer);
 },[hover,base,displayed,version,candidateKey]);
 useEffect(()=>{onDisplayedChange?.(displayed)},[displayed,onDisplayedChange]);
 function mark(src:string){if(!ready.current.has(src)){ready.current.add(src);bump(n=>n+1)}}
 return <span className={'ka-hover-gallery '+(hover?'is-hovered':'')+(hovered!==undefined?' is-controlled':'')} onMouseEnter={()=>setInternalHover(true)} onMouseLeave={()=>setInternalHover(false)} data-preview-index={displayed} aria-hidden={alt?'false':'true'}>
 {frameIndices.filter(i=>i===base||prepared||hover).map(i=><span key={images[i]+'-'+i} className={'ka-hover-frame '+(i===displayed?'is-visible':'')+(i===base?' is-base':'')} aria-hidden={i!==displayed}>
   <Photo src={images[i]} alt={i===displayed?alt:''} priority={priority&&i===base} eager={i!==base&&(hover||prepared)} direct onReady={()=>mark(images[i])} sizes={sizes} maxWidth={maxWidth}/>
 </span>)}
 </span>;
}
