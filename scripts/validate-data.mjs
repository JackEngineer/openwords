import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  DomainIdSchema,
  DomainPromptFileSchema,
  DomainSchema,
  KindSchema,
  RecipeSchema,
  TermEnTranslationSchema,
  TermSchema,
} from '../src/schema/term.ts';
import { deriveAgentSpec } from '../src/lib/agentSpec.ts';

const ROOT_DIR = process.cwd();
const DATA_DIR = path.join(ROOT_DIR, 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');
const TERMS_EN_DIR = path.join(DATA_DIR, 'terms-en');
const PROMPTS_DIR = path.join(DATA_DIR, 'prompts');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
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
  const checkPublic = process.argv.includes('--check-public');
  const domainsRaw = readJson(path.join(DATA_DIR, 'domains.json'));
  const kindsRaw = readJson(path.join(DATA_DIR, 'kinds.json'));

  const domains = domainsRaw.map((d) => DomainSchema.parse(d));
  const kinds = kindsRaw.map((k) => KindSchema.parse(k));

  const seenDomainIds = new Set();
  for (const d of domains) {
    if (seenDomainIds.has(d.id)) {
      throw new Error(`domains.json 存在重复领域 id: ${d.id}`);
    }
    seenDomainIds.add(d.id);
  }

  if (domains.length !== DomainIdSchema.options.length) {
    throw new Error(`领域数量应为 ${DomainIdSchema.options.length}，实际 ${domains.length}`);
  }
  if (kinds.length !== 5) throw new Error(`类型数量应为 5，实际 ${kinds.length}`);

  const allTerms = [];
  const termBySlug = new Map();
  const allEnTermsBySlug = new Map();
  const promptScenariosBySlug = new Map();
  const countsByDomain = new Map();
  const seenIds = new Set();
  const seenSlugs = new Set();
  const seenPromptIds = new Set();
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
      const promptItems = promptMap[term.slug];
      if (promptItems.length !== 5) {
        throw new Error(
          `提示词文件 ${d.id}.json 中词条 ${term.slug} 的场景条数应为 5，实际 ${promptItems.length}`,
        );
      }
      const seenSeqs = new Set();
      for (const promptItem of promptItems) {
        if (seenSeqs.has(promptItem.seq)) {
          throw new Error(`提示词文件 ${d.id}.json 中词条 ${term.slug} 存在重复 seq: ${promptItem.seq}`);
        }
        seenSeqs.add(promptItem.seq);
        if (seenPromptIds.has(promptItem.id)) {
          throw new Error(`提示词存在重复 id: ${promptItem.id}（词条 ${term.slug}）`);
        }
        seenPromptIds.add(promptItem.id);
      }
      promptValidatedCount += promptItems.length;
      promptScenariosBySlug.set(
        term.slug,
        promptItems.slice(0, 3).map((p) => p.scenario),
      );

      seenIds.add(term.id);
      seenSlugs.add(term.slug);
      domainSlugs.add(term.slug);
      allTerms.push(term);
      termBySlug.set(term.slug, term);
      allEnTermsBySlug.set(term.slug, {
        ...term,
        summary: enEntry.summary,
        promptExample: enEntry.promptExample,
        tags: enEntry.tags,
        demo: enEntry.demo,
      });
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
  }

  // 校验高频任务配方 data/recipes.json
  const recipesPath = path.join(DATA_DIR, 'recipes.json');
  if (!fs.existsSync(recipesPath)) {
    throw new Error(`缺少任务配方文件: ${recipesPath}`);
  }
  const recipesRaw = readJson(recipesPath);
  if (!Array.isArray(recipesRaw) || recipesRaw.length < 1) {
    throw new Error('data/recipes.json 必须是非空 JSON 数组');
  }
  const seenRecipeIds = new Set();
  const recipes = [];
  for (const item of recipesRaw) {
    const recipe = RecipeSchema.parse(item);
    if (seenRecipeIds.has(recipe.id)) {
      throw new Error(`重复任务配方 id: ${recipe.id}`);
    }
    seenRecipeIds.add(recipe.id);
    if (recipe.stepsZh.length !== recipe.stepsEn.length) {
      throw new Error(
        `任务配方 ${recipe.id} 的中英文步骤数不一致：stepsZh=${recipe.stepsZh.length}，stepsEn=${recipe.stepsEn.length}`,
      );
    }
    const seenRecipeTerms = new Set();
    for (const slug of recipe.terms) {
      if (seenRecipeTerms.has(slug)) {
        throw new Error(`任务配方 ${recipe.id} 包含重复词条 slug: ${slug}`);
      }
      seenRecipeTerms.add(slug);
      if (!seenSlugs.has(slug)) {
        throw new Error(`任务配方 ${recipe.id} 引用了不存在的词条 slug: ${slug}`);
      }
    }
    for (const analogy of recipe.analogies) {
      const analogyTerm = termBySlug.get(analogy.slug);
      if (!analogyTerm) {
        throw new Error(`任务配方 ${recipe.id} 的跨邻域借词引用了不存在的 slug: ${analogy.slug}`);
      }
      if (analogyTerm.domain !== analogy.fromDomain) {
        throw new Error(
          `任务配方 ${recipe.id} 的类比词 ${analogy.slug} fromDomain 与词库真实领域不一致：配方写为 ${analogy.fromDomain}，实际归属 ${analogyTerm.domain}`,
        );
      }
    }
    assertNoCjkDeep(
      {
        titleEn: recipe.titleEn,
        symptomEn: recipe.symptomEn,
        stepsEn: recipe.stepsEn,
        verifyEn: recipe.verifyEn,
        analogies: recipe.analogies.map((a) => ({
          bridgeEn: a.bridgeEn,
          limitEn: a.limitEn,
        })),
      },
      `recipes[${recipe.id}]`,
    );
    recipes.push(recipe);
  }

  // 静态结构与预算门禁（不锁死总词数相等，兼容并发新词 PR）
  const llmsIndexPath = path.join(PUBLIC_DIR, 'llms.txt');
  if (!fs.existsSync(llmsIndexPath)) {
    throw new Error('缺少 public/llms.txt，请执行 pnpm generate:llms');
  }
  const llmsIndex = fs.readFileSync(llmsIndexPath, 'utf8');
  const llmsIndexBytes = Buffer.byteLength(llmsIndex, 'utf8');
  if (llmsIndexBytes > 8192) {
    throw new Error(`public/llms.txt 超出 8192 字节预算（实际 ${llmsIndexBytes} B）`);
  }
  for (const match of llmsIndex.matchAll(/\]\((\.\/[^)]+)\)/g)) {
    const relTarget = match[1];
    const absTarget = path.resolve(PUBLIC_DIR, relTarget);
    if (!fs.existsSync(absTarget)) {
      throw new Error(`public/llms.txt 含失效相对链接: ${relTarget}`);
    }
  }

  let maxShardBytes = 0;
  for (const d of domains) {
    const zhMdPath = path.join(PUBLIC_DIR, 'llms', `${d.id}.md`);
    const enMdPath = path.join(PUBLIC_DIR, 'llms', 'en', `${d.id}.md`);
    if (fs.existsSync(zhMdPath)) {
      const zhBytes = Buffer.byteLength(fs.readFileSync(zhMdPath, 'utf8'), 'utf8');
      maxShardBytes = Math.max(maxShardBytes, zhBytes);
      if (zhBytes > 25000) {
        throw new Error(`领域分片 ${zhMdPath} 超出 25000 字节上限（实际 ${zhBytes} B）`);
      }
    } else if (checkPublic) {
      throw new Error(`缺少开放分片产物: ${zhMdPath}，请执行 pnpm generate:llms`);
    }
    if (fs.existsSync(enMdPath)) {
      const enMd = fs.readFileSync(enMdPath, 'utf8');
      const enBytes = Buffer.byteLength(enMd, 'utf8');
      maxShardBytes = Math.max(maxShardBytes, enBytes);
      if (enBytes > 25000) {
        throw new Error(`英文领域分片 ${enMdPath} 超出 25000 字节上限（实际 ${enBytes} B）`);
      }
      if (CJK_RE.test(enMd)) {
        throw new Error(`英文领域分片 ${enMdPath} 含未翻译的中文字符`);
      }
    } else if (checkPublic) {
      throw new Error(`缺少开放分片产物: ${enMdPath}，请执行 pnpm generate:llms`);
    }
  }

  // 校验多宿主插件包与三技能矩阵结构与预算
  const pluginPath = path.join(ROOT_DIR, 'plugin.json');
  const mcpPath = path.join(ROOT_DIR, 'mcp_config.json');
  const logoPath = path.join(ROOT_DIR, 'assets', 'logo.svg');
  const cliScriptPath = path.join(ROOT_DIR, 'skills', 'openwords', 'scripts', 'openwords.mjs');
  for (const reqPath of [pluginPath, mcpPath, logoPath, cliScriptPath]) {
    if (!fs.existsSync(reqPath)) {
      throw new Error(`缺少插件包产物: ${reqPath}，请执行 pnpm generate:llms`);
    }
  }
  const pluginJson = readJson(pluginPath);
  const allowedPluginKeys = new Set([
    'name',
    'displayName',
    'description',
    'logo',
    'suggestedPrompts',
    'version',
    'author',
    'homepage',
    'repository',
    'disabled',
  ]);
  for (const key of Object.keys(pluginJson)) {
    if (!allowedPluginKeys.has(key)) {
      throw new Error(`plugin.json 含未知顶层字段: ${key}`);
    }
  }
  if (!Array.isArray(pluginJson.suggestedPrompts) || pluginJson.suggestedPrompts.length !== 3) {
    throw new Error('plugin.json 的 suggestedPrompts 应恰好包含 3 条');
  }
  if (!fs.existsSync(path.join(ROOT_DIR, pluginJson.logo))) {
    throw new Error(`plugin.json 引用的 logo 不存在: ${pluginJson.logo}`);
  }

  const skillBudgets = [
    { rel: 'skills/openwords/SKILL.md', maxLines: 58, maxBytes: 3600 },
    { rel: 'skills/openwords-reframe/SKILL.md', maxLines: 25, maxBytes: 2400 },
    { rel: 'skills/openwords-audit/SKILL.md', maxLines: 25, maxBytes: 2400 },
  ];
  for (const { rel, maxLines, maxBytes } of skillBudgets) {
    const abs = path.join(ROOT_DIR, rel);
    if (!fs.existsSync(abs)) {
      throw new Error(`缺少技能文件: ${rel}`);
    }
    const text = fs.readFileSync(abs, 'utf8');
    const lines = text.trim().split('\n').length;
    const bytes = Buffer.byteLength(text, 'utf8');
    if (!text.startsWith('---\n') || !text.includes('\nname:') || !text.includes('\ndescription:')) {
      throw new Error(`${rel} 缺少有效 YAML frontmatter (name/description)`);
    }
    if (lines > maxLines) {
      throw new Error(`${rel} 超出行数预算（${lines} > ${maxLines} 行）`);
    }
    if (bytes > maxBytes) {
      throw new Error(`${rel} 超出字节预算（${bytes} > ${maxBytes} B）`);
    }
  }

  // 默认 PR 校验不锁定 public/* 派生文件与全局词条 id，消除并发 PR 冲突；
  // 传 --check-public 时才强校验全部开放产物与 openwords.mjs 数据哈希同步（供部署前校验）
  let hashSuffix = '';
  if (checkPublic) {
    const sortedSource = [...allTerms].sort((a, b) => a.id - b.id);
    const publicTermsPath = path.join(PUBLIC_DIR, 'terms.json');
    if (!fs.existsSync(publicTermsPath)) {
      throw new Error(`缺少开放产物文件: ${publicTermsPath}，请执行 pnpm generate:llms`);
    }
    const publicPayload = readJson(publicTermsPath);
    if (JSON.stringify(publicPayload.terms) !== JSON.stringify(sortedSource)) {
      throw new Error('public/terms.json 与 data/terms/*.json 不同步，请执行 pnpm generate:llms');
    }

    const llmsFullPath = path.join(PUBLIC_DIR, 'llms-full.txt');
    if (!fs.existsSync(llmsFullPath)) {
      throw new Error('缺少 public/llms-full.txt，请执行 pnpm generate:llms');
    }

    const apiRecipesPath = path.join(PUBLIC_DIR, 'api', 'recipes.json');
    if (!fs.existsSync(apiRecipesPath)) {
      throw new Error('缺少 public/api/recipes.json，请执行 pnpm generate:llms');
    }
    const apiRecipesPayload = readJson(apiRecipesPath);
    if (JSON.stringify(apiRecipesPayload.recipes) !== JSON.stringify(recipes)) {
      throw new Error('public/api/recipes.json 与 data/recipes.json 不同步，请执行 pnpm generate:llms');
    }

    for (const d of domains) {
      const domainJsonPath = path.join(PUBLIC_DIR, 'api', 'domains', `${d.id}.json`);
      if (!fs.existsSync(domainJsonPath)) {
        throw new Error(`缺少领域 JSON 产物: ${domainJsonPath}，请执行 pnpm generate:llms`);
      }
      const domainJson = readJson(domainJsonPath);
      if (domainJson.count !== countsByDomain.get(d.id)) {
        throw new Error(`领域 JSON ${domainJsonPath} 词数不符，请执行 pnpm generate:llms`);
      }
      const refMdPath = path.join(ROOT_DIR, 'skills', 'openwords', 'references', `${d.id}.md`);
      if (!fs.existsSync(refMdPath)) {
        throw new Error(`缺少技能参考分片: ${refMdPath}`);
      }
    }
    if (!fs.existsSync(path.join(ROOT_DIR, 'skills', 'openwords', 'references', 'recipes.md'))) {
      throw new Error('缺少 skills/openwords/references/recipes.md');
    }

    const expectedDataset = {
      domains: domains.map((d) => ({
        id: d.id,
        zh: d.nameZh,
        en: d.nameEn,
        descZh: d.descriptionZh,
        descEn: d.descriptionEn,
      })),
      kinds: kinds.map((k) => ({ id: k.id, zh: k.nameZh, en: k.nameEn })),
      recipes,
      terms: sortedSource.map((zh) => {
        const en = allEnTermsBySlug.get(zh.slug);
        return {
          s: zh.slug,
          d: zh.domain,
          k: zh.kind,
          e: zh.en,
          z: zh.zh,
          sz: zh.summary,
          se: en.summary,
          tz: zh.tags,
          te: en.tags,
          sc: promptScenariosBySlug.get(zh.slug) || [],
          az: deriveAgentSpec(zh, 'zh'),
          ae: deriveAgentSpec(en, 'en'),
        };
      }),
    };
    const expectedHash = crypto
      .createHash('sha256')
      .update(JSON.stringify(expectedDataset))
      .digest('hex')
      .slice(0, 16);
    const cliHead = fs.readFileSync(cliScriptPath, 'utf8').slice(0, 240);
    if (!cliHead.includes(`data-sha256: ${expectedHash}`)) {
      throw new Error(
        `skills/openwords/scripts/openwords.mjs 内嵌数据已过期（期望 ${expectedHash}），请执行 pnpm generate:llms`,
      );
    }
    hashSuffix = `，插件 sha256=${expectedHash}`;
  }

  const customCount = allTerms.filter((t) => t.demo.engine === 'custom').length;
  console.log(
    `校验通过：${allTerms.length} 条术语（英文包 ${enValidatedCount} 条零汉字，实战提示词 ${promptValidatedCount} 条，专属互动实验室 ${customCount} 条）、${recipes.length} 条配方、${domains.length} 个领域（llms.txt ${llmsIndexBytes} B，最大分片 ${maxShardBytes} B${hashSuffix}）。`,
  );
}

main();
