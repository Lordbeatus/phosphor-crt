// One reader for the live theme colours: the arcade canvases and the 3D glass
// both draw with them, so a palette change only has to happen in styles.css.
export type ThemeColors = {
  ph: string
  dim: string
  faint: string
  glass: string
  glass2: string
  ink: string
}

export function readPalette(): ThemeColors {
  const style = getComputedStyle(document.documentElement)
  const get = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback
  return {
    ph: get('--ph', '#ff9f2e'),
    dim: get('--ph-dim', '#e08a2a'),
    faint: get('--ph-faint', '#8a5418'),
    glass: get('--glass', '#0d0703'),
    glass2: get('--glass-2', '#170b04'),
    ink: get('--ph-ink', '#1c0900'),
  }
}
