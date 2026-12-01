// Imports the Composer documentation (the doc/ directory of the composer/composer repository)
// into this VitePress site.
//
//   node scripts/import-composer.mjs <composer-repo>
//
// English pages -> src/, sidebar -> scripts/nav.json, English home page -> src/index.md.
// Chinese translations live in i18n/zh/ and are not touched.
//
// The Markdown is rewritten for VitePress:
//   - Every heading gets an explicit id {#...} computed the way getcomposer.org (GitHub-style)
//     computes it, so upstream links such as 03-cli.md#update--u--upgrade or
//     #composer_no_dev keep working. VitePress's own slugify would produce different ids.
//   - The "tagline" HTML comment at the top of articles becomes frontmatter (description).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(SITE_DIR, 'src');
const NAV_FILE = path.join(SITE_DIR, 'scripts', 'nav.json');

// Test fixtures, not documentation.
const SKIP_DIRS = new Set(['fixtures']);

// Sidebar groups, in the order getcomposer.org lists them on https://getcomposer.org/doc/.
const GROUPS = [
  { text: 'Book', match: rel => !rel.includes('/') },
  { text: 'Articles', match: rel => rel.startsWith('articles/') },
  { text: 'FAQs', match: rel => rel.startsWith('faqs/') },
  { text: 'Internals', match: rel => rel.startsWith('dev/') },
];

function listMarkdown(dir, rel = '') {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const entryRel = rel ? `${rel}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name))
        files.push(...listMarkdown(path.join(dir, entry.name), entryRel));
    } else if (entry.name.endsWith('.md')) {
      files.push(entryRel);
    }
  }
  return files.sort();
}

// Plain text of a heading as rendered.
function headingText(raw) {
  return raw
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|\*)(?=\S)([^*]*?\S)\1/g, '$2')
    // Underscore emphasis only at word boundaries: COMPOSER_NO_DEV is not italic.
    .replace(/(?<![\p{L}\p{N}])(__|_)(?=\S)([^_]*?\S)\1(?![\p{L}\p{N}])/gu, '$2')
    .trim();
}

// GitHub-style heading id, as used by getcomposer.org: lowercase, drop punctuation
// (keeping "-" and "_"), and turn each space into "-" ("update / u / upgrade" -> "update--u--upgrade").
function githubSlug(text) {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '')
    .replace(/ /g, '-');
}

const HEADING = /^(#{1,6})\s+(.*?)\s*$/;
const CUSTOM_ID = /\s*\{#([^}]+)\}\s*$/;

function convertMarkdown(text) {
  let body = text.replace(/\r\n/g, '\n');
  const frontmatter = [];
  const tagline = body.match(/^<!--\s*\n\s*tagline:\s*(.*?)\s*\n-->\s*\n+/);
  if (tagline) {
    frontmatter.push(`description: ${JSON.stringify(tagline[1])}`);
    body = body.slice(tagline[0].length);
  }

  const lines = body.split('\n');
  const seen = new Map();
  let fence = null;
  for (let i = 0; i < lines.length; i++) {
    const fenceMatch = lines[i].match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1];
      else if (lines[i].trim().startsWith(fence)) fence = null;
      continue;
    }
    const heading = !fence && lines[i].match(HEADING);
    if (!heading || CUSTOM_ID.test(lines[i]))
      continue;
    let id = githubSlug(headingText(heading[2]));
    const count = seen.get(id) ?? 0;
    seen.set(id, count + 1);
    if (count) id = `${id}-${count}`;
    if (id)
      lines[i] = `${lines[i].trimEnd()} {#${id}}`;
  }

  const out = lines.join('\n');
  return frontmatter.length ? `---\n${frontmatter.join('\n')}\n---\n\n${out}` : out;
}

function pageTitle(text) {
  const match = text.match(/^#\s+(.*?)\s*(\{#[^}]+\})?\s*$/m);
  return match ? headingText(match[1]) : null;
}

function buildNav(pages) {
  return GROUPS.map(group => ({
    text: group.text,
    items: pages.filter(page => group.match(page.rel)).map(page => ({
      text: page.title,
      link: `/${page.rel.replace(/\.md$/, '')}`,
    })),
  })).filter(group => group.items.length);
}

// English home page: the documentation index, like https://getcomposer.org/doc/.
function buildIndex(nav, version) {
  const lines = [
    '# Composer Documentation',
    '',
    `Composer is a tool for dependency management in PHP. This documentation is based on Composer ${version}.`,
  ];
  for (const group of nav) {
    lines.push('', `## ${group.text}`, '');
    for (const item of group.items)
      lines.push(`- [${item.text}](${item.link})`);
  }
  return lines.join('\n') + '\n';
}

function composerVersion(repo) {
  try {
    return execFileSync('git', ['describe', '--tags', '--exact-match'], { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return 'main';
  }
}

function main() {
  const repo = path.resolve(process.argv[2] ?? '');
  const docsDir = path.join(repo, 'doc');
  if (!fs.existsSync(path.join(docsDir, '00-intro.md')))
    throw new Error('Usage: node scripts/import-composer.mjs <composer-repo>');

  fs.rmSync(SRC_DIR, { recursive: true, force: true });
  const pages = [];
  for (const rel of listMarkdown(docsDir)) {
    const converted = convertMarkdown(fs.readFileSync(path.join(docsDir, rel), 'utf8'));
    const file = path.join(SRC_DIR, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, converted);
    pages.push({ rel, title: pageTitle(converted) ?? rel });
  }

  const nav = buildNav(pages);
  const version = composerVersion(repo);
  fs.writeFileSync(path.join(SRC_DIR, 'index.md'), buildIndex(nav, version));
  fs.writeFileSync(NAV_FILE, JSON.stringify(nav, null, 2) + '\n');
  console.log(`[import] ${pages.length} English pages (Composer ${version}) written to src/, sidebar written to scripts/nav.json.`);
}

main();
