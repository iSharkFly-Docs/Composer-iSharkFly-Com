// Generates the site.json configuration file for the Composer documentation.
// The sidebar comes from scripts/nav.json, which import-composer.mjs writes from the
// upstream doc/ directory.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const NAV_FILE = path.join(SITE_DIR, 'scripts', 'nav.json');
const GENERATED_DIR = path.join(SITE_DIR, '.vitepress', 'generated');

function toSidebarItems(items, base, depth) {
  return items.map(item => {
    if (item.items) {
      return {
        text: item.text,
        collapsed: false,
        items: toSidebarItems(item.items, base, depth + 1),
      };
    }
    const link = item.link.startsWith('/') ? `${base}${item.link.slice(1)}` : item.link;
    return { text: item.text, link };
  });
}

function main() {
  if (!fs.existsSync(NAV_FILE))
    throw new Error('scripts/nav.json is missing. Run "node scripts/import-composer.mjs <composer-repo>" first.');
  const nav = JSON.parse(fs.readFileSync(NAV_FILE, 'utf8'));

  fs.mkdirSync(GENERATED_DIR, { recursive: true });
  const site = {
    locales: {
      root: {
        label: 'Composer',
        base: '/',
        sidebar: { '/': toSidebarItems(nav, '/', 0) },
      },
    },
  };

  fs.writeFileSync(path.join(GENERATED_DIR, 'site.json'), JSON.stringify(site, null, 2));
  console.log('[generate] Generated site.json');
}

main();
