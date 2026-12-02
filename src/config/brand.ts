/** Brand tokens mirrored from styles/index.css for use in Three.js and canvas code. */
export const brand = {
  name: 'Burgello',
  projectName: 'Burgello — The Art of Burgers',
  tagline: 'Where Every Bite Rules.',
  domain: 'burgello.com',
  logo: {
    full: '/branding/logo.webp',
    fullPng: '/branding/logo.png',
    mark: '/branding/mark.webp',
    markPng: '/branding/mark.png',
    wordmark: '/branding/wordmark.webp',
    og: '/branding/og-image.jpg',
  },
  colors: {
    charcoal: '#19110D',
    grill: '#2B1B14',
    flame: '#F4511E',
    cheese: '#FFB52E',
    cream: '#FFF0D5',
    lettuce: '#7EB544',
    espresso: '#100B08',
    taupe: '#B9A79A',
    ember: '#483126',
  },
} as const;
