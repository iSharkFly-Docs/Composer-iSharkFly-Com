# Composer 中文文档

Composer 是 PHP 的依赖管理工具。本站英文原文基于 Composer 2.11.3，部分中文译文来自早期版本，正在按新版原文重新翻译。

## 手册

- [简介](/00-intro)
- [基本用法](/01-basic-usage)
- [库（资源包）](/02-libraries)
- [命令行](/03-cli)
- [composer.json 架构](/04-schema)
- [资源库](/05-repositories)
- [配置](/06-config)
- [运行时工具](/07-runtime)
- [社区](/08-community)

## 文章

- [别名](/articles/aliases)
- [私有资源包和资源库的身份认证](/articles/authentication-for-private-packages)
- [自动加载优化](/articles/autoloader-optimization)
- [缓存 Composer 依赖](/articles/caching)
- [Composer 平台依赖](/articles/composer-platform-dependencies)
- [自定义安装程序](/articles/custom-installers)
- [处理私有资源包](/articles/handling-private-packages)
- [插件](/articles/plugins)
- [资源库优先级](/articles/repository-priorities)
- [解决合并冲突](/articles/resolving-merge-conflicts)
- [脚本](/articles/scripts)
- [故障排除](/articles/troubleshooting)
- [二进制供应库与 vendor/bin 目录](/articles/vendor-binaries)
- [版本与约束](/articles/versions)

## 常见问题

- [如何为我的框架自定义一个资源包安装目录？](/faqs/how-do-i-install-a-package-to-a-custom-path-for-my-framework)
- [如何通过程序安装 Composer？](/faqs/how-to-install-composer-programmatically)
- [如何安全地安装不受信任的资源包？以超级用户或 root 身份运行 Composer 安全吗？](/faqs/how-to-install-untrusted-packages-safely)
- [如何在代理后使用 Composer](/faqs/how-to-use-composer-behind-a-proxy)
- [我应该提交 vendor 目录中的依赖包吗？](/faqs/should-i-commit-the-dependencies-in-my-vendor-directory)
- [Composer 自身使用哪种版本编号方式？](/faqs/which-version-numbering-system-does-composer-itself-use)
- [为什么说无上限的版本约束是坏主意？](/faqs/why-are-unbound-version-constraints-a-bad-idea)
- [为什么说“比较符”和“通配符”相结合的版本约束是坏主意？](/faqs/why-are-version-constraints-combining-comparisons-and-wildcards-a-bad-idea)
- [为什么 Composer 不递归加载资源库？](/faqs/why-cant-composer-load-repositories-recursively)

## 内部机制

- [默认依赖求解策略](/dev/DefaultPolicy)
