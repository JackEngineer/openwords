/// <reference types="vite/client" />

/**
 * 英文词库懒加载分片聚合入口。
 * 仅在用户切换到英文界面或显式请求英文词条时通过动态 import() 加载，
 * 避免在中文首屏打包或下载约 444 KB 的英文词库 JSON。
 */
const termEnModules = import.meta.glob<Record<string, unknown>>('../../data/terms-en/*.json', {
  eager: true,
  import: 'default',
});

export const rawTermsEn: Record<string, unknown> = Object.assign(
  {},
  ...Object.values(termEnModules),
);
