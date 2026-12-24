import fs from 'node:fs';
import path from 'node:path';
import {
  DomainIdSchema,
  DomainPromptFileSchema,
  DomainSchema,
  KindSchema,
  TermEnTranslationSchema,
  TermSchema,
} from '../src/schema/term.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');
const TERMS_EN_DIR = path.join(DATA_DIR, 'terms-en');
const PROMPTS_DIR = path.join(DATA_DIR, 'prompts');
const CJK_RE = /[\u4e00-\u9fa5]/;

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function assertNoMarkdownLink(str, context) {
  if (/\[[^\]]*\]\(https?:\/\//.test(str)) {
    throw new Error(`${context} 含未清洗的 Markdown 链接语法: ${str}`);
  }
}

function assertNoCjkDeep(value, context) {
  if (typeof value === 'string') {
    if (CJK_RE.test(value)) {
      throw new Error(`${context} 含未翻译的中文字符: ${value}`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertNoCjkDeep(item, `${context}[${idx}]`));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      assertNoCjkDeep(v, `${context}.${k}`);
    }
  }
}

function main() {
  const domainsRaw = readJson(path.join(DATA_DIR, 'domains.json'));
  const kindsRaw = readJson(path.join(DATA_DIR, 'kinds.json'));

  const domains = domainsRaw.map((d) => DomainSchema.parse(d));
  const kinds = kindsRaw.map((k) => KindSchema.parse(k));

  if (domains.length !== DomainIdSchema.options.length) {
    throw new Error(`领域数量应为 ${DomainIdSchema.options.length}，实际 ${domains.length}`);
  }
  if (kinds.length !== 5) throw new Error(`类型数量应为 5，实际 ${kinds.length}`);

  const allTerms = [];
  const countsByDomain = new Map();
  const seenIds = new Set();
  const seenSlugs = new Set();
  let enValidatedCount = 0;
  let promptValidatedCount = 0;

  for (const d of domains) {
    const filePath = path.join(TERMS_DIR, `${d.id}.json`);
    if (!fs.existsSync(filePath)) {
      throw new Error(`缺少领域数据文件: ${filePath}`);
    }
    const enFilePath = path.join(TERMS_EN_DIR, `${d.id}.json`);
    if (!fs.existsSync(enFilePath)) {
      throw new Error(`缺少英文翻译文件: ${enFilePath}`);
    }
    const promptFilePath = path.join(PROMPTS_DIR, `${d.id}.json`);
    if (!fs.existsSync(promptFilePath)) {
      throw new Error(`缺少实战提示词文件: ${promptFilePath}`);
    }

    const listRaw = readJson(filePath);
    if (!Array.isArray(listRaw)) {
      throw new Error(`${filePath} 必须是 JSON 数组`);
    }
    const enMapRaw = readJson(enFilePath);
    if (!enMapRaw || typeof enMapRaw !== 'object' || Array.isArray(enMapRaw)) {
      throw new Error(`${enFilePath} 必须是按 slug 映射的 JSON 对象`);
    }
    const promptMap = DomainPromptFileSchema.parse(readJson(promptFilePath));
    countsByDomain.set(d.id, listRaw.length);

    const domainSlugs = new Set();
    for (const item of listRaw) {
      const term = TermSchema.parse(item);
      if (term.domain !== d.id) {
        throw new Error(`术语 ${term.slug} 位于 ${d.id}.json 但 domain 字段为 ${term.domain}`);
      }
      if (seenIds.has(term.id)) {
        throw new Error(`重复术语 id: ${term.id}`);
      }
      if (seenSlugs.has(term.slug)) {
        throw new Error(`重复术语 slug: ${term.slug}`);
      }
      if (term.sourceUrl) {
        assertNoMarkdownLink(term.sourceUrl, `terms[${term.slug}].sourceUrl`);
      }

      if (!(term.slug in enMapRaw)) {
        throw new Error(`英文文件 ${d.id}.json 缺少词条翻译: ${term.slug}`);
      }
      const enEntry = TermEnTranslationSchema.parse(enMapRaw[term.slug]);
      assertNoCjkDeep(enEntry, `terms-en[${d.id}][${term.slug}]`);

      if (enEntry.demo.engine !== term.demo.engine) {
        throw new Error(
          `英文词条 ${term.slug} 的 demo.engine 不一致：期望 ${term.demo.engine}，实际 ${enEntry.demo.engine}`,
        );
      }
      if (
        term.demo.engine === 'custom' &&
        enEntry.demo.engine === 'custom' &&
        enEntry.demo.labId !== term.demo.labId
      ) {
        throw new Error(
          `英文词条 ${term.slug} 的 demo.labId 不一致：期望 ${term.demo.labId}，实际 ${enEntry.demo.labId}`,
        );
      }
      enValidatedCount += 1;

      if (!(term.slug in promptMap)) {
        throw new Error(`提示词文件 ${d.id}.json 缺少词条: ${term.slug}`);
      }
      promptValidatedCount += promptMap[term.slug].length;

      seenIds.add(term.id);
      seenSlugs.add(term.slug);
      domainSlugs.add(term.slug);
      allTerms.push(term);
    }

    for (const slug of Object.keys(enMapRaw)) {
      if (!domainSlugs.has(slug)) {
        throw new Error(`英文文件 ${d.id}.json 含多余词条键: ${slug}`);
      }
    }
    for (const slug of Object.keys(promptMap)) {
      if (!domainSlugs.has(slug)) {
        throw new Error(`提示词文件 ${d.id}.json 含多余词条键: ${slug}`);
      }
    }

    if (listRaw.length !== d.expectedCount) {
      throw new Error(
        `领域 ${d.id} 词数不符：期望 ${d.expectedCount}，实际 ${listRaw.length}`,
      );
    }
  }

  const expectedTotal = domains.reduce((acc, d) => acc + d.expectedCount, 0);
  if (allTerms.length !== expectedTotal) {
    throw new Error(`总词数应为 ${expectedTotal}，实际 ${allTerms.length}`);
  }

  for (let i = 1; i <= expectedTotal; i++) {
    if (!seenIds.has(i)) {
      throw new Error(`术语编号不连续，缺失 id=${i}`);
    }
  }

  // 校验开放产物 public/terms.json 与权威数据源同步无漂移
  const publicTermsPath = path.resolve(process.cwd(), 'public', 'terms.json');
  if (!fs.existsSync(publicTermsPath)) {
    throw new Error(`缺少开放产物文件: ${publicTermsPath}，请执行 pnpm generate:llms`);
  }
  const publicPayload = readJson(publicTermsPath);
  const sortedSource = [...allTerms].sort((a, b) => a.id - b.id);
  if (JSON.stringify(publicPayload.terms) !== JSON.stringify(sortedSource)) {
    throw new Error('public/terms.json 与 data/terms/*.json 不同步，请执行 pnpm generate:llms');
  }

  const customCount = allTerms.filter((t) => t.demo.engine === 'custom').length;
  console.log(
    `校验通过：${allTerms.length} 条术语（英文包 ${enValidatedCount} 条零汉字，实战提示词 ${promptValidatedCount} 条，专属互动实验室 ${customCount} 条）、${domains.length} 个领域、${kinds.length} 种类型。`,
  );
}

main();
