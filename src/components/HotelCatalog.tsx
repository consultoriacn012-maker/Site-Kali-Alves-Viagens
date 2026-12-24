import { useMemo, useState, useEffect } from 'react';
import { ArrowUpRight, MapPin, Search, SlidersHorizontal, X, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { HOTELS_DATA } from '../data/hotelsData';
import { Hotel } from '../types';
import type { TripPreferences } from './Header';

type Tab = 'todos'|Hotel['category'];
interface HotelCatalogProps { onOpenHotelDetail:(hotel:Hotel)=>void;activeTab:Tab;setActiveTab:(tab:Tab)=>void;destination:string;setDestination:(v:string)=>void;searchTerm:string;setSearchTerm:(v:string)=>void;profile:string;setProfile:(v:string)=>void;trip:TripPreferences|null;onQuote:(h:Hotel)=>void }
export const getHotelLocation=(hotel:{category:string;id:string})=>{
  switch(hotel.category){
    case 'rio-quente':return {city:'Rio Quente',state:'GO'};
    case 'olimpia':return {city:'Olímpia',state:'SP'};
    case 'sauipe':return {city:'Costa do Sauípe',state:'BA'};
    case 'beach-park':return {city:'Aquiraz',state:'CE'};
    case 'amarante':return {city:hotel.id.includes('japaratinga')?'Japaratinga':hotel.id.includes('maragogi')?'Maragogi':'Maceió',state:'AL'};
    default:return {city:'Caldas Novas',state:'GO'};
  }
};
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const quick=[['Todos','todos'],['Parque grátis','Acesso Grátis'],['Piscinas 24h','Piscinas 24h'],['Recreação','Recreação'],['Casais','casal'],['Famílias','família']];
const locations=Array.from(new Set(HOTELS_DATA.map(h=>getHotelLocation(h).city)));
function HotelCard({hotel,onOpen,onQuote}:{hotel:Hotel;onOpen:(h:Hotel)=>void;onQuote:(h:Hotel)=>void}){
 const [photo,setPhoto]=useState(0);const loc=getHotelLocation(hotel);
 const move=(step:number)=>setPhoto((p)=>(p+step+hotel.images.length)%hotel.images.length);
 return <article id={'hotel-card-'+hotel.id} className="ka-hotel-card group">
  <div className="relative aspect-[4/3] overflow-hidden rounded-[1rem] bg-azul/5">
    <button className="w-full h-full block cursor-pointer" onClick={()=>onOpen(hotel)} aria-label={'Ver fotos e detalhes de '+hotel.name}><img src={hotel.images[photo]} alt={hotel.name+' — foto '+(photo+1)} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="w-full h-full object-cover group-hover:scale-[1.025] transition-transform duration-500"/></button>
    <span className="absolute top-3 left-3 bg-white/95 text-azul rounded-full px-3 py-1.5 text-[10px] font-semibold shadow-sm pointer-events-none">{hotel.categoryLabel}</span>
    {hotel.images.length>1&&<><button aria-label="Foto anterior" onClick={()=>move(-1)} className="ka-gallery-arrow left-2"><ChevronLeft size={19}/></button><button aria-label="Próxima foto" onClick={()=>move(1)} className="ka-gallery-arrow right-2"><ChevronRight size={19}/></button></>}
    <span className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-black/60 text-white px-2.5 py-1.5 rounded-full text-xs"><Images size={13}/>{photo+1}/{hotel.images.length}</span>
  </div>
  <div className="px-1 pt-4 flex flex-col flex-1">
    <p className="flex items-center gap-1.5 text-xs font-medium text-turquesa"><MapPin size={14}/>{loc.city} · {loc.state}</p>
    <h3 className="font-sans font-extrabold text-[1.35rem] leading-tight text-azul mt-2">{hotel.name}</h3>
    <p className="text-sm text-azul/70 leading-relaxed mt-2 line-clamp-2">{hotel.tagline}</p>
    <div className="flex flex-wrap gap-1.5 mt-3">{hotel.features.slice(0,3).map((f,i)=><span key={i} className="ka-chip">{f}</span>)}</div>
    <div className="mt-auto pt-5 ka-hotel-actions"><button onClick={()=>onOpen(hotel)} className="ka-hotel-more"><span>Ver hotel e fotos</span><ArrowUpRight size={17}/></button><button onClick={()=>onQuote(hotel)} className="ka-hotel-quote">Solicitar cotação <ArrowUpRight size={17}/></button></div>
  </div>
 </article>
}
export default function HotelCatalog({onOpenHotelDetail,activeTab,setActiveTab,destination,setDestination,searchTerm,setSearchTerm,profile,setProfile,trip,onQuote}:HotelCatalogProps){
 const [feature,setFeature]=useState('todos'),[expanded,setExpanded]=useState<Record<string,boolean>>({});
 useEffect(()=>{setFeature('todos');setExpanded({});},[destination]);
 const networks=useMemo(()=>Array.from(new Map(HOTELS_DATA.filter(h=>destination==='todos'||getHotelLocation(h).city===destination).map(h=>[h.category,h.categoryLabel])).entries()),[destination]);
 const filtered=useMemo(()=>HOTELS_DATA.filter(h=>{
   if(destination!=='todos'&&getHotelLocation(h).city!==destination)return false;
   if(activeTab!=='todos'&&h.category!==activeTab)return false;
   if(profile!=='todos'&&norm(h.bestFor)!==profile)return false;
   if(searchTerm&&!norm([h.name,h.tagline,h.description,h.categoryLabel,h.bestFor,getHotelLocation(h).city,...h.features].join(' ')).includes(norm(searchTerm)))return false;
   if(feature!=='todos'){const q=norm(feature);if(!h.features.some(f=>norm(f).includes(q))&&norm(h.bestFor)!==q&&!(q==='acesso gratis'&&/acesso (?:ilimitado e )?(?:gratuito|gratis)/i.test(norm(h.tagline+' '+h.description))))return false;}
   return true;
 }),[destination,activeTab,searchTerm,feature,profile]);
 const grouped=useMemo(()=>filtered.reduce<Record<string,Hotel[]>>((acc,h)=>{const city=getHotelLocation(h).city;(acc[city]??=[]).push(h);return acc;},{}),[filtered]);
 const reset=()=>{setDestination('todos');setActiveTab('todos');setSearchTerm('');setProfile('todos');setFeature('todos');setExpanded({});};
 const hasFilters=destination!=='todos'||activeTab!=='todos'||!!searchTerm||feature!=='todos'||profile!=='todos';
 return <section id="hoteis" className="bg-white py-16 md:py-24">
  <div className="ka-container">
   <div className="flex flex-wrap items-end justify-between gap-6 mb-8"><div><span className="ka-kicker">HOTÉIS & RESORTS</span><h2 className="ka-title mt-2">Seu lugar para <em>viver mais.</em></h2></div><p className="text-azul/70 text-sm max-w-sm leading-relaxed">Explore hotéis e resorts, veja as galerias completas e escolha com calma. O seu refúgio está aqui.</p></div>
   <div className="ka-filter-box">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr] gap-3">
     <label><span className="ka-field-label"><Search size={15}/> Buscar hospedagem</span><input className="ka-input w-full" type="search" value={searchTerm} onChange={e=>setSearchTerm(e.target.value)} placeholder="Nome, lazer ou destino"/></label>
     <label><span className="ka-field-label"><MapPin size={15}/> Destino</span><select className="ka-input w-full" value={destination} onChange={e=>{setDestination(e.target.value);setActiveTab('todos')}}><option value="todos">Todos os destinos</option>{locations.map(c=><option key={c}>{c}</option>)}</select></label>
     <label><span className="ka-field-label"><SlidersHorizontal size={15}/> Rede hoteleira</span><select className="ka-input w-full" value={activeTab} onChange={e=>setActiveTab(e.target.value as Tab)}><option value="todos">Todas as redes</option>{networks.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
     <label><span className="ka-field-label"><SlidersHorizontal size={15}/> Perfil de viagem</span><select className="ka-input w-full" value={profile} onChange={e=>setProfile(e.target.value)}><option value="todos">Todos os estilos</option><option value="familia">Família</option><option value="casal">Casais</option><option value="luxo">Premium</option><option value="grupo">Grupos</option><option value="economico">Econômico</option></select></label>
    </div>
    <div className="flex flex-wrap items-center gap-2 mt-4"><span className="text-xs font-medium text-azul/70 mr-1">Experiência:</span>{quick.map(([label,v])=><button key={v} onClick={()=>setFeature(v)} aria-pressed={feature===v} className={'ka-filter-pill '+(feature===v?'is-active':'')}>{label}</button>)}</div>
   </div>
   {trip&&<div className="ka-trip-summary"><strong>Seu planejamento</strong><span>{trip.adults} adulto(s) · {trip.children} criança(s){trip.checkIn? " · "+trip.checkIn.split("-").reverse().join("/"):""}{trip.checkOut?" a "+trip.checkOut.split("-").reverse().join("/"):""}</span><small>Datas e hóspedes serão preenchidos na cotação. A busca não verifica disponibilidade em tempo real.</small></div>}
   <div className="flex justify-between items-center gap-3 mt-6 mb-8"><p className="text-sm text-azul/70" aria-live="polite"><strong className="text-azul">{filtered.length}</strong> hospedagens encontradas</p>{hasFilters&&<button onClick={reset} className="flex items-center gap-1.5 text-sm text-turquesa font-semibold cursor-pointer"><X size={15}/> Limpar filtros</button>}</div>
   <div className="space-y-12 md:space-y-16">
    {Object.entries(grouped).map(([city,hotels])=>{const showAll=expanded[city]||destination!=='todos'||!!searchTerm||activeTab!=='todos'||feature!=='todos';const visible=showAll?hotels:hotels.slice(0,3);return <div key={city}>
      <div className="flex items-end justify-between gap-3 mb-5 border-b border-azul/10 pb-3"><div><h3 className="font-sans font-extrabold text-2xl text-azul">{city}</h3><span className="text-xs text-azul/65">{hotels.length} hospedagens · {getHotelLocation(hotels[0]).state}</span></div>{hotels.length>3&&destination==='todos'&&!searchTerm&&activeTab==='todos'&&feature==='todos'&&profile==='todos'&&<button onClick={()=>setExpanded(p=>({...p,[city]:!p[city]}))} className="text-sm font-semibold text-turquesa flex items-center gap-1 cursor-pointer">{showAll?'Mostrar menos':'Ver todas'} <ArrowUpRight size={16}/></button>}</div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-7">{visible.map(h=><HotelCard key={h.id} hotel={h} onOpen={onOpenHotelDetail} onQuote={onQuote}/>)}</div>
    </div>})}
    {!filtered.length&&<div className="py-12 text-center rounded-2xl border border-azul/10 bg-claro"><Search className="mx-auto text-turquesa mb-4" size={32}/><h3 className="font-display text-2xl">Nenhuma hospedagem encontrada.</h3><p className="mt-2 text-sm text-azul/70">Experimente outro destino ou filtro.</p><button onClick={reset} className="ka-secondary mt-5">Limpar filtros</button></div>}
   </div>
  </div>
 </section>
}
