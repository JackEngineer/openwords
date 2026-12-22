import fs from 'node:fs';
import path from 'node:path';
import {
  DomainSchema,
  KindSchema,
  SourcePostSchema,
  TermSchema,
} from '../src/schema/term.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function assertNoMarkdownLink(str, context) {
  if (/\[[^\]]*\]\(https?:\/\//.test(str)) {
    throw new Error(`${context} 含未清洗的 Markdown 链接语法: ${str}`);
  }
}

function main() {
  const domainsRaw = readJson(path.join(DATA_DIR, 'domains.json'));
  const kindsRaw = readJson(path.join(DATA_DIR, 'kinds.json'));
  const sourcesRaw = readJson(path.join(DATA_DIR, 'sources.json'));

  const domains = domainsRaw.map((d) => DomainSchema.parse(d));
  const kinds = kindsRaw.map((k) => KindSchema.parse(k));
  const sources = sourcesRaw.map((s) => SourcePostSchema.parse(s));

  if (domains.length !== 9) throw new Error(`领域数量应为 9，实际 ${domains.length}`);
  if (kinds.length !== 5) throw new Error(`类型数量应为 5，实际 ${kinds.length}`);
  if (sources.length !== 22) throw new Error(`来源帖数量应为 22，实际 ${sources.length}`);

  for (const s of sources) {
    assertNoMarkdownLink(s.url, `sources[${s.id}].url`);
  }

  const allTerms = [];
  const countsByDomain = new Map();
  const seenIds = new Set();
  const seenSlugs = new Set();

  for (const d of domains) {
    const filePath = path.join(TERMS_DIR, `${d.id}.json`);
    if (!fs.existsSync(filePath)) {
      throw new Error(`缺少领域数据文件: ${filePath}`);
    }
    const listRaw = readJson(filePath);
    if (!Array.isArray(listRaw)) {
      throw new Error(`${filePath} 必须是 JSON 数组`);
    }
    countsByDomain.set(d.id, listRaw.length);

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
      assertNoMarkdownLink(term.sourceUrl, `terms[${term.slug}].sourceUrl`);
      seenIds.add(term.id);
      seenSlugs.add(term.slug);
      allTerms.push(term);
    }

    if (listRaw.length !== d.expectedCount) {
      throw new Error(
        `领域 ${d.id} 词数不符：期望 ${d.expectedCount}，实际 ${listRaw.length}`,
      );
    }
  }

  if (allTerms.length !== 184) {
    throw new Error(`总词数应为 184，实际 ${allTerms.length}`);
  }

  for (let i = 1; i <= 184; i++) {
    if (!seenIds.has(i)) {
      throw new Error(`术语编号不连续，缺失 id=${i}`);
    }
  }

  const customCount = allTerms.filter((t) => t.demo.engine === 'custom').length;
  console.log(
    `校验通过：${allTerms.length} 条术语（其中专属互动实验室 ${customCount} 条）、${domains.length} 个领域、${kinds.length} 种类型、${sources.length} 条来源帖。`,
  );
}

main();
