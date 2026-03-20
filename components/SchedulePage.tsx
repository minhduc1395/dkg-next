'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { usePathname } from 'next/navigation';
import { 
    Search, ChevronRight, ChevronLeft, Calendar as CalendarIcon, MapPin, 
    X, Info, Loader2, RefreshCw, ArrowDown 
} from 'lucide-react';
import { fetchScheduleEventsChunk, getScheduleTotalCount, fetchCalendarEvents, fetchEventSuggestions } from '../services/eventService';
import { ScheduleEvent, CalendarEvent } from '../types';

const ITEMS_PER_PAGE = 5;
// Updated Categories - Reordered for 3x3 Grid Layout
const CATEGORIES = [
    'All Events', 'K-POP', 'US-UK',
    'VIETNAM', 'EU', 'ASIA',
    'OTHERS'
];

// --- GEOGRAPHIC KEYWORDS CONFIGURATION ---
const LOCATION_KEYWORDS = {
    ASIA: [
        'KOREA', 'SOUTH KOREA', 'SEOUL', 'BUSAN', 'INCHEON',
        'JAPAN', 'TOKYO', 'OSAKA', 'NAGOYA',
        'SINGAPORE', 'THAILAND', 'BANGKOK', 
        'TAIWAN', 'TAIPEI', 'KAOHSIUNG',
        'CHINA', 'SHANGHAI', 'BEIJING', 'HONG KONG', 'MACAU',
        'MALAYSIA', 'KUALA LUMPUR', 
        'INDONESIA', 'JAKARTA', 
        'PHILIPPINES', 'MANILA'
    ],
    EU: [
        'UK', 'UNITED KINGDOM', 'LONDON', 'MANCHESTER',
        'FRANCE', 'PARIS', 
        'GERMANY', 'BERLIN', 'MUNICH', 'COLOGNE', 'FRANKFURT',
        'ITALY', 'ROME', 'MILAN', 
        'SPAIN', 'MADRID', 'BARCELONA', 
        'NETHERLANDS', 'AMSTERDAM', 
        'BELGIUM', 'BRUSSELS',
        'SWEDEN', 'STOCKHOLM', 
        'NORWAY', 'OSLO', 
        'DENMARK', 'COPENHAGEN', 
        'IRELAND', 'DUBLIN', 
        'SWITZERLAND', 'ZURICH',
        'POLAND', 'WARSAW',
        'AUSTRIA', 'VIENNA'
    ],
    USUK: [
        'USA', 'US', 'UNITED STATES', 'LOS ANGELES', 'NEW YORK', 'LAS VEGAS', 'CHICAGO', 'MIAMI', 'SAN FRANCISCO', 'ATLANTA',
        'UK', 'UNITED KINGDOM', 'LONDON', 'MANCHESTER',
        'CANADA', 'TORONTO', 'VANCOUVER', 'MONTREAL'
    ],
    VIETNAM: [
        'VIETNAM', 'HANOI', 'HO CHI MINH', 'HCM', 'DANANG'
    ]
};

