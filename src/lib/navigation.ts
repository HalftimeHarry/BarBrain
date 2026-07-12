export type NavItem = {
  href: string;
  icon: string;
  label: string;
};

export const catalogNavigation: NavItem[] = [
  { href: '/spirits', icon: '🥃', label: 'Spirits' },
  { href: '/spirits#bourbon', icon: '🥃', label: 'Bourbon' },
  { href: '/spirits#tequila', icon: '🥃', label: 'Tequila' },
  { href: '/spirits#gin', icon: '🥃', label: 'Gin' },
  { href: '/spirits#rum', icon: '🥃', label: 'Rum' },
  { href: '/cocktails', icon: '🍸', label: 'Cocktails' },
  { href: '/beer', icon: '🍺', label: 'Beer' },
  { href: '/wine', icon: '🍷', label: 'Wine' },
  { href: '/food', icon: '🍽', label: 'Food' },
  { href: '/desserts', icon: '🍰', label: 'Desserts' },
  { href: '/library', icon: '⭐', label: 'Favorites' },
  { href: '/admin/import', icon: '📥', label: 'Import Data' }
];
