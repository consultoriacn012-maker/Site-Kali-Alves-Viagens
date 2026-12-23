interface MascotImageProps { className?: string; size?: 'sm'|'md'|'lg'|'xl'; }
export default function MascotImage({className='',size='md'}:MascotImageProps){const sizes={sm:'w-12 h-12',md:'w-28 h-28',lg:'w-48 h-48',xl:'w-64 h-64'};return <img src="/brand.svg" alt="Kali Alves Destinos" className={sizes[size]+' rounded-xl object-contain '+className}/>;}
