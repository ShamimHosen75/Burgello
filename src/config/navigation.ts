export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'signature', label: 'Signature' },
  { id: 'menu', label: 'Menu' },
  { id: 'story', label: 'Our Story' },
  { id: 'build', label: 'Build Your Burger' },
  { id: 'delivery', label: 'Delivery' },
] as const;

export const sectionIds = navItems.map((n) => n.id) as string[];
