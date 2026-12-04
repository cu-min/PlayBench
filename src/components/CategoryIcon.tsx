import { Award, Box, Gamepad2, Monitor, Sparkles, Zap } from 'lucide-react';
import type { CategoryId } from '../types';

const ICONS: Record<CategoryId, typeof Award> = {
  classics: Award,
  '3d': Box,
  physics: Zap,
  games: Gamepad2,
  ui: Monitor,
  wildcards: Sparkles,
};

/** Restrained Apple SF-Symbols-style semantic colors per category */
const TINT_DEFAULT: Record<CategoryId, string> = {
  classics: 'text-amber-500 dark:text-amber-400',
  '3d': 'text-sky-500 dark:text-sky-400',
  physics: 'text-orange-500 dark:text-orange-400',
  games: 'text-violet-500 dark:text-violet-400',
  ui: 'text-emerald-500 dark:text-emerald-400',
  wildcards: 'text-rose-500 dark:text-rose-400',
};

/** High-contrast tint when rendered on an inverted active pill (dark pill in light mode, light pill in dark mode) */
const TINT_ACTIVE: Record<CategoryId, string> = {
  classics: 'text-amber-300 dark:text-amber-600',
  '3d': 'text-sky-300 dark:text-sky-600',
  physics: 'text-orange-300 dark:text-orange-600',
  games: 'text-violet-300 dark:text-violet-600',
  ui: 'text-emerald-300 dark:text-emerald-600',
  wildcards: 'text-rose-300 dark:text-rose-600',
};

export function CategoryIcon({
  category,
  active = false,
  className = 'h-3.5 w-3.5 shrink-0',
}: {
  category: CategoryId;
  active?: boolean;
  className?: string;
}) {
  const Icon = ICONS[category];
  const color = active ? TINT_ACTIVE[category] : TINT_DEFAULT[category];
  return <Icon className={`${className} ${color}`} strokeWidth={2} aria-hidden="true" />;
}
