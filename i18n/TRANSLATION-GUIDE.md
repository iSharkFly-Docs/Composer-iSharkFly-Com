# Composer 文档中文翻译规范

## 文件位置

- 英文原文：`src/<路径>.md`，**不要修改**（由 `scripts/import-composer.mjs` 从 Composer 仓库的 `doc/` 导入）。构建时 `scripts/sync-zh.mjs` 会把它发布到 `/en/<路径>`。
- 中文译文：`i18n/zh/<路径>.md`，与原文路径一一对应。构建时发布到站点根路径 `/<路径>`。
- 没有译文的页面会自动以英文显示并标记 `untranslated: true`。

## 旧译文

以下页面已按 2.11.3 原文更新（参考了 [5-say/composer-doc-cn](https://github.com/5-say/composer-doc-cn) `reload` 分支 2019 年的译文，新增内容重新翻译），标题与原文一一对应：

- `00-intro.md`、`01-basic-usage.md`、`06-config.md`、`08-community.md`
- `faqs/`：`how-to-install-untrusted-packages-safely.md`、`should-i-commit-the-dependencies-in-my-vendor-directory.md`、`which-version-numbering-system-does-composer-itself-use.md`、`why-are-unbound-version-constraints-a-bad-idea.md`、`why-are-version-constraints-combining-comparisons-and-wildcards-a-bad-idea.md`

以下页面按 2.11.3 原文全新翻译：

- `07-runtime.md`、`dev/DefaultPolicy.md`
- `articles/`：`authentication-for-private-packages.md`、`autoloader-optimization.md`、`caching.md`、`composer-platform-dependencies.md`、`handling-private-packages.md`、`repository-priorities.md`、`resolving-merge-conflicts.md`、`troubleshooting.md`、`versions.md`
- `faqs/`：`how-to-install-composer-programmatically.md`、`how-to-use-composer-behind-a-proxy.md`

以下译文仍来自早期版本的 Composer 文档（composer-doc-cn `master` 分支的 `cn-introduction/` 目录），内容和章节结构与当前英文原文有较大差异，需要按 `src/` 中的原文重新翻译：

- `02-libraries.md`、`03-cli.md`、`04-schema.md`、`05-repositories.md`
- `articles/`：`aliases.md`、`custom-installers.md`、`plugins.md`、`scripts.md`、`vendor-binaries.md`
- `faqs/`：`how-do-i-install-a-package-to-a-custom-path-for-my-framework.md`、`why-cant-composer-load-repositories-recursively.md`

构建时其中大部分页面会输出 `anchors not aligned` 警告，重新翻译后警告即消失。

## 术语表

| 英文 | 中文 |
|------|------|
| dependency / dependencies | 依赖、依赖包 |
| package | 资源包 |
| library | 库 |
| repository | 资源库 |
| lock file | 锁文件 |
| autoloading / autoloader | 自动加载 / 自动加载器 |
| version constraint | 版本约束 |
| stability | 稳定性 |
| root package | 根包 |
| platform package | 平台包 |
| symlink | 软链接 |
| vendor | 供应商（`vendor` 目录名保持英文） |
| vendor binary | 二进制供应库 |
| plugin | 插件 |
| script | 脚本 |
| alias | 别名 |

## 翻译要求

1. 读者是中文 PHP 开发者。译文要自然、通顺，不要逐词硬译；使用简体中文。
2. **术语**：按上面的术语表统一。首次出现时写成「中文（English）」，之后只用中文。
3. 产品名、库名、命令、配置项和代码标识符保持英文：Composer、Packagist、`composer.json`、`require-dev`、`COMPOSER_HOME`、`composer install` 等。
4. **不翻译**：代码块内的代码、行内代码（反引号内）、文件路径、命令、URL、HTML 标签和属性。代码块中的**注释**可以翻译。
5. **保持结构**：标题层级、列表、表格、`:::` 容器、HTML 片段、空行和 frontmatter 的键名都保持原样。frontmatter 中 `description` 的值要翻译。
6. **链接**：链接地址保持原样（`03-cli.md#install--i` 这样的相对链接会自动指向中文页面），只翻译链接文字。
   - 英文原文的每个标题末尾都有 `{#id}`，这是与 getcomposer.org 一致的锚点。翻译时**保留标题末尾的 `{#id}` 不变**，只翻译前面的文字。
   - 也可以去掉 `{#id}`：`scripts/sync-zh.mjs` 构建时会按顺序把中文标题与英文标题配对，自动补上英文锚点。因此**译文的标题数量和顺序必须与原文完全一致**，不能合并、拆分或增删标题。
   - 构建时如果输出 `anchors not aligned` 警告，说明该页译文的标题数量与原文不一致，需要按 `src/` 中的原文修正。
7. 中英文之间、中文与数字之间加一个空格。中文语境下使用全角标点（，。：；？！「」（）），代码和英文内容中保持半角。
8. 不要增删内容，不要添加译者注，除非原文有明显错误。
