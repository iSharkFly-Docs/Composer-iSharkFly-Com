import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type DefaultTheme, type LocaleConfig } from 'vitepress';

type GeneratedLocale = {
  label: string;
  base: string;
  sidebar: DefaultTheme.SidebarMulti;
};

const siteFile = path.join(path.dirname(fileURLToPath(import.meta.url)), 'generated', 'site.json');
if (!fs.existsSync(siteFile))
  throw new Error('Run "node scripts/generate.mjs" first. The file .vitepress/generated/site.json is missing.');
const site: { locales: Record<string, GeneratedLocale> } = JSON.parse(fs.readFileSync(siteFile, 'utf8'));
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const englishSrcDir = path.join(rootDir, 'src');

const EN_PREFIX = '/en';
const FORUM_URL = 'https://www.isharkfly.com/';
const SOURCE_URL = 'https://src.sharkdat.com/iSharkFly-Docs/Composer-iSharkFly-Com';

// iSharkFly links shown as a dropdown at the end of the nav bar.
function isharkflyNav(zh: boolean): DefaultTheme.NavItem {
  return {
    text: 'iSharkFly',
    items: [
      { text: 'iSharkFly', link: FORUM_URL },
      { text: zh ? '文档导航' : 'Docs Portal', link: 'https://docs.isharkfly.com/' },
      { text: zh ? '本站源码' : 'Source Code', link: SOURCE_URL },
    ],
  };
}

// Sidebar text (groups and pages) shown on the Chinese site; English text comes from scripts/nav.json.
const zhSidebarText: Record<string, string> = {
  'Book': '手册',
  'Introduction': '简介',
  'Basic usage': '基本用法',
  'Libraries': '库（资源包）',
  'Command-line interface / Commands': '命令行',
  'The composer.json schema': 'composer.json 架构',
  'Repositories': '资源库',
  'Config': '配置',
  'Runtime Composer utilities': '运行时工具',
  'Community': '社区',
  'Articles': '文章',
  'Aliases': '别名',
  'Authentication for privately hosted packages and repositories': '私有资源包和资源库的身份认证',
  'Autoloader optimization': '自动加载优化',
  'Caching Composer dependencies': '缓存 Composer 依赖',
  'Composer platform dependencies': 'Composer 平台依赖',
  'Setting up and using custom installers': '自定义安装程序',
  'Handling private packages': '处理私有资源包',
  'Setting up and using plugins': '插件',
  'Repository priorities': '资源库优先级',
  'Resolving merge conflicts': '解决合并冲突',
  'Scripts': '脚本',
  'Troubleshooting': '故障排除',
  'Vendor binaries and the vendor/bin directory': '二进制供应库与 vendor/bin 目录',
  'Versions and constraints': '版本与约束',
  'FAQs': '常见问题',
  'How do I install a package to a custom path for my framework?': '如何为我的框架自定义一个资源包安装目录？',
  'How do I install Composer programmatically?': '如何通过程序安装 Composer？',
  'How do I install untrusted packages safely? Is it safe to run Composer as superuser or root?': '如何安全地安装不受信任的资源包？以超级用户或 root 身份运行 Composer 安全吗？',
  'How to use Composer behind a proxy': '如何在代理后使用 Composer',
  'Should I commit the dependencies in my vendor directory?': '我应该提交 vendor 目录中的依赖包吗？',
  'Which version numbering system does Composer itself use?': 'Composer 自身使用哪种版本编号方式？',
  'Why are unbound version constraints a bad idea?': '为什么说无上限的版本约束是坏主意？',
  'Why are version constraints combining comparisons and wildcards a bad idea?': '为什么说“比较符”和“通配符”相结合的版本约束是坏主意？',
  'Why can\'t Composer load repositories recursively?': '为什么 Composer 不递归加载资源库？',
  'Internals': '内部机制',
  'Default Solver Policy': '默认依赖求解策略',
};

function enLink(link: string) {
  return link.startsWith('/') ? EN_PREFIX + link : link;
}

