import { motion } from 'motion/react';
import { ArrowRight, MapPin, Plane } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { HOTELS_DATA } from '../data/hotelsData';
export default function Header(){
  const go=(id:string)=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'});
  const hero=HOTELS_DATA.find(h=>h.id==='eco-towers')||HOTELS_DATA[0];
  return <header id="inicio" className="relative bg-azul text-white overflow-hidden">
    <nav className="max-w-7xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-5 border-b border-white/10">
      <a href="#inicio" aria-label="Kali Alves Destinos — início"><BrandLogo/></a>
      <div className="flex flex-wrap items-center gap-4 md:gap-6 text-sm font-medium">
        <button onClick={()=>go('sobre')} className="hover:text-dourado cursor-pointer">Quem somos</button>
        <button onClick={()=>go('hoteis')} className="hover:text-dourado cursor-pointer">Destinos</button>
        <button onClick={()=>go('quiz')} className="hover:text-dourado cursor-pointer">Encontre seu hotel</button>
        <button onClick={()=>go('orcamento')} className="bg-dourado text-azul px-5 py-3 rounded-full cursor-pointer">Solicitar orçamento</button>
      </div>
    </nav>
    <div className="max-w-7xl mx-auto grid lg:grid-cols-2 items-center gap-10 px-6 py-14 md:py-24">
      <motion.div initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.5}} className="space-y-7">
        <div className="flex items-center gap-2 text-dourado text-xs uppercase tracking-[.23em]"><Plane size={16}/> Destinos & experiências</div>
        <h1 className="font-display text-5xl md:text-7xl leading-[1.08] font-medium">Seu próximo destino, <span className="text-dourado">com a sua essência.</span></h1>
        <p className="text-white/80 leading-relaxed text-lg max-w-xl">Descubra lugares que inspiram, hospedagens que acolhem e experiências que ficam na memória. A Kali Alves Destinos planeja cada detalhe com você, para que sua viagem seja tão especial quanto o destino.</p>
        <div className="flex flex-wrap gap-3">
          <button onClick={()=>go('hoteis')} className="bg-dourado hover:bg-white text-azul font-semibold px-6 py-4 rounded-full flex items-center gap-2 cursor-pointer">Explore os destinos <ArrowRight size={18}/></button>
          <button onClick={()=>go('orcamento')} className="border border-white/40 hover:bg-white/10 rounded-full px-6 py-4 cursor-pointer">Planeje sua experiência</button>
        </div>
        <div className="flex flex-wrap gap-5 text-xs text-white/70 border-t border-white/10 pt-5"><span>Atendimento personalizado</span><span>Hospedagens selecionadas</span><span>Experiências em família</span></div>
      </motion.div>
      <motion.div initial={{opacity:0,scale:.97}} animate={{opacity:1,scale:1}} className="relative overflow-hidden rounded-[2rem] border border-dourado/40 min-h-[330px] md:min-h-[470px] bg-azul2 shadow-2xl">
        <img src={hero.images[0]} alt={hero.name} className="absolute inset-0 h-full w-full object-cover" referrerPolicy="no-referrer"/>
        <div className="absolute inset-0 bg-gradient-to-t from-azul/95 via-azul/15 to-transparent"/>
        <div className="absolute bottom-0 left-0 right-0 p-7"><div className="text-dourado flex items-center gap-2 text-xs uppercase tracking-widest"><MapPin size={15}/> Inspire-se</div><div className="font-display text-3xl text-white mt-2">{hero.name}</div><button onClick={()=>go('hoteis')} className="text-white/85 text-sm mt-3 underline underline-offset-4 cursor-pointer">Descubra mais hospedagens</button></div>
      </motion.div>
    </div>
  </header>
}
