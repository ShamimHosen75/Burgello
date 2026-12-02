import { storeConfig } from '@/config/store';

/**
 * Privacy-first analytics facade. Events are only forwarded when an analytics ID
 * is configured AND the visitor has consented. Nothing is reported as a
 * "purchase" — the furthest funnel step is `whatsapp_order_click`.
 */
export type AnalyticsEvent =
  | 'product_view'
  | 'product_select'
  | 'builder_open'
  | 'ingredient_select'
  | 'custom_burger_complete'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'checkout_start'
  | 'whatsapp_order_click';

const CONSENT_KEY = 'burgello:analytics-consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

export const analyticsConfigured = (): boolean => {
  const a = storeConfig.analytics;
  return Boolean(a.ga4MeasurementId || a.gtmContainerId || a.metaPixelId);
};

export const getConsent = (): boolean | null => {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === null ? null : v === 'granted';
  } catch {
    return null;
  }
};

export const setConsent = (granted: boolean): void => {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
  } catch {
    // storage unavailable — consent stays session-only
  }
};

export const track = (
  event: AnalyticsEvent,
  params: Record<string, string | number> = {},
): void => {
  if (import.meta.env.DEV) console.debug('[analytics]', event, params);
  if (!analyticsConfigured() || getConsent() !== true) return;
  window.dataLayer = window.dataLayer ?? [];
  window.dataLayer.push({ event, ...params });
};
