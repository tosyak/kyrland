/**
 * Icon path data.
 *
 * Kept in a plain module rather than in Icon.astro's frontmatter: the name
 * union is imported by several components, and a union type re-exported from
 * a .astro file does not survive the compile step cleanly.
 *
 * Stroke-drawn on a 24x24 grid at 1.5px, which reads as a drafting mark
 * rather than a UI sticker — and means no emoji anywhere in the system.
 */
export type IconName =
  | 'arrow-left'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'calendar'
  | 'check'
  | 'chevron-down'
  | 'clock'
  | 'close'
  | 'filter'
  | 'globe'
  | 'message'
  | 'minus'
  | 'monitor'
  | 'moon'
  | 'peak'
  | 'pin'
  | 'play'
  | 'plus'
  | 'route'
  | 'star'
  | 'sun'
  | 'tape';

export const iconPaths: Record<IconName, string> = {
  'arrow-left': '<path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/>',
  'arrow-right': '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
  'arrow-up-right': '<path d="M7 17L17 7"/><path d="M8 7h9v9"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="1"/><path d="M3 10h18"/><path d="M8 3v4"/><path d="M16 3v4"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  'chevron-down': '<path d="M6 9.5l6 6 6-6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  filter: '<path d="M4 6h16"/><path d="M7 12h10"/><path d="M10 18h4"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',
  message: '<path d="M4 5h16v11H9l-5 4v-4H4z"/><path d="M8 9h8"/><path d="M8 12.5h5"/>',
  minus: '<path d="M5 12h14"/>',
  monitor:
    '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8"/><path d="M12 16v4"/>',
  moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/>',
  /* A ridge line, not a generic triangle. */
  peak: '<path d="M2.5 19.5l6.5-11 4 6.5 3-4.5 5.5 9z"/><path d="M9 8.5l2.2 3.7"/>',
  pin: '<path d="M12 21.5s7-6.8 7-11.5a7 7 0 1 0-14 0c0 4.7 7 11.5 7 11.5z"/><circle cx="12" cy="10" r="2.5"/>',
  play: '<path d="M8.5 5.5l10 6.5-10 6.5z"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  route:
    '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6h5a4 4 0 0 1 0 8h-4a4 4 0 0 0 0 8"/>',
  star: '<path d="M12 3.5l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 10l6.1-.9z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5"/><path d="M12 19.5V22"/><path d="M2 12h2.5"/><path d="M19.5 12H22"/><path d="M4.9 4.9l1.8 1.8"/><path d="M17.3 17.3l1.8 1.8"/><path d="M19.1 4.9l-1.8 1.8"/><path d="M6.7 17.3l-1.8 1.8"/>',
  tape: '<rect x="2.5" y="6" width="19" height="12" rx="1"/><circle cx="8.5" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/><path d="M2.5 15.5h19"/>',
};
