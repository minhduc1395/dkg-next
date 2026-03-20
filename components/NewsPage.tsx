'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Loader2, ArrowRight, ArrowLeft, Grid } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { NewsArticleInput } from '../types';
import { fetchSmartNews, fetchMoreNews } from '../services/newsService';

const NewsPage: React.FC = () => {
  const searchParams = useSearchParams();
  
  // VIEW MODES: 'magazine' (default) or 'list' (view all)
  const isListView = searchParams.get('view') === 'list';
  const categoryFilter = searchParams.get('category');

  const [newsData, setNewsData] = useState<NewsArticleInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Helper to merge Hot News into Daily News for grouping
  const getSectionCategory = (rawCategory: string) => {
      if (!rawCategory) return '';
      // Normalize check to be case-insensitive
      if (rawCategory.trim().toLowerCase() === 'hot news') return 'Daily News';
      return rawCategory;
  };

  // Set Document Title & Scroll to Top on View Change
  useEffect(() => {
    if (isListView) {
        document.title = categoryFilter ? `${categoryFilter} News | DKG` : "All News | DKG";
    } else {
        document.title = "DKG News | The Gate way to Vietnam";
    }
    
    // Scroll to top when switching views or categories
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [isListView, categoryFilter]);

  // Initial Load
  useEffect(() => {
      const initLoad = async () => {
          setLoading(true);
          const data = await fetchSmartNews();
          // Deduplicate
          const uniqueData = Array.from(new Map(data.map(item => [item.id, item])).values());
          setNewsData(uniqueData);
          setLoading(false);
      };
      
      initLoad();
  }, []);

  // Handle Load More (Only for List View)
  const handleLoadMore = async () => {
      setLoadingMore(true);
      try {
          const currentCount = newsData.length;
          // Fetch next 9 items
          const moreData = await fetchMoreNews(currentCount, currentCount + 9);
          
          if (moreData.length > 0) {
              setNewsData(prev => {
                  const combined = [...prev, ...moreData];
                  // Deduplicate just in case
                  return Array.from(new Map(combined.map(item => [item.id, item])).values());
              });
          }
      } catch (error) {
          console.error("Error loading more news:", error);
      } finally {
          setLoadingMore(false);
      }
  };

  if (loading) {
      return (
          <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-black text-white">
              <div className="flex flex-col items-center">
                  <Loader2 size={40} className="text-[#E11D48] animate-spin mb-4" />
                  <p className="text-gray-400 font-bold tracking-widest uppercase">Loading News...</p>
              </div>
          </div>
      );
  }

  // --- VIEW 1: LIST VIEW (Standard Grid - "The Old Design") ---
  if (isListView) {
      const displayData = categoryFilter 
          ? newsData.filter(item => getSectionCategory(item.category) === categoryFilter)
          : newsData;

      return (
          <div className="pt-24 pb-20 min-h-screen relative text-white bg-black animate-in fade-in duration-300">
               {/* Background */}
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

               <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6">
                   {/* Header & Back Button */}
                   <div className="mb-12">
                       <Link href="/news" className="inline-flex items-center text-gray-400 hover:text-[#E11D48] mb-6 font-bold uppercase tracking-widest text-sm transition-colors group">
                           <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Magazine
                       </Link>
                       <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">
                           {categoryFilter ? `${categoryFilter} News` : 'All Headlines'}
                       </h1>
                       <p className="text-gray-400 mt-2">
                           {categoryFilter ? `Browse all updates regarding ${categoryFilter}.` : 'Archive of all latest news and updates.'}
                       </p>
                   </div>

                   {/* The Grid */}
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                       {displayData.map(item => (
                           <Link key={item.id} href={`/news/${item.category.toLowerCase().replace(/\s+/g, '-')}/${item.slug}`} className="group bg-zinc-900/50 border border-white/5 rounded-xl overflow-hidden hover:border-[#E11D48]/50 transition-all hover:-translate-y-1">
                               <div className="aspect-video overflow-hidden relative">
                                   <img 
                                       src={item.image_url} 
                                       alt={item.title} 
                                       className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
                                   />
                                   <div className="absolute top-4 left-4 bg-[#E11D48] text-white text-[10px] font-bold px-2 py-1 uppercase shadow-md">
                                       {item.category}
                                   </div>
                               </div>
                               <div className="p-6">
                                   <div className="flex items-center gap-2 text-xs text-gray-500 mb-3 font-bold uppercase">
                                       <Clock size={12} /> {item.date}
                                   </div>
                                   <h3 className="text-xl font-bold leading-tight mb-3 group-hover:text-[#E11D48] transition-colors line-clamp-2">
                                       {item.title}
                                   </h3>
                                   <p className="text-gray-400 text-sm line-clamp-3 leading-relaxed">
                                       {item.summary}
                                   </p>
                                   <div className="mt-4 flex items-center text-xs font-bold uppercase tracking-widest text-gray-500 group-hover:text-white transition-colors">
                                       Read More <ArrowRight size={12} className="ml-1 group-hover:translate-x-1 transition-transform" />
                                   </div>
                               </div>
                           </Link>
                       ))}
                   </div>

                   {/* Load More Button */}
                   <div className="flex justify-center">
                       <button 
                           onClick={handleLoadMore}
                           disabled={loadingMore}
                           className="bg-white text-black px-5 py-2.5 md:px-8 md:py-3 rounded-full font-bold uppercase tracking-widest text-xs md:text-sm hover:bg-[#E11D48] hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                       >
                           {loadingMore ? <Loader2 className="animate-spin" size={16} /> : <Grid size={16} className="md:w-5 md:h-5" />}
                           {loadingMore ? 'Loading...' : 'Load More Articles'}
                       </button>
                   </div>
               </div>
          </div>
      );
  }

  // --- VIEW 2: MAGAZINE LAYOUT (Default) ---
  
  // 1. HERO SECTION (Latest News)
  const heroMain = newsData[0];
  const heroMiddle = newsData.slice(1, 4);
  const heroRight = newsData.slice(4, 10);

  // 2. CATEGORY SECTION
  const categories = Array.from(new Set(newsData.map(item => getSectionCategory(item.category)))).filter(c => c);
  
  const getCategoryNews = (sectionCategory: string) => {
      return newsData.filter(item => getSectionCategory(item.category) === sectionCategory);
  };

  return (
    <div className="pt-24 pb-0 min-h-screen relative text-white bg-black animate-in fade-in duration-500">
      
      {/* Background */}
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

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 mb-20">
        
        {/* PAGE HEADER */}
        <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
            <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white">DKG <span className="text-[#E11D48]">Weekly</span></h1>
            <span className="text-gray-500 text-sm font-bold uppercase tracking-widest hidden md:block">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
        </div>

        {/* --- SECTION 1: HERO GRID (LATEST NEWS) --- */}
        {newsData.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-20 border-b border-white/10 pb-12">
            
            {/* COLUMN 1: MAIN STORY (6 cols) */}
            {heroMain && (
                <div className="lg:col-span-6 group">
                    <Link href={`/news/${heroMain.category.toLowerCase().replace(/\s+/g, '-')}/${heroMain.slug}`} className="block">
                        <div className="relative aspect-video overflow-hidden rounded-xl mb-4 border border-white/10">
                            <img 
                                src={heroMain.image_url} 
                                alt={heroMain.title} 
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                            />
                            <div className="absolute top-4 left-4 bg-[#E11D48] text-white text-xs font-bold px-3 py-1 uppercase shadow-md">
                                Latest Drop
                            </div>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-gray-400 font-bold uppercase mb-2">
                             <span className="text-[#E11D48]">{heroMain.category}</span>
                             <span className="w-1 h-1 bg-gray-600 rounded-full"></span>
                             <span className="flex items-center gap-1"><Clock size={12} /> {heroMain.date}</span>
                        </div>
                        <h2 className="text-2xl md:text-4xl font-black leading-tight mb-3 group-hover:text-[#E11D48] transition-colors">
                            {heroMain.title}
                        </h2>
                        <p className="text-gray-400 text-base leading-relaxed line-clamp-3">
                            {heroMain.summary || "Click to read the full story on DKG Weekly."}
                        </p>
                    </Link>
                </div>
            )}

            {/* COLUMN 2: SUB STORIES (3 cols) - Thumbnails + Titles */}
            <div className="lg:col-span-3 flex flex-col gap-6 lg:border-r border-white/10 lg:pr-6">
                {heroMiddle.map(item => (
                    <Link key={item.id} href={`/news/${item.category.toLowerCase().replace(/\s+/g, '-')}/${item.slug}`} className="group flex flex-col gap-2">
                         <div className="aspect-[3/2] overflow-hidden rounded-lg border border-white/10">
                            <img 
                                src={item.image_url} 
                                alt={item.title} 
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                            />
                         </div>
                         <div>
                            <span className="text-[10px] text-[#E11D48] font-bold uppercase block mb-1">{item.category}</span>
                            <h3 className="font-bold text-base leading-snug group-hover:text-[#E11D48] transition-colors line-clamp-3">
                                {item.title}
                            </h3>
                         </div>
                    </Link>
                ))}
            </div>

            {/* COLUMN 3: HEADLINES (3 cols) - Text Only List */}
            <div className="lg:col-span-3 pl-0 lg:pl-2">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-4 flex justify-between items-center">
                    Headlines 
                    {/* CHANGED LINK: Points to List View */}
                    <Link href="/news?view=list" className="text-[#E11D48] hover:underline cursor-pointer">See All</Link>
                </h3>
                <div className="flex flex-col gap-0">
                    {heroRight.map((item, idx) => (
                        <Link 
                            key={item.id} 
                            href={`/news/${item.category.toLowerCase().replace(/\s+/g, '-')}/${item.slug}`} 
                            className={`group py-3 border-b border-white/10 ${idx === 0 ? 'pt-0' : ''}`}
                        >
                             <div className="flex gap-2 mb-1">
                                <span className="w-1.5 h-1.5 bg-[#E11D48] rounded-full mt-1.5 shrink-0 group-hover:scale-125 transition-transform"></span>
                                <h4 className="text-sm font-semibold text-gray-200 group-hover:text-white leading-snug">
                                    {item.title}
                                </h4>
                             </div>
                             <span className="text-[10px] text-gray-600 font-mono pl-3.5 block">
                                 {item.date}
                             </span>
                        </Link>
                    ))}
                </div>
            </div>

        </div>
        )}

        {/* --- SECTION 2: CATEGORIZED NEWS --- */}
        <div className="flex flex-col gap-16">
            {categories.map(category => {
                const catItems = getCategoryNews(category);
                if (catItems.length === 0) return null;

                const catFeatured = catItems[0];
                const catList = catItems.slice(1, 5); // Take next 4

                return (
                    <div key={category} className="border-t border-white/10 pt-8">
                        {/* Category Header */}
                        <div className="flex items-center justify-between mb-6">
                             <div className="flex items-center gap-3">
                                 <div className="w-3 h-8 bg-[#E11D48] rounded-sm"></div>
                                 <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight">{category}</h2>
                             </div>
                             {/* CHANGED LINK: Points to List View with Category Filter */}
                             <Link 
                                href={`/news?view=list&category=${encodeURIComponent(category)}`}
                                className="text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-white flex items-center gap-1 transition-colors"
                             >
                                 View All {category} <ArrowRight size={14} />
                             </Link>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            
                            {/* Left: Featured Article (2/3) */}
                            <div className="lg:col-span-2">
                                <Link href={`/news/${catFeatured.category.toLowerCase().replace(/\s+/g, '-')}/${catFeatured.slug}`} className="group grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-900/30 border border-white/5 rounded-2xl overflow-hidden hover:border-[#E11D48]/30 transition-colors p-4 md:p-0">
                                     <div className="aspect-video md:aspect-auto md:h-full overflow-hidden rounded-lg md:rounded-none">
                                        <img 
                                            src={catFeatured.image_url} 
                                            alt={catFeatured.title} 
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                                        />
                                     </div>
                                     <div className="flex flex-col justify-center md:pr-8 md:py-8">
                                          <div className="text-[10px] font-bold text-[#E11D48] uppercase mb-2 tracking-wider flex items-center gap-2">
                                              {catFeatured.category} <span className="w-1 h-1 bg-gray-500 rounded-full"></span> {catFeatured.date}
                                          </div>
                                          <h3 className="text-xl md:text-2xl font-bold leading-tight mb-3 group-hover:text-[#E11D48] transition-colors">
                                              {catFeatured.title}
                                          </h3>
                                          <p className="text-gray-400 text-sm leading-relaxed line-clamp-3 mb-4">
                                              {catFeatured.summary}
                                          </p>
                                          <span className="text-xs font-bold uppercase text-white border-b border-[#E11D48] w-fit pb-0.5">Read Full Article</span>
                                     </div>
                                </Link>
                            </div>

                            {/* Right: List (1/3) */}
                            <div className="lg:col-span-1 flex flex-col gap-4">
                                {catList.map(item => (
                                    <Link key={item.id} href={`/news/${item.category.toLowerCase().replace(/\s+/g, '-')}/${item.slug}`} className="flex gap-4 group items-start">
                                         <div className="w-24 h-16 shrink-0 overflow-hidden rounded bg-zinc-800 border border-white/10">
                                            <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />
                                         </div>
                                         <div className="flex flex-col">
                                             <span className="text-[9px] text-[#E11D48] font-bold uppercase mb-0.5">{item.category}</span>
                                             <h4 className="text-sm font-bold leading-snug group-hover:text-[#E11D48] transition-colors line-clamp-2">
                                                 {item.title}
                                             </h4>
                                             <span className="text-[10px] text-gray-500 mt-1">{item.date}</span>
                                         </div>
                                    </Link>
                                ))}
                                {catList.length === 0 && (
                                    <p className="text-gray-500 text-sm italic">No more news in this category.</p>
                                )}
                            </div>

                        </div>
                    </div>
                );
            })}
        </div>

      </div>
    </div>
  );
};

export default NewsPage;
