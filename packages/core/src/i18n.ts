import { configureLocalization, updateWhenLocaleChanges } from '@lit/localize';
import type { LocaleModule } from '@lit/localize';
import type { ReactiveControllerHost } from 'lit';
import { sourceLocale, targetLocales } from './generated/locale-codes.js';
import * as es from './generated/es.js';

export { msg, str } from '@lit/localize';

export const SOURCE_LOCALE = sourceLocale;
export const TARGET_LOCALES = targetLocales;

/** Generated catalogs. Translations are maintained in `xliff/`. */
const localeModules: Record<string, LocaleModule> = { es };

export interface ConfigureLocalizationOptions {
  /** Explicit BCP 47 locale. Takes precedence over the document language. */
  locale?: string;
  /** Element whose closest `lang` ancestor is used when no locale is passed. */
  element?: Element | null;
}

type Localization = ReturnType<typeof configureLocalization>;

let localization: Localization | undefined;

function normalizeLocale(locale: string | null | undefined): string {
  if (!locale) return SOURCE_LOCALE;
  return locale.toLowerCase().startsWith('es') ? 'es' : SOURCE_LOCALE;
}

/** Resolves the locale from an element's `lang`, `<html lang>`, or `en`. */
export function resolveLocale(element?: Element | null): string {
  if (typeof document !== 'undefined') {
    const closest = element?.closest('[lang]')?.getAttribute('lang');
    if (closest) return normalizeLocale(closest);

    const documentLanguage = document.documentElement.lang;
    if (documentLanguage) return normalizeLocale(documentLanguage);
  }

  return SOURCE_LOCALE;
}

/**
 * Configures `@lit/localize` in runtime mode and activates the requested locale.
 *
 * It is safe to call more than once; the runtime configuration is installed
 * only on the first call. Returns the active locale. On the server the source
 * locale stays active because locale loading is client-only.
 */
export async function configureLumbreLocalization(
  options: ConfigureLocalizationOptions = {},
): Promise<string> {
  if (!localization) {
    localization = configureLocalization({
      sourceLocale: SOURCE_LOCALE,
      targetLocales: TARGET_LOCALES,
      loadLocale: async (locale) => localeModules[locale] ?? { templates: {} },
    });
  }

  const locale = normalizeLocale(options.locale ?? resolveLocale(options.element));
  if (typeof window === 'undefined') return getLocale();

  await localization.setLocale(locale);
  return locale;
}

/** Returns the active locale, or `en` before configuration. */
export function getLocale(): string {
  return localization?.getLocale() ?? SOURCE_LOCALE;
}

/**
 * Re-renders the host when a locale finishes loading and optionally runs a
 * callback (for example to recompute validation messages). No-op during SSR.
 */
export function enableLocaleUpdates(
  host: ReactiveControllerHost & HTMLElement,
  onLocaleChange?: () => void,
): void {
  if (typeof window === 'undefined') return;

  updateWhenLocaleChanges(host);
  if (!onLocaleChange) return;

  const listener = (event: Event): void => {
    const detail = (event as CustomEvent<{ status?: string }>).detail;
    if (detail?.status === 'ready') onLocaleChange();
  };

  host.addController({
    hostConnected(): void {
      window.addEventListener('lit-localize-status', listener);
    },
    hostDisconnected(): void {
      window.removeEventListener('lit-localize-status', listener);
    },
  });
}
