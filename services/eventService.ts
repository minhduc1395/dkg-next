
import { ScheduleEvent, CalendarEvent, PreviousEvent, ScheduleEventInput, PreviousEventInput } from '../types';
import { supabase } from './supabaseClient';

// --- CONFIGURATION ---
const GOOGLE_CAL_API_KEY = 'AIzaSyA8_h8V49lpEwwdPnhzEtXRWHTjunGp774';
const GOOGLE_CAL_ID = 'vkis.business@gmail.com';

const MOCK_RAW_PREVIOUS: PreviousEventInput[] = [
  { 
    id: 1, 
    title: 'Shopee Live', 
    thumbnail_url: 'https://i.postimg.cc/K8DXtcCW/616649446_866662019321029_4825538400010710337_n.jpg',
    gallery_urls: ['https://i.postimg.cc/K8DXtcCW/616649446_866662019321029_4825538400010710337_n.jpg']
  }
];

const FALLBACK_CALENDAR_EVENTS: CalendarEvent[] = [
  { id: 260104, start: '2026-01-04', end: '2026-01-05', title: "Son K's Fan meeting", allDay: true, color: '#a78bfa' },
];

// --- HELPER FUNCTIONS ---

const createFuzzyPattern = (term: string): string => {
    // 1. Remove special chars to get pure alphanumeric
    const clean = term.replace(/[^a-zA-Z0-9]/g, '');
    if (clean.length === 0) return `%${term}%`;
    // 2. Join with % to allow any chars in between (handles k-pop vs kpop vs k pop)
    return `%${clean.split('').join('%')}%`;
};

const parseDate = (dateStr: string): { day: string, month: string, year: string } => {
    if (!dateStr) return { day: '', month: '', year: '' };
    const cleanStr = dateStr.trim();

    // 1. Check for DD/MM/YYYY
    if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(cleanStr)) {
        const parts = cleanStr.split('/');
        return { day: parts[0].padStart(2, '0'), month: parts[1].padStart(2, '0'), year: parts[2].slice(0, 4) };
    }
    // 2. Check for MM/YYYY (Specific request)
    if (/^\d{1,2}\/\d{4}$/.test(cleanStr)) {
        const parts = cleanStr.split('/');
        return { day: '', month: parts[0].padStart(2, '0'), year: parts[1] };
    }
    // 3. Fallback to standard Date parsing (ISO etc)
    const date = new Date(cleanStr);
    if (!isNaN(date.getTime())) {
        return {
            day: date.getDate().toString().padStart(2, '0'),
            month: (date.getMonth() + 1).toString().padStart(2, '0'),
            year: date.getFullYear().toString()
        };
    }
    return { day: '', month: '', year: '' };
};

const assignColorToEvent = (summaryLower: string): string => {
    if (summaryLower.includes('shopee') || summaryLower.includes('aura')) return '#0284c7';
    if (summaryLower.includes('vu thanh van') || summaryLower.includes('confirm')) return '#0ea5e9';
    if (summaryLower.includes('son k') || summaryLower.includes('fan meeting')) return '#a78bfa';
    if (summaryLower.includes('fashion show')) return '#52525b';
    return '#E11D48';
};

const mapScheduleData = (rawData: ScheduleEventInput[]): ScheduleEvent[] => {
    return rawData.map(item => {
        const start = parseDate(item.start_date);
        const end = item.end_date ? parseDate(item.end_date) : { day: '', month: '', year: '' };

        return {
            id: Number(item.id),
            artist: item.artist_name,
            tour: item.tour_name,
            location: item.location,
            day: start.day,
            month: start.month,
            year: start.year,
            monthEnd: end.month,
            yearEnd: end.year,
            dateStart: start.year, 
            dateEnd: end.month,
            dayEnd: end.day,
            image: item.image_url,
            genre: item.genre,
            ticketLink: item.link_ticket || item.ticket_url
        };
    });
};

// --- SERVICE FUNCTIONS ---

// 1. Get Total Count (Updated for Search)
export const getScheduleTotalCount = async (searchQuery: string = ''): Promise<number> => {
    try {
        let query = supabase
            .from('schedule_events_new')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'active');
        
        // Apply Search Filter if exists
        if (searchQuery.trim()) {
            const term = searchQuery.trim();
            const fuzzyTerm = createFuzzyPattern(term);
            // Search across multiple columns with fuzzy pattern
            query = query.or(`artist_name.ilike.${fuzzyTerm},tour_name.ilike.${fuzzyTerm},genre.ilike.${fuzzyTerm},location.ilike.${fuzzyTerm}`);
        }
        
        const { count, error } = await query;
        
        if (error) throw error;
        return count || 0;
    } catch (error) {
        console.error("Error fetching total count:", error);
        return 0;
    }
};

