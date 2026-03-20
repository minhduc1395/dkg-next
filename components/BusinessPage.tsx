'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ShoppingBag, X, Maximize2, MapPin, ChevronLeft, ChevronRight, Store } from 'lucide-react';
import { usePathname } from 'next/navigation';

// Data for Venue & Production
const VENUE_ITEMS = [
  {
    id: 1,
    name: "THE LOBBY",
    type: "Artist Lounge",
    image: "https://i.postimg.cc/BZzk1WRw/Carrousel_Instagram_Nouvelle_collection_bijoux_Minimaliste_Beige_gris_blanc.png",
    specs: [
      { label: "LEVEL", value: "Ground Floor" },
      { label: "CEILING HEIGHT", value: "9.0m" },
      { label: "WIDTH", value: "25m" },
      { label: "LENGTH", value: "40m" },
      { label: "SQUARE METERS", value: "1000m²" },
      { label: "CAPACITY (STANDING)", value: "1200" },
      { label: "CAPACITY (SEATED)", value: "800" }
    ]
  },
  {
    id: 2,
    name: "MAKE-UP AREA",
    type: "Artist Lounge",
    image: "https://i.postimg.cc/rz642Fz8/2.png",
    specs: [
      { label: "LEVEL", value: "Rooftop" },
      { label: "CEILING HEIGHT", value: "4.7m" },
      { label: "WIDTH", value: "7.5m" },
      { label: "LENGTH", value: "45.5m" },
      { label: "SQUARE METERS", value: "341m²" },
      { label: "COCKTAIL", value: "150" },
      { label: "SIT DOWN DINNER", value: "400" }
    ]
  },
  {
    id: 3,
    name: "THE FITTING ROOM",
    type: "Artist Lounge",
    image: "https://i.postimg.cc/PNGDnrNX/3.png",
    specs: [
      { label: "LEVEL", value: "Level 1" },
      { label: "CEILING HEIGHT", value: "7.5m" },
      { label: "WIDTH", value: "30m" },
      { label: "LENGTH", value: "50m" },
      { label: "SQUARE METERS", value: "1500m²" },
      { label: "THEATER", value: "2000" },
      { label: "BANQUET", value: "1200" }
    ]
  },
  {
    id: 4,
    name: "OPERA HOUSE",
    type: "Capital Theatre Stage",
    image: "https://i.postimg.cc/DZJQ9N5s/e.png",
    specs: [
      { label: "LEVEL", value: "Main Hall" },
      { label: "CEILING HEIGHT", value: "12m" },
      { label: "WIDTH", value: "20m" },
      { label: "LENGTH", value: "30m" },
      { label: "STAGE SIZE", value: "15x12m" },
      { label: "SEATING", value: "500" },
      { label: "ACOUSTICS", value: "Premium" }
    ]
  },
  {
    id: 5,
    name: "BAR & LOUNGE",
    type: "Capital Theatre Stage",
    image: "https://i.postimg.cc/ydghMGnF/ewqeqeq.png",
    specs: [
      { label: "LEVEL", value: "Level 25" },
      { label: "CEILING HEIGHT", value: "5m" },
      { label: "VIEW", value: "City 360" },
      { label: "OUTDOOR", value: "Yes" },
      { label: "SQUARE METERS", value: "200m²" },
      { label: "VIP TABLES", value: "10" },
      { label: "CAPACITY", value: "100" }
    ]
  },
  {
    id: 6,
    name: "SHOPEE 11/11 SUPER LIVE",
    type: "Capital Theatre Stage",
    image: "https://i.postimg.cc/zGQVsGQw/580580459-817601907560374-4352330628829524168-n.jpg",
    specs: [
      { label: "LEVEL", value: "Ground" },
      { label: "CEILING HEIGHT", value: "10m" },
      { label: "WIDTH", value: "30m" },
      { label: "LENGTH", value: "30m" },
      { label: "GREEN SCREEN", value: "Available" },
      { label: "POWER", value: "3 Phase" },
      { label: "SOUNDPROOF", value: "Yes" }
    ]
  },
  {
    id: 7,
    name: "SHOPEE 11/11 SUPER LIVE",
    type: "Capital Theatre Stage",
    image: "https://i.postimg.cc/FH67MH63/581160432-817601990893699-374097055293334972-n.jpg",
    specs: [
      { label: "TYPE", value: "Open Air" },
      { label: "AREA", value: "5000m²" },
      { label: "CAPACITY", value: "15000" },
      { label: "ACCESS", value: "Truck Accessible" },
      { label: "POWER", value: "Generator req." },
      { label: "PARKING", value: "Available" },
      { label: "ZONING", value: "Commercial" }
    ]
  },
  {
    id: 8,
    name: "SHOPEE 11/11 SUPER LIVE",
    type: "Capital Theatre Stage",
    image: "https://i.postimg.cc/GmfHWmfv/581421538-817602027560362-1402959616961440051-n.jpg",
    specs: [
      { label: "LEVEL", value: "Level 2" },
      { label: "CEILING HEIGHT", value: "8m" },
      { label: "WIDTH", value: "20m" },
      { label: "LENGTH", value: "40m" },
      { label: "SQUARE METERS", value: "800m²" },
      { label: "CAPACITY", value: "600" },
      { label: "AV SYSTEM", value: "Integrated" }
    ]
  }
];

