import sr from './sr.json';
import en from './en.json';

export type Locale = 'sr' | 'en';

export type TranslationParams = Record<string, string | number>;

export const defaultLocale: Locale = 'sr';

export const translations: Record<Locale, Record<string, unknown>> = {
  sr: sr as Record<string, unknown>,
  en: en as Record<string, unknown>,
};

/**
 * Get nested value by dot path, e.g. "tabs.client.home" -> "Početna"
 */
function getNested(obj: Record<string, unknown>, path: string): string | undefined {
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current == null || typeof current !== 'object') return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === 'string' ? current : undefined;
}

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) return template;
  return template.replace(/\{\{(\w+)\}\}/g, (_match, key) => {
    if (Object.prototype.hasOwnProperty.call(params, key) && params[key] != null) {
      return String(params[key]);
    }
    return '';
  });
}

export function t(locale: Locale, key: string, params?: TranslationParams): string {
  const value = getNested(translations[locale], key);
  if (value !== undefined) return interpolate(value, params);
  const fallback = getNested(translations[defaultLocale], key);
  return fallback ? interpolate(fallback, params) : key;
}