function mapSidebar(
  sidebar: DefaultTheme.SidebarMulti,
  mapLink: (link: string) => string,
  mapText: (text: string) => string,
): DefaultTheme.SidebarMulti {
  const mapItems = (items: DefaultTheme.SidebarItem[]): DefaultTheme.SidebarItem[] => items.map(item => ({
    ...item,
    text: mapText(item.text ?? ''),
    ...(item.items ? { items: mapItems(item.items) } : {}),
    ...(item.link ? { link: mapLink(item.link) } : {}),
  }));
  return Object.fromEntries(Object.entries(sidebar).map(([key, value]) => [
    mapLink(key),
    Array.isArray(value) ? mapItems(value) : { ...value, base: mapLink(value.base), items: mapItems(value.items) },
  ]));
}

const zhThemeText: DefaultTheme.Config = {
  outline: { level: [2, 3], label: '本页目录' },
  docFooter: { prev: '上一页', next: '下一页' },
  darkModeSwitchLabel: '外观',
  lightModeSwitchTitle: '切换到浅色模式',
  darkModeSwitchTitle: '切换到深色模式',
  sidebarMenuLabel: '菜单',
  returnToTopLabel: '回到顶部',
  langMenuLabel: '切换语言',
  skipToContentLabel: '跳到正文',
  notFound: {
    title: '页面未找到',
    quote: '你要找的页面不存在，或者已经被移动。',
    linkLabel: '返回首页',
    linkText: '返回首页',
  },
  footer: {
    message: '基于 MIT 许可证发布。',
    copyright: 'Copyright © Nils Adermann, Jordi Boggiano',
  },
};

const zhSearchText = {
  button: { buttonText: '搜索', buttonAriaLabel: '搜索' },
  modal: {
    displayDetails: '显示详细列表',
    resetButtonTitle: '清除查询',
    backButtonTitle: '关闭搜索',
    noResultsText: '没有找到结果',
    footer: {
      selectText: '选择',
      selectKeyAriaLabel: '回车',
      navigateText: '切换',
      navigateUpKeyAriaLabel: '向上',
      navigateDownKeyAriaLabel: '向下',
      closeText: '关闭',
      closeKeyAriaLabel: 'Esc',
    },
  },
};

const zhLocales: LocaleConfig<DefaultTheme.Config> = {};
const enLocales: LocaleConfig<DefaultTheme.Config> = {};

for (const [key, locale] of Object.entries(site.locales)) {
  zhLocales[key] = {
    label: `简体中文`,
    lang: 'zh-CN',
    link: locale.base,
    title: 'Composer',
    description: `Composer 中文文档`,
    themeConfig: {
      ...zhThemeText,
      nav: [
        { text: '手册', link: `${locale.base}00-intro`, activeMatch: `^${locale.base}\\d\\d-` },
        { text: '文章', link: `${locale.base}articles/aliases`, activeMatch: `^${locale.base}articles/` },
        { text: '常见问题', link: `${locale.base}faqs/how-do-i-install-a-package-to-a-custom-path-for-my-framework`, activeMatch: `^${locale.base}faqs/` },
        isharkflyNav(true),
      ],
      sidebar: mapSidebar(locale.sidebar, link => link, text => zhSidebarText[text] ?? text),
    },
  };

  const enBase = enLink(locale.base);
  enLocales[key === 'root' ? 'en' : `en/${key}`] = {
    label: `English`,
    lang: 'en-US',
    link: enBase,
    title: 'Composer',
    description: `Composer documentation`,
    themeConfig: {
      nav: [
        { text: 'Book', link: `${enBase}00-intro`, activeMatch: `^${enBase}\\d\\d-` },
        { text: 'Articles', link: `${enBase}articles/aliases`, activeMatch: `^${enBase}articles/` },
        { text: 'FAQs', link: `${enBase}faqs/how-do-i-install-a-package-to-a-custom-path-for-my-framework`, activeMatch: `^${enBase}faqs/` },
        isharkflyNav(false),
      ],
      sidebar: mapSidebar(locale.sidebar, enLink, text => text),
    },
  };
}

const locales: LocaleConfig<DefaultTheme.Config> = { ...zhLocales };
for (const key of Object.keys(enLocales).sort((a, b) => b.length - a.length))
  locales[key] = enLocales[key];

function listPages(dir: string, rel = ''): string[] {
  if (!fs.existsSync(dir))
    return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const entryRel = rel + entry.name;
    if (entry.isDirectory()) {
      if (!rel && (['zh', 'en', 'public'].includes(entry.name) || site.locales[entry.name]))
        return [];
      return listPages(path.join(dir, entry.name), `${entryRel}/`);
    }
    return entry.name.endsWith('.md') ? [entryRel] : [];
  });
}

