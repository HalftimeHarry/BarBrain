import type { DashboardView } from '$lib/models/pocketbase/schemas';
import type { NavItem } from '$lib/navigation';

export type HeaderNavItem = {
  href: string;
  label: string;
};

export type ModeOption = {
  value: DashboardView;
  label: string;
};

export type ModeTheme = {
  tint: string;
  baseTop: string;
  baseMid: string;
  baseBottom: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  accentStrong: string;
  chipBg: string;
  chipBorder: string;
};

export type ModeViewMetadata = {
  label: string;
  tagline: string;
  description: string;
};

export class ModeFactory {
  static readonly MODES: DashboardView[] = ['overall', 'server', 'quick', 'custom'];
  static readonly SERVER_NAV_LABELS = ['Food', 'Cocktails', 'Beer', 'Wine', 'Desserts', 'Favorites'];
  static readonly QUICK_NAV_LABELS = ['Cocktails', 'Beer', 'Wine', 'Food', 'Desserts'];
  static readonly QUICK_SHORTCUTS: HeaderNavItem[] = [
    { href: '/cocktails/classic-favorites', label: 'Classic Favorites' },
    { href: '/cocktails/guild-cocktails', label: 'Guild Cocktails' },
    { href: '/cocktails/pick-me-ups', label: 'Pick Me Ups' }
  ];

  static normalize(raw: unknown): DashboardView {
    const value = String(raw ?? 'overall');
    if (value === 'floor') return 'server';
    if (value === 'service') return 'quick';
    return this.MODES.includes(value as DashboardView) ? (value as DashboardView) : 'overall';
  }

  static createModeOptions(): ModeOption[] {
    return [
      { value: 'overall', label: 'Admin' },
      { value: 'server', label: 'Server' },
      { value: 'quick', label: 'Quick Server' },
      { value: 'custom', label: 'Custom' }
    ];
  }

  static createViewMetadata(): Record<DashboardView, ModeViewMetadata> {
    return {
      overall: {
        label: 'Admin',
        tagline: 'Back-office controls',
        description: 'Quick access to inventory and import tools.'
      },
      server: {
        label: 'Server',
        tagline: 'Merged floor and bar',
        description: 'Detailed service controls across food and drinks.'
      },
      quick: {
        label: 'Quick Server',
        tagline: 'Fast access',
        description: 'Jump straight to core service lists with fewer steps.'
      },
      custom: {
        label: 'Custom',
        tagline: 'Your saved layout',
        description: 'A per-user selection stored in PocketBase and restored on sign-in.'
      }
    };
  }

  static createThemes(): Record<DashboardView, ModeTheme> {
    return {
      overall: {
        tint: 'rgba(59, 130, 246, 0.16)',
        baseTop: '#070708',
        baseMid: '#0d0d11',
        baseBottom: '#111114',
        accentBg: 'rgba(59, 130, 246, 0.78)',
        accentBorder: 'rgba(147, 197, 253, 0.52)',
        accentText: '#eaf2ff',
        accentStrong: '#60a5fa',
        chipBg: 'rgba(59, 130, 246, 0.14)',
        chipBorder: 'rgba(147, 197, 253, 0.28)'
      },
      server: {
        tint: 'rgba(245, 158, 11, 0.1)',
        baseTop: '#040405',
        baseMid: '#07080b',
        baseBottom: '#0b0b0e',
        accentBg: 'rgba(245, 158, 11, 0.78)',
        accentBorder: 'rgba(252, 211, 77, 0.52)',
        accentText: '#2a1702',
        accentStrong: '#f59e0b',
        chipBg: 'rgba(245, 158, 11, 0.14)',
        chipBorder: 'rgba(252, 211, 77, 0.28)'
      },
      quick: {
        tint: 'rgba(16, 185, 129, 0.22)',
        baseTop: '#030808',
        baseMid: '#071111',
        baseBottom: '#0b1715',
        accentBg: 'rgba(16, 185, 129, 0.88)',
        accentBorder: 'rgba(167, 243, 208, 0.82)',
        accentText: '#022017',
        accentStrong: '#34d399',
        chipBg: 'rgba(16, 185, 129, 0.24)',
        chipBorder: 'rgba(167, 243, 208, 0.5)'
      },
      custom: {
        tint: 'rgba(236, 72, 153, 0.16)',
        baseTop: '#070708',
        baseMid: '#0d0d11',
        baseBottom: '#111114',
        accentBg: 'rgba(236, 72, 153, 0.78)',
        accentBorder: 'rgba(244, 114, 182, 0.52)',
        accentText: '#2a0417',
        accentStrong: '#ec4899',
        chipBg: 'rgba(236, 72, 153, 0.14)',
        chipBorder: 'rgba(244, 114, 182, 0.28)'
      }
    };
  }

