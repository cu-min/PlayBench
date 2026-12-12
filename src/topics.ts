import type { WorkItem, Locale } from './types';

type Topic = { zh: string; en: string; category: WorkItem['category']; pick?: string };
// Editorial order breaks ties in the popularity view. No invented traffic counts.
export const topics: Record<string, Topic> = {
  'spinning-heptagon': {
    zh: '旋转七边形 · 20 球弹跳',
    en: '20 balls in a spinning heptagon',
    category: 'classics',
    pick: 'heptagon-hype-opus',
  },
  'rubiks-cube-3d': {
    zh: '3D 魔方实验室',
    en: '3D Cube Lab',
    category: '3d',
    pick: 'cube-lab',
  },
  rollercoaster: {
    zh: '第一视角过山车',
    en: 'First-person rollercoaster',
    category: '3d',
    pick: 'rollercoaster-a-gpt-6-3-astra',
  },
  'skeleton-watch': {
    zh: '镂空机械表',
    en: 'Skeleton watch',
    category: 'classics',
    pick: 'skeleton-watch-nagi-gpt-6-3-astra',
  },
  'pelican-bicycle': {
    zh: '鹈鹕骑自行车',
    en: 'Pelican on a bicycle',
    category: 'classics',
    pick: 'pelican-svg-claude',
  },
  fireworks: {
    zh: '夜空烟花秀',
    en: 'Fireworks show',
    category: 'physics',
    pick: 'fireworks-a-gpt-5-6-sol',
  },
  'ant-colony': {
    zh: '蚁群模拟',
    en: 'Ant colony',
    category: 'wildcards',
    pick: 'ant-colony-a-gemini-3-8-flash',
  },
  weather: { zh: '动态天气卡片', en: 'Weather cards', category: 'ui' },
  'water-clock-tower': { zh: '水运仪象台', en: 'Astronomical water clock', category: 'classics' },
  'mythos-craft': { zh: '方块世界', en: 'Voxel world', category: '3d' },
  'spinning-hexagon': { zh: '旋转六边形弹球', en: 'Spinning hexagon', category: 'classics' },
  'cs-dust2': { zh: 'Dust2 · 5v5', en: 'Dust2 · 5v5', category: 'games' },
  'beihai-meteorite': { zh: '陨石子弹', en: 'Meteorite', category: '3d' },
  pendulum: { zh: '混沌双摆', en: 'Double pendulum', category: 'physics' },
  'game-of-life': { zh: '生命游戏', en: 'Game of Life', category: 'classics' },
};

const tracks: Record<string, [string, string]> = {
  A: ['基础题', 'Base'],
  B: ['自由发挥', 'Open design'],
  C: ['精细呈现', 'Polished'],
  min: ['基础版', 'Minimal'],
  q: ['进阶版', 'Detailed'],
  studio: ['本站创作', 'Studio'],
  custom: ['本站变体', 'Site variant'],
  related: ['相近作品', 'Related'],
  standard: ['原题', 'Original'],
  flint: ['极简 · 第二批', 'Minimal II'],
  minimal: ['极简 SVG', 'Minimal SVG'],
  animated: ['动画版', 'Animated'],
  basic: ['双摆', 'Two arms'],
  rk4: ['多组对照', 'Multiple pendulums'],
};
export const trackName = (w: WorkItem, l: Locale) =>
  w.topic === 'pelican-bicycle' && !w.variant
    ? l === 'zh'
      ? '海边骑行'
      : 'Seaside'
    : tracks[w.variant || 'standard']?.[l === 'zh' ? 0 : 1] || w.variant;
export const topicName = (w: WorkItem, l: Locale) => topics[w.topic || '']?.[l] || w.title[l];
export const categoryFor = (w: WorkItem) => topics[w.topic || '']?.category ?? w.category;
export const modelCount = (entries: WorkItem[]) =>
  new Set(entries.map((w) => w.model).filter(Boolean)).size;
export const keyFor = (w: WorkItem) => w.topic || w.id;
export const labelFor = (w: WorkItem, l: Locale) =>
  w.model ||
  (w.id === 'lab-pelican-bike'
    ? l === 'zh'
      ? 'Claude Code · 型号未标注'
      : 'Claude Code · unspecified'
    : w.author) ||
  w.title[l];
export function groupWorks(items: WorkItem[]) {
  const groups = new Map<string, WorkItem[]>();
  for (const w of items) {
    const k = keyFor(w);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(w);
  }
  return groups;
}
// A short cross-vendor starting set, followed by an alphabetical index.
const highlights = [
  'GPT-6.3 Astra',
  'Claude Opus 5.5',
  'Gemini 4 Neon',
  'DeepSeek-V4 Pro',
  'Qwen4-Max',
  'Grok 4.7',
  'Kimi K3',
  'GLM-5.2',
  'MiniMax M3',
];
function position(list: string[], value: string) {
  const i = list.indexOf(value);
  return i < 0 ? list.length : i;
}
const modelOrder = new Intl.Collator('en', { numeric: true });
export function compareEditions(a: WorkItem, b: WorkItem) {
  const order = [
    'standard',
    'A',
    'B',
    'C',
    'min',
    'q',
    'minimal',
    'flint',
    'animated',
    'basic',
    'rk4',
    'studio',
    'custom',
    'related',
  ];
  return (
    position(order, a.variant || 'standard') - position(order, b.variant || 'standard') ||
    position(highlights, a.model || '') - position(highlights, b.model || '') ||
    modelOrder.compare(a.model || '~', b.model || '~')
  );
}
