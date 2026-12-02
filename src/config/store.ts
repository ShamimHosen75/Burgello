/**
 * Business configuration. EVERYTHING here is an editable placeholder until the
 * owner supplies approved details. Empty strings are treated as "not configured"
 * and the UI hides or flags them instead of showing invented data.
 */
export const storeConfig = {
  brandName: 'Burgello',
  currency: 'BDT' as const,
  locale: 'en-BD',
  /**
   * Seller WhatsApp number in international format, digits only, e.g. "8801XXXXXXXXX".
   * Left empty on purpose: no real number has been supplied.
   */
  whatsappNumber: '',
  phone: '',
  email: '',
  address: '',
  openingHours: [] as { days: string; hours: string }[],
  social: [
    { id: 'instagram', label: 'Instagram', url: '' },
    { id: 'facebook', label: 'Facebook', url: '' },
    { id: 'tiktok', label: 'TikTok', url: '' },
  ],
  orderingInstructions: [
    'Add signature burgers or your own custom burger to the bag.',
    'Enter your delivery details at checkout.',
    'Send the prepared WhatsApp message to request confirmation.',
    'Burgello confirms availability, final price and delivery before preparing your order.',
  ],
  /** Prices shown on the site are demonstration values until approved. */
  pricesAreDemo: true,
  analytics: {
    ga4MeasurementId: '',
    gtmContainerId: '',
    metaPixelId: '',
  },
} as const;

export const isWhatsAppConfigured = (): boolean => /^\d{8,15}$/.test(storeConfig.whatsappNumber);
