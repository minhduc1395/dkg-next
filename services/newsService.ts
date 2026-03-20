
import { supabase } from './supabaseClient';
import { NewsArticleInput } from '../types';

const CACHE_KEY = 'dkg_news_cache';
const CACHE_TIMESTAMP_KEY = 'dkg_news_timestamp';
const CACHE_DURATION = 5 * 60 * 1000; // Cache for 5 minutes

// Helper to ensure slug exists
const ensureSlug = (title: string, slug?: string) => {
    if (slug && slug.trim() !== '') return slug;
    return title.toLowerCase()
        .replace(/[^\w\s-]/g, '') 
        .replace(/\s+/g, '-')     
        .replace(/--+/g, '-');    
};

const mapNewsData = (data: any[]): NewsArticleInput[] => {
    return data.map((item: any) => ({
        id: item.id,
        title: item.title,
        slug: ensureSlug(item.title, item.slug),
        date: item.date,
        category: item.category,
        image_url: item.image_url,
        summary: item.summary,
        dbstore_url: item.dbstore_url || "",
        views: item.views || 0 
    }));
};

/**
 * FETCH STRATEGY:
 * 1. Checks LocalStorage.
 * 2. If valid cache exists AND is less than 5 minutes old, return it (No API Call).
 * 3. Otherwise, fetch TOP 30 NEWEST by ID (Increased for Magazine Layout).
 * 4. Save to LocalStorage.
 */
export const fetchSmartNews = async (forceRefresh = false): Promise<NewsArticleInput[]> => {
    try {
        const now = Date.now();
        const isClient = typeof window !== 'undefined';
        const cachedData = isClient ? localStorage.getItem(CACHE_KEY) : null;
        const cachedTime = isClient ? localStorage.getItem(CACHE_TIMESTAMP_KEY) : null;

        // 1. Check Cache Validity
        if (!forceRefresh && cachedData && cachedTime) {
            const age = now - parseInt(cachedTime, 10);
            
            // Check if cache is still within the 5-minute duration
            if (age < CACHE_DURATION) {
                console.log(`[News] Serving items from Cache (Age: ${Math.round(age/1000)}s).`);
                return JSON.parse(cachedData);
            } else {
                console.log(`[News] Cache expired (Age: ${Math.round(age/1000)}s > 300s). Fetching fresh data...`);
            }
        }

        console.log("[News] Fetching fresh batch (30 items)...");
        
        // 2. Fetch Top 30 Newest to fill the magazine layout
        const { data, error } = await supabase
            .from('news_articles')
            .select('id, title, slug, date, category, image_url, summary, dbstore_url')
            .order('id', { ascending: false }) // Newest first
            .limit(30); // Increased limit for layout requirements

        if (error) throw error;
        
        if (!data || data.length === 0) return [];

        const mappedData = mapNewsData(data);

        // 3. Update Cache
        if (typeof window !== 'undefined') {
            localStorage.setItem(CACHE_KEY, JSON.stringify(mappedData));
            localStorage.setItem(CACHE_TIMESTAMP_KEY, now.toString());
        }

        return mappedData;

    } catch (error) {
        console.error("[News] Error in fetch:", error);
        // Fallback to cache if error occurs, even if expired
        if (typeof window !== 'undefined') {
            const cachedData = localStorage.getItem(CACHE_KEY);
            if (cachedData) return JSON.parse(cachedData);
        }
        return [];
    }
};

/**
 * Fetches specific range for pagination.
 * Logic: Simple pagination by ID DESC (Newest).
 */
export const fetchMoreNews = async (from: number, to: number): Promise<NewsArticleInput[]> => {
    try {
        console.log(`[News] Fetching more items: ${from} to ${to}`);
        
        const { data, error } = await supabase
            .from('news_articles')
            .select('id, title, slug, date, category, image_url, summary, dbstore_url')
            .order('id', { ascending: false })
            .range(from, to);

        if (error) throw error;
        return data ? mapNewsData(data) : [];
    } catch (error) {
        console.error("[News] Error fetching more:", error);
        return [];
    }
};

/**
 * Increment view count for an article.
 * Safe implementation: Only attempts if RPC exists, otherwise ignores.
 */
export const incrementNewsView = async (slug: string): Promise<void> => {
    try {
        // Only try RPC, if it fails assume feature not ready
        await supabase.rpc('increment_view', { slug_input: slug });
    } catch (err) {
        // Silent fail
    }
};

/**
 * Get total count for pagination calculation
 */
export const getNewsTotalCount = async (): Promise<number> => {
    try {
        const { count, error } = await supabase
            .from('news_articles')
            .select('*', { count: 'exact', head: true });
        
        if (error) throw error;
        return count || 0;
    } catch (error) {
        return 0;
    }
};

// --- LEGACY / COMPATIBILITY ---
export const fetchNewsArticles = async (): Promise<NewsArticleInput[]> => {
    return fetchSmartNews();
};

export const getArticleBySlug = async (slug: string): Promise<NewsArticleInput | null> => {
    try {
        // Optimization: Check cache first before hitting DB
        const isClient = typeof window !== 'undefined';
        const cachedData = isClient ? localStorage.getItem(CACHE_KEY) : null;
        if (cachedData) {
            const articles: NewsArticleInput[] = JSON.parse(cachedData);
            const found = articles.find(n => n.slug === slug);
            if (found) return found;
        }

        // If not in cache, fetch individual
        const { data, error } = await supabase
            .from('news_articles')
            .select('*')
            .eq('slug', slug)
            .single();

        if (error) {
            if (error.code === 'PGRST116') return null; 
            throw error;
        }

        if (!data) return null;

        return {
            id: data.id,
            title: data.title,
            slug: ensureSlug(data.title, data.slug),
            date: data.date,
            category: data.category,
            image_url: data.image_url,
            summary: data.summary,
            dbstore_url: data.dbstore_url,
            views: data.views || 0
        };
    } catch (error) {
        console.error(`[News] Error fetching article by slug "${slug}":`, error);
        return null;
    }
};

export const fetchRelatedArticles = async (currentSlug: string, limit: number = 3): Promise<NewsArticleInput[]> => {
    try {
        // Fallback to ID sort if Views not available/reliable
        const { data, error } = await supabase
            .from('news_articles')
            .select('id, title, slug, date, category, image_url, summary, dbstore_url')
            .neq('slug', currentSlug)
            .order('id', { ascending: false }) 
            .limit(limit);

        if (error) throw error;
        
        if (!data || data.length === 0) return [];

        return mapNewsData(data);
    } catch (error) {
         return [];
    }
};

// --- CREATE API ---
export const createNewsArticle = async (article: Omit<NewsArticleInput, 'id'>): Promise<{ success: boolean; error?: any }> => {
    try {
        const finalSlug = ensureSlug(article.title, article.slug);
        const { error } = await supabase
            .from('news_articles')
            .insert([{
                title: article.title,
                slug: finalSlug,
                date: article.date,
                category: article.category,
                image_url: article.image_url,
                summary: article.summary,
                dbstore_url: article.dbstore_url,
                views: 0
            }]);

        if (error) throw error;
        
        // Invalidate cache on create so new article appears immediately
        if (typeof window !== 'undefined') {
            localStorage.removeItem(CACHE_KEY);
            localStorage.removeItem(CACHE_TIMESTAMP_KEY);
        }
        
        return { success: true };

    } catch (error) {
        console.error("[News] Error creating article:", error);
        return { success: false, error };
    }
};