// 2. Fetch Chunk of Data (Pagination + Sorting + SEARCH)
// sortBy: 'default' | 'artist' | 'date'
// sortOrder: 'asc' | 'desc'
export const fetchScheduleEventsChunk = async (
    from: number, 
    to: number, 
    sortBy: 'default' | 'artist' | 'date' = 'default',
    sortOrder: 'asc' | 'desc' = 'asc',
    searchQuery: string = ''
): Promise<ScheduleEvent[]> => {
    try {
        console.log(`[Schedule] Fetching chunk ${from} - ${to} (Sort: ${sortBy}, Search: "${searchQuery}")...`);
        
        let query = supabase
            .from('schedule_events_new')
            .select('id, artist_name, tour_name, location, start_date, end_date, image_url, genre, ticket_url')
            .eq('status', 'active');

        // Apply Search Filter (Server-side)
        if (searchQuery.trim()) {
            const term = searchQuery.trim();
            const fuzzyTerm = createFuzzyPattern(term);
            query = query.or(`artist_name.ilike.${fuzzyTerm},tour_name.ilike.${fuzzyTerm},genre.ilike.${fuzzyTerm},location.ilike.${fuzzyTerm}`);
        }

        // Apply Sorting
        if (sortBy === 'artist') {
            query = query.order('artist_name', { ascending: sortOrder === 'asc' });
        } else if (sortBy === 'date') {
            query = query.order('start_date', { ascending: sortOrder === 'asc' });
        } else {
            // Default: Newest first (ID descending)
            query = query.order('id', { ascending: false });
        }

        // Apply Range
        const { data, error } = await query.range(from, to);

        if (error) throw error;

        const rawData: ScheduleEventInput[] = (data && data.length > 0) 
            ? data as unknown as ScheduleEventInput[] 
            : [];

        // Map data 
        const mappedData = mapScheduleData(rawData);
        
        return mappedData;

    } catch (error) {
        console.error("Failed to fetch chunk from Supabase.", error);
        return [];
    }
};

// 3. Fetch Calendar Events (Grid View) -> Kept Google Calendar API
export const fetchCalendarEvents = async (): Promise<CalendarEvent[]> => {
    const CACHE_KEY = 'dkg_calendar_cache_v10';
    const CACHE_DURATION = 12 * 60 * 60 * 1000;

    try {
        const cachedData = localStorage.getItem(CACHE_KEY);
        if (cachedData) {
            const parsed = JSON.parse(cachedData);
            if (Date.now() - parsed.timestamp < CACHE_DURATION) return parsed.events;
        }
    } catch (e) { console.warn("Error reading calendar cache", e); }

    try {
        const timeMin = new Date('2025-01-01T00:00:00Z').toISOString();
        const url = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(GOOGLE_CAL_ID)}/events?key=${GOOGLE_CAL_API_KEY}&timeMin=${timeMin}&singleEvents=true&orderBy=startTime&maxResults=2500`;

        const response = await fetch(url, { referrerPolicy: 'no-referrer' });
        if (!response.ok) throw new Error(`Google API Error: ${response.status}`);
        const data = await response.json();
        
        const events: CalendarEvent[] = (data.items || [])
            .filter((item: any) => item.status !== 'cancelled' && !(item.summary || '').toLowerCase().includes('cancel'))
            .map((item: any) => {
                const summary = item.summary || 'Untitled';
                
                // --- CLEAN TITLE LOGIC ---
                let cleanTitle = summary;
                
                // 1. Remove complex prefixes (Capital - Checking -, Capital - Confirmed -)
                cleanTitle = cleanTitle.replace(/capital\s*-\s*checking\s*[-–]?\s*/gi, ''); 
                cleanTitle = cleanTitle.replace(/capital\s*-\s*confirmed\s*[-–]?\s*/gi, '');
                cleanTitle = cleanTitle.replace(/capital\s*confirmed\s*[-–]?\s*/gi, '');
                
                // 2. Remove simple prefixes (Capital -, Checking -, Confirmed -)
                cleanTitle = cleanTitle.replace(/capital\s*[-–]\s*/gi, '');
                cleanTitle = cleanTitle.replace(/checking\s*[-–]\s*/gi, '');
                cleanTitle = cleanTitle.replace(/confirmed\s*[-–]\s*/gi, '');
                
                // 3. Remove "Capital Theatre"
                cleanTitle = cleanTitle.replace(/capital\s*theatre/gi, '');

                // 4. Clean any remaining leading hyphens, colons or whitespace
                cleanTitle = cleanTitle.replace(/^[\s-–:]+/, '').trim();

                return {
                    id: item.id,
                    title: summary,
                    displayTitle: cleanTitle || summary,
                    start: item.start.date || item.start.dateTime,
                    end: item.end.date || item.end.dateTime,
                    allDay: !!item.start.date,
                    color: assignColorToEvent(summary.toLowerCase())
                };
            });

        if (events.length > 0) {
            localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), events: events }));
        }
        return events;
    } catch (error) {
        console.warn("Failed to fetch Google Calendar events.", error);
        return FALLBACK_CALENDAR_EVENTS;
    }
};

// 4. Fetch Suggestions for Auto-complete
export const fetchEventSuggestions = async (searchQuery: string): Promise<string[]> => {
    if (!searchQuery.trim()) return [];
    
    try {
        const term = searchQuery.trim();
        const fuzzyTerm = createFuzzyPattern(term);
        
        // Fetch distinct artist names and tour names matching the query
        const { data, error } = await supabase
            .from('schedule_events_new')
            .select('artist_name, tour_name')
            .eq('status', 'active')
            .or(`artist_name.ilike.${fuzzyTerm},tour_name.ilike.${fuzzyTerm}`)
            .limit(10);

        if (error) throw error;
        
        if (!data) return [];

        // Extract and deduplicate suggestions
        const suggestions = new Set<string>();
        data.forEach((item: any) => {
            if (item.artist_name && item.artist_name.toLowerCase().includes(term.toLowerCase())) {
                suggestions.add(item.artist_name);
            }
            if (item.tour_name && item.tour_name.toLowerCase().includes(term.toLowerCase())) {
                suggestions.add(item.tour_name);
            }
        });
        
        return Array.from(suggestions).slice(0, 5); // Return top 5 unique suggestions
    } catch (error) {
        console.error("Error fetching suggestions:", error);
        return [];
    }
};

export const fetchPreviousEvents = async (): Promise<PreviousEvent[]> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            const mappedData = MOCK_RAW_PREVIOUS.map(item => ({
                id: Number(item.id),
                title: item.title,
                thumbnail: item.thumbnail_url,
                gallery: item.gallery_urls
            }));
            resolve(mappedData);
        }, 500);
    });
};
