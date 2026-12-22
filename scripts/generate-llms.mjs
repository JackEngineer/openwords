import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const domains = readJson(path.join(DATA_DIR, 'domains.json'));
  const kinds = readJson(path.join(DATA_DIR, 'kinds.json'));
  const sources = readJson(path.join(DATA_DIR, 'sources.json'));

  const terms = [];
  for (const d of domains) {
    const list = readJson(path.join(TERMS_DIR, `${d.id}.json`));
    terms.push(...list);
  }
  terms.sort((a, b) => a.id - b.id);

  // 1. 生成开放 JSON 产物 public/terms.json
  const payload = {
    name: 'OpenWords',
    tagline: 'Learn new words. You can only ask for what you can imagine.',
    inspiration: 'https://x.com/poteto/status/2128224903812006072',
    repository: 'https://github.com/JackEngineer/openwords',
    license: 'MIT',
    counts: {
      terms: terms.length,
      domains: domains.length,
      kinds: kinds.length,
      sources: sources.length,
    },
    domains,
    kinds,
    sources,
    terms,
  };
  fs.writeFileSync(
    path.join(PUBLIC_DIR, 'terms.json'),
    JSON.stringify(payload, null, 2) + '\n',
    'utf8',
  );

  // 2. 生成 AI 友好索引 public/llms.txt
  const domainMap = new Map(domains.map((d) => [d.id, d]));
  const lines = [
    '# OpenWords',
    '',
    '> 开源专业词汇活体图鉴：整理自 @poteto 与社区 22 条高互动帖子，覆盖 9 大领域、5 种概念类型与 184 个高杠杆专业术语，每条均配通俗解释、AI 提问示例与动画演示。',
    '',
    '## 开放数据',
    '',
    '- [完整术语词库 JSON](./terms.json): 包含全部 184 条术语、9 大领域、5 种概念类型与 22 条来源帖。',
    '- [GitHub 仓库](https://github.com/JackEngineer/openwords): MIT 协议开源，欢迎提交 PR 增补新词与交互演示。',
    '',
    '## 领域总览',
    '',
  ];

  for (const d of domains) {
    const list = terms.filter((t) => t.domain === d.id);
    lines.push(`### ${d.nameZh} (${d.nameEn}, ${list.length} 词)`);
    lines.push('');
    lines.push(d.descriptionZh);
    lines.push('');
    for (const t of list) {
      lines.push(`- **${t.en}**（${t.zh}）: ${t.summary} 示例：「${t.promptExample}」`);
    }
    lines.push('');
  }

  lines.push('## 来源帖致谢');
  lines.push('');
  for (const s of sources) {
    lines.push(`- ${s.author} — ${s.topic} (${s.termCount} 词): ${s.url}`);
  }
  lines.push('');

  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), lines.join('\n'), 'utf8');
  console.log(
    `已生成 public/terms.json (${terms.length} 词) 与 public/llms.txt (${lines.length} 行)。`,
  );
  // 防止未使用变量警告
  void domainMap;
}

main();