  static createAdminNavigation(): HeaderNavItem[] {
    return [
      { href: '/inventory', label: 'Inventory' },
      { href: '/admin/import', label: 'Import Data' }
    ];
  }
}

export class ModeProvider {
  private readonly byLabel = new Map<string, NavItem>();
  private readonly byHref = new Map<string, NavItem>();

  constructor(private readonly catalogNavigation: NavItem[]) {
    for (const item of catalogNavigation) {
      this.byLabel.set(item.label, item);
      this.byHref.set(item.href, item);
    }
  }

  orderedByLabels(labels: string[]): NavItem[] {
    return labels.map((label) => this.byLabel.get(label)).filter((item): item is NavItem => Boolean(item));
  }

  fromSelection(hrefs: string[], fallbackLabels: string[]): NavItem[] {
    const selected = hrefs
      .map((href) => this.byHref.get(href))
      .filter((item): item is NavItem => Boolean(item))
      .filter((item) => item.href !== '/admin/import');

    return selected.length > 0 ? selected : this.orderedByLabels(fallbackLabels);
  }
}

export class ModeController {
  private readonly provider: ModeProvider;
  private readonly themes = ModeFactory.createThemes();

  constructor(
    private readonly mode: DashboardView,
    catalogNavigation: NavItem[],
    private readonly customSelection: string[]
  ) {
    this.provider = new ModeProvider(catalogNavigation);
  }

  getModeOptions(): ModeOption[] {
    return ModeFactory.createModeOptions();
  }

  getTheme(): ModeTheme {
    return this.themes[this.mode] ?? this.themes.overall;
  }

  getActiveModeLabel(): string {
    return this.getModeOptions().find((item) => item.value === this.mode)?.label ?? 'Admin';
  }

  getAdminNavigation(): HeaderNavItem[] {
    return ModeFactory.createAdminNavigation();
  }

  getModeNavigation(): HeaderNavItem[] {
    if (this.mode === 'server') return this.provider.orderedByLabels(ModeFactory.SERVER_NAV_LABELS);
    if (this.mode === 'quick') return ModeFactory.QUICK_SHORTCUTS;
    if (this.mode === 'custom') return this.provider.fromSelection(this.customSelection, ModeFactory.QUICK_NAV_LABELS);
    return this.provider.orderedByLabels(ModeFactory.QUICK_NAV_LABELS);
  }
}

export class DashboardModeController {
  private readonly provider: ModeProvider;
  private readonly viewMetadata = ModeFactory.createViewMetadata();

  constructor(
    private readonly mode: DashboardView,
    private readonly catalogNavigation: NavItem[],
    private readonly customSelection: string[]
  ) {
    this.provider = new ModeProvider(catalogNavigation);
  }

  getViewMetadata(): Record<DashboardView, ModeViewMetadata> {
    return this.viewMetadata;
  }

  getSelectedNavigation(): NavItem[] {
    return this.catalogNavigation.filter((item) => this.customSelection.includes(item.href));
  }

  getDisplayNavigation(): NavItem[] {
    if (this.mode === 'overall') return [];
    if (this.mode === 'server') return this.provider.orderedByLabels(ModeFactory.SERVER_NAV_LABELS);
    if (this.mode === 'quick') return this.provider.orderedByLabels(ModeFactory.QUICK_NAV_LABELS);

    const selected = this.getSelectedNavigation();
    return selected.length > 0 ? selected : this.catalogNavigation.slice(0, 6);
  }

  getCustomEditorNavigation(): NavItem[] {
    return this.catalogNavigation;
  }

  getCardDescription(view: DashboardView, label: string): string {
    if (view === 'overall') return `Open ${label.toLowerCase()} data`;
    if (view === 'server') return 'Detailed service guidance and reference options.';
    if (view === 'quick') return '';
    return `Add or remove ${label.toLowerCase()} from your saved layout`;
  }
}

export class ModeUrlController {
  static createRedirectTarget(pathname: string, searchParams: URLSearchParams): string {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('view');
    const query = nextParams.toString();
    return query ? `${pathname}?${query}` : pathname;
  }

  static applyView(target: string, view: DashboardView, fallback = '/dashboard'): string {
    if (!target.startsWith('/')) {
      return `${fallback}?view=${encodeURIComponent(view)}`;
    }

    try {
      const url = new URL(target, 'http://barbrain.local');
      url.searchParams.set('view', view);
      const query = url.searchParams.toString();
      return `${url.pathname}${query ? `?${query}` : ''}${url.hash}`;
    } catch {
      return `${fallback}?view=${encodeURIComponent(view)}`;
    }
  }
}
