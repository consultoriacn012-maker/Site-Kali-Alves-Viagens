import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Photo from './Photo';
type Props={city:string;state:string;count:number;images:string[];onExplore:()=>void};
export default function DestinationTile({city,state,count,images,onExplore}:Props){
 const [hover,setHover]=useState(false),[prepared,setPrepared]=useState(false),[active,setActive]=useState(0);
 const ready=useRef(new Set<number>([0]));
 const reduced=useRef(false);
 useEffect(()=>{const mq=window.matchMedia('(prefers-reduced-motion: reduce)');const update=()=>{reduced.current=mq.matches;if(mq.matches){setHover(false);setActive(0);}};update();mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update)},[]);
 useEffect(()=>{if(!hover||images.length<2)return;const timer=window.setInterval(()=>{setActive(current=>{for(let step=1;step<images.length;step++){const i=(current+step)%images.length;if(ready.current.has(i))return i;}return current;})},850);return()=>window.clearInterval(timer)},[hover,images.length]);
 const leave=()=>{setHover(false);setActive(0);};
 return <button type="button" onClick={onExplore} className={'ka-destination-tile ka-preview-tile '+(hover?'is-previewing':'')} onPointerEnter={e=>{if(e.pointerType!=='mouse'||reduced.current||images.length<2)return;setPrepared(true);setHover(true)}} onPointerLeave={leave} onBlur={leave} aria-label={'Explorar '+city+', '+count+' hospedagens'}>
   <span className="ka-preview-photos" aria-hidden="true">{images.map((src,i)=>(i===0||prepared)&&<span key={src} className={'ka-preview-frame '+(active===i?'is-current':'')+(i===0?' is-cover':'')}><Photo src={src} alt="" eager={i>0&&prepared} onReady={()=>ready.current.add(i)} sizes="(max-width:700px) 76vw, (max-width:1050px) 33vw, 26vw" maxWidth={768}/></span>)}</span>
   <span className="ka-destination-gradient"/>
   <span className="ka-destination-label"><span>{state} · Brasil</span><strong>{city}</strong><small>{count} {count===1?'hospedagem':'hospedagens'}</small></span>
   <span className="ka-destination-action"><ArrowUpRight size={21}/></span>
 </button>;
}
