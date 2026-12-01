import { ColorSpec, RgbColor, SearchFilterState } from '../types/inventory';

export function normalizeHex(input: string): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((c) => c + c)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return '';
}

export function hexToRgb(hex: string): RgbColor | null {
  const norm = normalizeHex(hex);
  if (!norm) return null;
  const r = parseInt(norm.slice(1, 3), 16);
  const g = parseInt(norm.slice(3, 5), 16);
  const b = parseInt(norm.slice(5, 7), 16);
  return { r, g, b };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function formatRgb(rgb: RgbColor): string {
  return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
}

/**
 * Euclidean distance in RGB space (0 to ~441.67)
 */
export function rgbDistance(a: RgbColor, b: RgbColor): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

/**
 * Checks whether a ColorSpec matches the active color search mode & tolerance.
 * Returns { matches: boolean; distance?: number }
 */
export function evaluateColorMatch(
  color: ColorSpec | undefined,
  filters: SearchFilterState
): { matches: boolean; distance?: number } {
  const { colorMode, hexQuery, rgbQuery, pantoneQuery, colorTolerance } = filters;

  if (colorMode === 'todos') {
    return { matches: true };
  }

  if (!color) {
    return { matches: false };
  }

  if (colorMode === 'hex') {
    const clean = hexQuery.trim().toUpperCase();
    if (!clean) return { matches: true };
    const parsed = hexToRgb(clean);
    if (parsed) {
      const dist = rgbDistance(color.rgb, parsed);
      return { matches: dist <= colorTolerance, distance: dist };
    }
    // Partial string match if user is typing incomplete HEX
    return {
      matches: color.hex.toUpperCase().includes(clean.startsWith('#') ? clean : `#${clean}`),
    };
  }

  if (colorMode === 'rgb') {
    const hasR = rgbQuery.r.trim() !== '';
    const hasG = rgbQuery.g.trim() !== '';
    const hasB = rgbQuery.b.trim() !== '';
    if (!hasR && !hasG && !hasB) return { matches: true };

    const targetR = hasR ? Number(rgbQuery.r) : color.rgb.r;
    const targetG = hasG ? Number(rgbQuery.g) : color.rgb.g;
    const targetB = hasB ? Number(rgbQuery.b) : color.rgb.b;

    if ([targetR, targetG, targetB].some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return { matches: false };
    }

    const dist = rgbDistance(color.rgb, { r: targetR, g: targetG, b: targetB });
    return { matches: dist <= colorTolerance, distance: dist };
  }

  if (colorMode === 'pantone') {
    const q = pantoneQuery.trim().toLowerCase();
    if (!q) return { matches: true };
    return {
      matches:
        color.pantone.toLowerCase().includes(q) ||
        color.name.toLowerCase().includes(q),
    };
  }

  return { matches: true };
}

export const COMMON_PANTONE_PALETTE: { pantone: string; name: string; hex: string }[] = [
  { pantone: 'PANTONE 286 C', name: 'Azul Cobalto Pinture´s', hex: '#0032A0' },
  { pantone: 'PANTONE 2935 C', name: 'Azul Real Intenso', hex: '#0057B8' },
  { pantone: 'PANTONE 185 C', name: 'Rojo Señalización', hex: '#E4002B' },
  { pantone: 'PANTONE 116 C', name: 'Amarillo Tráfico', hex: '#FFCD00' },
  { pantone: 'PANTONE 347 C', name: 'Verde Esmeralda', hex: '#009A44' },
  { pantone: 'PANTONE 11-0601 TCX', name: 'Blanco Nube', hex: '#F4F5F0' },
  { pantone: 'PANTONE Cool Gray 9 C', name: 'Gris Acero', hex: '#75787B' },
  { pantone: 'PANTONE Black 6 C', name: 'Negro Carbón', hex: '#101820' },
  { pantone: 'PANTONE 7548 C', name: 'Amarillo Caterpillar', hex: '#FFC72C' },
  { pantone: 'PANTONE 1655 C', name: 'Naranja Seguridad', hex: '#FF5800' },
];
