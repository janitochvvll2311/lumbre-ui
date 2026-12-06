import { lucideIcons } from './icons.generated.js';

const icons = new Map<string, string>(Object.entries(lucideIcons));

const ALIASES: Record<string, string> = {
  'alert-triangle': 'triangle-alert',
};

/** Registers or replaces an icon by name. */
export function registerIcon(name: string, svg: string): void {
  icons.set(name, svg);
}

/** Returns the SVG markup for a registered icon, resolving compatibility aliases. */
export function getIcon(name: string): string | undefined {
  return icons.get(name) ?? icons.get(ALIASES[name] ?? '');
}
