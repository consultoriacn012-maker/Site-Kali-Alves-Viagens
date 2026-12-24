import { useState, useEffect } from 'react';
import Header, { type TripPreferences } from './components/Header';
import ExperiencePillars from './components/ExperiencePillars';
import InteractiveQuiz from './components/InteractiveQuiz';
import MascotSection from './components/MascotSection';
import HotelCatalog from './components/HotelCatalog';
import BookingSimulator from './components/BookingSimulator';
import Footer from './components/Footer';
import TrustSection from './components/TrustSection';
import WhatsAppWidget from './components/WhatsAppWidget';
import HotelModal from './components/HotelModal';
import { Hotel } from './types';
import { HOTELS_DATA } from './data/hotelsData';

export default function App() {
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(() => {
    const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const hotelId = params.get('hotel');
    if (hotelId) {
      return HOTELS_DATA.find((h) => h.id === hotelId) || null;
    }
    return null;
  });
  const [activeTab, setActiveTab] = useState<'todos' | 'lagoa' | 'diroma' | 'viver-caldas' | 'olimpia' | 'sauipe' | 'rio-quente' | 'ctc' | 'wam' | 'beach-park' | 'amarante'>('todos');

  const [destination,setDestination]=useState('todos');
  const [catalogQuery,setCatalogQuery]=useState('');
  const [profile,setProfile]=useState('todos');
  const [feature,setFeature]=useState('todos');
  const [searchRevision,setSearchRevision]=useState(0);
  const [showResults,setShowResults]=useState(false);
  const [resultLimit,setResultLimit]=useState(9);
  const backToHome=(target?:string)=>{setShowResults(false);requestAnimationFrame(()=>{if(target){document.getElementById(target)?.scrollIntoView({behavior:'instant'});}else{window.scrollTo({top:0,behavior:'instant'});}});};
  const [trip,setTrip]=useState<TripPreferences|null>(null);
  const [quoteHotel,setQuoteHotel]=useState<{id:string,revision:number}|null>(null);
  const quote=(hotel:Hotel)=>{setQuoteHotel(prev=>({id:hotel.id,revision:(prev?.revision||0)+1}));setSelectedHotel(null);requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById('orcamento')?.scrollIntoView({behavior:'smooth'})));};
  const explore=(city:string,query='',profile='todos',preferences?:TripPreferences,network:typeof activeTab='todos',feature='todos')=>{
    setDestination(city);setCatalogQuery(query);setActiveTab(network);setProfile(profile);setFeature(feature);setSearchRevision(v=>v+1);setShowResults(true);setResultLimit(9);if(preferences)setTrip(preferences);
  };
  useEffect(()=>{if(!showResults)return;const frame=requestAnimationFrame(()=>{const result=document.getElementById('hoteis');if(result){const top=result.getBoundingClientRect().top+window.scrollY-12;window.scrollTo({top,behavior:'instant'});result.focus({preventScroll:true});}});return()=>cancelAnimationFrame(frame);},[searchRevision,showResults]);
  // Sync selectedHotel change to the URL query parameter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currentHotelId = params.get('hotel');

    if (selectedHotel) {
      if (currentHotelId !== selectedHotel.id) {
        params.set('hotel', selectedHotel.id);
        const newUrl = `${window.location.pathname}?${params.toString()}`;
        window.history.pushState({ hotelId: selectedHotel.id }, '', newUrl);
      }
    } else {
      if (currentHotelId) {
        params.delete('hotel');
        const newUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
        window.history.pushState({}, '', newUrl);
      }
    }
  }, [selectedHotel]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const hotelId = params.get('hotel');
      if (hotelId) {
        const found = HOTELS_DATA.find((h) => h.id === hotelId);
        if (found) {
          setSelectedHotel(found);
        } else {
          setSelectedHotel(null);
        }
      } else {
        setSelectedHotel(null);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  // Auto-scroll the background view to the catalog on initial direct hotel page load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('hotel')) {
      setTimeout(() => {
        const element = document.getElementById('hoteis');
        if (element) {
          element.scrollIntoView({ behavior: 'auto', block: 'center' });
        }
      }, 400);
    }
  }, []);

  const handleOpenHotelDetail = (hotel: Hotel) => {
    setSelectedHotel(hotel);
  };

  const handleCloseHotelDetail = () => {
    setSelectedHotel(null);
  };

  const catalog=(<HotelCatalog 
        onOpenHotelDetail={handleOpenHotelDetail} 
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        destination={destination} setDestination={setDestination}
        searchTerm={catalogQuery} setSearchTerm={setCatalogQuery}
        profile={profile} setProfile={setProfile} trip={trip} onQuote={quote} feature={feature} setFeature={setFeature} searchRevision={searchRevision} searchMode={showResults} limit={resultLimit} onMore={()=>setResultLimit(v=>v+9)}
      />);
  return (
    <div className="min-h-screen bg-claro text-slate-800 font-sans antialiased overflow-x-hidden">
      {/* 1. Hero banner and navigation */}
      <Header onExplore={explore} selectedCity={destination} selectedQuery={catalogQuery} selectedProfile={profile} selectedNetwork={activeTab} selectedFeature={feature} searchRevision={searchRevision} results={showResults?catalog:undefined} onBack={backToHome} />

      {/* Campanhas e curadoria — a busca leva diretamente aos resultados abaixo. */}
      {!showResults&&<ExperiencePillars onExplore={explore} onOpen={handleOpenHotelDetail} onQuote={quote} />}

      {/* Catálogo de hospedagens */}
      {!showResults&&catalog}


      {!showResults&&<InteractiveQuiz onOpenHotelDetail={handleOpenHotelDetail} />}
      <BookingSimulator preferredHotel={quoteHotel} trip={trip} />
      <MascotSection />


      {/* Trust section Cadastur */}
      <TrustSection />

      {/* 8. Modern site footer */}
      <Footer />

      {/* 9. Floating Guia de Destinos Assistant with notification bubble */}
      <WhatsAppWidget />

      {/* 10. Immersive hotel profile modal overlays */}
      <HotelModal hotel={selectedHotel} onClose={handleCloseHotelDetail} onQuote={quote} onOpenHotel={handleOpenHotelDetail} />
    </div>
  );
}