// --- PARTNERS DATA ---
const ALL_PARTNERS = [
    // Group 1 (Big Landscape)
    'https://i.postimg.cc/svFZtXBk/32799f947fcea5977354d6d497330c5047c3e796-(1).png',
    'https://i.postimg.cc/nCPqXKT5/3daf3ebe76b70638fbaf3febf7f5d8d1d4d2b0e39c109d550caf243c38325c47.png',
    // Group 2 (Yeah1, UnionSquare etc - formerly problematic alignment)
    'https://i.postimg.cc/kBFDzyPn/Icon-of-Zalo-svg.png',
    'https://i.postimg.cc/fJjkpvQN/Vie-Channel-by-Dat-Viet-VAC-logo.png',
    'https://i.postimg.cc/QHkVwqZG/Yeah1-2022.webp',
    'https://i.postimg.cc/nCY1M9g1/2.png',
    'https://i.postimg.cc/TK3nw7rP/Untitled-design-(5).png',
    // Group 3
    'https://i.postimg.cc/w1wMTTv3/dd7b7f8427643bef6bcd7f6eb8661c24.png',
    'https://i.postimg.cc/BjmbQQ6X/Shopee-logo-1.jpg',
    'https://i.postimg.cc/Xp3z2WbJ/Untitled-design-(6).png',
    // Group 4
    'https://i.postimg.cc/G4dqjxvR/Untitled-design-(4).png',
    'https://i.postimg.cc/0r74dQh6/Untitled-design-(7).png'
];

