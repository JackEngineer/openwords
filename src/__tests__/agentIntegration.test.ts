import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { getTerms } from '@/data/catalog';
import { deriveAgentSpec, formatTermAgentRule } from '@/lib/agentSpec';

const ROOT_DIR = process.cwd();
const CLI_PATH = path.join(ROOT_DIR, 'skills', 'openwords', 'scripts', 'openwords.mjs');

function runCliJson(args: string[]) {
  const out = execFileSync(process.execPath, [CLI_PATH, ...args, '--json'], {
    encoding: 'utf8',
  });
  return JSON.parse(out);
}

function callMcp(messages: unknown[], framing: 'newline' | 'content-length') {
  return new Promise<{ responses: Record<string, unknown>[]; elapsedMs: number }>((resolve, reject) => {
    const start = performance.now();
    const child = spawn(process.execPath, [CLI_PATH, '--mcp'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stderr = '';
    const responses: Record<string, unknown>[] = [];
    let buffer = Buffer.alloc(0);

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString('utf8');
    });

    child.stdout.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length > 0) {
        if (framing === 'content-length') {
          const sep = buffer.indexOf('\r\n\r\n');
          if (sep === -1) break;
          const header = buffer.subarray(0, sep).toString('utf8');
          const m = header.match(/Content-Length:\s*(\d+)/i);
          if (!m) break;
          const len = Number(m[1]);
          const end = sep + 4 + len;
          if (buffer.length < end) break;
          responses.push(JSON.parse(buffer.subarray(sep + 4, end).toString('utf8')));
          buffer = buffer.subarray(end);
        } else {
          const nl = buffer.indexOf('\n');
          if (nl === -1) break;
          const line = buffer.subarray(0, nl).toString('utf8').trim();
          buffer = buffer.subarray(nl + 1);
          if (line) responses.push(JSON.parse(line));
        }
      }
      if (responses.length >= messages.filter((m) => (m as { id?: number }).id !== undefined).length) {
        const elapsedMs = performance.now() - start;
        child.kill();
        resolve({ responses, elapsedMs });
      }
    });

    child.on('error', reject);
    child.on('close', (code) => {
      if (responses.length === 0 && code !== 0) {
        reject(new Error(`MCP exited with ${code}: ${stderr}`));
      }
    });

    for (const msg of messages) {
      const json = JSON.stringify(msg);
      if (framing === 'content-length') {
        child.stdin.write(`Content-Length: ${Buffer.byteLength(json, 'utf8')}\r\n\r\n${json}`);
      } else {
        child.stdin.write(`${json}\n`);
      }
    }
    child.stdin.end();
  });
}

