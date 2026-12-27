import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import HoverGallery from './HoverGallery';
type Props={city:string;state:string;count:number;images:string[];onExplore:()=>void};
export default function DestinationTile({city,state,count,images,onExplore}:Props){
 const [hover,setHover]=useState(false);
 return <button type="button" onClick={onExplore} className={'ka-destination-tile ka-preview-tile '+(hover?'is-previewing':'')} onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} aria-label={'Explorar '+city+', '+count+' hospedagens'}>
   <HoverGallery images={images} hovered={hover} sizes="(max-width:700px) 76vw, (max-width:1050px) 33vw, 26vw" maxWidth={768}/>
   <span className="ka-destination-gradient"/>
   <span className="ka-destination-label"><span>{state} · Brasil</span><strong>{city}</strong><small>{count} {count===1?'hospedagem':'hospedagens'}</small></span>
   <span className="ka-destination-action"><ArrowUpRight size={21}/></span>
 </button>;
}
