'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Facebook, Twitter, Link as LinkIcon, Check } from 'lucide-react';

// Static Data based on the provided design
const PREVIOUS_EVENTS = [
  {
    id: 1,
    title: 'Shopee Sao Live đỉnh chóp 14/1',
    thumbnail: 'https://i.postimg.cc/K8DXtcCW/Shopee_Live.jpg',
    gallery: ['https://i.postimg.cc/K8DXtcCW/Shopee_Live.jpg']
  },
  {
    id: 2,
    title: 'KOREAN SPOTLIGHT',
    thumbnail: 'https://i.postimg.cc/MKjqfSWL/Korea_Spotlight.jpg',
    gallery: ['https://i.postimg.cc/MKjqfSWL/Korea_Spotlight.jpg']
  },
  {
    id: 3,
    title: 'Jack White Concert',
    thumbnail: 'https://i.postimg.cc/13Mfxw9w/Capital-Theatre-Credential.png',
    gallery: ['https://i.postimg.cc/13Mfxw9w/Capital-Theatre-Credential.png']
  },
  {
    id: 4,
    title: 'TIKTOK AWARDS',
    thumbnail: 'https://i.postimg.cc/5y2W2hsz/Tiktok_Awards.png',
    gallery: ['https://i.postimg.cc/5y2W2hsz/Tiktok_Awards.png']
  },
  {
    id: 5,
    title: 'TRANG PHAP SHOWCASE',
    thumbnail: 'https://i.postimg.cc/J0zCzfpF/Trang_Phap_Show_case.png',
    gallery: ['https://i.postimg.cc/J0zCzfpF/Trang_Phap_Show_case.png']
  },
  {
    id: 6,
    title: 'Range Rover Velar Launching',
    thumbnail: 'https://i.postimg.cc/rsw2wBfQ/Mercedes_Launching.png',
    gallery: ['https://i.postimg.cc/rsw2wBfQ/Mercedes_Launching.png']
  },
  {
    id: 7,
    title: 'HA ANH TUAN MINI CONCERT',
    thumbnail: 'https://i.postimg.cc/yx8C8MLD/Ha_Anh_Tuan_mini_show.png',
    gallery: ['https://i.postimg.cc/yx8C8MLD/Ha_Anh_Tuan_mini_show.png']
  },
  {
    id: 8,
    title: 'J.ADE Show',
    thumbnail: 'https://i.postimg.cc/kGpzXBVZ/TVC_shooting.png',
    gallery: ['https://i.postimg.cc/kGpzXBVZ/TVC_shooting.png']
  },
  {
    id: 9,
    title: 'DEPA Fashion Show',
    thumbnail: 'https://i.postimg.cc/PJ5n5gSZ/Aquafina_Fashion_show.png',
    gallery: ['https://i.postimg.cc/PJ5n5gSZ/Aquafina_Fashion_show.png']
  }
];

