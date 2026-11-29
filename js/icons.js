// Minimal line icon set (24px grid).
const P = {
  bell: '<path d="M6 16.5h12l-1.5-2.2V10a4.5 4.5 0 0 0-9 0v4.3z"/><path d="M10.2 19a1.9 1.9 0 0 0 3.6 0"/><path d="M12 4v1.5"/>',
  seed: '<path d="M12 3.5c4 3 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 1.5-7 5.5-10z"/><path d="M12 9v8"/>',
  banana: '<path d="M4.5 5.5c.5 8 5 13 11.5 13 2 0 3.5-.5 4.5-1.5-6.5-.5-10.5-5-12-12z"/><path d="M4.5 5.5 4 3.5h2l.5 2"/>',
  fish: '<path d="M5.5 12c2.8-3.8 6.2-5.8 9.5-5.8 3.3 0 5.6 2.8 6.5 5.8-.9 3-3.2 5.8-6.5 5.8-3.3 0-6.7-2-9.5-5.8z"/><path d="M5.5 12 2.5 8.5v7z"/><circle cx="16.5" cy="11" r=".7" fill="currentColor"/>',
  shell: '<path d="M12 20.5c-5 0-8.5-3.5-8.5-8C6.5 7.5 9.5 5 12 5s5.5 2.5 8.5 7.5c0 4.5-3.5 8-8.5 8z"/><path d="M12 5.5v15M8.2 7.2 9.6 20.2M15.8 7.2l-1.4 13"/>',
  milk: '<path d="M9 3.5h6M9.5 3.5v3L7.5 10v9a1.5 1.5 0 0 0 1.5 1.5h6a1.5 1.5 0 0 0 1.5-1.5v-9l-2-3.5v-3"/><path d="M7.5 13.5h9"/>',
  grain: '<path d="M12 21V7"/><path d="M12 9.5C9.5 9.5 8.5 7.5 8.5 5c2.5 0 3.5 2 3.5 4.5zm0 0c2.5 0 3.5-2 3.5-4.5-2.5 0-3.5 2-3.5 4.5zM12 14.5c-2.5 0-3.5-2-3.5-4.5 2.5 0 3.5 2 3.5 4.5zm0 0c2.5 0 3.5-2 3.5-4.5-2.5 0-3.5 2-3.5 4.5z"/>',
  berry: '<circle cx="8.5" cy="15" r="3.5"/><circle cx="15.5" cy="15" r="3.5"/><circle cx="12" cy="9.5" r="3.5"/><path d="M12 6V3.5l2.5-1"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><path d="M12 14.5v2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
  flask: '<path d="M9.5 3.5h5M10 3.5v5.5l-5 9a1.8 1.8 0 0 0 1.6 2.5h10.8a1.8 1.8 0 0 0 1.6-2.5l-5-9V3.5"/><path d="M7.5 15h9"/>',
  home: '<path d="M3.5 10.5 12 4l8.5 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-4.5v-6h-5v6H5A1.5 1.5 0 0 1 3.5 19z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  leaf: '<path d="M5 19.5C5 11 10.5 5 20 4.5c0 9.5-6 15-14.5 15z"/><path d="M5 19.5 13 11.5"/>',
  chart: '<path d="M3.5 17c3-6 5-9 8-9s3.5 6 9-3.5"/><path d="M3.5 20.5h17"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  plane: '<path d="M10.5 13.5 4 12l-1.5 1.5 5 2.5 2.5 5 1.5-1.5-1.5-6.5 4.5-4.5c1.5-1.5 2.5-3.5 1.5-4.5s-3 0-4.5 1.5z"/><path d="m13 9-7-3-1.5 1.5L10 12"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
  lips: '<path d="M2.5 12C5 8.5 8 7 10 8.2c1.3.8 2.7.8 4 0C16 7 19 8.5 21.5 12c-2.7 3.6-6 5.5-9.5 5.5S5.2 15.6 2.5 12z"/><path d="M2.5 12c3.5 1 6.5 1.3 9.5 1.3s6-.3 9.5-1.3"/>',
  bar: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 9h12M6 15h12M12 3v18"/>',
  dumbbell: '<path d="M3 10v4M6 7.5v9M18 7.5v9M21 10v4M6 12h12"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>', chevR: '<path d="m9 6 6 6-6 6"/>', chevD: '<path d="m6 9 6 6 6-6"/>',
  drop: '<path d="M12 3.5c3 4 6 7.4 6 10.8a6 6 0 0 1-12 0c0-3.4 3-6.8 6-10.8z"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  spark: '<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  bowl: '<path d="M3.5 11.5h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 8c0-1.2 1.2-1.6 1.2-3M13.5 8c0-1.2 1.2-1.6 1.2-3"/>',
  mind: '<path d="M12 5.5a3.5 3.5 0 0 0-6.6 1.7A3.5 3.5 0 0 0 4.5 13a3.5 3.5 0 0 0 3 5 3 3 0 0 0 4.5 1.3zM12 5.5a3.5 3.5 0 0 1 6.6 1.7 3.5 3.5 0 0 1 .9 5.8 3.5 3.5 0 0 1-3 5 3 3 0 0 1-4.5 1.3z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/>',
  share: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  save: '<path d="M7 3.5h10a1 1 0 0 1 1 1V20.5l-6-4.2-6 4.2V4.5a1 1 0 0 1 1-1z"/>',
  pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="2.5"/><path d="M3 9h18v-.5M12 9v11M12 9c-1.5-3.5-6-4-6-1.5S10 9 12 9zm0 0c1.5-3.5 6-4 6-1.5S14 9 12 9z"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M3 20c.8-3.4 3.2-5 6-5s5.2 1.6 6 5M16 4.6a3.5 3.5 0 0 1 0 6.8M18 15c1.6.6 2.6 2.2 3 5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  menu: '<path d="M4 8.5h16M9 15.5h11"/>',
  book: '<path d="M12 6.5C10 5 7.5 4.5 3.5 4.5v13c4 0 6.5.5 8.5 2 2-1.5 4.5-2 8.5-2v-13c-4 0-6.5.5-8.5 2zM12 6.5v13"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  thermo: '<path d="M10 14V5.5a2 2 0 0 1 4 0V14a4 4 0 1 1-4 0z"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z"/>',
  hand: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v7M14 10.5V5.5a1.5 1.5 0 0 1 3 0v8c0 4-2.5 7-6.5 7-3 0-4.5-2-6-4.5l-1.3-2.3a1.4 1.4 0 0 1 2.4-1.5L8 14"/>',
  cup: '<path d="M4.5 9h12v5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-2"/><path d="M8.5 6c0-1 1-1.3 1-2.5M12 6c0-1 1-1.3 1-2.5"/>',
  yinyang: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a4.25 4.25 0 0 1 0 8.5 4.25 4.25 0 0 0 0 8.5"/><circle cx="12" cy="7.75" r=".9" fill="currentColor"/><circle cx="12" cy="16.25" r=".9" fill="currentColor"/>',
};

const LOGO = '<path d="M12 3.5c2.2 2.7 2.2 6.6 0 9.8-2.2-3.2-2.2-7.1 0-9.8z"/><path d="M3.6 8.6c3.3.2 6 2.6 7.1 6.1-3.4-.2-6.2-2.4-7.1-6.1z"/><path d="M20.4 8.6c-3.3.2-6 2.6-7.1 6.1 3.4-.2 6.2-2.4 7.1-6.1z"/><circle cx="12" cy="18.2" r="2.3"/>';

export function icon(name, size = 20, sw = 1.6) {
  // Apple's own chevron.backward (exported from the system, 29 Nov 2026), so back buttons look native
  if (name === 'back') return `<i class="ic sys-back" style="width:${size}px;height:${size}px" aria-hidden="true"></i>`;
  if (name === 'logo') return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">${LOGO}</svg>`;
  return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
}