const BusinessPage: React.FC = () => {
  const [selectedVenue, setSelectedVenue] = useState<typeof VENUE_ITEMS[0] | null>(null);
  const [scrollY, setScrollY] = useState(0); // State for Parallax
  const [isCapitalShopModalOpen, setIsCapitalShopModalOpen] = useState(false);
  const [isComingSoonModalOpen, setIsComingSoonModalOpen] = useState(false);
  const pathname = usePathname();

  // Set Document Title
  useEffect(() => {
    document.title = "DKG Business | The Gate way to Vietnam";
  }, []);

  // Handle scrolling to hash on mount and when hash changes
  useEffect(() => {
    const hash = typeof window !== 'undefined' ? window.location.hash : '';
    if (hash) {
      const element = document.querySelector(hash);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname]);

  // Handle Parallax Scroll
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle Keyboard Navigation for Modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (!selectedVenue && !isCapitalShopModalOpen) return;

        if (e.key === 'Escape') {
             setSelectedVenue(null);
             setIsCapitalShopModalOpen(false);
             return;
        }

        if (selectedVenue) {
            if (e.key === 'ArrowLeft') {
                const currentIndex = VENUE_ITEMS.findIndex(v => v.id === selectedVenue.id);
                const prevIndex = (currentIndex - 1 + VENUE_ITEMS.length) % VENUE_ITEMS.length;
                setSelectedVenue(VENUE_ITEMS[prevIndex]);
            } else if (e.key === 'ArrowRight') {
                const currentIndex = VENUE_ITEMS.findIndex(v => v.id === selectedVenue.id);
                const nextIndex = (currentIndex + 1) % VENUE_ITEMS.length;
                setSelectedVenue(VENUE_ITEMS[nextIndex]);
            }
        }
    };

    if (selectedVenue || isCapitalShopModalOpen) {
        window.addEventListener('keydown', handleKeyDown);
    }

    return () => {
        window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedVenue, isCapitalShopModalOpen]);

  const textContainerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!textContainerRef.current) return;
    const rect = textContainerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    textContainerRef.current.style.setProperty('--mouse-x', `${x}px`);
    textContainerRef.current.style.setProperty('--mouse-y', `${y}px`);
  };

  const handleNextVenue = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedVenue) return;
    const currentIndex = VENUE_ITEMS.findIndex(v => v.id === selectedVenue.id);
    const nextIndex = (currentIndex + 1) % VENUE_ITEMS.length;
    setSelectedVenue(VENUE_ITEMS[nextIndex]);
  };

  const handlePrevVenue = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedVenue) return;
    const currentIndex = VENUE_ITEMS.findIndex(v => v.id === selectedVenue.id);
    const prevIndex = (currentIndex - 1 + VENUE_ITEMS.length) % VENUE_ITEMS.length;
    setSelectedVenue(VENUE_ITEMS[prevIndex]);
  };

  return (
    <div className="text-white min-h-screen pt-20 relative">
      
      {/* Synchronized Background from Hero */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {/* World Map Background Image */}
        <div 
          className="absolute inset-0 bg-[length:100%_auto] md:bg-cover bg-center bg-no-repeat blur-[3px] opacity-30 grayscale brightness-[0.2]"
          style={{ backgroundImage: "url('https://i.postimg.cc/mDJT4v9r/IMG-8106.jpg')" }}
        />
        {/* Dark Overlays for depth and focus */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-80"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_90%)] opacity-60"></div>
      </div>

      <div className="relative z-10">
      
      {/* Custom Styles for Animations */}
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll {
          animation: scroll 40s linear infinite;
        }
        .animate-scroll:hover {
          animation-play-state: paused;
        }

        /* Title Entrance Animation */
        @keyframes titleReveal {
          0% { 
            opacity: 0; 
            transform: translateY(50px) scale(0.98); 
            filter: blur(10px); 
          }
          100% { 
            opacity: 1; 
            transform: translateY(0) scale(1); 
            filter: blur(0); 
          }
        }

        /* Delayed Content Animation */
        @keyframes contentDelayed {
          0% { 
            opacity: 0; 
            transform: translateY(40px); 
          }
          100% { 
            opacity: 1; 
            transform: translateY(0); 
          }
        }

        .animate-title {
          animation: titleReveal 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        
        .animate-subtitle {
           opacity: 0;
           animation: contentDelayed 1s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards;
        }

        .animate-blocks-delayed {
          opacity: 0;
          animation: contentDelayed 1s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards;
        }
      `}</style>

      {/* PARALLAX MASCOT IMAGE */}
      <div 
          className="absolute right-0 md:right-[10%] top-[200px] md:top-[370px] lg:top-[200px] w-[37.5%] md:w-[28.5%] z-20 pointer-events-none hidden md:block mix-blend-screen opacity-90"
          style={{
              transform: `translateY(${scrollY * 0.2}px)`
          }}
      >
          <img 
              src="https://i.postimg.cc/Hkv9626C/Untitled-design-(1).png" 
              alt="DKG Mascot" 
              className="w-full h-auto object-contain object-right"
          />
      </div>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 md:pt-32 md:pb-80 px-4 md:px-6 border-b border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-black tracking-tighter mb-6 md:mb-8 leading-[1.1] md:leading-[0.9] animate-title origin-bottom">
            Power your business<br />
            <span className="text-gray-500 transition-colors duration-300 hover:text-[#E11D48] cursor-default">from one platform.</span>
          </h1>
          <p className="text-base md:text-xl text-gray-400 max-w-2xl leading-relaxed animate-subtitle">
            DKG is the agentic entertainment OS that unifies global compliance, marketing, and production — so you can scale from one platform.
          </p>
        </div>
      </section>

      {/* Wrapper for remaining blocks with 0.5s delay */}
      <div className="animate-blocks-delayed relative z-10">
        
        {/* 1. B2B Section */}
        <section id="b2b" className="py-20 md:py-32 px-4 md:px-6 border-b border-white/10 scroll-mt-20 bg-white/5 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto">
            <div className="mb-12 md:mb-20">
                <h2 className="text-3xl sm:text-5xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[1] md:leading-[0.9] mb-4 md:mb-6 uppercase text-white cursor-default">
                Strategic B2B <br/>
                <span className="text-gray-500 transition-colors duration-300 hover:text-[#E11D48]">Alliances</span>
                </h2>
                <p className="text-lg md:text-2xl text-gray-400 max-w-3xl font-light">
                Forge strategic alliances that drive mutual growth. We provide the infrastructure, network, and expertise to scale your entertainment ventures globally, turning potential into measurable success.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8">
                <div className="group">
                <div className="text-6xl md:text-8xl font-light mb-2 md:mb-4 group-hover:text-[#E11D48] transition-colors duration-500">100+</div>
                <h3 className="text-lg md:text-xl font-bold mb-2">Global Partners & Brands</h3>
                <p className="text-sm md:text-base text-gray-500">Connecting you with industry leaders across key markets worldwide.</p>
                </div>
                <div className="group">
                <div className="text-6xl md:text-8xl font-light mb-2 md:mb-4 group-hover:text-[#E11D48] transition-colors duration-500">100%</div>
                <h3 className="text-lg md:text-xl font-bold mb-2">Inhouse Operation</h3>
                <p className="text-sm md:text-base text-gray-500">End-to-end integration from marketing to commerce, powered by the DKG ecosystem.</p>
                </div>
                <div className="group">
                <div className="text-6xl md:text-8xl font-light mb-2 md:mb-4 group-hover:text-[#E11D48] transition-colors duration-500">24/7</div>
                <h3 className="text-lg md:text-xl font-bold mb-2">Strategic Support</h3>
                <p className="text-sm md:text-base text-gray-500">Dedicated teams providing white-glove service at every turn.</p>
                </div>
            </div>
            </div>
        </section>

        {/* 2. Venue & Production Section */}
        <section id="venue-production" className="py-20 md:py-32 border-b border-white/10 scroll-mt-20 overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 md:px-6 mb-12 md:mb-16">
            <h2 className="text-3xl sm:text-5xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[1] md:leading-[0.9] mb-4 md:mb-6 uppercase text-white cursor-default">
                Venue <br/> 
                <span className="text-white">AND</span> <span className="text-gray-500 transition-colors duration-300 hover:text-[#E11D48]">Production</span>
            </h2>
            <p className="text-lg md:text-2xl text-gray-400 max-w-3xl font-light">
                Access an exclusive network of world-class venues and production facilities designed for immersive experiences.
            </p>

             <a 
                href="https://capital-theatre-lookup-397599228040.us-west1.run.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-8 text-[#E11D48] font-bold uppercase tracking-widest hover:text-white transition-colors group text-sm md:text-base border-b border-[#E11D48]/30 pb-1"
            >
                View Detailed Venue Layouts <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </a>
            </div>

            <div className="relative w-full">
                <div className="flex animate-scroll w-max hover:cursor-pointer">
                    {[...VENUE_ITEMS, ...VENUE_ITEMS].map((item, idx) => (
                        <div 
                            key={`${item.id}-${idx}`}
                            className="relative w-[280px] md:w-[500px] h-[380px] md:h-[600px] mx-2 md:mx-4 rounded-3xl overflow-hidden group shrink-0"
                            onClick={() => setSelectedVenue(item)}
                        >
                            <img 
                                src={item.image} 
                                alt={item.name} 
                                loading="lazy"
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80" />
                            
                            <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full">
                                <span className="text-xs md:text-sm font-bold tracking-widest text-[#E11D48] uppercase mb-1 md:mb-2 block">{item.type}</span>
                                <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">{item.name}</h3>
                                <div className="flex items-center gap-2 text-sm font-medium text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-4 group-hover:translate-y-0 duration-300">
                                    View <Maximize2 size={16} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        {/* 3. Commerce & Merchandise */}
        <section id="commerce" className="py-20 md:py-32 px-4 md:px-6 border-b border-white/10 scroll-mt-20 bg-white/5 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto">
            <div className="mb-12">
                <h2 className="text-3xl sm:text-5xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[1] md:leading-[0.9] mb-6 uppercase cursor-default">
                    <div className="flex items-center gap-3 md:gap-6 text-white">
                        <ShoppingBag className="text-[#E11D48] w-8 h-8 md:w-20 md:h-20" />
                        <span>Commerce</span>
                    </div>
                    <span className="block mt-2">
                        <span className="text-white">AND</span> <span className="text-gray-500 transition-colors duration-300 hover:text-[#E11D48]">Merchandise</span>
                    </span>
                </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                {/* Card 1: Capital Shop */}
                <div className="bg-black/50 border border-white/10 rounded-2xl p-6 md:p-14 flex flex-col justify-between min-h-[300px] md:min-h-[400px] hover:border-[#E11D48]/50 transition-colors group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#E11D48]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-[#E11D48]/20 transition-colors"></div>
                
                <div>
                    <h3 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4 md:mb-6">Capital Shop</h3>
                    <p className="text-gray-400 text-sm md:text-lg leading-relaxed">
                    Located next to the venue, providing easy access for clients and fans during events. A seamless physical retail experience integrated with the event atmosphere.
                    </p>
                </div>
                <div className="mt-8">
                    <button 
                        onClick={() => setIsCapitalShopModalOpen(true)}
                        className="flex items-center gap-2 text-white text-sm md:text-base font-bold uppercase tracking-widest group-hover:gap-4 transition-all"
                    >
                        View Location <ArrowUpRight size={18} />
                    </button>
                </div>
                </div>

                {/* Card 2: Merchandise */}
                <div className="bg-black/50 border border-white/10 rounded-2xl p-6 md:p-14 flex flex-col justify-between min-h-[300px] md:min-h-[400px] hover:border-blue-500/50 transition-colors group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:bg-blue-500/20 transition-colors"></div>
                
                <div>
                    <h3 className="text-2xl sm:text-3xl md:text-5xl font-bold mb-4 md:mb-6">Merchandise</h3>
                    <p className="text-gray-400 text-sm md:text-lg leading-relaxed">
                    Focusing on young demographics, we provide merchandise from artists, brands, and more. Exclusive drops and high-quality fandom gear designed for the modern audience.
                    </p>
                </div>
                <div className="mt-8">
                    <button 
                        onClick={() => setIsComingSoonModalOpen(true)}
                        className="flex items-center gap-2 text-white text-sm md:text-base font-bold uppercase tracking-widest group-hover:gap-4 transition-all"
                    >
                        Visit Store <ArrowUpRight size={18} />
                    </button>
                </div>
                </div>
            </div>
            </div>
        </section>

        {/* 4. Marketing & Branding */}
        <section id="marketing" className="py-20 md:py-32 px-4 md:px-6 border-b border-white/10 scroll-mt-20">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-24 items-start">
            <div className="lg:order-2 lg:flex lg:flex-col lg:items-end">
                <div className="mb-4 md:mb-8 flex flex-col items-start w-fit">
                    <h2 className="text-3xl sm:text-5xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[1] md:leading-[0.9] mb-1 uppercase text-white cursor-default text-left">
                    Marketing <br/>
                    <span className="text-white">AND</span> <span className="text-gray-500 transition-colors duration-300 hover:text-[#E11D48]">Branding</span>
                    </h2>
                    
                    <p className="text-base md:text-xl text-white font-medium leading-tight mt-1 whitespace-nowrap">
                    Understanding and positioning the brand value.
                    </p>
                </div>
            </div>

            <div className="flex flex-col space-y-8 md:space-y-10 pt-0 md:pt-4 lg:order-1">
                <div className="flex justify-start lg:justify-end w-full">
                    <button className="group bg-white text-black px-6 py-2 md:px-8 md:py-3 rounded-full font-bold hover:bg-[#E11D48] hover:text-white transition-all duration-300 flex items-center gap-2 text-sm md:text-base">
                        Our Strategy
                        <ArrowUpRight size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </button>
                </div>

                <div className="text-left">
                <p className="text-lg md:text-2xl text-gray-400 font-light leading-relaxed mb-6 md:mb-8">
                    DKG’s strategy emphasizes positioning brand value through tailored marketing. We target efficient exposure, increasing brand value, and gathering real market feedback.
                </p>
                <p className="text-sm md:text-lg text-gray-500 leading-relaxed">
                    Through partnerships and our proprietary tools, DKG connects with real businesses to execute campaigns across our own channels and partner networks, ensuring your message resonates where it matters most.
                </p>
                </div>
            </div>
            </div>
        </section>

        {/* 5. PR & Media */}
        <section id="pr-media" className="py-24 md:py-40 px-4 md:px-6 border-b border-white/10 scroll-mt-20 bg-white/5 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto text-center">
            <h2 className="text-3xl sm:text-5xl md:text-5xl lg:text-7xl font-black tracking-tighter leading-[1] md:leading-[0.9] mb-6 uppercase text-white cursor-default">
              PR
              <span className="text-white mx-2 md:mx-4">AND</span>
              <span className="text-gray-500 transition-colors duration-300 hover:text-[#E11D48]">Media</span>
            </h2>
            <p className="text-gray-400 mb-12 md:mb-20 max-w-2xl mx-auto text-lg md:text-xl">
                Along with local PR & Media channels, DKG has built its own massive platform ecosystem.
            </p>

            <div className="flex flex-col items-center md:items-end justify-center w-fit mx-auto">
                <div 
                    ref={textContainerRef}
                    className="relative cursor-default group"
                    onMouseMove={handleMouseMove}
                >
                    <span className="text-6xl sm:text-8xl md:text-[200px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-600 block select-none">
                        3,000+
                    </span>
                    <span 
                        className="absolute inset-0 text-6xl sm:text-8xl md:text-[200px] font-black leading-none tracking-tighter text-[#E11D48] block select-none pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150"
                        style={{
                            maskImage: 'radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), black, transparent)',
                            WebkitMaskImage: 'radial-gradient(circle 120px at var(--mouse-x, 50%) var(--mouse-y, 50%), black, transparent)'
                        }}
                    >
                        3,000+
                    </span>
                </div>
                <span className="text-base md:text-3xl font-black tracking-wide text-white mt-2 md:-mt-2">
                    Nano & Micro Influencers
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 mt-16 md:mt-24">
                <div className="flex flex-col items-center">
                    <span className="text-2xl md:text-4xl font-bold mb-2">Major Platform Channels</span>
                    <span className="text-sm md:text-base text-gray-500">Direct access ecosystem</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-2xl md:text-4xl font-bold mb-2">High Engagement</span>
                    <span className="text-sm md:text-base text-gray-500">Authentic community connection</span>
                </div>
                <div className="flex flex-col items-center">
                    <span className="text-2xl md:text-4xl font-bold mb-2">Local Reach</span>
                    <span className="text-sm md:text-base text-gray-500">Highly specific market</span>
                </div>
            </div>
            </div>
        </section>
        
        {/* 6. TRUSTED PARTNERS (New Section) */}
        <section id="partners" className="bg-white text-black py-20 md:py-32 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-4 md:px-6">
                <div className="text-center mb-16">
                     <h2 className="text-3xl sm:text-5xl font-black tracking-tighter uppercase mb-4 opacity-100 text-black">Trusted Partners</h2>
                     <p className="text-gray-500 text-lg max-w-2xl mx-auto">Collaborating with industry leaders to deliver excellence across all frontiers.</p>
                </div>
                
                {/* Unified Grid Layout for tidiness */}
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-x-8 gap-y-16 items-center justify-items-center">
                    {ALL_PARTNERS.map((src, idx) => (
                        <div key={idx} className="w-full h-24 flex items-center justify-center group">
                            <img 
                                src={src} 
                                alt="Partner Logo" 
                                className="max-w-[140px] max-h-[80px] w-auto h-auto object-contain filter grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:scale-110"
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>

      </div>
      </div>

      {/* CAPITAL SHOP MODAL */}
      {isCapitalShopModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="relative bg-[#0F0F0F] border border-white/10 rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="flex justify-between items-center p-6 border-b border-white/10 bg-[#0F0F0F] shrink-0 z-10">
                    <h2 className="text-2xl md:text-3xl font-black uppercase text-white">Capital Shop Overview</h2>
                    <button 
                        onClick={() => setIsCapitalShopModalOpen(false)}
                        className="text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>
                <div className="overflow-y-auto p-6 md:p-10 custom-scrollbar">
                     <div className="flex flex-col gap-8">
                        <div className="mb-2">
                            <h3 className="text-[#E11D48] font-bold tracking-widest uppercase mb-3 text-sm flex items-center gap-2"><Store size={16} /> Retail Experience</h3>
                            <p className="text-gray-300 text-lg md:text-xl leading-relaxed font-light max-w-4xl">
                                 <span className="text-white font-semibold">Capital Shop</span> is a dedicated merchandise and retail space integrated within the <span className="text-white font-semibold">DKG ecosystem</span>. Designed to enhance <span className="text-white font-semibold">fan engagement</span>, it offers a tangible touchpoint for exclusive drops, artist merchandise, and brand collaborations.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2 space-y-4 flex flex-col">
                                    <h3 className="text-xl font-bold uppercase tracking-widest text-[#E11D48]">Floor Layout</h3>
                                    <div className="rounded-xl overflow-hidden border border-white/10 bg-white shadow-lg h-[520px]"> 
                                        <img src="https://i.postimg.cc/rmwJcgVY/layout-shop-2page.png" alt="Shop Layout" loading="lazy" className="w-full h-full object-contain p-2"/>
                                    </div>
                                </div>
                                <div className="lg:col-span-1 flex flex-col gap-6">
                                    <h3 className="text-xl font-bold uppercase tracking-widest text-[#E11D48]">Store Location</h3>
                                    <div className="bg-white/5 rounded-xl p-8 border border-white/10 flex-grow flex flex-col">
                                        <div className="flex items-start gap-4 mb-8">
                                            <div className="bg-[#E11D48]/20 p-3 rounded-full text-[#E11D48] shrink-0">
                                                <MapPin size={28} />
                                            </div>
                                            <div>
                                                <h4 className="text-2xl font-bold text-white mb-3">Address</h4>
                                                <p className="text-gray-300 text-lg leading-relaxed">
                                                     Opposite <span className="text-white font-bold">Capital Theatre Studio</span>.<br />
                                                    <span className="text-gray-500 text-base mt-2 block">212 Ly Chinh Thang, Ward Nhieu Loc, Dist 3, Ho Chi Minh City.</span>
                                                </p>
                                            </div>
                                        </div>
                                        
                                        <div className="mt-auto pt-8 border-t border-white/10">
                                            <div className="flex items-center gap-3 text-gray-400">
                                                <Store size={20} className="text-[#E11D48]" />
                                                <p className="text-sm font-medium uppercase tracking-wider">Official Merchandise Hub</p>
                                            </div>
                                            <p className="text-gray-500 text-sm mt-4 leading-relaxed italic">
                                                Visit our physical store for exclusive artist drops and limited edition DKG merchandise.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                        </div>
                     </div>
                </div>
            </div>
        </div>
      )}

      {/* COMING SOON MODAL */}
      {isComingSoonModalOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
            <div className="relative bg-[#0F0F0F] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col items-center text-center">
                <button onClick={() => setIsComingSoonModalOpen(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"><X size={20} /></button>
                <div className="w-16 h-16 bg-[#E11D48]/10 rounded-full flex items-center justify-center mb-6"><ShoppingBag size={32} className="text-[#E11D48]" /></div>
                <h3 className="text-2xl font-bold text-white mb-2">Coming Soon</h3>
                <p className="text-gray-400 mb-8 leading-relaxed">Our online store is currently under construction. Please check back later for exclusive merchandise.</p>
                <button onClick={() => setIsComingSoonModalOpen(false)} className="w-full py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors uppercase tracking-wider text-sm">Got it</button>
            </div>
        </div>
      )}

      {/* Venue Detail Modal */}
      {selectedVenue && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/75 backdrop-blur-3xl animate-in fade-in duration-200 select-none">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-black/20 pointer-events-none"></div>
            <button onClick={() => setSelectedVenue(null)} className="absolute top-4 right-4 md:top-6 md:right-6 z-50 text-white hover:text-[#E11D48] transition-colors p-2 bg-white/10 backdrop-blur-md rounded-full hover:bg-white/20 border border-white/10"><X size={32} /></button>
            <button onClick={handlePrevVenue} className="absolute left-2 md:left-8 z-50 text-white/50 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-full"><ChevronLeft size={48} /></button>
            <div className="relative w-full h-full flex flex-col items-center justify-center p-4 md:p-12 z-10">
                <img src={selectedVenue.image} alt={selectedVenue.name} className="max-h-[85vh] max-w-full object-contain shadow-2xl rounded-sm ring-1 ring-white/10" />
                <div className="absolute bottom-6 md:bottom-10 text-center animate-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tight text-white drop-shadow-lg mb-1">{selectedVenue.name}</h2>
                    <p className="text-[#E11D48] text-xs md:text-sm font-bold tracking-widest uppercase">{selectedVenue.type}</p>
                </div>
            </div>
            <button onClick={handleNextVenue} className="absolute right-2 md:right-8 z-50 text-white/50 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-full"><ChevronRight size={48} /></button>
        </div>
      )}

    </div>
  );
};

export default BusinessPage;
