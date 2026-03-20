
export interface NavItem {
  label: string;
  href: string;
  subItems?: { label: string; href: string }[];
}

export interface EventItem {
  id: number;
  title?: string;
  image: string;
  size: 'large' | 'small';
}

export interface SocialLink {
  platform: 'youtube' | 'facebook' | 'instagram' | 'tiktok';
  url: string;
  iconColor?: string;
}

// --- AUTOMATION / N8N INPUT TYPES (RAW DATA FROM API) ---

export interface ScheduleEventInput {
  id: number | string;
  artist_name: string;
  tour_name: string;
  location: string;
  start_date: string; // Supports "MM/YYYY" (e.g. "05/2026") or "DD/MM/YYYY" or ISO
  end_date?: string;  // Supports "MM/YYYY" or "DD/MM/YYYY" or ISO
  image_url: string;
  genre: string;
  
  // Database column mapping
  ticket_url?: string; // Legacy/Fallback
  link_ticket?: string; // Actual DB Column
}

export interface PreviousEventInput {
  id: number | string;
  title: string;
  thumbnail_url: string;
  gallery_urls: string[];
}

// Data structure for News/Blog articles from Database
export interface NewsArticleInput {
  id: number | string;
  title: string;
  slug: string; // URL friendly identifier
  date: string;
  category: string; // e.g. "Business", "Event"
  image_url: string;
  summary?: string; // Short description for preview
  dbstore_url: string; // URL link to the HTML content file in storage
  views?: number;
}

// --- UI VIEW TYPES (PROCESSED FOR REACT COMPONENTS) ---

export interface ScheduleEvent {
  id: number;
  artist: string;
  tour: string;
  location: string;
  
  // Date Fields - Updated for Month/Year focus
  day: string;       
  month: string;     // Start Month (e.g. "07")
  year: string;      // Start Year (e.g. "2026")
  
  monthEnd?: string; // End Month (e.g. "08")
  yearEnd?: string;  // End Year (e.g. "2026")
  
  // Legacy/Helper fields
  dateStart: string; 
  dateEnd?: string;  
  dayEnd?: string;   

  image: string;
  genre: string;
  ticketLink?: string; // Mapped from link_ticket
}

export interface CalendarEvent {
  id: string | number;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
  color?: string;
  displayTitle?: string;
}

export interface PreviousEvent {
  id: number;
  title: string;
  thumbnail: string;
  gallery: string[];
}
