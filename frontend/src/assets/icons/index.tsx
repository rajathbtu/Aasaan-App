import React from 'react';
import { SvgXml } from 'react-native-svg';
import { useTheme } from '../../contexts/ThemeContext';
import { profilePalettes } from '../../theme/palette';

/**
 * Renders any of the supplied SVG icon assets as a React Native component.
 * Icons are sourced from approved designs. The `color` prop
 * replaces `currentColor` occurrences in the SVG markup so tinting works
 * correctly on all paths (stroke and fill).
 */
type SvgIconProps = {
  /* Derived from the registry: adding an entry to ICON_SVG extends the
     union automatically — there is no second list to maintain. */
  name: SvgIconName;
  size?: number;
  color?: string;
  style?: any;
};

/* Avatar artwork colours — a fixed multi-colour illustration, deliberately
   NOT theme-tinted (it must read on both light and dark backgrounds). The
   body green mirrors the profile palette's brand green so the artwork
   follows the brand from a single definition. */
const AVATAR_ART = {
  gradientFrom: '#E8F8EF',
  gradientTo: '#CCEBDC',
  head: '#AEBBB5',
  body: profilePalettes.light.primaryDark, // #087B50 — profile brand green
  hair: '#35443D',
};

const ICON_SVG = {
  // --- Navigation & actions ---
  'arrow-left': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>`,
  'arrow-right': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 12h15m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  'bookmark': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4z"/></svg>`,
  'chevron-down': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>`,
  'chevron-right': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
  'chevron-up': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>`,
  'close': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m6 6 12 12M18 6 6 18"/></svg>`,
  'edit': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="m14 5 5 5M4 20l4.2-.9L20 7.3 16.7 4 4.9 15.8 4 20Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  'expand': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 16 16 4m-8 0h8v8M20 8 8 20m8 0H8v-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  'grid': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="2.4" fill="currentColor"/><circle cx="17" cy="7" r="2.4" fill="currentColor"/><circle cx="7" cy="17" r="2.4" fill="currentColor"/><circle cx="17" cy="17" r="2.4" fill="currentColor"/></svg>`,
  'layers': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 5 9 5 9-5"/></svg>`,
  'list': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1" fill="currentColor"/><circle cx="4" cy="12" r="1" fill="currentColor"/><circle cx="4" cy="18" r="1" fill="currentColor"/></svg>`,
  'logout': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17l5-5-5-5M15 12H3M21 19V5a2 2 0 0 0-2-2h-6"/></svg>`,
  'navigation': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m21 3-7.5 18-3.5-7-7-3.5z"/><path d="m10 14 4-4"/></svg>`,
  'pin': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></svg>`,
  'pin-solid': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M20 10c0 5.1-8 12-8 12S4 15.1 4 10a8 8 0 1 1 16 0Z" fill="currentColor"/><circle cx="12" cy="10" r="2.7" fill="#fff"/></svg>`,
  'plus': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>`,
  'search': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10.8" cy="10.8" r="7.3"/><path d="m16.2 16.2 4.3 4.3"/></svg>`,
  'send': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`,
  'share': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m9 11 6-4m-6 7 6 4"/></svg>`,
  'sort': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v16m0-16L4 8m4-4 4 4m8 12V4m0 16-4-4m4 4 4-4"/></svg>`,
  'tag': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13 11 22 2 13l11-11h7z"/></svg>`,
  'trash': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg>`,
  'target': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 1v3M23 12h-3M12 23v-3M1 12h3"/></svg>`,
  // --- Status, progress & feedback ---
  'award': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="m8 13-1 9 5-3 5 3-1-9M9.5 8l1.7 1.7L15 6"/></svg>`,
  'badge': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 2.4 2 3.1-.1.9 3 2.5 1.8-1 3 1 3-2.5 1.8-.9 3-3.1-.1L12 21l-2.4-2-3.1.1-.9-3L3.1 14.3l1-3-1-3 2.5-1.8.9-3 3.1.1Z"/><path d="m9 12 2 2 4-4"/></svg>`,
  'bolt': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m13 2-3 9h7L9 22l2-9H5z"/></svg>`,
  'check': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/></svg>`,
  'check-bold': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>`,
  'check-double': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m2 12 4 4L16 6"/><path d="m9 12 4 4L23 6"/></svg>`,
  'clock': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
  'closed': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>`,
  'crown': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m2 8 5 4 5-8 5 8 5-4-2 12H4zM4 22h16"/></svg>`,
  'rocket': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20c3-1 5-3 6-6l5-5c2-2 5-3 7-3 0 2-1 5-3 7l-5 5c-3 1-5 3-6 6"/><path d="M9 15 5 14l-3 3 6 2m7-7 1 5 4 2 1-6"/><circle cx="16" cy="9" r="2"/></svg>`,
  'sparkles': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 12 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z"/></svg>`,
  'star': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2 1.2-6.8-4.9-4.8 6.8-1Z"/></svg>`,
  'trophy': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8m-4-4v4M7 4h10v6a5 5 0 0 1-10 0V4Z"/><path d="M7 6H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4"/></svg>`,
  'verified': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 2.1 1.4 2.5-.2 1.1 2.3 2.3 1.1-.2 2.5L21 11l-1.2 2.1.2 2.5-2.3 1.1-1.1 2.3-2.5-.2L12 20l-2.1-1.2-2.5.2-1.1-2.3L4 15.6l.2-2.5L3 11l1.2-2.1L4 6.4l2.3-1.1 1.1-2.3 2.5.2Z"/><path d="m8.5 11.5 2.2 2.2 4.8-4.8"/></svg>`,
  'close-circle': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6m0-6-6 6"/></svg>`,
  // --- Communication & media ---
  'camera': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4H10l-2 3H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/></svg>`,
  'chat-dots': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12Z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>`,
  'globe': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>`,
  'headset': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13v-2a9 9 0 0 1 18 0v2M3 13h4v7H5a2 2 0 0 1-2-2zM21 13h-4v7h2a2 2 0 0 0 2-2z"/></svg>`,
  'mic': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><path d="M12 19v3"/></svg>`,
  'phone': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  'radio': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/></svg>`,
  'sound': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10v4M7 7v10M11 4v16M15 8v8M19 10v4"/></svg>`,
  // --- People & safety ---
  'fingerprint': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 11a2 2 0 0 0-2 2c0 3-1 5-2 7M14 13c0 4-.5 6-1.5 8M8 13a4 4 0 0 1 8 0M5 13a7 7 0 0 1 14 0M3 13a9 9 0 0 1 18 0"/></svg>`,
  'gender': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="14" r="5"/><path d="M14 10l6-6M15 4h5v5M10 19v4M7 21h6"/></svg>`,
  'handshake': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 11 4-4 5 2 4-2 5 4-8 9-4-3-3 2-4-4Z"/><path d="m7 7 4-3 5 3m-9 8 4 3m1-5 4 3m0-6 4 3"/></svg>`,
  'people': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg>`,
  'shield': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/></svg>`,
  'user': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/></svg>`,
  'users': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6"/></svg>`,
  'lock': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/></svg>`,
  'shield-lock': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><rect x="9" y="10" width="6" height="5" rx="1"/><path d="M10 10V8a2 2 0 1 1 4 0v2"/></svg>`,
  // --- Documents, finance & system UI ---
  'bell': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>`,
  'briefcase': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18m-11 0v2h4v-2"/></svg>`,
  'calendar': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/></svg>`,
  'chart': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5M4 19h17M8 16v-4M13 16V8M18 16V4"/></svg>`,
  'chip': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="6" width="12" height="12" rx="1"/><path d="M9 2v4m6-4v4M9 18v4m6-4v4M2 9h4m-4 6h4m12-6h4m-4 6h4"/></svg>`,
  'coins': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="9" cy="6" rx="6" ry="3"/><path d="M3 6v4c0 1.7 2.7 3 6 3 1 0 2-.1 2.8-.4M3 10v4c0 1.7 2.7 3 6 3 1 0 2-.1 2.8-.4"/><ellipse cx="16" cy="14" rx="5" ry="2.5"/><path d="M11 14v5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5v-5"/></svg>`,
  'document': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7m-7 4h7"/></svg>`,
  'fan': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M12 10c-1-8 6-9 8-5 2 4-3 6-8 7m-2 1c-7 5-12 0-9-4 2-4 7-1 10 3m1 2c2 8-4 11-7 7-3-3 1-7 6-9"/></svg>`,
  'home': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/></svg>`,
  'indoor': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="13" rx="2"/><path d="M6 21h12M6 10h12"/></svg>`,
  'ledger': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10 5 7.5 4.5 4 4.5v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2v-14c-3.5 0-6 .5-8 2Z"/><path d="M12 6.5v14"/><path d="M7 9h2.5M7 12h2.5M14.5 9H17M14.5 12H17"/></svg>`,
  'moon': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5z"/></svg>`,
  'more-vertical': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>`,
  'outdoor': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="12" cy="12" r="5"/><path d="M12 7v10m-5-5h10"/></svg>`,
  'requests': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/></svg>`,
  'scales': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5V20"/><path d="M8.5 20h7"/><path d="M4.5 6.5h15"/><path d="m4.5 6.5-2 5a2.6 2.6 0 0 0 4 0z"/><path d="m19.5 6.5-2 5a2.6 2.6 0 0 0 4 0z"/></svg>`,
  'sensor': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="2"/><path d="M7 7a7 7 0 0 0 0 10m10-10a7 7 0 0 1 0 10M4 4a11 11 0 0 0 0 16m16-16a11 11 0 0 1 0 16"/></svg>`,
  'settings': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19 13.5a7 7 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7 7 0 0 0-2.6-1.5L13.5 2h-3L10 5a7 7 0 0 0-2.6 1.5L5 5.5 3 9l2 1.5a7 7 0 0 0 0 3L3 15l2 3.5 2.4-1A7 7 0 0 0 10 19l.5 3h3l.5-3a7 7 0 0 0 2.6-1.5l2.4 1 2-3.5z"/></svg>`,
  'sliders': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>`,
  'snowflake': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M4 6l16 12M20 6 4 18M8 3l4 3 4-3M8 21l4-3 4 3"/></svg>`,
  'thermometer': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a5 5 0 1 0 4 0Z"/><path d="M12 12v6"/></svg>`,
  'wallet': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18m-5 6h5"/><circle cx="17" cy="14" r=".7"/></svg>`,
  // --- Fallback ---
  'wrench': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 6a5 5 0 0 0 6 6l-9.5 9.5a2.1 2.1 0 0 1-3-3L17 9a5 5 0 0 0-6-6l3 3z"/></svg>`,
  // --- Service catalogue: domestic help & cleaning ---
  'broom': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14 4 6 6M3 21l10-10m-6 6 4 4m1-10 6-6 3 3-6 6"/></svg>`,
  'child-care': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="4"/><circle cx="7.2" cy="5.5" r="1.9"/><circle cx="16.8" cy="5.5" r="1.9"/><path d="M10.7 12.5h2.6a4.2 4.2 0 0 1 4.2 4.2v1.6a2.9 2.9 0 0 1-2.9 2.9H9.4a2.9 2.9 0 0 1-2.9-2.9v-1.6a4.2 4.2 0 0 1 4.2-4.2Z"/><path d="M10.9 8.2h.01M13.1 8.2h.01"/><path d="M11.2 10h1.6"/></svg>`,
  'cleaning': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 1.5 6.5L20 10l-6.5 1.5L12 18l-1.5-6.5L4 10l6.5-1.5L12 2Z"/><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/></svg>`,
  'cook': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 14v4h10v-4"/><path d="M7 14c-2.3-.4-4-2-4-4.3C3 7.3 5 5.5 7.4 5.9A5 5 0 0 1 12 3a5 5 0 0 1 4.6 2.9C19 5.5 21 7.3 21 9.7c0 2.3-1.7 3.9-4 4.3"/><path d="M6.5 21h11"/></svg>`,
  'elder-care': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="14.2" cy="4.6" r="2"/><path d="M14.2 6.6v5.2"/><path d="m14.2 11.8-3.6 9.2"/><path d="m14.2 11.8 2.8 3.4 1 5.8"/><path d="M14.2 8.6h4.8"/><path d="M19 8.6V21"/></svg>`,
  'errand': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 8.5h11.6l-1.2 11.7a2 2 0 0 1-2 1.8H9.4a2 2 0 0 1-2-1.8L6.2 8.5Z"/><path d="M9 10.5V6a3 3 0 0 1 6 0v4.5"/><path d="m9.8 14.8 2 2 3.6-3.6"/></svg>`,
  'patient-care': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.3" cy="14.3" r="1.9"/><path d="M3 20.5v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5"/><path d="M3 16.8h18"/><path d="M6.5 13.5V5h6"/><path d="M10 7h2M11 6v2"/></svg>`,
  'pest-control': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="13.5" rx="5" ry="5.5"/><circle cx="12" cy="5.8" r="2"/><path d="M12 8v11"/><path d="m10.2 5-1.7-1.5M13.8 5l1.7-1.5"/><path d="M7 11.5 4.3 9.7M7 14.5H4M7.3 17l-2.3 2.3M17 11.5l2.7-1.8M17 14.5h3M16.7 17l2.3 2.3"/></svg>`,
  'pet': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="16" rx="3.8" ry="3"/><circle cx="5.8" cy="11.5" r="1.7"/><circle cx="9.3" cy="7.8" r="1.7"/><circle cx="14.7" cy="7.8" r="1.7"/><circle cx="18.2" cy="11.5" r="1.7"/></svg>`,
  'plant': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 14.5h8l-.9 6.5H8.9l-.9-6.5Z"/><path d="M12 14.5v-4"/><path d="M12 10.5c0-3.6 2.6-6.2 6.3-6.5-.2 3.9-2.7 6.3-6.3 6.5Z"/><path d="M12 10.5C12 7.4 9.9 5.2 6.6 5c.2 3.4 2.3 5.4 5.4 5.5Z"/></svg>`,
  'plumbing': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h5"/><path d="M6.5 14V9a4 4 0 0 1 4-4h4"/><path d="M14.5 5v2.5"/><path d="M12 5h5"/><path d="M14.5 10.5c1.4 1.7 2.3 2.8 2.3 3.9a2.3 2.3 0 0 1-4.6 0c0-1.1.9-2.2 2.3-3.9Z"/></svg>`,
  'water': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C9 7 5 11 5 15a7 7 0 0 0 14 0c0-4-4-8-7-13Z"/><path d="M9 16c.3 1.5 1.2 2.3 2.5 2.5"/></svg>`,
  // --- Service catalogue: repair & construction ---
  'blueprint': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M7.5 16.5V12l4.5-3.5 4.5 3.5v4.5"/><path d="M7.5 16.5h9"/><path d="M10.5 16.5v-3h3v3"/><path d="M3 7.5h1.5M19.5 7.5H21M3 16.5h1.5M19.5 16.5H21"/></svg>`,
  'carpenter': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m13.5 8.5-9 9a2.1 2.1 0 0 0 3 3l9-9"/><path d="M12 6.5 15 3.5c2.5-1 5.5.5 6 1s2 3.5 1 6L19 13.5l-3.5.5-4.5-4.5z"/></svg>`,
  'ceiling': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5h19"/><path d="M5 4.5V8h14V4.5"/><path d="M12 8v3.5"/><path d="M8.5 11.5h7l-1.8 3.5h-3.4L8.5 11.5Z"/><path d="M12 17.5V20M8.8 16.8l-1.4 2M15.2 16.8l1.4 2"/></svg>`,
  'flooring': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18M3 15h18"/><path d="M9 5v5M15 10v5M9 15v4"/></svg>`,
  'furniture': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="17" rx="1.5"/><path d="M12 3v17"/><path d="M9.5 9.5v3.5M14.5 9.5v3.5"/><path d="M7.5 20v1.5M16.5 20v1.5"/></svg>`,
  'glass': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="2.5" width="15" height="19" rx="1.5"/><path d="M4.5 12h15M12 2.5v19"/><path d="m7 6.5 2 2"/></svg>`,
  'mason': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9.3h18M3 14.6h18"/><path d="M8 4v5.3M14.5 4v5.3M5.5 9.3v5.3M11.5 9.3v5.3M17.5 9.3v5.3M8 14.6V20M14.5 14.6V20"/></svg>`,
  'painter': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="13" height="5" rx="1.5"/><path d="M16 6h2.5a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2H11v3.5"/><rect x="9.5" y="16" width="3" height="5" rx="1"/></svg>`,
  'sofa': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 11.5V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3.5"/><path d="M3 14.5v-1a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z"/><path d="M6.5 17.5V19.5M17.5 17.5V19.5"/></svg>`,
  'tiles': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M12 3v18M3 12h18"/><path d="m6.2 6.2 2.6 2.6M15.2 15.2l2.6 2.6"/></svg>`,
  'tools': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14 6 4-4 4 4-4 4M2 22l10-10m-1-7 6 6M4 4l6 6"/></svg>`,
  'welding': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3h10a1.5 1.5 0 0 1 1.5 1.7l-1.2 9a2 2 0 0 1-2 1.8H8.7a2 2 0 0 1-2-1.8l-1.2-9A1.5 1.5 0 0 1 7 3Z"/><path d="M8.5 8.5h7"/><path d="M9.5 12h5"/><path d="M9.5 15.5v2.2M14.5 15.5v2.2"/></svg>`,
  // --- Service catalogue: appliances & technology ---
  'ac': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="10" rx="1.5"/><path d="M5 15v3m14-3v3M7 18l-1 2m11-2 1 2M5 9h14"/></svg>`,
  'appliance': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="12" rx="1.5"/><path d="M6 18v2m12-2v2M6 10h12"/></svg>`,
  'battery': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="18" height="12" rx="2"/><path d="M22 10v4M12 8l-3 5h4l-1 3 4-6h-4l1-2Z"/></svg>`,
  'chimney': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8v5l4 5v5H4v-5l4-5V3Z"/><path d="M8 8h8M4 14h16M10 18v1m4-1v1"/></svg>`,
  'computer': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3.5" width="18" height="12.5" rx="1.5"/><path d="M9 20.5h6M12 16v4.5"/><path d="M6.5 7.5h6M6.5 10.5h9"/></svg>`,
  'fridge': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 11h14M9 6v2m0 6v3"/></svg>`,
  'gas-stove': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c-4 0-7-3-7-7 0-4 3-7 5-12 1 4 5 5 7 9 3 6-1 10-5 10Z"/><path d="M12 22c-2-1-3-3-2-5 1-2 2-2 3-5 3 4 4 8-1 10Z"/></svg>`,
  'geyser': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="18" rx="3"/><path d="M12 5v2m-2 10h4m-3 3v3m2-3v3"/></svg>`,
  'laptop': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="11" rx="1.5"/><path d="M2 19h20"/><path d="M4.5 15 2 19M19.5 15l2.5 4"/></svg>`,
  'microwave': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><rect x="5" y="7" width="11" height="10" rx="1"/><path d="M18 8h1m-1 4h1m-1 4h1"/></svg>`,
  'printer': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 8.5V3h11v5.5"/><rect x="3" y="8.5" width="18" height="7.5" rx="1.5"/><path d="M6.5 13.5h11V21h-11z"/><path d="M17.5 11.5h.01"/></svg>`,
  'satellite-dish': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a7.3 7.3 0 0 0 10 10L4 10Z"/><path d="m9 15 3-3"/><path d="M17 13a6 6 0 0 0-6-6"/><path d="M11 9a6 6 0 0 1 6 6"/><path d="M2 2a30 30 0 0 1 5.3 5.3"/></svg>`,
  'smartphone': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.7h2"/><path d="m10 6.5 3.2 3-2.2 2.2 3 3"/></svg>`,
  'solar': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18.5" cy="4.5" r="1.8"/><path d="M18.5 1v.9M21.6 3l-.8.5M22 6.5h-.9"/><path d="M3.5 9.5h9l3.5 6h-9z"/><path d="M7 15.5V20M16 15.5V20"/><path d="M4.5 20h5M13.5 20h5"/><path d="M5.2 12.5h9M8.5 9.5l1.7 3"/></svg>`,
  'tv': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="14" rx="1.5"/><path d="M8 21h8m-4-4v4"/></svg>`,
  'washer': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="2" width="18" height="20" rx="2"/><circle cx="12" cy="13" r="5"/></svg>`,
  'wifi': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9a14.5 14.5 0 0 1 19 0"/><path d="M6 12.5a9.5 9.5 0 0 1 12 0"/><path d="M9.5 16a5 5 0 0 1 5 0"/><path d="M12 19h.01"/></svg>`,
  // --- Service catalogue: vehicles & logistics ---
  'bike': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="m5.5 16.5 4-7.5h5"/><path d="m9.5 9 3 7.5"/><path d="M18.5 16.5 15.5 9"/><path d="M15.5 9 14 5.5h-2.7"/></svg>`,
  'boxes': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="10.5" width="10" height="10" rx="1"/><path d="M3 14.5h10M8 10.5v4"/><rect x="14.5" y="13.5" width="6.5" height="7" rx="1"/><path d="M14.5 17h6.5"/></svg>`,
  'car': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m3 13 2-6h14l2 6v6h-3v-2H6v2H3Z"/></svg>`,
  'parcel': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z"/><path d="m3 7.5 9 4.5 9-4.5"/><path d="M12 12v9"/><path d="m7.5 5.3 9 4.5"/></svg>`,
  'steering-wheel': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/><path d="M12 14.6V21"/><path d="M9.7 13.3 3.7 16M14.3 13.3l6 2.7"/></svg>`,
  'storage': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21V9.5L12 4l9 5.5V21"/><path d="M7 21v-7.5h10V21"/><path d="M7 16.5h10M12 13.5V21"/><path d="M3 21h18"/></svg>`,
  'tow-truck': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 14.5h20"/><path d="M2 14.5v2.7h2.7"/><path d="M13.5 14.5v-4H17l3.5 4"/><path d="M15.5 10.5V6h2"/><circle cx="17.6" cy="7.4" r="1.2"/><circle cx="6.5" cy="19" r="1.7"/><circle cx="17.5" cy="19" r="1.7"/></svg>`,
  'trolley': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3.5" width="9.5" height="9" rx="1"/><path d="M4.5 3v11a4 4 0 0 0 4 4h10"/><circle cx="6.9" cy="19.7" r="1.6"/></svg>`,
  'truck': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 6.5A1.5 1.5 0 0 1 4 5h8.5A1.5 1.5 0 0 1 14 6.5v11"/><path d="M14 9h3.2l3.8 4.5v4"/><path d="M14 17.5H9.3"/><path d="M21 17.5h-1.6"/><path d="M2.5 17.5h2.6"/><circle cx="7" cy="17.5" r="1.9"/><circle cx="17.5" cy="17.5" r="1.9"/></svg>`,
  // --- Service catalogue: education & training ---
  'coding': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="10.5" rx="1.5"/><path d="M2 19h20"/><path d="M4.5 14.5 2.5 19M19.5 14.5l2 4.5"/><path d="m9.3 7.2-2.1 2 2.1 2M14.7 7.2l2.1 2-2.1 2"/><path d="M12.6 6.8l-1.2 4.8"/></svg>`,
  'dance': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="13" cy="4" r="1.9"/><path d="M13 6v5"/><path d="M13 7.5 7 6m6 1.5 6-2.5"/><path d="m13 11-4 3.5L6.5 20"/><path d="m13 11 4.5 2.5 3-1"/></svg>`,
  'language': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h9.5a2 2 0 0 1 2 2V12a2 2 0 0 1-2 2H9.8l-3.6 3.2V14H4a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2Z"/><path d="m6.8 11.8 2.1-4.6 2.1 4.6"/><path d="M7.6 10.2h2.6"/><path d="M17.5 3.8h2a2.5 2.5 0 0 1 2.5 2.5v2.5"/></svg>`,
  'maths': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 15.5h.01M12 15.5h.01M15.5 15.5h.01"/></svg>`,
  'music': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5.5L20 3.5V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>`,
  'science': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5"/><path d="M10.5 3v5.6L4.9 18a2 2 0 0 0 1.8 3h10.6a2 2 0 0 0 1.8-3L13.5 8.6V3"/><path d="M7.3 14.5h9.4"/></svg>`,
  'tutor': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m2.5 9.7 9.5-4.7 9.5 4.7-9.5 4.7L2.5 9.7Z"/><path d="M6.5 12v4.2c0 1.6 2.5 2.9 5.5 2.9s5.5-1.3 5.5-2.9V12"/><path d="M21.5 9.7v5.3"/></svg>`,
  // --- Service catalogue: fitness & wellness ---
  'diet': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.2c-1.2-1.4-3.2-1.9-5.2-1.3C4.3 6.6 3 9 3 11.6c0 3.9 2.9 8.4 5.8 8.4 1.1 0 2-.6 3.2-.6s2.1.6 3.2.6c2.9 0 5.8-4.5 5.8-8.4 0-2.6-1.3-5-3.8-5.7-2-.6-4-.1-5.2 1.3Z"/><path d="M12 7V3.5"/><path d="M12 4.5c1.3-1.2 3-1.3 4.3-.6"/></svg>`,
  'gym': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 6.5v11M3.5 8.5v7M17.5 6.5v11M20.5 8.5v7M6.5 12h11"/></svg>`,
  'yoga': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.2" r="1.9"/><path d="M12 6.2v5"/><path d="M12 8.5c-2 .5-3.6 1.8-4.4 3.7M12 8.5c2 .5 3.6 1.8 4.4 3.7"/><path d="M5 17.2c1.8-2.6 4.3-4 7-4s5.2 1.4 7 4"/><path d="M5 17.2c2 1.6 4.4 2.4 7 2.4s5-.8 7-2.4"/></svg>`,
  // --- Service catalogue: personal care & beauty ---
  'brush': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m14 4 6 6M12 6l6 6M4 20l8-8 4 4-8 8H4v-4Z"/></svg>`,
  'flower': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2-2 5 0 4 3 3-1 5 2 3 4 3 1 3 5 0 6 1 3-2 5-5 3-1 3-5 3-6 0-3 2-6 0-5-3-3-1-3-5 0-6-2-2 0-5 3-4-1-3 2-5 6-3Z"/><circle cx="12" cy="12" r="2"/></svg>`,
  'scissors': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="m8 8 12 12M8 16 20 4"/></svg>`,
  'spa': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c-5-2-8-6-8-10 4 0 7 2 8 6 1-4 4-6 8-6 0 4-3 8-8 10Z"/><path d="M12 17c-3-5-3-9 0-13 3 4 3 8 0 13Z"/></svg>`,
  // --- Service catalogue: events, media & culture ---
  'astrology': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="10" r="7"/><path d="m12 6.5 1 2.1 2.3.4-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.4z"/><path d="M8.5 17h7"/><path d="M9 17l-1.5 3M15 17l1.5 3"/><path d="M6.5 20h11"/></svg>`,
  'cake': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21v-6.5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2V21"/><path d="M3 17.7c1.6 0 1.6 1.4 3.2 1.4s1.6-1.4 3.2-1.4 1.6 1.4 3.2 1.4 1.6-1.4 3.2-1.4 1.6 1.4 3.2 1.4 1.6-1.4 3.2-1.4"/><path d="M12 12.5V9.5"/><path d="M12 7.3c.8-.9.8-1.8 0-2.7-.8.9-.8 1.8 0 2.7Z"/></svg>`,
  'catering': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15.5a8 8 0 0 1 16 0"/><path d="M2.5 15.5h19"/><path d="M12 7.5V5.8"/><circle cx="12" cy="4.8" r="1"/><path d="M4.5 19h15"/></svg>`,
  'decoration': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="8.5" cy="7.5" rx="4" ry="4.8"/><ellipse cx="16.8" cy="9.5" rx="3.3" ry="4"/><path d="M8.5 12.3c0 1.2-.6 1.8-1.2 2.5M16.8 13.5c0 1.2.5 1.7 1 2.4"/><path d="M7.3 14.8c-1.2 2.3-.7 4.5 1.3 6.2M17.8 15.9c.7 2.3.2 4.3-1.3 5.8"/></svg>`,
  'diya': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.5h16c0 3.3-3.4 5.5-8 5.5s-8-2.2-8-5.5Z"/><path d="M12 11.5c-1.9-1.3-1.9-3.7 0-5.8 1.9 2.1 1.9 4.5 0 5.8Z"/><path d="M12 5.7V4.2"/></svg>`,
  'dj': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9.5" cy="12" r="4.6"/><circle cx="9.5" cy="12" r=".8"/><path d="M17.5 7.5v6a1.8 1.8 0 0 1-1.8 1.8H14"/><path d="M17.5 7.5h.01"/></svg>`,
  'event': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M8 2.5v4M16 2.5v4M3 9.5h18"/><path d="m12 12.2 1.1 2.2 2.4.4-1.7 1.7.4 2.4-2.2-1.1-2.2 1.1.4-2.4-1.7-1.7 2.4-.4z"/></svg>`,
  'palette': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a10 10 0 1 1 10-10c0 2.7-1.8 4-3.6 4h-2.6a1.9 1.9 0 0 0-1.4 3.2c.4.5.6 1.1.6 1.7a2.1 2.1 0 0 1-2.1 2.1Z"/><circle cx="7.8" cy="11.5" r=".9"/><circle cx="10.3" cy="7.3" r=".9"/><circle cx="14.8" cy="7.3" r=".9"/><circle cx="17.2" cy="11.5" r=".9"/></svg>`,
  'photography': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M7.5 7 9 4h6l1.5 3"/><circle cx="12" cy="13.5" r="3.8"/><path d="M18.3 10h.01"/></svg>`,
  'pool': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4v11M14 4v11M8 7h6M8 10.5h6M8 14h6"/><path d="M2.5 18c1.6 1.3 3.15 1.3 4.75 0s3.15-1.3 4.75 0 3.15 1.3 4.75 0 3.15-1.3 4.75 0"/></svg>`,
  'staff': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.2" r="1.9"/><path d="M12 6.1v5.4"/><path d="M12 8 8 10.3"/><path d="M12 11.5 9.5 20M12 11.5l2.5 8.5"/><path d="M4.8 10.3h6.4"/><path d="M6.2 10.3a1.8 1.8 0 0 1 3.6 0"/></svg>`,
  'video': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1-.3 2.1.3 2.4 1.4Z"/><path d="m3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/></svg>`,
  // --- Illustrations ---
  // (fixed multi-colour artwork — deliberately NOT theme-tinted)
  'avatar-placeholder': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${AVATAR_ART.gradientFrom}"/><stop offset="1" stop-color="${AVATAR_ART.gradientTo}"/></linearGradient></defs><circle cx="80" cy="80" r="80" fill="url(#g)"/><circle cx="80" cy="59" r="29" fill="${AVATAR_ART.head}"/><path d="M27 151c5-32 25-49 53-49s48 17 53 49" fill="${AVATAR_ART.body}"/><path d="M51 55c2-27 51-36 59 0-8-8-17-12-30-12-11 0-20 5-29 12" fill="${AVATAR_ART.hair}"/></svg>`,
} as const;