describe('OpenWords Agent 规约与离线插件集成验证', () => {
  it('全部 299 词在中英文模式下均能派生合法 AgentSpec 与规则块', () => {
    const termsZh = getTerms('zh');
    const termsEn = getTerms('en');
    expect(termsZh).toHaveLength(299);
    expect(termsEn).toHaveLength(299);

    for (const term of termsZh) {
      const spec = deriveAgentSpec(term, 'zh');
      expect(spec.triggers.length).toBeGreaterThanOrEqual(1);
      expect(spec.directive.length).toBeGreaterThan(5);
      expect(spec.check.length).toBeGreaterThan(5);
      expect(formatTermAgentRule(term, 'zh')).toContain(`(${term.en})`);
    }

    for (const term of termsEn) {
      const spec = deriveAgentSpec(term, 'en');
      expect(spec.triggers.length).toBeGreaterThanOrEqual(1);
      expect(/[\u4e00-\u9fa5]/.test(spec.directive)).toBe(false);
      expect(/[\u4e00-\u9fa5]/.test(spec.check)).toBe(false);
    }
  });

  it('无术语大白话痛点盲测 Top-3 精准命中目标机制词且负样本不误导', () => {
    const cases: Array<{ query: string; expected: string }> = [
      { query: 'submenu closes when moving cursor diagonally', expected: 'safe-triangle' },
      { query: '角色走下平台边缘按跳跃没反应', expected: 'coyote-time' },
      { query: 'heavy attack feels like paper with no impact weight', expected: 'hitstop' },
      { query: 'timeout retries double charge customers on webhook', expected: 'idempotency' },
      { query: '测试全绿但其实是空数组断言没测到东西', expected: 'vacuously-true' },
      { query: '点赞按钮要干等接口转圈不想阻塞界面', expected: 'optimistic-ui' },
      { query: 'long chat session makes model forget earlier rules', expected: 'context-rot-lost-in-the-middle' },
      { query: '慢依赖把线程池打满导致全站雪崩', expected: 'circuit-breaker' },
      { query: '表格和倒计时数字跳动晃眼', expected: 'tabular-numerals-tabular-nums' },
      { query: 'background music drowns out character speech', expected: 'audio-ducking' },
      { query: '3d render looks like flat plastic toy', expected: 'fresnel-effect' },
      { query: '开头铺垫太长读者划走想提升完读率', expected: 'open-loop' },
    ];

    for (const { query, expected } of cases) {
      const res = runCliJson(['search', query, '--limit', '4']);
      const slugs = (res.results as Array<{ slug: string }>).map((r) => r.slug);
      expect(slugs.slice(0, 3), `query="${query}" got [${slugs.join(', ')}]`).toContain(expected);
    }

    const neg1 = runCliJson(['search', 'bump package version in git', '--limit', '4']);
    const neg2 = runCliJson(['search', 'fix typo in readme', '--limit', '4']);
    expect(neg1.results.length).toBe(0);
    expect(neg2.results.length).toBe(0);
  });

  it('retrieve / recipe / audit CLI 子命令返回完整结构化规约', () => {
    const retrieved = runCliJson(['retrieve', 'safe-triangle,coyote-time', '--lang', 'en']);
    expect(retrieved.terms).toHaveLength(2);
    expect(retrieved.missing).toHaveLength(0);
    expect(retrieved.terms[0].agentSpec.check.length).toBeGreaterThan(10);

    const recipeRes = runCliJson(['recipe', '--id', 'financial-ledger-consistency']);
    expect(recipeRes.recipes).toHaveLength(1);
    expect(recipeRes.recipes[0].analogies.length).toBeGreaterThanOrEqual(1);

    const auditRes = runCliJson(['audit', 'software-engineering']);
    expect(auditRes.count).toBeGreaterThan(10);
    expect(auditRes.checklist.some((i: { slug: string }) => i.slug === 'vacuously-true')).toBe(true);
  });

  it('stdio MCP Server 同时兼容 newline 与 Content-Length 帧格式且冷启动响应迅捷', async () => {
    const requests = [
      { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05' } },
      { jsonrpc: '2.0', method: 'notifications/initialized' },
      { jsonrpc: '2.0', id: 2, method: 'tools/list' },
      {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'match_terms',
          arguments: { query: 'submenu closes when moving cursor diagonally', limit: 3 },
        },
      },
    ];

    const nlResult = await callMcp(requests, 'newline');
    expect(nlResult.responses).toHaveLength(3);
    expect(nlResult.elapsedMs).toBeLessThan(1000);
    const toolsList = (nlResult.responses[1].result as { tools: Array<{ name: string }> }).tools;
    expect(toolsList.map((t) => t.name)).toEqual([
      'match_terms',
      'get_term',
      'get_recipe',
      'get_audit_checklist',
    ]);
    const matchContent = (
      nlResult.responses[2].result as {
        structuredContent: { results: Array<{ slug: string }> };
      }
    ).structuredContent;
    expect(matchContent.results[0].slug).toBe('safe-triangle');

    const clResult = await callMcp(requests, 'content-length');
    expect(clResult.responses).toHaveLength(3);
    const clMatch = (
      clResult.responses[2].result as {
        structuredContent: { results: Array<{ slug: string }> };
      }
    ).structuredContent;
    expect(clMatch.results[0].slug).toBe('safe-triangle');
  });

  it('分级 llms.txt 体积与相对链接及三技能预算符合规范', () => {
    const llmsTxt = fs.readFileSync(path.join(ROOT_DIR, 'public', 'llms.txt'), 'utf8');
    expect(Buffer.byteLength(llmsTxt, 'utf8')).toBeLessThanOrEqual(8192);
    for (const m of llmsTxt.matchAll(/\]\((\.\/[^)]+)\)/g)) {
      expect(fs.existsSync(path.resolve(ROOT_DIR, 'public', m[1]))).toBe(true);
    }

    const mainSkill = fs.readFileSync(path.join(ROOT_DIR, 'skills', 'openwords', 'SKILL.md'), 'utf8');
    expect(mainSkill.trim().split('\n').length).toBeLessThanOrEqual(58);
    expect(Buffer.byteLength(mainSkill, 'utf8')).toBeLessThanOrEqual(3600);
    expect(mainSkill).toContain('DO NOT trigger for:');

    const reframeSkill = fs.readFileSync(
      path.join(ROOT_DIR, 'skills', 'openwords-reframe', 'SKILL.md'),
      'utf8',
    );
    expect(reframeSkill).toContain('disable-model-invocation: true');
    expect(reframeSkill.trim().split('\n').length).toBeLessThanOrEqual(25);

    const auditSkill = fs.readFileSync(
      path.join(ROOT_DIR, 'skills', 'openwords-audit', 'SKILL.md'),
      'utf8',
    );
    expect(auditSkill).toContain('disable-model-invocation: true');
    expect(auditSkill.trim().split('\n').length).toBeLessThanOrEqual(25);
  });
});
