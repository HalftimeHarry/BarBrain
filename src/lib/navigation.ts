export type NavItem = {
  href: string;
  icon: string;
  label: string;
};

export const catalogNavigation: NavItem[] = [
  { href: '/cocktails', icon: '🍸', label: 'Cocktails' },
  { href: '/beer', icon: '🍺', label: 'Beer' },
  { href: '/wine', icon: '🍷', label: 'Wine' },
  { href: '/food', icon: '🍽', label: 'Food' },
  { href: '/desserts', icon: '🍰', label: 'Desserts' },
  { href: '/library', icon: '⭐', label: 'Favorites' },
  { href: '/admin/import', icon: '📥', label: 'Import Data' }
];
