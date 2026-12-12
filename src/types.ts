export type CategoryId =
  | 'classics'
  | '3d'
  | 'physics'
  | 'games'
  | 'ui'
  | 'wildcards';

export type Locale = 'zh' | 'en';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface WorkItem {
  id: string;
  title: {
    zh: string;
    en: string;
  };
  category: CategoryId;
  featured?: boolean;
  studio?: boolean;
  topic?: string;
  variant?: string;
  harness?: string;
  vendor?: string;
  model?: string;
  author?: string;
  authorUrl?: string;
  entry: string;
  cover: string;
  addedAt: string;
}

export interface WorksManifest {
  version: number;
  works: WorkItem[];
}

export interface VendorModels {
  vendor: string;
  models: string[];
}

export const CATEGORIES: readonly CategoryId[] = [
  'classics',
  '3d',
  'physics',
  'games',
  'ui',
  'wildcards',
] as const;
