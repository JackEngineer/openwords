import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const TERMS_DIR = path.join(DATA_DIR, 'terms');
const PROMPTS_DIR = path.join(DATA_DIR, 'prompts');
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function main() {
  fs.mkdirSync(PUBLIC_DIR, { recursive: true });

  const domains = readJson(path.join(DATA_DIR, 'domains.json'));
  const kinds = readJson(path.join(DATA_DIR, 'kinds.json'));

  const terms = [];
  let promptCount = 0;
  for (const d of domains) {
    const list = readJson(path.join(TERMS_DIR, `${d.id}.json`));
    terms.push(...list);
    const promptPath = path.join(PROMPTS_DIR, `${d.id}.json`);
    if (fs.existsSync(promptPath)) {
      const pObj = readJson(promptPath);
      for (const items of Object.values(pObj)) {
        if (Array.isArray(items)) promptCount += items.length;
      }
    }
  }
  terms.sort((a, b) => a.id - b.id);

  // 1. 生成开放 JSON 产物 public/terms.json
  const payload = {
    name: 'OpenWords',
    tagline: 'Learn new words. You can only ask for what you can imagine.',
    acknowledgement: 'Inspired by @poteto (https://x.com/poteto/status/2128224903812006072)',
    repository: 'https://github.com/JackEngineer/openwords',
    license: 'MIT',
    counts: {
      terms: terms.length,
      domains: domains.length,
      kinds: kinds.length,
      prompts: promptCount,
    },
    domains,
    kinds,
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
    `> 开源专业词汇活体图鉴：覆盖 ${domains.length} 大领域、${kinds.length} 种概念类型与 ${terms.length} 个跨领域专业术语，每条均配通俗解释、AI 提问示例与动画演示。`,
    '',
    '## 开放数据',
    '',
    `- [完整术语词库 JSON](./terms.json): 包含全部 ${terms.length} 条术语、${domains.length} 大领域与 ${kinds.length} 种概念类型。`,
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

  lines.push('## 致谢');
  lines.push('');
  lines.push('感谢 @poteto 发起的最初启发，以及所有参与词条与演示共创的社区贡献者。');
  lines.push('');

  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), lines.join('\n'), 'utf8');
  console.log(
    `已生成 public/terms.json (${terms.length} 词) 与 public/llms.txt (${lines.length} 行)。`,
  );
  // 防止未使用变量警告
  void domainMap;
}

main();
