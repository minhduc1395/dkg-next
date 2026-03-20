"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Loader2, Clock, Check, Mail, Facebook, Twitter, Link as LinkIcon } from 'lucide-react';
import { getArticleBySlug, fetchRelatedArticles } from '../services/newsService';
import { NewsArticleInput } from '../types';

const NewsDetailPage: React.FC = () => {
  const params = useParams();
  const slug = params?.slug as string;
  const router = useRouter();
  
  const [article, setArticle] = useState<NewsArticleInput | null>(null);
  const [relatedArticles, setRelatedArticles] = useState<NewsArticleInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [contentLoading, setContentLoading] = useState(false); 
  const [processedContent, setProcessedContent] = useState<string>(''); 
  const [notFound, setNotFound] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    // Scroll to top when slug changes
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  // SEO: Update Title and Description dynamically
  useEffect(() => {
      if (article) {
          document.title = `${article.title} | DKG News`;
          // Update meta description if possible (simple DOM manipulation)
          const metaDesc = document.querySelector('meta[name="description"]');
          if (metaDesc) {
              metaDesc.setAttribute('content', article.summary || article.title);
          }
      } else {
          document.title = 'DKG News | The Gateway to Vietnam';
      }
  }, [article]);

  // Helper: Extract Google Doc ID from URL (Fallback)
  const extractGoogleDocId = (url: string): string | null => {
      try {
          const match = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
          return match ? match[1] : null;
      } catch (error) {
          return null;
      }
  };

  // Helper: Process HTML content while preserving styles and enabling responsiveness
  const processHtmlContent = (html: string): string => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      const body = doc.body;

      // 1. IMAGE LINK DETECTION & CONVERSION
      // Scans for P tags that contain ONLY an image URL (ending in jpg, png, webp, gif)
      // Converts them to <div class="article-image-container"><img ...></div>
      const pTags = body.querySelectorAll('p');
      const imgUrlRegex = /^(https?:\/\/[^\s]+?\.(?:jpg|jpeg|png|webp|gif))$/i;

      pTags.forEach(p => {
          const text = p.textContent?.trim() || '';
          
          // Determine the URL to check. 
          // Sometimes editors auto-link the URL, so we check if the P contains just an A tag with the URL.
          let urlToCheck = text;
          const childA = p.querySelector('a');
          
          // If <p><a href="...">url</a></p> or similar simple wrapping
          if (childA && p.childNodes.length === 1 && childA.textContent?.trim() === text) {
               urlToCheck = childA.getAttribute('href') || text;
          }

          if (imgUrlRegex.test(urlToCheck)) {
              // It is a valid image URL on a separate line
              const match = urlToCheck.match(imgUrlRegex);
              if (match) {
                  const imgUrl = match[1];
                  const div = doc.createElement('div');
                  div.className = 'article-image-container my-8 flex justify-center'; // Added flex centering
                  
                  // Construct the IMG tag
                  div.innerHTML = `<img src="${imgUrl}" class="article-img max-w-full h-auto rounded-lg shadow-lg" alt="Hình ảnh minh họa cho bài viết">`;
                  
                  // Replace the original P tag with the new DIV
                  p.replaceWith(div);
              }
          }
      });

      // 2. Extract and Preserve Styles (Head & Body)
      const headStyles = Array.from(doc.head.querySelectorAll('style')).map(s => s.outerHTML).join('\n');
      const bodyStyles = Array.from(doc.body.querySelectorAll('style')).map(s => s.outerHTML).join('\n');
      
      // 3. Process Existing Images (<img> tags that were already there)
      const images = body.querySelectorAll('img:not(.article-img)'); // Exclude ones we just added
      images.forEach(img => {
          img.classList.add('max-w-full', 'h-auto', 'block', 'mx-auto');
          
          if (!img.getAttribute('class')?.includes('custom') && !img.getAttribute('style')) {
              img.classList.add('rounded-lg', 'shadow-lg', 'my-8');
          }
      });

      // 4. Process Links
      const links = body.querySelectorAll('a');
      links.forEach(link => {
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
          
          // Style links for white background
          if (!link.getAttribute('class') && !link.getAttribute('style')) {
              link.classList.add('text-[#E11D48]', 'underline', 'hover:text-[#be123c]');
          }
      });

      // Remove empty paragraphs
      const paragraphs = body.querySelectorAll('p');
      paragraphs.forEach(p => {
          if (p.innerHTML.trim() === '' || p.innerHTML === '&nbsp;') {
              p.remove();
          }
      });

      return headStyles + '\n' + bodyStyles + '\n' + body.innerHTML;
  };

  useEffect(() => {
    const loadData = async () => {
        if (!slug) return;
        setLoading(true);
        setNotFound(false);
        setProcessedContent('');
        
        const data = await getArticleBySlug(slug);
        
        if (data) {
            setArticle(data);
            
            const storageUrl = data.dbstore_url || '';
            
            if (storageUrl && storageUrl.trim().startsWith('http')) {
                setContentLoading(true);
                
                const isGoogleDoc = storageUrl.includes('docs.google.com/document/d/');
                
                if (isGoogleDoc) {
                    const docId = extractGoogleDocId(storageUrl);
                    if (docId) {
                        try {
                            const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=html`;
                            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(exportUrl)}`;
                            const response = await fetch(proxyUrl);
                            if (!response.ok) throw new Error("Failed to fetch doc");
                            const json = await response.json();
                            if (json.contents) {
                                setProcessedContent(processHtmlContent(json.contents));
                            }
                        } catch (err) {
                            console.error("Error fetching Google Doc:", err);
                             setProcessedContent(`<div class="text-center p-4"><p class="text-red-400">Error loading content.</p><a href="${storageUrl}" target="_blank" class="text-[#E11D48] underline">Open Document</a></div>`);
                        }
                    }
                } else {
                    try {
                        console.log("Fetching HTML file from storage:", storageUrl);
                        const response = await fetch(storageUrl);
                        if (!response.ok) throw new Error(`Failed to fetch storage file: ${response.statusText}`);
                        const rawText = await response.text();
                        setProcessedContent(processHtmlContent(rawText));
                    } catch (error) {
                        console.error("Error fetching storage file:", error);
                        setProcessedContent(`<div class="text-center p-4 bg-zinc-100 rounded-lg"><p class="text-red-600 mb-2 font-bold">Unable to load article content.</p><a href="${storageUrl}" target="_blank" class="mt-4 inline-block text-[#E11D48] underline">Open Source File</a></div>`);
                    }
                }
                setContentLoading(false);
            } else {
                setProcessedContent('<p class="text-gray-500 italic">No content available.</p>');
            }

            const related = await fetchRelatedArticles(slug);
            setRelatedArticles(related);
        } else {
            setNotFound(true);
        }
        setLoading(false);
    };

    loadData();
  }, [slug]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const handleFacebookShare = () => {
      const url = encodeURIComponent(window.location.href);
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  const handleTwitterShare = () => {
      if (!article) return;
      const url = encodeURIComponent(window.location.href);
      const text = encodeURIComponent(`Check out this article: ${article.title}`);
      window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
  };

  if (loading) {
      return (
          <div className="min-h-screen pt-24 pb-20 flex items-center justify-center bg-black text-white">
              <div className="flex flex-col items-center">
                  <Loader2 size={40} className="text-[#E11D48] animate-spin mb-4" />
                  <p className="text-gray-400 font-bold tracking-widest uppercase">Loading Article...</p>
              </div>
          </div>
      );
  }

  if (notFound || !article) {
      return (
          <div className="min-h-screen pt-24 pb-20 flex flex-col items-center justify-center bg-black text-white text-center px-4">
              <h1 className="text-4xl font-black mb-4">Article Not Found</h1>
              <p className="text-gray-400 mb-8">The news article you are looking for does not exist or has been removed.</p>
              <Link href="/news" className="bg-[#E11D48] text-white px-6 py-3 rounded-full font-bold uppercase tracking-widest hover:bg-[#be123c] transition-colors">
                  Back to News
              </Link>
          </div>
      );
  }

  return (
    <div className="min-h-screen pt-24 pb-20 animate-in fade-in duration-500 relative text-white">
        
        {/* Background (Synchronized with Site) */}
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

        {/* Updated Width: max-w-7xl for wider content */}
        <div className="max-w-7xl mx-auto px-4 md:px-6 relative z-10">
            
            {/* Breadcrumb & Back */}
            <Link 
                href="/news"
                className="flex items-center text-gray-400 hover:text-[#E11D48] transition-colors mb-8 text-sm font-bold tracking-widest uppercase group w-fit"
            >
                <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
                Back to News
            </Link>

            {/* Header (On Dark Background) */}
            <div className="mb-4">
                <span className="text-[#E11D48] text-sm font-bold tracking-widest uppercase">News / {article.category}</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black uppercase leading-tight mb-8 max-w-5xl">
                {article.title}
            </h1>
            <div className="flex items-center gap-6 mb-12 border-b border-white/10 pb-8">
                <span className="text-gray-300 text-sm font-bold uppercase flex items-center gap-2">
                    <Clock size={16} className="text-[#E11D48]" /> {article.date}
                </span>
                {/* Removed top share button to focus on footer actions */}
            </div>

            {/* Content Container - White Background */}
            <div className="bg-white text-black rounded-2xl overflow-hidden shadow-2xl">
                <div className="p-6 md:p-12">
                    {/* Main Image */}
                    <div className="w-full aspect-video mb-12 rounded-xl overflow-hidden bg-gray-100 border border-gray-200 shadow-lg">
                        <img 
                            src={article.image_url} 
                            alt={article.title} 
                            className="w-full h-full object-cover"
                        />
                    </div>

                    {/* Body Content */}
                    {contentLoading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                             <Loader2 size={32} className="text-[#E11D48] animate-spin mb-4" />
                             <p>Fetching article content...</p>
                        </div>
                    ) : (
                        // Standard Prose for White Background (Removed prose-invert)
                        <div 
                            className="prose prose-xl max-w-none text-gray-800 leading-relaxed 
                            prose-headings:font-black prose-headings:uppercase prose-headings:text-black 
                            prose-p:mb-6 prose-p:leading-8 prose-p:font-light
                            prose-a:text-[#E11D48] prose-a:no-underline hover:prose-a:underline
                            prose-img:rounded-xl prose-img:shadow-lg prose-img:border prose-img:border-gray-200
                            prose-blockquote:border-l-[#E11D48] prose-blockquote:bg-gray-50 prose-blockquote:p-6 prose-blockquote:rounded-r-lg"
                            dangerouslySetInnerHTML={{ __html: processedContent }}
                        />
                    )}

                    {/* --- ARTICLE ACTION FOOTER --- */}
                    {/* Changed to flex-row to keep everything on one line on mobile */}
                    <div className="mt-16 pt-8 border-t border-gray-100 flex flex-row justify-between items-center gap-4">
                        
                        {/* Left: Back Button */}
                        <div className="flex items-center">
                            <button
                                onClick={() => router.push('/news')}
                                className="w-8 h-8 flex items-center justify-center border border-gray-200 rounded-lg text-gray-500 hover:text-[#E11D48] hover:border-[#E11D48] transition-all"
                                title="Back to News"
                            >
                                <ArrowLeft size={14} />
                            </button>
                        </div>

                        {/* Right: Author & Share Actions */}
                        <div className="flex items-center gap-6">
                            <span className="font-bold text-black text-xl hidden md:block">DKG Team</span>

                            <div className="flex items-center gap-2">
                                {/* Facebook Share */}
                                <button
                                    onClick={handleFacebookShare}
                                    className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:text-[#1877F2] hover:border-[#1877F2] transition-colors"
                                    title="Share on Facebook"
                                >
                                    <Facebook size={14} />
                                </button>

                                {/* Twitter Share */}
                                <button
                                    onClick={handleTwitterShare}
                                    className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:text-[#1DA1F2] hover:border-[#1DA1F2] transition-colors"
                                    title="Share on Twitter"
                                >
                                    <Twitter size={14} />
                                </button>

                                {/* Email Contact */}
                                <a
                                    href="mailto:cs@capitaltheatre.vn"
                                    className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-200 text-gray-400 hover:text-[#E11D48] hover:border-[#E11D48] transition-colors"
                                    title="Contact via Email"
                                >
                                    <Mail size={14} />
                                </a>

                                {/* Copy Link */}
                                <button
                                    onClick={handleShare}
                                    className={`w-8 h-8 flex items-center justify-center rounded-full border transition-all ${isCopied ? 'text-green-500 border-green-500 bg-green-50' : 'border-gray-200 text-gray-400 hover:text-black hover:border-black'}`}
                                    title="Copy Link to Clipboard"
                                >
                                    {isCopied ? <Check size={14} /> : <LinkIcon size={14} />}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Related Articles Section */}
            {relatedArticles.length > 0 && (
                <div className="mt-32">
                    <div className="flex items-center justify-between mb-12">
                        <h3 className="text-3xl font-black uppercase tracking-tighter text-white">Related Articles</h3>
                        <div className="h-[1px] bg-white/10 flex-grow ml-8"></div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {relatedArticles.map((item) => (
                            <div 
                                key={item.id} 
                                className="bg-zinc-900/50 border border-white/5 rounded-2xl overflow-hidden group cursor-pointer hover:border-[#E11D48]/50 transition-all hover:-translate-y-1"
                                onClick={() => router.push(`/news/${item.category.toLowerCase()}/${item.slug}`)}
                            >
                                <div className="h-48 overflow-hidden relative">
                                    <img src={item.image_url} alt={item.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                    <div className="absolute top-4 right-4 bg-black/80 backdrop-blur text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase border border-white/10">
                                        {item.category}
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="flex justify-between items-center mb-4">
                                        <span className="text-gray-500 text-xs font-bold uppercase flex items-center gap-1">
                                            <Clock size={12} /> {item.date}
                                        </span>
                                    </div>
                                    <h4 className="font-bold text-lg text-white leading-tight line-clamp-2 group-hover:text-[#E11D48] transition-colors mb-4">
                                        {item.title}
                                    </h4>
                                    <span className="text-xs font-bold uppercase tracking-widest text-gray-500 group-hover:text-white transition-colors flex items-center">
                                        Read Article <ArrowLeft size={12} className="rotate-180 ml-2" />
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

        </div>
    </div>
  );
};

export default NewsDetailPage;
