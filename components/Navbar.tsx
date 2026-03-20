"use client";
import React, { useState, useEffect, useRef } from 'react';
import { NAV_ITEMS } from '../constants';
import { Menu, X, ChevronDown } from 'lucide-react';
import { useRouter } from 'next/navigation';

const Navbar: React.FC = () => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMobileDropdown, setActiveMobileDropdown] = useState<string | null>(null);
  
  const router = useRouter();
  
  // State for sliding pill animation
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });
  const navRef = useRef<HTMLDivElement>(null);

  // Prevent scrolling when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isMobileMenuOpen]);

  const toggleMobileSubmenu = (label: string) => {
    if (activeMobileDropdown === label) {
      setActiveMobileDropdown(null);
    } else {
      setActiveMobileDropdown(label);
    }
  };

  const handleNavClick = (e: React.MouseEvent, item: any) => {
    e.preventDefault();
    router.push(item.href);
    setIsMobileMenuOpen(false);
  };

  const handleSubItemClick = (e: React.MouseEvent, subHref: string) => {
      e.preventDefault();
      router.push(subHref);
      // 👈 THÊM ĐOẠN NÀY: Nếu link bấm vào không chứa dấu '#' (tức là link trang chính, ví dụ /business) thì cuộn lên đỉnh
      if (!subHref.includes('#')) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      setIsMobileMenuOpen(false);
      setActiveDropdown(null); // Close dropdown after click
  };

  // Handle hover for sliding pill and dropdown
  const handleMouseEnter = (e: React.MouseEvent<HTMLAnchorElement>, label: string) => {
    // Check if the hovered item has subItems
    const item = NAV_ITEMS.find(i => i.label === label);
    
    if (item?.subItems) {
        setActiveDropdown(label);
    } else {
        // If it doesn't have subItems (e.g. About Us, Company), close any open dropdown
        setActiveDropdown(null);
    }

    if (!navRef.current) return;
    
    const target = e.currentTarget;
    const containerRect = navRef.current.getBoundingClientRect();
    const itemRect = target.getBoundingClientRect();

    setPillStyle({
      left: itemRect.left - containerRect.left,
      width: itemRect.width,
      opacity: 1
    });
  };

  const handleMouseLeaveNav = () => {
    setActiveDropdown(null);
    setPillStyle(prev => ({ ...prev, opacity: 0 }));
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-md border-b border-white/10" role="navigation" aria-label="Main Navigation">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Logo - Changed from div to a for SEO */}
          <a 
            href="/"
            className="z-50 relative cursor-pointer no-underline flex items-center"
            onClick={(e) => {
                e.preventDefault();
                router.push('/');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="DKG Entertainment Home"
          >
            <img 
                src="https://i.postimg.cc/2qgLftP1/Untitled-design-(3).png" 
                alt="DKG Entertainment Logo - Home" 
                className="h-12 md:h-15 w-auto invert brightness-0" 
            />
          </a>

          {/* Desktop Menu */}
          <div 
            className="hidden md:flex items-center relative gap-1" 
            ref={navRef}
            onMouseLeave={handleMouseLeaveNav}
          >
            {/* Sliding White Background Pill */}
            <div 
                className="absolute bg-white rounded-full transition-all duration-200 ease-[cubic-bezier(0.4,0,0.2,1)] pointer-events-none z-0 shadow-[0_0_15px_rgba(255,255,255,0.4)]"
                style={{
                    left: pillStyle.left,
                    width: pillStyle.width,
                    height: '32px', // Height is 32px, so radius is 16px
                    opacity: pillStyle.opacity,
                    top: '50%',
                    transform: 'translateY(-50%)'
                }}
            />

            {NAV_ITEMS.map((item) => (
              <div 
                key={item.label} 
                className="relative group"
              >
                <a 
                  href={item.href} 
                  onClick={(e) => handleNavClick(e, item)}
                  onMouseEnter={(e) => handleMouseEnter(e, item.label)}
                  className="relative z-10 text-sm font-bold text-gray-300 hover:text-black transition-colors duration-200 tracking-wide px-5 py-1.5 block flex items-center gap-1 rounded-full"
                >
                  {item.label}
                </a>
                
                {/* Desktop Dropdown - Liquid Glass Style */}
                {item.subItems && (
                  <div 
                    className={`absolute left-0 top-full pt-3 w-56 transition-all duration-300 ease-out z-[60] ${
                      activeDropdown === item.label ? 'opacity-100 translate-y-0 visible' : 'opacity-0 translate-y-2 invisible'
                    }`}
                  >
                    {/* Inner Content with Glass Effect */}
                    <div className="relative bg-black/85 backdrop-blur-2xl border border-white/20 shadow-[0_0_30px_rgba(255,255,255,0.15)] rounded-[16px] p-1.5 flex flex-col overflow-hidden">
                       {/* Subtle top shine/gradient for glass reflection */}
                       <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-transparent opacity-50 pointer-events-none" />
                       
                      {item.subItems.map((sub) => (
                        <a 
                          key={sub.label} 
                          href={sub.href}
                          onClick={(e) => handleSubItemClick(e, sub.href)}
                          className="relative z-10 px-4 py-2.5 text-sm font-medium text-gray-300 rounded-[12px] hover:bg-white/20 hover:text-white transition-all duration-200 block truncate"
                        >
                          {sub.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Mobile Menu Toggle Button */}
          <button 
            className="md:hidden text-white z-50 relative p-2 focus:outline-none"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
             {isMobileMenuOpen ? null : <Menu size={28} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] md:hidden">
          {/* Blurred Background with 75% opacity */}
          <div 
            className="absolute inset-0 bg-black/75 backdrop-blur-lg animate-in fade-in duration-300"
            onClick={() => setIsMobileMenuOpen(false)}
          ></div>
          
          {/* Content Container */}
          <div className="relative h-full flex flex-col px-6 py-8 animate-in slide-in-from-right-10 duration-300 pointer-events-none">
             {/* Content wrapper with pointer events enabled */}
             <div className="pointer-events-auto flex flex-col h-full">
                {/* Header: Logo and Close Button */}
                <div className="flex justify-between items-center mb-10">
                   {/* Mobile Menu Logo */}
                   <img 
                        src="https://i.postimg.cc/2qgLftP1/Untitled-design-(3).png" 
                        alt="DKG Entertainment" 
                        className="h-8 w-auto invert brightness-0" 
                   />
                   <button 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-white p-2 rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Close menu"
                  >
                    <X size={32} />
                  </button>
                </div>

                {/* Menu Items */}
                <div className="flex flex-col space-y-6 overflow-y-auto pb-20 scrollbar-hide">
                  {NAV_ITEMS.map((item, index) => (
                    <div 
                      key={item.label} 
                      className="border-b border-white/10 pb-4 last:border-0 animate-in slide-in-from-bottom-4 fade-in duration-500"
                      style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'both' }}
                    >
                      <div 
                        className="flex items-center justify-between cursor-pointer group"
                        onClick={(e) => {
                          if (item.subItems) {
                            toggleMobileSubmenu(item.label);
                          } else {
                            handleNavClick(e, item);
                          }
                        }}
                      >
                        <a 
                          href={item.href}
                          className={`text-2xl font-bold tracking-tight transition-colors ${activeMobileDropdown === item.label ? 'text-[#E11D48]' : 'text-white'}`}
                          onClick={(e) => {
                             if (item.subItems) {
                               e.preventDefault();
                             } else {
                               handleNavClick(e, item);
                             }
                          }}
                        >
                          {item.label}
                        </a>
                        {item.subItems && (
                          <ChevronDown 
                            size={20} 
                            className={`text-gray-400 transition-transform duration-300 ${activeMobileDropdown === item.label ? 'rotate-180 text-[#E11D48]' : ''}`} 
                          />
                        )}
                      </div>

                      {/* Sub-menu Items */}
                      {item.subItems && (
                        <div 
                          className={`overflow-hidden transition-all duration-300 ease-in-out ${
                            activeMobileDropdown === item.label ? 'max-h-96 opacity-100 mt-4' : 'max-h-0 opacity-0 mt-0'
                          }`}
                        >
                          <div className="flex flex-col space-y-3 pl-4 border-l-2 border-[#E11D48]/30">
                            {item.subItems.map((sub) => (
                              <a
                                key={sub.label}
                                href={sub.href}
                                className="text-lg text-gray-400 hover:text-white transition-colors block"
                                onClick={(e) => handleSubItemClick(e, sub.href)}
                              >
                                {sub.label}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Footer Info inside Menu */}
                <div className="mt-auto text-gray-500 text-sm text-center pt-8 border-t border-white/10 animate-in fade-in duration-700 delay-300">
                   DKG Entertainment
                </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