/** Every artwork key the registry can render — derived from the
 * map above, so the type can never drift out of sync with the artwork. */
export type SvgIconName = keyof typeof ICON_SVG;


const SvgIcon: React.FC<SvgIconProps> = ({ name, size = 20, color, style }) => {
  let xml: string = ICON_SVG[name] ?? '';
  if (!xml) return null;
  if (color) {
    // Replace currentColor references with the actual color value so
    // tinting works reliably on all SVG paths (stroke and fill).
    xml = xml.replace(/currentColor/g, color);
  }
  return <SvgXml xml={xml} width={size} height={size} style={style} />;
};

export default SvgIcon;

/**
 * True when `name` has artwork in this registry. Guards dynamic icon keys:
 * service icon keys arrive from the database and offline caches and can
 * predate the registry — an unregistered name renders as blank, so callers
 * should route unknown keys to their fallback through this check.
 */
export const isRegisteredIcon = (name: string): boolean =>
  typeof name === 'string' && Boolean((ICON_SVG as Record<string, string>)[name]);

// --- Profile-screen glyphs & avatar placeholder (consolidated from ProfileIcons.tsx) ---

/** Profile screens intentionally render from the full shared registry;
 * this alias keeps their row-config imports stable without a second
 * hardcoded name list. */
export type ProfileIconName = SvgIconName;


type ProfileIconProps = {
  name: ProfileIconName;
  size?: number;
  color?: string;
  style?: any;
};

/** Profile glyph renderer — same artwork registry; when no colour is passed
 * it falls back to the profile palette's `ink`, so the default is
 * dark-mode aware instead of a hardcoded hex. */
export const ProfileIcon: React.FC<ProfileIconProps> = ({
  name,
  size = 20,
  color,
  style,
}) => {
  const { profile } = useTheme();
  return <SvgIcon name={name} size={size} color={color ?? profile.ink} style={style} />;
};

/** Generic silhouette shown until the signed-in user has an approved photo. */
export const ProfileAvatarPlaceholder: React.FC<{ size?: number; style?: any }> = ({
  size = 94,
  style,
}) => <SvgIcon name="avatar-placeholder" size={size} style={style} />;

