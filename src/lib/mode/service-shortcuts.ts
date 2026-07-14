export type ServiceShortcut = {
  href: string;
  label: string;
};

export const DEFAULT_SERVICE_SHORTCUTS: ServiceShortcut[] = [
  { href: '/cocktails', label: 'All' },
  { href: '/cocktails/pick-me-ups', label: 'Pick Me Ups' },
  { href: '/cocktails/classic-favorites', label: 'Classic Favorites' },
  { href: '/cocktails/guild-cocktails', label: 'Guild Cocktails' },
  { href: '/cocktails/classic-builds', label: 'Classic Builds' },
  { href: '/cocktails/house-specs', label: 'House Specs' },
  { href: '/cocktails/garnishes', label: 'Garnishes' }
];

export const FOOD_SERVICE_SHORTCUTS: ServiceShortcut[] = [
  { href: '/food', label: 'All' },
  { href: '/food/shareables', label: 'Shareables' },
  { href: '/food/salads', label: 'Salads' },
  { href: '/food/entrees', label: 'Entrees' }
];

export const WINE_SERVICE_SHORTCUTS: ServiceShortcut[] = [
  { href: '/wine', label: 'All' },
  { href: '/wine?q=cabernet', label: 'Cabernet' },
  { href: '/wine?q=chardonnay', label: 'Chardonnay' },
  { href: '/wine?q=sauvignon', label: 'Sauvignon Blanc' },
  { href: '/wine?q=pinot', label: 'Pinot Noir' },
  { href: '/wine?q=sparkling', label: 'Sparkling' },
  { href: '/wine?q=rose', label: 'Rose' }
];
