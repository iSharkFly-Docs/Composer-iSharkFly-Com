# Composer 中文文档

composer.isharkfly.com 站点源码。站点使用 [VitePress](https://vitepress.dev/) 构建，部署到 Cloudflare Workers Static Assets，项目结构与 Angular-iSharkFly-Com 保持一致。

- 中文（默认）：`/<路径>`
- 英文原文：`/en/<路径>`

## 目录结构

```
├── src/                      英文原文（来自 Composer 2.11.3 的 doc/，不要手动修改）
├── i18n/
│   ├── zh/                   中文译文，与 src/ 路径一一对应
│   └── TRANSLATION-GUIDE.md  翻译规范和术语表
├── scripts/
│   ├── import-composer.mjs   从 Composer 仓库导入英文原文、首页和侧边栏（nav.json）
│   ├── nav.json              侧边栏（英文），由 import-composer.mjs 生成
│   ├── generate.mjs          生成 .vitepress/generated/site.json
│   └── sync-zh.mjs           组装 site/：中文放在根路径，英文放在 site/en/
├── site/                     构建时生成（git 忽略）
├── .vitepress/
│   ├── config.mts            VitePress 配置
│   └── theme/                主题：语言切换、未翻译提示
├── wrangler.jsonc            Cloudflare 部署配置
└── Jenkinsfile               CI：构建并部署到 Cloudflare
```

## 本地开发

文档工具链安装在 `.vitepress/node_modules`（与 Jenkins 一致）：

```bash
npm install --prefix .vitepress --no-save --no-package-lock vitepress@1.6.3 vue@3.5.13 wrangler@4.164.0

node scripts/generate.mjs
node scripts/sync-zh.mjs
node .vitepress/node_modules/vitepress/bin/vitepress.js dev .     # 本地预览
node .vitepress/node_modules/vitepress/bin/vitepress.js build .   # 构建到 .vitepress/dist
```

修改 `src/` 或 `i18n/zh/` 后需要重新运行 `sync-zh.mjs`。

> Windows 下请在盘符为大写的路径中运行（例如 `D:\WorkDir\...`），否则 VitePress 构建会报 `Cannot read properties of undefined (reading 'imports')`。

## 更新英文原文

```bash
git clone --depth 1 --branch 2.11.3 https://github.com/composer/composer.git /tmp/composer
node scripts/import-composer.mjs /tmp/composer
```

导入时会给每个标题加上与 getcomposer.org 一致的锚点 `{#id}`（例如 `03-cli.md#update--u--upgrade`、`#composer_no_dev`），并把文章开头的 `tagline` 注释转为 frontmatter 的 `description`。升级版本后，需要同步更新 `.vitepress/config.mts` 中的侧边栏中文标题（`zhSidebarText`）和 `i18n/zh/index.md`。

## 翻译

见 [i18n/TRANSLATION-GUIDE.md](i18n/TRANSLATION-GUIDE.md)。部分中文译文来自早期版本的 Composer 文档，需要按新版原文重新翻译。

早期译文的贡献者见 [contributors.md](contributors.md)。

## 部署

Jenkins 多分支流水线（见 `Jenkinsfile`）：

- `main` 分支：部署到 Worker `composer-isharkfly-com`
- Tag：部署到 `production` 环境
- 其他分支 / PR：上传 Preview 版本