const EventSection: React.FC = () => {
  // Lightbox State
  const [selectedEvent, setSelectedEvent] = useState<typeof PREVIOUS_EVENTS[0] | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isCopied, setIsCopied] = useState(false);

  // Handle Opening Gallery
  const openGallery = (event: typeof PREVIOUS_EVENTS[0]) => {
      setSelectedEvent(event);
      setCurrentImageIndex(0); 
      setIsCopied(false);
      document.body.style.overflow = 'hidden'; 
  };

  // Handle Closing Gallery
  const closeGallery = () => {
      setSelectedEvent(null);
      document.body.style.overflow = 'unset';
  };

  // Share Handlers
  const handleCopyLink = (e: React.MouseEvent) => {
      e.stopPropagation();
      const url = window.location.href;
      navigator.clipboard.writeText(url).then(() => {
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
      });
  };

  const handleFacebookShare = (e: React.MouseEvent) => {
      e.stopPropagation();
      const url = encodeURIComponent(window.location.href);
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  const handleTwitterShare = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!selectedEvent) return;
      const url = encodeURIComponent(window.location.href);
      const text = encodeURIComponent(`Check out ${selectedEvent.title} at DKG!`);
      window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
  };

  // Keyboard Navigation & Escape
  useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
          if (!selectedEvent) return;
          
          if (e.key === 'Escape') {
              closeGallery();
          } else if (e.key === 'ArrowLeft') {
              setCurrentImageIndex((prev) => (prev - 1 + selectedEvent.gallery.length) % selectedEvent.gallery.length);
          } else if (e.key === 'ArrowRight') {
              setCurrentImageIndex((prev) => (prev + 1) % selectedEvent.gallery.length);
          }
      };

      if (selectedEvent) {
          window.addEventListener('keydown', handleKeyDown);
      }
      
      return () => {
          window.removeEventListener('keydown', handleKeyDown);
      };
  }, [selectedEvent]);

  // Next Image
  const nextImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!selectedEvent) return;
      setCurrentImageIndex((prev) => (prev + 1) % selectedEvent.gallery.length);
  };

  // Previous Image
  const prevImage = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!selectedEvent) return;
      setCurrentImageIndex((prev) => (prev - 1 + selectedEvent.gallery.length) % selectedEvent.gallery.length);
  };

  return (
    <section id="credentials" className="py-20 md:py-32 bg-black text-white relative">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        <h2 className="text-3xl md:text-5xl font-black text-center mb-16 uppercase tracking-tighter">
          Previous Events
        </h2>

        {/* Static Grid Layout - 3x3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PREVIOUS_EVENTS.map((event) => (
            <div 
                key={event.id} 
                onClick={() => openGallery(event)}
                className="relative group overflow-hidden rounded-2xl aspect-[4/3] cursor-pointer bg-zinc-900 shadow-2xl border border-white/5"
            >
                {/* Image */}
                <img 
                    src={event.thumbnail} 
                    alt={event.title} 
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                />
                
                {/* Gradient Overlay - Stronger at bottom for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-90 transition-opacity duration-300"></div>

                {/* Text Content - Positioned at Bottom Left */}
                <div className="absolute bottom-0 left-0 w-full p-6 flex flex-col justify-end items-start transform translate-y-1 group-hover:translate-y-0 transition-transform duration-500">
                    <h3 className="text-lg md:text-xl font-black uppercase tracking-tight text-left text-white drop-shadow-lg leading-none">
                        {event.title}
                    </h3>
                </div>

                {/* Hover Effect - Light Flash */}
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            </div>
        ))}
        </div>
      </div>

      {/* --- LIGHTBOX GALLERY --- */}
      {selectedEvent && (
        <div 
            className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-300"
            onClick={closeGallery} // CLICK OUTSIDE TO CLOSE
        >
            
            {/* Close Button */}
            <button 
                onClick={(e) => { e.stopPropagation(); closeGallery(); }}
                className="absolute top-6 right-6 z-[110] text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-all"
            >
                <X size={32} />
            </button>

            {/* Navigation Left */}
            {selectedEvent.gallery.length > 1 && (
                <button 
                    onClick={prevImage}
                    className="absolute left-4 md:left-8 z-[110] text-white/70 hover:text-[#E11D48] hover:scale-110 transition-all p-2"
                >
                    <ChevronLeft size={48} />
                </button>
            )}

            {/* Main Image Container */}
            <div className="relative w-full h-full p-4 md:p-12 flex flex-col items-center justify-center pointer-events-none">
                <div 
                    className="relative max-w-full max-h-full pointer-events-auto"
                    onClick={(e) => e.stopPropagation()} // PREVENT CLOSING WHEN CLICKING IMAGE
                >
                    <img 
                        src={selectedEvent.gallery[currentImageIndex]} 
                        alt={`${selectedEvent.title}`} 
                        loading="lazy"
                        className="max-h-[80vh] max-w-full object-contain shadow-2xl rounded-sm" 
                    />
                    
                    {/* Caption */}
                    <div className="absolute -bottom-10 left-0 w-full text-center">
                         <h3 className="text-xl font-bold text-white uppercase tracking-wider mb-2">{selectedEvent.title}</h3>
                         
                         {/* Share Buttons */}
                         <div className="flex items-center justify-center gap-4 pointer-events-auto">
                            <button 
                                onClick={handleFacebookShare}
                                className="text-white/70 hover:text-[#1877F2] transition-colors p-2 bg-white/10 rounded-full hover:bg-white/20"
                                title="Share on Facebook"
                            >
                                <Facebook size={18} />
                            </button>
                            <button 
                                onClick={handleTwitterShare}
                                className="text-white/70 hover:text-[#1DA1F2] transition-colors p-2 bg-white/10 rounded-full hover:bg-white/20"
                                title="Share on Twitter"
                            >
                                <Twitter size={18} />
                            </button>
                            <button 
                                onClick={handleCopyLink}
                                className={`text-white/70 transition-colors p-2 bg-white/10 rounded-full hover:bg-white/20 ${isCopied ? 'text-green-400' : 'hover:text-white'}`}
                                title="Copy Link"
                            >
                                {isCopied ? <Check size={18} /> : <LinkIcon size={18} />}
                            </button>
                         </div>
                    </div>
                </div>
            </div>

             {/* Navigation Right */}
             {selectedEvent.gallery.length > 1 && (
                <button 
                    onClick={nextImage}
                    className="absolute right-4 md:right-8 z-[110] text-white/70 hover:text-[#E11D48] hover:scale-110 transition-all p-2"
                >
                    <ChevronRight size={48} />
                </button>
            )}
        </div>
      )}
    </section>
  );
};

export default EventSection;
