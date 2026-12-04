import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import type { Locale } from './types';
import { LANG_STORAGE_KEY } from './utils';

const resources = {
  zh: {
    translation: {
      brand: {
        headline: '点开即玩的 AI 前端美术馆',
        tagline: '不堆提示词、无登录门槛，打开即玩。',
        playBadge: 'Play',
      },
      nav: {
        submit: '提交作品',
        languageToggle: '切换为英文',
        themeLight: '切换为亮色',
        themeDark: '切换为暗色',
        themeSystem: '跟随系统',
      },
      categories: {
        all: '全部',
        classics: '经典基准题',
        '3d': '3D 场景与交互',
        physics: '物理与动效实验',
        games: '单页小游戏',
        ui: '创意 UI',
        wildcards: '自由脑洞',
      },
      gallery: {
        allModels: '全部模型',
        modelFilterLabel: '模型',
        emptyTitle: '当前筛选下暂无展品',
        emptyHint: '试试切换分类或重置筛选条件。',
        resetFilters: '重置筛选',
        like: '点赞',
        unlike: '取消点赞',
      },
      stage: {
        back: '返回画廊',
        reload: '重载',
        fullscreen: '全屏',
        exitFullscreen: '退出全屏',
        fullscreenError: '当前环境不支持或拦截了全屏切换',
        loading: '正在加载作品…',
        sameTopic: '同题对比',
        notFoundTitle: '未找到该展品',
        notFoundHint: '作品可能已移除或链接地址有误。',
      },
      submit: {
        title: '提交作品到 PlayBench',
        subtitle: '无需登录，接收单文件 HTML 或小型前端源码包，经核验后统一部署展示。',
        categoryLabel: '作品分类（可选）',
        categoryUnspecified: '暂不分类（由我们归类）',
        vendorLabel: '生成模型（可选，点击即选）',
        unspecified: '不标注模型',
        customVendor: '其他 / 自定义',
        customModel: '自定义',
        customModelPlaceholder: '输入旧版或其他模型名，例如 DeepSeek-V2.5',
        customOtherPlaceholder: '输入厂商或模型名，例如 Llama 3.1 / 纯手写',
        modelLabel: '选择具体模型',
        workTitleLabel: '作品名称（可选）',
        workTitlePlaceholder: '例如：跨海大桥 3D 鹈鹕骑车',
        authorLabel: '作者署名（可选）',
        authorPlaceholder: '例如：昵称 / GitHub ID',
        linkLabel: '源码链接 / 备注（可选）',
        linkPlaceholder: 'GitHub / Gist 链接，或邮件发 .html',
        copy: '复制投稿信息',
        copied: '已复制',
        copyFailed: '自动复制受限，请手动复制下方内容',
        viaEmail: '邮件发送',
        close: '关闭',
      },
    },
  },
  en: {
    translation: {
      brand: {
        headline: 'Playable 2D & 3D AI Exhibits.',
        tagline: 'Zero prompts, zero login — click and play.',
        playBadge: 'Play',
      },
      nav: {
        submit: 'Submit',
        languageToggle: 'Switch to Chinese',
        themeLight: 'Switch to light mode',
        themeDark: 'Switch to dark mode',
        themeSystem: 'System',
      },
      categories: {
        all: 'All',
        classics: 'Classic Benchmarks',
        '3d': '3D Worlds',
        physics: 'Physics & FX',
        games: 'Mini Games',
        ui: 'Creative UI',
        wildcards: 'Wildcards',
      },
      gallery: {
        allModels: 'All Models',
        modelFilterLabel: 'Model',
        emptyTitle: 'No exhibits match your filter',
        emptyHint: 'Try switching categories or clearing the model filter.',
        resetFilters: 'Reset filters',
        like: 'Like',
        unlike: 'Unlike',
      },
      stage: {
        back: 'Gallery',
        reload: 'Reload',
        fullscreen: 'Fullscreen',
        exitFullscreen: 'Exit Fullscreen',
        fullscreenError: 'Fullscreen is unavailable in this browser',
        loading: 'Loading exhibit…',
        sameTopic: 'Same Topic',
        notFoundTitle: 'Exhibit not found',
        notFoundHint: 'This piece may have been moved or the URL is invalid.',
      },
      submit: {
        title: 'Submit to PlayBench',
        subtitle: 'No login required. Send a single HTML file or lightweight bundle for curation.',
        categoryLabel: 'Category (Optional)',
        categoryUnspecified: 'Let us categorize',
        vendorLabel: 'Model (Optional, click to pick)',
        unspecified: 'Unspecified',
        customVendor: 'Other / Custom',
        customModel: 'Custom',
        customModelPlaceholder: 'Enter legacy or other model, e.g. DeepSeek-V2.5',
        customOtherPlaceholder: 'Enter vendor or model, e.g. Llama 3.1 / Hand-coded',
        modelLabel: 'Select Model',
        workTitleLabel: 'Title (Optional)',
        workTitlePlaceholder: 'e.g. Pelican on a Bicycle 3D',
        authorLabel: 'Author (Optional)',
        authorPlaceholder: 'e.g. Name or GitHub handle',
        linkLabel: 'Source URL / Notes (Optional)',
        linkPlaceholder: 'GitHub / Gist link, or email .html / .zip',
        copy: 'Copy Details',
        copied: 'Copied',
        copyFailed: 'Clipboard blocked — copy manually below',
        viaEmail: 'Send Email',
        close: 'Close',
      },
    },
  },
} as const;

function detectInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'zh' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('zh')) {
    return 'zh';
  }
  return 'en';
}

const initialLocale = detectInitialLocale();

i18n.use(initReactI18next).init({
  resources,
  lng: initialLocale,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLocale === 'zh' ? 'zh-CN' : 'en';
}

export function setLocale(next: Locale): void {
  void i18n.changeLanguage(next);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
  }
  try {
    localStorage.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // ignore
  }
}

export default i18n;
