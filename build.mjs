#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

function buildLlmsTxt(cfg) {
  const lines = [
    `# ${cfg.siteName}`,
    '',
    `> ${cfg.positioning}`,
    '',
  ];

  const sections = [
    ['Core Services & Products', cfg.services || []],
    ['Industries', cfg.industries || []],
    ['Case Studies', cfg.caseStudies || []],
    ['Key Docs & Resources', cfg.docs || []],
  ];

  for (const [title, items] of sections) {
    if (!items.length) continue;
    lines.push(`## ${title}`);
    for (const item of items) {
      const desc = item.description ? `: ${item.description}` : '';
      lines.push(`- [${item.title}](${item.url})${desc}`);
    }
    lines.push('');
  }

  if (cfg.fullFileUrl) {
    lines.push(`## Full Index`, `- [llms-full.txt](${cfg.fullFileUrl}): Complete archive including blog posts and long-form guides`, '');
  }

  return lines.join('\n').trimEnd() + '\n';
}

function buildLlmsFullTxt(cfg) {
  const base = buildLlmsTxt(cfg).trimEnd();
  const lines = [base, ''];

  if (cfg.blogPosts && cfg.blogPosts.length) {
    lines.push('## Blog & Insights');
    for (const post of cfg.blogPosts) {
      const desc = post.description ? `: ${post.description}` : '';
      lines.push(`- [${post.title}](${post.url})${desc}`);
    }
    lines.push('');
  }

  return lines.join('\n').trimEnd() + '\n';
}

const configPath = process.argv[2];
const outDir = process.argv[3] || './dist';

if (!configPath) {
  console.error('Usage: node build.mjs <config.json> [outDir]');
  process.exit(1);
}

const cfg = JSON.parse(fs.readFileSync(configPath, 'utf8'));
fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(path.join(outDir, 'llms.txt'), buildLlmsTxt(cfg), 'utf8');
fs.writeFileSync(path.join(outDir, 'llms-full.txt'), buildLlmsFullTxt(cfg), 'utf8');

console.log(`Generated ${path.join(outDir, 'llms.txt')} and ${path.join(outDir, 'llms-full.txt')}`);
