import type { NavItemConfig } from '@/types/nav';
import { paths } from '@/paths';

export const navItems = [
  { key: 'overview', title: 'Cargar Documento', href: paths.dashboard.overview, icon: 'chart-pie' },
  { key: 'customers', title: 'Ver Datos', href: paths.dashboard.customers, icon: 'users' },
] satisfies NavItemConfig[];
