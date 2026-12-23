import { useState } from 'react';
import { ArrowUpRight, ArrowRight, Search, MapPin, Menu, X, Compass, CalendarDays } from 'lucide-react';
import { HOTELS_DATA } from '../data/hotelsData';
import { getHotelLocation } from './HotelCatalog';

interface HeaderProps { onExplore:(city:string,query?:string)=>void }
const cities=['Caldas Novas','Rio Quente','Olímpia','Aquiraz','Costa do Sauípe','Maceió','Japaratinga','Maragogi'];
export default function Header({onExplore}:HeaderProps){
  const [city,setCity]=useState('todos');
  const [query,setQuery]=useState('');
  const [menu,setMenu]=useState(false);
  const featured=cities.map(city=>({city,hotel:HOTELS_DATA.find(h=>getHotelLocation(h).city===city)})).filter(x=>x.hotel);
  const hero=HOTELS_DATA.find(h=>h.category==='sauipe'&&h.images.length)||HOTELS_DATA.find(h=>h.category==='amarante'&&h.images.length)||HOTELS_DATA[0];
  const links=[['destinos','Destinos'],['hoteis','Hotéis & resorts'],['quiz','Seu perfil'],['sobre','Sobre nós']];
  const go=(id:string)=>{setMenu(false);document.getElementById(id)?.scrollIntoView({behavior:'smooth'});};
  return <header id="inicio" className="bg-claro text-azul">
    <nav className="ka-nav">
      <div className="ka-container flex items-center justify-between gap-5 py-3 md:py-4">
        <a href="#inicio" className="flex items-center gap-3 shrink-0" aria-label="Kali Alves Destinos, início">
          <img src="/brand.svg" alt="" width="52" height="52" className="rounded-xl"/>
          <div><span className="block font-display text-xl md:text-2xl leading-tight tracking-[-.025em]">Kali Alves</span><span className="block text-[10px] font-semibold tracking-[.32em] uppercase">Destinos</span></div>
        </a>
        <div className="hidden lg:flex gap-7 items-center text-sm font-medium">{links.map(([id,label])=><button key={id} onClick={()=>go(id)} className="hover:text-turquesa cursor-pointer">{label}</button>)}</div>
        <div className="flex items-center gap-3"><button onClick={()=>go('orcamento')} className="ka-primary hidden sm:inline-flex">Planejar viagem <ArrowUpRight size={16}/></button><button aria-expanded={menu} aria-label={menu?'Fechar menu':'Abrir menu'} onClick={()=>setMenu(!menu)} className="lg:hidden rounded-full border border-azul/15 p-3 cursor-pointer">{menu?<X size={21}/>:<Menu size={21}/>}</button></div>
      </div>
      {menu&&<div className="lg:hidden ka-container pb-4 grid gap-1 border-t border-azul/10 pt-3">{links.map(([id,label])=><button key={id} onClick={()=>go(id)} className="text-left py-3 px-3 rounded-lg hover:bg-azul/5">{label}</button>)}<button onClick={()=>go('orcamento')} className="ka-primary justify-center">Planejar viagem <ArrowUpRight size={17}/></button></div>}
    </nav>
    <div className="ka-container pt-3 md:pt-5">
      <div className="ka-hero relative isolate overflow-hidden rounded-[1.6rem] md:rounded-[2rem]">
        <img src={hero.images[0]} alt={hero.name} fetchPriority="high" className="absolute inset-0 w-full h-full object-cover -z-20" referrerPolicy="no-referrer"/>
        <div className="ka-hero-shade absolute inset-0 -z-10"/>
        <div className="relative z-10 flex flex-col justify-end min-h-[560px] md:min-h-[600px] p-6 sm:p-10 lg:p-14 pb-20 sm:pb-24">
          <span className="ka-eyebrow text-white/90 flex items-center gap-2 mb-5"><span className="w-2 h-2 rounded-full bg-dourado"/> Curadoria de viagens · Brasil</span>
          <h1 className="font-display text-[clamp(3.1rem,7.1vw,7rem)] leading-[.99] tracking-[-.05em] text-white max-w-[850px] font-normal">O mundo começa<br/><em className="text-dourado font-normal">no seu destino.</em></h1>
          <p className="text-white/90 mt-6 text-base md:text-lg leading-relaxed max-w-xl">Descubra lugares que inspiram, hotéis que acolhem e momentos para guardar. Nós cuidamos do caminho; você vive a experiência.</p>
          <button onClick={()=>go('destinos')} className="mt-7 inline-flex w-fit items-center gap-3 text-azul bg-white px-6 py-3.5 rounded-full font-semibold hover:bg-dourado cursor-pointer">Descobrir destinos <ArrowUpRight size={19}/></button>
          <div className="hidden md:flex absolute bottom-8 right-10 text-white/90 items-center gap-2 text-xs"><MapPin size={16}/>{hero.name}</div>
        </div>
      </div>
      <form className="ka-search relative z-20 mx-3 sm:mx-9 lg:mx-14 -mt-10 grid md:grid-cols-[1fr_1.2fr_auto] gap-3 items-end bg-white border border-azul/10 rounded-2xl p-4 md:p-5 shadow-[0_12px_38px_#072e4212]" onSubmit={e=>{e.preventDefault();onExplore(city,query)}}>
        <label className="block min-w-0"><span className="ka-field-label"><MapPin size={15}/> Para onde?</span><select value={city} onChange={e=>setCity(e.target.value)} className="ka-input w-full"><option value="todos">Todos os destinos</option>{cities.map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="block min-w-0"><span className="ka-field-label"><Search size={15}/> O que você procura?</span><input className="ka-input w-full" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Hotel, resort, lazer..." /></label>
        <button type="submit" className="ka-primary justify-center min-h-[51px]"><Search size={18}/> Encontrar hotéis</button>
      </form>
      <div className="grid sm:grid-cols-3 gap-3 md:gap-5 py-8 md:py-10 text-sm font-medium text-azul/80">
        {[{Icon:Compass,title:'Destinos selecionados',desc:'Do litoral às águas termais'},{Icon:CalendarDays,title:'Planejamento sob medida',desc:'Viagens no seu ritmo'},{Icon:MapPin,title:'Acompanhamento humano',desc:'Atenção a cada detalhe'}].map(({Icon,title,desc})=><div key={title} className="flex items-center gap-3"><div className="p-3 rounded-full bg-white border border-azul/10 text-turquesa"><Icon size={20}/></div><div>{title}<span className="block text-xs font-normal text-azul/60 mt-0.5">{desc}</span></div></div>)}
      </div>
    </div>
    <section id="destinos" className="ka-container pt-8 pb-14 md:pt-12 md:pb-20">
      <div className="flex flex-wrap justify-between items-end gap-5 mb-8"><div><span className="ka-eyebrow text-turquesa">01 / Inspire-se</span><h2 className="ka-title mt-2">Um destino para<br className="hidden sm:block"/> cada história.</h2></div><p className="max-w-sm text-sm leading-relaxed text-azul/70">Encontre o cenário da sua próxima memória. Escolha uma região e explore a seleção de hospedagens.</p></div>
      <div className="ka-destination-grid">
        {featured.map(({city,hotel},i)=><button key={city} onClick={()=>onExplore(city,'')} className={'ka-destination group relative isolate overflow-hidden rounded-[1.3rem] text-left cursor-pointer '+(i===0?'ka-destination-wide':'')}>
          <img loading="lazy" decoding="async" src={hotel!.images[0]} alt={hotel!.name} className="absolute inset-0 w-full h-full object-cover -z-20 group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer"/>
          <div className="absolute inset-0 bg-gradient-to-t from-[#061d2be6] via-[#061d2b22] to-transparent -z-10"/>
          <div className="absolute bottom-0 inset-x-0 p-5 md:p-6 flex items-end justify-between gap-2"><div><span className="text-white/80 text-xs tracking-wider uppercase">{getHotelLocation(hotel!).state} · Brasil</span><h3 className="font-display text-white text-[1.7rem] md:text-3xl leading-tight">{city}</h3></div><span className="rounded-full p-2.5 bg-white/15 border border-white/30 text-white group-hover:bg-white group-hover:text-azul"><ArrowUpRight size={19}/></span></div>
        </button>)}
      </div>
      <div className="mt-6 flex justify-center"><button onClick={()=>onExplore('todos','')} className="ka-secondary">Explorar todas as hospedagens <ArrowRight size={17}/></button></div>
    </section>
  </header>
}