const pagesByLanguage = Object.fromEntries(Object.keys(site.locales).map(key => [
  key,
  listPages(key === 'root' ? englishSrcDir : path.join(englishSrcDir, key)),
]));

export default defineConfig({
  srcDir: 'site',
  lang: 'zh-CN',
  title: 'Composer',
  description: 'Composer 中文文档',
  cleanUrls: true,
  lastUpdated: false,
  ignoreDeadLinks: true,
  locales,
  head: [
    ['link', { rel: 'icon', href: 'https://getcomposer.org/favicon.ico' }],
    // Google Tag Manager
    ['script', {}, `(function (w, d, s, l, i) {
        w[l] = w[l] || [];
        w[l].push({
            'gtm.start':
                new Date().getTime(), event: 'gtm.js'
        });
        var f = d.getElementsByTagName(s)[0],
            j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : '';
        j.async = true;
        j.src =
            'https://www.googletagmanager.com/gtm.js?id=' + i + dl;
        f.parentNode.insertBefore(j, f);
    })(window, document, 'script', 'dataLayer', 'GTM-W3NL9V');`],
    // End Google Tag Manager
    // Matomo Tag Manager
    ['script', {}, `var _mtm = window._mtm = window._mtm || [];
    _mtm.push({'mtm.startTime': (new Date().getTime()), 'event': 'mtm.Start'});
    (function() {
      var d=document, g=d.createElement('script'), s=d.getElementsByTagName('script')[0];
      g.async=true; g.src='https://analytics.sharkdat.com/js/container_yMtZdGlf.js'; s.parentNode.insertBefore(g,s);
    })();`],
    // End Matomo Tag Manager
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
    config: md => {
      const defaultCodeInline = md.renderer.rules.code_inline!;
      md.renderer.rules.code_inline = (tokens, idx, options, env, self) =>
        defaultCodeInline(tokens, idx, options, env, self).replace(/^<code/, '<code v-pre');
      const defaultText = md.renderer.rules.text!;
      md.renderer.rules.text = (tokens, idx, options, env, self) =>
        defaultText(tokens, idx, options, env, self).replace(/\{\{/g, '&#123;&#123;').replace(/\}\}/g, '&#125;&#125;');
    },
  },
  themeConfig: {
    logo: 'https://getcomposer.org/img/logo-composer-transparent5.png',
    search: {
      provider: 'local',
      options: {
        locales: Object.fromEntries(Object.keys(zhLocales).map(key => [key, { translations: zhSearchText }])),
      },
    },
    outline: { level: [2, 3] },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/composer/composer' },
    ],
    editLink: undefined,
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © Nils Adermann, Jordi Boggiano',
    },
    languageSwitcher: {
      enPrefix: EN_PREFIX,
      pages: pagesByLanguage,
    },
  } as DefaultTheme.Config,
  vite: {
    build: { chunkSizeWarningLimit: 4096 },
    plugins: [
      {
        // 文档工具链只安装在 .vitepress/node_modules，项目根目录没有 node_modules。
        // SSR 构建时 site/*.md 会 import "vue" 和 "vue/server-renderer"，Vite 从 site/ 向上查找
        // 解析不到（Jenkins 上报 "Rollup failed to resolve import"）。SSR 产物在 .vitepress/.temp/
        // 中由 Node 运行，能从 .vitepress/node_modules 加载这些包，所以 SSR 时直接标为 external。
        // 浏览器端构建不受影响：VitePress 已为 "vue" 配置了指向自身依赖的别名。
        name: 'docs-tools-ssr-externals',
        enforce: 'pre',
        resolveId(id, _importer, options) {
          if (options?.ssr && /^(vue|@vue\/[^/]+)(\/.*)?$/.test(id))
            return { id, external: true };
        },
      },
    ],
    resolve: {
      alias: [
        {
          find: /^.*\/VPNavBarTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavBarLanguageSwitcher.vue', import.meta.url)),
        },
        {
          find: /^.*\/VPNavScreenTranslations\.vue$/,
          replacement: fileURLToPath(new URL('./theme/components/NavScreenLanguageSwitcher.vue', import.meta.url)),
        },
      ],
    },
  },
});
