
import { NavItem, EventItem, SocialLink } from './types';

export const NAV_ITEMS: NavItem[] = [
  { 
    label: 'ABOUT US', 
    href: '/'
  },
  { 
    label: 'BUSINESS', 
    href: '/business',
    subItems: [
      { label: 'B2B', href: '/business#b2b' },
      { label: 'Venue & Production', href: '/business#venue-production' },
      { label: 'Marketing', href: '/business#marketing' },
      { label: 'PR & Media', href: '/business#pr-media' },
      { label: 'Commerce', href: '/business#commerce' },
      { label: 'DKG Partners', href: '/business#partners' }
    ]
  },
  { 
    label: 'SCHEDULE', 
    href: '/schedule',
    subItems: [
      { label: 'Events & Concert', href: '/schedule' },
      { label: 'Event Calendar', href: '/schedule#calendar' }
    ]
  },
  { 
    label: 'NEWS', 
    href: '/news',
    subItems: [
      { label: 'DKG Weekly', href: '/news' }
    ]
  },
  { label: 'COMPANY', href: '/company' },
];

export const EVENTS: EventItem[] = [
  { id: 1, title: 'BLACKPINK', image: 'https://picsum.photos/800/600?random=1', size: 'large' },
  { id: 2, image: 'https://picsum.photos/800/600?random=2', size: 'large' },
  { id: 3, image: 'https://picsum.photos/400/300?random=3', size: 'small' },
  { id: 4, image: 'https://picsum.photos/400/300?random=4', size: 'small' },
  { id: 5, image: 'https://picsum.photos/400/300?random=5', size: 'small' },
];

export const SOCIAL_LINKS: SocialLink[] = [
  { platform: 'youtube', url: '#', iconColor: 'text-red-600' },
  { platform: 'facebook', url: '#', iconColor: 'text-blue-600' },
  { platform: 'instagram', url: '#', iconColor: 'text-pink-500' },
  { platform: 'tiktok', url: '#', iconColor: 'text-white' },
];
