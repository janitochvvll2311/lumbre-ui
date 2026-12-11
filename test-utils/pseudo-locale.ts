import { configureLocalization } from '@lit/localize';
import { templates as spanish } from '../packages/core/src/generated/es.js';

const PSEUDO_LOCALE = 'en-XA';

/** Wraps every translated string so expansion is visible in the rendered UI. */
function pseudo(value: string): string {
  return `⟦${value}⟧`;
}

const templates = Object.fromEntries(
  Object.entries(spanish as Record<string, string>).map(([id, value]) => [id, pseudo(value)]),
);

const localization = configureLocalization({
  sourceLocale: 'en',
  targetLocales: [PSEUDO_LOCALE],
  loadLocale: async () => ({ templates }),
});

/** Activates the pseudo-locale used by the expansion test. */
export async function configurePseudoLocale(): Promise<void> {
  await localization.setLocale(PSEUDO_LOCALE);
}

/** Restores the source locale after the pseudo-locale test. */
export async function resetPseudoLocale(): Promise<void> {
  await localization.setLocale('en');
}
