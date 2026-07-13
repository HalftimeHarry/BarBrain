export type ServiceShortcut = {
  href: string;
  label: string;
};

export const DEFAULT_SERVICE_SHORTCUTS: ServiceShortcut[] = [
  { href: '/cocktails/pick-me-ups', label: 'Non-Alcoholic' },
  { href: '/spirits', label: 'All Spirits' },
  { href: '/spirits#bourbon', label: 'Bourbon' },
  { href: '/spirits#tequila', label: 'Tequila' },
  { href: '/spirits#gin', label: 'Gin' },
  { href: '/spirits#rum', label: 'Rum' }
];

export const FOOD_SERVICE_SHORTCUTS: ServiceShortcut[] = [
  { href: '/food/shareables', label: 'Shareables' },
  { href: '/food/salads', label: 'Salads' },
  { href: '/food/entrees', label: 'Entrees' }
];
