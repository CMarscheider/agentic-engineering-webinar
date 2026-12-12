/**
 * Static SVG motifs for the small reward behind each door.
 * Only trusted, hard-coded markup lives here, so it is safe to inject with innerHTML.
 */
const ICONS: Record<string, string> = {
  star:
    '<path d="M32 4l8.5 17.3 19 2.8-13.8 13.4 3.3 18.9L32 47.6 15 56.4l3.3-18.9L4.5 24.1l19-2.8z" fill="#d4a017"/>',
  bauble:
    '<circle cx="32" cy="36" r="22" fill="#b3261e"/><rect x="27" y="6" width="10" height="8" rx="2" fill="#d4a017"/><path d="M22 22a14 14 0 0 1 8-8" stroke="#fff7ea" stroke-width="3" fill="none" stroke-linecap="round"/>',
  bell:
    '<path d="M32 8c-9 0-16 7-16 18v14l-6 8h44l-6-8V26c0-11-7-18-16-18z" fill="#d4a017"/><circle cx="32" cy="54" r="5" fill="#1f6b45"/>',
  tree:
    '<path d="M32 6L16 28h8L12 44h40L44 28h8z" fill="#1f6b45"/><rect x="28" y="44" width="8" height="12" fill="#6b4226"/>',
  gift:
    '<rect x="10" y="26" width="44" height="30" rx="3" fill="#b3261e"/><rect x="10" y="20" width="44" height="8" rx="2" fill="#d4a017"/><rect x="29" y="20" width="6" height="36" fill="#d4a017"/>',
  candle:
    '<rect x="24" y="26" width="16" height="32" rx="2" fill="#fff7ea" stroke="#2b1d14" stroke-width="1.5"/><path d="M32 6c4 6 6 10 0 16-6-6-4-10 0-16z" fill="#d4a017"/>',
  snowflake:
    '<g stroke="#2b5d8a" stroke-width="4" stroke-linecap="round"><path d="M32 6v52M8 32h48M15 15l34 34M49 15L15 49"/></g>',
  mistletoe:
    '<path d="M10 40c12-14 32-14 44 0" stroke="#1f6b45" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="20" cy="34" r="5.5" fill="#f2d27a" stroke="#2b1d14" stroke-width="1.5"/><circle cx="32" cy="30" r="5.5" fill="#f2d27a" stroke="#2b1d14" stroke-width="1.5"/><circle cx="44" cy="34" r="5.5" fill="#f2d27a" stroke="#2b1d14" stroke-width="1.5"/>',
};

export function rewardSvg(name: string): string {
  const body = Object.prototype.hasOwnProperty.call(ICONS, name) ? ICONS[name] : ICONS.star;
  return `<svg viewBox="0 0 64 64" width="96" height="96" aria-hidden="true" focusable="false">${body}</svg>`;
}
