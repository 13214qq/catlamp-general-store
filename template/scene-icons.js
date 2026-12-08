const paths = {
  day: '<g class="first"><path d="M17 18c0-2-3-3-4-1-1 2 1 4 3 4 4 0 6-5 3-8-4-4-11-1-11 5 0 5 5 8 9 7M14 7v3m-1 17-1 4m11-6 3 2M23 12l2-3M6 13l-3-2m3 12-3 2"/></g><g class="second"><path d="M22 9c9 0 15 10 10 17-3 5-9 6-14 3 8-1 12-12 4-20Z"/></g>',
  weather: '<g class="first"><path d="M12 6c-2 4-7 8-7 12a7 7 0 0 0 13 3M7 25l-3 5m9-4-3 5m9-5-3 5"/></g><g class="second"><path d="M26 9v23M16 15l20 11m0-11L16 26m7-14 3 3 3-3m-6 17 3-3 3 3m3-14 1 4 4 1m-17 0-4-1-1-4m1 11 4-1 1 4m11 0 1-4 4 1"/></g>',
  trophy: '<path d="M8 4h8v6a4 4 0 0 1-8 0V4Zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-3 1h6m-8 2h10"/>',
  book: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3v14m-4 0h14m-7-10h4m-4 3h4"/>',
  tape: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2.3"/><circle cx="16" cy="11" r="2.3"/><path d="M10.4 11h3.2M6 19l2-4h8l2 4"/>',
  can: '<rect x="7" y="4" width="10" height="17" rx="2"/><path d="M9 4V2h5v2M7 8h10m-9 8 8-4m-9 6h10"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10M7.5 4.5l9 5"/>',
  capsule: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M3 12h6.5m5 0H21M8 7a6 6 0 0 1 5-1"/>',
};

export function sceneIcon(name) {
  const size = name === 'day' || name === 'weather' ? 40 : 24;
  return `<svg viewBox="0 0 ${size} ${size}" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}
