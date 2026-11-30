// Specimen copy and token names for #styleguide. The values themselves are read
// from src/styles.css at render time, never copied here.

export const styleguide = {
  swatchNotes: {
    ph: 'TEXT, FILLS, LIT BARS',
    'ph-dim': 'SECONDARY TEXT (AA)',
    'ph-faint': 'RULES AND LEADERS ONLY',
    'ph-ink': 'TEXT ON FILLS',
    glass: 'TUBE GLASS',
    'glass-2': 'TUBE CENTRE GLOW',
  } as Record<string, string>,
  type: [
    { token: 'text-display', sample: 'OPEN TO WORK' },
    { token: 'text-title', sample: 'SELECTED WORK' },
    { token: 'text-lead', sample: 'BROWSER TO DATABASE. DESIGN TO DEPLOY.' },
    { token: 'text-body', sample: 'THREE THINGS I BUILT, AND STILL STAND BEHIND.' },
    { token: 'text-micro', sample: 'CRT PORTFOLIO / ONE TUBE' },
  ],
  spacing: [4, 8, 12, 16, 20, 24, 32, 40, 56],
  radii: [{ token: 'radius-chip' }, { token: 'radius-tube-sm' }, { token: 'radius-tube' }],
  shadows: [
    { token: 'shadow-glow-sm', note: 'LIT BARS, TAGS' },
    { token: 'shadow-glow', note: 'BANNER, HOVERED FILLS, FOCUS' },
    { token: 'shadow-tube', note: 'THE CRT GLASS' },
  ],
  motion: [
    { token: 'animate-power-on', note: 'TUBE WARMS UP ONCE PER LOAD' },
    { token: 'animate-row-in', note: 'ROWS TYPE IN' },
    { token: 'animate-blink', note: 'BLOCK CURSOR' },
    { token: 'animate-flicker', note: 'GLASS FLICKER, MAX 4% DIP' },
    { token: 'animate-scan', note: 'BRIGHT BAND DRIFT' },
  ],
  accordion: [
    { q: 'CAN I CHANGE THE PHOSPHOR?', a: 'Yes. Press C on any screen, or set data-phosphor on the html element.' },
    { q: 'DOES IT NEED A SERVER?', a: 'No. It builds to a static site; the prompt runs entirely in the browser.' },
  ],
}
