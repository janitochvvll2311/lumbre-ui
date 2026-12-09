export interface RGB {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HSV {
  h: number;
  s: number;
  v: number;
  a: number;
}

export interface HSL {
  h: number;
  s: number;
  l: number;
  a: number;
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl';

const HEX = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const FUNCTION = /^(rgba?|hsla?)\(([^)]*)\)$/i;

interface FunctionArgs {
  channels: string[];
  alpha?: string;
}

function parseFunctionArgs(body: string): FunctionArgs {
  const [channelsPart = '', alphaPart] = body.split('/');
  const channels = channelsPart.split(/[,\s]+/).filter(Boolean);
  const alpha = alphaPart ?? (channels.length === 4 ? channels.pop() : undefined);
  return { channels, alpha };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pad(value: number): string {
  return Math.round(clamp(value, 0, 255))
    .toString(16)
    .padStart(2, '0');
}

function parseChannel(value: string, max: number): number {
  if (value.endsWith('%')) return (Number.parseFloat(value) / 100) * max;
  return Number.parseFloat(value);
}

function parseAlpha(value: string | undefined): number {
  if (!value) return 1;
  if (value.endsWith('%')) return clamp(Number.parseFloat(value) / 100, 0, 1);
  return clamp(Number.parseFloat(value), 0, 1);
}

/** Parses a CSS color string into RGB channels, or returns `null`. */
export function parseColor(value: string): RGB | null {
  const input = value.trim();
  if (!input) return null;

  const hex = HEX.exec(input);
  if (hex) {
    let digits = hex[1]!;
    if (digits.length === 3 || digits.length === 4) {
      digits = digits
        .split('')
        .map((digit) => digit + digit)
        .join('');
    }
    const alpha = digits.length === 8 ? Number.parseInt(digits.slice(6, 8), 16) / 255 : 1;
    return {
      r: Number.parseInt(digits.slice(0, 2), 16),
      g: Number.parseInt(digits.slice(2, 4), 16),
      b: Number.parseInt(digits.slice(4, 6), 16),
      a: alpha,
    };
  }

  const fn = FUNCTION.exec(input);
  if (fn) {
    const kind = fn[1]!
      .toLowerCase()
      .replace(/^hsla?$/, 'hsl')
      .replace(/^rgba?$/, 'rgb');
    const { channels, alpha } = parseFunctionArgs(fn[2]!);
    if (channels.length !== 3) return null;

    if (kind === 'rgb') {
      return {
        r: clamp(parseChannel(channels[0]!, 255), 0, 255),
        g: clamp(parseChannel(channels[1]!, 255), 0, 255),
        b: clamp(parseChannel(channels[2]!, 255), 0, 255),
        a: parseAlpha(alpha),
      };
    }

    return hslToRgb({
      h: Number.parseFloat(channels[0]!),
      s: clamp(Number.parseFloat(channels[1]!) / 100, 0, 1),
      l: clamp(Number.parseFloat(channels[2]!) / 100, 0, 1),
      a: parseAlpha(alpha),
    });
  }

  return null;
}

/** Converts RGB to HSV. */
export function rgbToHsv(color: RGB): HSV {
  const r = color.r / 255;
  const g = color.g / 255;
  const b = color.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  return {
    h,
    s: max === 0 ? 0 : delta / max,
    v: max,
    a: color.a,
  };
}

/** Converts HSV to RGB. */
export function hsvToRgb(color: HSV): RGB {
  const h = ((color.h % 360) + 360) % 360;
  const s = clamp(color.s, 0, 1);
  const v = clamp(color.v, 0, 1);
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;

  let r: number;
  let g: number;
  let b: number;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
    a: clamp(color.a, 0, 1),
  };
}

/** Converts RGB to HSL. */
export function rgbToHsl(color: RGB): HSL {
  const r = color.r / 255;
  const g = color.g / 255;
  const b = color.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const l = (max + min) / 2;

  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
  return { h, s, l, a: color.a };
}

/** Converts HSL to RGB. */
export function hslToRgb(color: HSL): RGB {
  const h = ((color.h % 360) + 360) % 360;
  const s = clamp(color.s, 0, 1);
  const l = clamp(color.l, 0, 1);
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r: number;
  let g: number;
  let b: number;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
    a: clamp(color.a, 0, 1),
  };
}

/** Formats RGB as a canonical hex string. */
export function toHex(color: RGB, withAlpha = false): string {
  const base = `#${pad(color.r)}${pad(color.g)}${pad(color.b)}`;
  return withAlpha ? `${base}${pad(color.a * 255)}` : base;
}

/** Normalizes any supported color to a canonical hex string. */
export function normalizeColor(value: string, withAlpha = false): string {
  const color = parseColor(value);
  if (!color) return '';
  return toHex(color, withAlpha);
}

/** Formats RGB using the requested textual syntax. */
export function formatColor(color: RGB, format: ColorFormat): string {
  if (format === 'rgb') {
    const alpha = color.a < 1 ? `, ${Number(color.a.toFixed(3))}` : '';
    return `rgb(${Math.round(color.r)}, ${Math.round(color.g)}, ${Math.round(color.b)}${alpha})`;
  }

  if (format === 'hsl') {
    const hsl = rgbToHsl(color);
    const alpha = hsl.a < 1 ? `, ${Number(hsl.a.toFixed(3))}` : '';
    return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s * 100)}%, ${Math.round(hsl.l * 100)}%${alpha})`;
  }

  return toHex(color, color.a < 1);
}

/** Compares two colors by their canonical hex value. */
export function colorsEqual(a: string, b: string, withAlpha = false): boolean {
  const left = normalizeColor(a, withAlpha);
  const right = normalizeColor(b, withAlpha);
  return Boolean(left) && left === right;
}