const SchedulePage: React.FC = () => {
  const pathname = usePathname();

  // State for Data
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEvent[]>([]);
  const [calendarEventsData, setCalendarEventsData] = useState<CalendarEvent[]>([]);
  const [totalItems, setTotalItems] = useState(0); // Total count from DB
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // State for View
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('All Events');
  const [displayedEvents, setDisplayedEvents] = useState<ScheduleEvent[]>([]);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(''); // Value sent to API
  const [isSearchTriggered, setIsSearchTriggered] = useState(false); // For visual feedback on Enter
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  
  // Calendar View State - Default to Current Month
  const [currentViewDate, setCurrentViewDate] = useState(new Date());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Set Document Title
  useEffect(() => {
    document.title = "DKG Schedule | The Gate way to Vietnam";
  }, []);

  // --- DEBOUNCE LOGIC & SUGGESTIONS ---
  useEffect(() => {
    const handler = setTimeout(async () => {
      setDebouncedSearchQuery(searchQuery);
      
      // Fetch suggestions if query is long enough
      if (searchQuery.trim().length > 1) {
          const newSuggestions = await fetchEventSuggestions(searchQuery);
          setSuggestions(newSuggestions);
          setShowSuggestions(newSuggestions.length > 0);
      } else {
          setSuggestions([]);
          setShowSuggestions(false);
      }
    }, 500); // 500ms delay

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  const handleSuggestionClick = (suggestion: string) => {
      setSearchQuery(suggestion);
      setDebouncedSearchQuery(suggestion);
      setShowSuggestions(false);
      setIsSearchTriggered(true);
      setTimeout(() => setIsSearchTriggered(false), 200);
  };

  // 1. Fetch Initial Data (Count + First 15 items) based on Sort & Search
  // Triggered when DebouncedSearch or Category changes
  useEffect(() => {
    const loadInitialData = async () => {
        try {
            setLoading(true);
            // Commented out to keep previous results visible under blur while searching
            // setScheduleEvents([]); 
            setCurrentPage(1);
            
            // Get Total Count first (Filtered by Search)
            const count = await getScheduleTotalCount(debouncedSearchQuery);
            setTotalItems(count);

            // Fetch initial buffer: 500 items to ensure we have enough for sorting
            const initialChunk = await fetchScheduleEventsChunk(0, 499, 'default', 'asc', debouncedSearchQuery);
            setScheduleEvents(initialChunk);

            // Fetch Calendar Data separately (only if not already loaded)
            if (calendarEventsData.length === 0) {
                const calendarData = await fetchCalendarEvents();
                setCalendarEventsData(calendarData);
            }

        } catch (error) {
            console.error("Failed to fetch events", error);
        } finally {
            setLoading(false);
        }
    };
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearchQuery]); 

  // Handle Manual Refresh (Reloads logic)
  const handleRefresh = async () => {
      try {
          setRefreshing(true);
          setLoading(true);
          // Keep data visible under blur during refresh as well
          // setScheduleEvents([]); 
          const count = await getScheduleTotalCount(debouncedSearchQuery);
          setTotalItems(count);
          const initialChunk = await fetchScheduleEventsChunk(0, 499, 'default', 'asc', debouncedSearchQuery);
          setScheduleEvents(initialChunk);
          setCurrentPage(1);
      } catch (error) {
          console.error("Failed to refresh schedule", error);
      } finally {
          setLoading(false);
          setRefreshing(false);
      }
  };

  // Handle Enter Key for Visual Feedback
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
          setIsSearchTriggered(true);
          setTimeout(() => setIsSearchTriggered(false), 200);
      }
  };

  // 2. Hash handler
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hash === '#calendar') {
        setIsCalendarOpen(true);
    }
  }, [pathname]);

  // 3. Filtering & Sorting Logic
  const filteredEvents = useMemo(() => {
    let filtered = [...scheduleEvents];

    // --- STEP 1: CATEGORY FILTER ---
    if (selectedCategory !== 'All Events') {
        filtered = filtered.filter(event => {
            const genre = (event.genre || '').trim();
            const location = (event.location || '').toUpperCase();
            const normalizedGenre = genre.replace(/[\s\-_/\\]/g, '').toUpperCase();
            
            if (selectedCategory === 'ASIA') return LOCATION_KEYWORDS.ASIA.some(key => location.includes(key));
            if (selectedCategory === 'EU') return LOCATION_KEYWORDS.EU.some(key => location.includes(key));
            if (selectedCategory === 'US-UK') return LOCATION_KEYWORDS.USUK.some(key => location.includes(key));
            if (selectedCategory === 'VIETNAM') return LOCATION_KEYWORDS.VIETNAM.some(key => location.includes(key));

            const isKpop = normalizedGenre === 'KPOP';
            if (selectedCategory === 'K-POP') return isKpop;
            
            if (selectedCategory === 'OTHERS') {
                const isAsia = LOCATION_KEYWORDS.ASIA.some(key => location.includes(key));
                const isEu = LOCATION_KEYWORDS.EU.some(key => location.includes(key));
                const isUsUkLoc = LOCATION_KEYWORDS.USUK.some(key => location.includes(key));
                const isVietnam = LOCATION_KEYWORDS.VIETNAM.some(key => location.includes(key));
                return !isKpop && !isAsia && !isEu && !isUsUkLoc && !isVietnam;
            }
            return true;
        });
    }

    // --- STEP 2: CUSTOM SORT (Upcoming first, then Past) ---
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const upcoming = filtered.filter(event => {
        const eventDate = new Date(
            parseInt(event.year), 
            parseInt(event.month) - 1, 
            event.day ? parseInt(event.day) : 1
        );
        return eventDate >= now;
    }).sort((a, b) => {
        const dateA = new Date(parseInt(a.year), parseInt(a.month) - 1, a.day ? parseInt(a.day) : 1);
        const dateB = new Date(parseInt(b.year), parseInt(b.month) - 1, b.day ? parseInt(b.day) : 1);
        return dateA.getTime() - dateB.getTime();
    });

    const past = filtered.filter(event => {
        const eventDate = new Date(
            parseInt(event.year), 
            parseInt(event.month) - 1, 
            event.day ? parseInt(event.day) : 1
        );
        return eventDate < now;
    }).sort((a, b) => {
        const dateA = new Date(parseInt(a.year), parseInt(a.month) - 1, a.day ? parseInt(a.day) : 1);
        const dateB = new Date(parseInt(b.year), parseInt(b.month) - 1, b.day ? parseInt(b.day) : 1);
        return dateB.getTime() - dateA.getTime(); // Recent past first
    });

    return [...upcoming, ...past];
  }, [scheduleEvents, selectedCategory]);

  // 4. Handle Page Change
  const handlePageChange = async (newPage: number) => {
      setCurrentPage(newPage);
  };

  // 5. Calculate Total Pages
  const isCategoryFiltering = selectedCategory !== 'All Events';
  const effectiveTotalItems = isCategoryFiltering ? filteredEvents.length : totalItems;
  const totalPages = Math.max(1, Math.ceil(effectiveTotalItems / ITEMS_PER_PAGE));

  useEffect(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    setDisplayedEvents(filteredEvents.slice(startIndex, endIndex));
  }, [currentPage, filteredEvents]);

  // Scroll to top of list on page change
  useEffect(() => {
      // Use a small timeout to ensure the DOM has updated and layout is stable
      const timer = setTimeout(() => {
          const scheduleList = document.getElementById('schedule-list');
          if (scheduleList) {
              const yOffset = -100; // Offset for sticky header
              const y = scheduleList.getBoundingClientRect().top + window.pageYOffset + yOffset;
              window.scrollTo({ top: y, behavior: 'auto' }); // Use auto for instant scroll to avoid conflicts
          } else {
              window.scrollTo({ top: 0, behavior: 'auto' });
          }
      }, 100);
      
      return () => clearTimeout(timer);
  }, [currentPage]);

  // Body lock
  useEffect(() => {
    const navbar = document.querySelector('nav');
    if (isCalendarOpen) {
      document.body.style.overflow = 'hidden';
      if (navbar) { navbar.style.opacity = '0'; navbar.style.pointerEvents = 'none'; }
    } else {
      document.body.style.overflow = '';
      if (navbar) { navbar.style.opacity = ''; navbar.style.pointerEvents = ''; }
    }
    return () => {
      document.body.style.overflow = '';
      if (navbar) { navbar.style.opacity = ''; navbar.style.pointerEvents = ''; }
    };
  }, [isCalendarOpen]);

  const handleFeatureNotAvailable = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleCategoryChange = (category: string) => {
      setSelectedCategory(category);
      setCurrentPage(1); 
  };

  // --- CALENDAR LOGIC (UNCHANGED) ---
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => {
      const day = new Date(year, month, 1).getDay();
      return day === 0 ? 6 : day - 1;
  };
  const handlePrevMonth = () => setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() - 1, 1));
  const handleNextMonth = () => setCurrentViewDate(new Date(currentViewDate.getFullYear(), currentViewDate.getMonth() + 1, 1));
  const handleJumpToToday = () => setCurrentViewDate(new Date());
  const handleMonthSelect = (e: React.ChangeEvent<HTMLSelectElement>) => setCurrentViewDate(new Date(currentViewDate.getFullYear(), parseInt(e.target.value), 1));
  const handleYearSelect = (e: React.ChangeEvent<HTMLSelectElement>) => setCurrentViewDate(new Date(parseInt(e.target.value), currentViewDate.getMonth(), 1));
  
  const isEventOnDay = (event: CalendarEvent, currentDay: Date) => {
      const start = new Date(event.start);
      const end = new Date(event.end);
      const current = new Date(currentDay.getFullYear(), currentDay.getMonth(), currentDay.getDate()).getTime();
      const s = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime();
      const e = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime();
      return event.allDay ? (current >= s && current < e) : (current >= s && current <= e);
  };
  const isStartOfDay = (event: CalendarEvent, currentDay: Date) => {
      const start = new Date(event.start);
      return start.getDate() === currentDay.getDate() && start.getMonth() === currentDay.getMonth() && start.getFullYear() === currentDay.getFullYear();
  };
  const isEndOfDay = (event: CalendarEvent, currentDay: Date) => {
      const end = new Date(event.end);
      const effectiveEnd = event.allDay ? new Date(end.getTime() - 86400000) : end;
      return effectiveEnd.getDate() === currentDay.getDate() && effectiveEnd.getMonth() === currentDay.getMonth() && effectiveEnd.getFullYear() === currentDay.getFullYear();
  };

  const renderCalendarContent = () => {
    const year = currentViewDate.getFullYear();
    const month = currentViewDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const startOffset = getFirstDayOfMonth(year, month);
    const daysInPrevMonth = getDaysInMonth(year, month - 1);
    const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const currentYear = new Date().getFullYear();
    const yearsRange = Array.from({length: 8}, (_, i) => currentYear - 2 + i);

    return (
        <div className="border border-white/10 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(255,255,255,0.05)] w-full max-w-7xl mx-auto max-h-[85vh] md:max-h-[90vh] flex flex-col relative text-white bg-black/[0.87]">
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                {/* World Map Background Image */}
                <div 
                  className="absolute inset-0 bg-[length:100%_auto] md:bg-cover bg-center bg-no-repeat blur-[3px] opacity-30 grayscale brightness-[0.2]"
                  style={{ backgroundImage: "url('https://i.postimg.cc/mDJT4v9r/IMG-8106.jpg')" }}
                />
                {/* Dark Overlays for depth and focus */}
                <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-80"></div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_90%)] opacity-60"></div>
            </div>
            <div className="relative z-10 flex flex-col h-full overflow-hidden">
                <button onClick={() => setIsCalendarOpen(false)} className="absolute top-4 right-4 z-50 text-gray-400 hover:text-white transition-colors bg-black/50 rounded-full p-2 border border-zinc-700">
                    <X size={20} />
                </button>
                <div className="bg-black/50 p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-white/10 shrink-0 relative z-20">
                    <div className="flex items-center gap-2">
                        <button onClick={handlePrevMonth} className="w-10 h-10 flex items-center justify-center hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-600 bg-zinc-900"><ChevronLeft size={20} /></button>
                        <button onClick={handleNextMonth} className="w-10 h-10 flex items-center justify-center hover:bg-zinc-800 rounded-lg transition-colors border border-zinc-600 bg-zinc-900"><ChevronRight size={20} /></button>
                        <button onClick={handleJumpToToday} className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-600 rounded-lg text-sm font-bold ml-2 transition-colors uppercase tracking-wider">Today</button>
                    </div>
                    <h2 className="text-2xl md:text-4xl font-black uppercase tracking-tighter text-center order-first md:order-none w-full md:w-auto">{monthNames[month]} <span className="text-[#E11D48]">{year}</span></h2>
                    <div className="flex items-center gap-2 mr-0 md:mr-10">
                        <div className="relative"><select value={month} onChange={handleMonthSelect} className="appearance-none pl-4 pr-10 py-2 bg-zinc-900 border border-zinc-600 rounded-lg font-bold text-sm text-white cursor-pointer focus:outline-none focus:border-[#E11D48] hover:bg-zinc-800 transition-colors uppercase tracking-wide">{monthNames.map((m, idx) => (<option key={m} value={idx}>{m}</option>))}</select><div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"><ChevronRight size={14} className="rotate-90" /></div></div>
                        <div className="relative"><select value={year} onChange={handleYearSelect} className="appearance-none pl-4 pr-10 py-2 bg-zinc-900 border border-zinc-600 rounded-lg font-bold text-sm text-white cursor-pointer focus:outline-none focus:border-[#E11D48] hover:bg-zinc-800 transition-colors uppercase tracking-wide">{yearsRange.map(y => (<option key={y} value={y}>{y}</option>))}</select><div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"><ChevronRight size={14} className="rotate-90" /></div></div>
                    </div>
                </div>
                <div className="overflow-y-auto flex-1 bg-transparent overscroll-y-contain">
                    <div className="grid grid-cols-7 bg-black/80 sticky top-0 z-10 border-b border-white/10">
                        {daysOfWeek.map(day => (<div key={day} className="py-4 text-center font-bold text-xs uppercase tracking-[0.2em] text-zinc-400 border-r border-white/10 last:border-r-0">{day}</div>))}
                    </div>
                    <div className="grid grid-cols-7 bg-white/10 gap-[1px] border-b border-white/10">
                        {Array.from({ length: startOffset }).map((_, i) => (<div key={`prev-${i}`} className="min-h-[100px] md:min-h-[150px] bg-black/40 p-2 text-zinc-600 font-medium"><span className="block text-center mb-1">{daysInPrevMonth - startOffset + i + 1}</span></div>))}
                        {Array.from({ length: daysInMonth }).map((_, i) => {
                            const dayNum = i + 1;
                            const cellDate = new Date(year, month, dayNum);
                            const isToday = new Date().getDate() === dayNum && new Date().getMonth() === month && new Date().getFullYear() === year;
                            const eventsOnDay = calendarEventsData.filter(e => isEventOnDay(e, cellDate)).sort((a, b) => a.start.localeCompare(b.start));
                            return (
                                <div key={`curr-${i}`} className={`min-h-[100px] md:min-h-[150px] bg-black/60 hover:bg-black/80 p-0 relative group transition-all duration-200 border border-transparent hover:border-[#E11D48]`}>
                                    <div className="flex justify-center py-2"><span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${isToday ? 'bg-[#E11D48] text-white' : 'text-white/70'}`}>{dayNum}</span></div>
                                    <div className="flex flex-col gap-[2px] w-full">
                                        {eventsOnDay.map((evt) => {
                                            const isStart = isStartOfDay(evt, cellDate);
                                            const isEnd = isEndOfDay(evt, cellDate);
                                            return (
                                                <div key={`${evt.id}-${dayNum}`} className={`h-6 md:h-7 text-[10px] md:text-xs px-2 flex items-center font-bold cursor-pointer text-white shadow-sm overflow-hidden whitespace-nowrap ${isStart ? 'rounded-l-md ml-1' : ''} ${isEnd ? 'rounded-r-md mr-1' : ''} ${!isStart ? '-ml-[1px]' : ''} ${!isEnd ? '-mr-[1px]' : ''}`} style={{ backgroundColor: evt.color || '#E11D48' }} title={evt.title}>
                                                    {(isStart || cellDate.getDay() === 1) && (<span className="truncate w-full drop-shadow-md">{evt.displayTitle || evt.title}</span>)}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                        {Array.from({ length: 42 - (daysInMonth + startOffset) }).map((_, i) => (<div key={`next-${i}`} className="min-h-[100px] md:min-h-[150px] bg-black/40 p-2 text-zinc-600 font-medium"><span className="block text-center mb-1">{i + 1}</span></div>))}
                    </div>
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="pt-24 pb-20 min-h-screen relative">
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
      <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
      
      {/* --- SUBTLE LOADING OVERLAY (BLUR RESULTS) --- */}
      {loading && (
          <div className="absolute inset-0 z-50 flex items-start justify-center pt-64 bg-black/20 backdrop-blur-[2px] h-screen transition-all duration-300">
              <div className="flex flex-col items-center justify-center p-6 rounded-2xl">
                   <Loader2 size={30} className="text-[#E11D48] animate-spin mb-3 opacity-90" />
                   <div className="text-white/90 font-bold tracking-[0.2em] uppercase text-sm flex items-end gap-1">
                      Searching event
                      <span className="flex pb-1 gap-0.5">
                          <span className="w-1 h-1 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                          <span className="w-1 h-1 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                          <span className="w-1 h-1 bg-white rounded-full animate-bounce"></span>
                      </span>
                  </div>
              </div>
          </div>
      )}

      {/* --- COMING SOON MODAL --- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300" onClick={closeModal}></div>
            <div className="relative bg-[#0F0F0F] border border-white/10 rounded-2xl p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col items-center text-center">
                <button onClick={closeModal} className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"><X size={20} /></button>
                <div className="w-16 h-16 bg-[#E11D48]/10 rounded-full flex items-center justify-center mb-6"><Info size={32} className="text-[#E11D48]" /></div>
                <h3 className="text-2xl font-bold text-white mb-2">Feature Coming Soon</h3>
                <p className="text-gray-400 mb-8 leading-relaxed">We are currently updating our real-time ticketing and search engine. Please check back later for the full experience.</p>
                <button onClick={closeModal} className="w-full py-3 bg-white text-black font-bold rounded-lg hover:bg-gray-200 transition-colors uppercase tracking-wider text-sm">Got it</button>
            </div>
        </div>
      )}

      {/* --- HEADER SECTION --- */}
      {!isCalendarOpen && (
      <div className="flex flex-col items-center mb-12 animate-in slide-in-from-top-4 duration-500">
        <div className="flex items-center gap-4 mb-8">
            <h1 className="text-3xl md:text-5xl font-black uppercase tracking-wide text-white">Event Calendar</h1>
            <button onClick={handleRefresh} disabled={refreshing} className="p-2 rounded-full hover:bg-zinc-800 transition-colors text-zinc-400 hover:text-[#E11D48]" title="Refresh Events">
                <RefreshCw size={24} className={refreshing ? "animate-spin text-[#E11D48]" : ""} />
            </button>
        </div>
        
        {/* Search Bar Container */}
        <div className={`relative w-full max-w-2xl mb-6 group transition-transform duration-100 ease-out ${isSearchTriggered ? 'scale-[0.98]' : ''}`}>
          
          {/* Input Field */}
          <input 
              type="text" placeholder="Search by Artist, Tour or Genre..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)} // Delay to allow click
              onKeyDown={handleKeyDown}
              className={`
                 w-full bg-zinc-900/80 backdrop-blur-sm border border-zinc-700 text-white py-4 pl-14 pr-14 rounded-full 
                 focus:outline-none focus:border-[#E11D48] transition-all placeholder-gray-500
                 ${isSearchTriggered ? 'border-[#E11D48] shadow-[0_0_15px_rgba(225,29,72,0.3)]' : ''}
              `}
          />
          
          {/* Suggestions Dropdown */}
          {showSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  {suggestions.map((suggestion, index) => (
                      <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="w-full text-left px-6 py-3 text-sm text-gray-300 hover:bg-[#E11D48] hover:text-white transition-colors border-b border-zinc-800 last:border-0 flex items-center gap-3"
                      >
                          <Search size={14} className="opacity-50" />
                          {suggestion}
                      </button>
                  ))}
              </div>
          )}
          
          {/* Search Icon (Left) */}
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#E11D48] transition-colors" size={20} />
          
          {/* Action Button (Right) - Pink Circle with Arrow */}
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
             {loading && searchQuery ? (
                 <div className="mr-3"><Loader2 size={20} className="text-[#E11D48] animate-spin" /></div>
             ) : (
                <button 
                    className="bg-[#E11D48] text-white p-2 rounded-full hover:bg-[#be123c] transition-colors shadow-lg hover:shadow-[#E11D48]/50 flex items-center justify-center"
                    onClick={() => { setIsSearchTriggered(true); setTimeout(() => setIsSearchTriggered(false), 200); }}
                >
                    <ChevronRight size={20} />
                </button>
             )}
          </div>
        </div>
        
        <div className="grid grid-cols-3 gap-3 md:flex md:flex-wrap md:justify-center md:gap-4">
          {CATEGORIES.map((category) => (
            <button 
                key={category} 
                onClick={() => handleCategoryChange(category)} 
                className={`
                    border px-2 py-2 md:px-6 rounded-full text-[10px] md:text-sm font-medium transition-all w-full md:w-auto truncate
                    ${selectedCategory === category ? 'bg-white text-black border-white hover:bg-gray-200 hover:border-gray-200' : 'bg-transparent text-gray-300 border-zinc-700 hover:border-[#E11D48] hover:text-[#E11D48] backdrop-blur-sm'}
                    ${category === 'OTHERS' ? 'col-start-2' : ''}
                `}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
      )}

      {/* --- CONTENT SECTION --- */}
      {!isCalendarOpen && (
      <div className="mb-8 flex items-center justify-start border-b border-gray-800 pb-6">
         <button onClick={() => setIsCalendarOpen(true)} className="group flex items-center gap-2 md:gap-3 px-5 py-2.5 md:px-8 md:py-3 rounded-full bg-white text-black font-bold text-sm md:text-lg hover:bg-[#E11D48] hover:text-white transition-all duration-300 shadow-lg">
            <CalendarIcon size={16} className="md:w-5 md:h-5" /> <span className="uppercase tracking-wide">Upcoming Shows</span> <ChevronRight size={16} className="md:w-5 md:h-5 group-hover:translate-x-1 transition-transform ml-1" />
        </button>
      </div>
      )}
      
      {isCalendarOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4" style={{ zIndex: 9999 }}>
            <div className="absolute inset-0 z-0 overflow-hidden cursor-pointer" onClick={() => setIsCalendarOpen(false)}>
                {/* World Map Background Image */}
                <div 
                  className="absolute inset-0 bg-[length:100%_auto] md:bg-cover bg-center bg-no-repeat blur-[3px] opacity-30 grayscale brightness-[0.2]"
                  style={{ backgroundImage: "url('https://i.postimg.cc/mDJT4v9r/IMG-8106.jpg')" }}
                />
                {/* Dark Overlays for depth and focus */}
                <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-80"></div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_black_90%)] opacity-60"></div>
            </div>
            <div className="relative w-full max-w-5xl z-10 animate-in zoom-in-95 duration-300 pointer-events-none">
                <div className="pointer-events-auto">
                    {renderCalendarContent()}
                </div>
            </div>
        </div>
      )}
      
      {/* --- LIST VIEW --- */}
      <div id="schedule-list" className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300 relative">
        {/* Render displayedEvents regardless of loading state to keep them visible under blur */}
        {displayedEvents.length > 0 ? (
            displayedEvents.map((event) => {
            return (
                <div key={event.id} className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800 hover:border-zinc-600 rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center gap-6 md:gap-8 transition-all hover:bg-zinc-900/80 group">
                <div className="flex flex-row md:flex-col items-center justify-center font-bold leading-tight min-w-[100px] md:min-w-[120px] gap-4 md:gap-1 border-b md:border-b-0 md:border-r border-zinc-700 pb-4 md:pb-0 md:pr-6 md:h-full shrink-0">
                    <div className="flex flex-col items-center">
                        <span className="text-3xl md:text-4xl block text-white tracking-tighter font-black">{event.month}</span>
                        <span className="text-sm font-bold text-[#E11D48] tracking-widest">{event.year}</span>
                    </div>
                    {event.monthEnd && (event.month !== event.monthEnd || event.year !== event.yearEnd) && (
                        <>
                             <div className="md:hidden text-zinc-600 text-2xl font-light pb-2 select-none">-</div>
                             <div className="hidden md:block text-zinc-600 my-0.5"><ArrowDown size={18} strokeWidth={3} /></div>
                             <div className="flex flex-col items-center">
                                <span className="text-2xl block text-zinc-500 tracking-tighter font-black">{event.monthEnd}</span>
                                <span className="text-xs font-bold text-zinc-500 md:text-zinc-600 tracking-widest">{event.yearEnd}</span>
                            </div>
                        </>
                    )}
                </div>
                <div className="w-full md:w-56 h-40 md:h-32 rounded-xl overflow-hidden shrink-0 relative shadow-lg">
                    <img src={event.image} alt={event.artist} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded uppercase border border-white/10">{event.genre}</div>
                </div>
                <div className="flex-grow text-center md:text-left w-full">
                    <h3 className="text-2xl md:text-3xl font-black uppercase text-white mb-2 tracking-tight group-hover:text-[#E11D48] transition-colors">{event.artist}</h3>
                    <p className="text-gray-400 font-medium text-sm md:text-base mb-3 tracking-wide uppercase">{event.tour}</p>
                    <div className="flex items-center justify-center md:justify-start gap-2 text-gray-500 text-sm"><MapPin size={14} /><span>{event.location}</span></div>
                </div>
                <div className="shrink-0 w-full md:w-auto mt-2 md:mt-0">
                    <button onClick={() => { if (event.ticketLink && event.ticketLink.trim() !== '') { window.open(event.ticketLink, '_blank'); } else { handleFeatureNotAvailable(); } }} className="w-full md:w-auto bg-white text-black border border-white px-8 py-3 rounded-full font-bold text-sm hover:bg-[#E11D48] hover:text-white hover:border-[#E11D48] transition-all uppercase tracking-widest shadow-[0_0_15px_rgba(255,255,255,0.1)] hover:shadow-[0_0_20px_rgba(225,29,72,0.4)]">Find Tickets</button>
                </div>
                </div>
            );
        })
        ) : (
            !loading && (
                <div className="text-center py-20 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                    <p className="text-gray-400 text-lg">No events found in this category.</p>
                    <button onClick={() => handleCategoryChange('All Events')} className="mt-4 text-[#E11D48] hover:underline font-bold">View All Events</button>
                </div>
            )
        )}
      </div>

      {/* --- PAGINATION --- */}
      {totalPages > 0 && (
      <div className="flex justify-center gap-2 mt-16">
        {currentPage > 1 && (
            <button onClick={() => handlePageChange(Math.max(currentPage - 1, 1))} className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-bold shadow-lg hover:bg-gray-200 transition-colors">
                <ChevronLeft size={20} />
            </button>
        )}
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button key={page} onClick={() => handlePageChange(page)} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold shadow-lg transition-all ${currentPage === page ? 'bg-[#E11D48] text-white hover:bg-[#be123c]' : 'bg-white text-black hover:bg-gray-200'}`}>
                {page}
            </button>
        ))}
        {currentPage < totalPages && (
            <button onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))} className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center font-bold shadow-lg hover:bg-gray-200 transition-colors">
                <ChevronRight size={20} />
            </button>
        )}
      </div>
      )}
      
      </div>
    </div>
  );
};

export default SchedulePage;
