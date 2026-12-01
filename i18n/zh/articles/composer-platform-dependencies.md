---
description: "让你的资源包依赖特定的 Composer 版本"
---

# Composer 平台依赖 {#composer-platform-dependencies}

## 什么是平台依赖 {#what-are-platform-dependencies}

Composer 会把它所运行环境的相关信息以虚拟资源包的形式提供出来。这使得其他资源包（package）可以针对平台的各个方面
（例如 PHP、扩展或系统库）定义依赖（[require](../04-schema.md#require)、[conflict](../04-schema.md#conflict)、
[provide](../04-schema.md#provide)、[replace](../04-schema.md#replace)），并且可以包含版本约束（version constraint）。

当你依赖某个平台包（platform package）时，并不会安装任何代码。平台包的版本号来自执行 Composer 的环境，
它们无法被更新或移除。不过，为了解析依赖，可以通过 [平台配置](../06-config.md#platform) 覆盖这些版本号。

**例如：** 如果你使用版本为 `7.4.42` 的 PHP 解释器执行 `composer update`，
Composer 就会自动向可用资源包池中添加一个名为 `php` 的资源包，并把版本 `7.4.42` 赋给它。

资源包就是这样添加对所用 PHP 版本的依赖的：

```json
{
    "require": {
        "php": ">=7.4"
    }
}
```

运行 composer 命令时，Composer 会根据当前使用的 PHP 版本检查这一要求。

### 平台包的不同类型 {#different-types-of-platform-packages}

存在以下几种可以被依赖的平台包：

1. PHP（`php` 及其子类型：`php-64bit`、`php-ipv6`、`php-zts` `php-debug`）
2. PHP 扩展（`ext-*`，例如 `ext-mbstring`）
3. PHP 库（`lib-*`，例如 `lib-curl`）
4. Composer（`composer`、`composer-plugin-api`、`composer-runtime-api`）

要查看你的环境中可用平台包的完整列表，可以运行 `php composer.phar show --platform`（简写为 `show -p`）。

本文后面会进一步说明各种 Composer 平台包之间的区别。

## 插件包 `composer-plugin-api` {#plugin-package-composer-plugin-api}

你可以通过 [插件](plugins.md) 资源包来修改 Composer 的行为。Composer 为插件提供了一组带版本的 API。
由于 Composer 的内部变更**不一定**会改变插件 API，因此并非每次 Composer 版本升级时 API 版本都会随之提高。
例如，在 Composer `2.3.12` 版本中，`composer-plugin-api` 的版本可能仍然是 `2.2.0`。

## 运行时包 `composer-runtime-api` {#runtime-package-composer-runtime-api}

当通过 Composer 安装的应用程序运行时（无论是在 CLI 中还是通过 Web 请求），它们会引入
`vendor/autoload.php` 文件，通常是在最先执行的几行代码之一中。对 Composer 自动加载器（autoloader）的调用
被视为应用程序的「运行时」。

从 2.0 版本开始，Composer 向应用程序的运行时环境提供了 [额外的功能](../07-runtime.md)（除了注册类自动加载器之外）。

与 `composer-plugin-api` 类似，并非每个 Composer 版本都会增加新的运行时功能，
因此 `composer-runtime-api` 的版本也是独立于 Composer 版本递增的。

## Composer 包 `composer` {#composer-package-composer}

从 Composer 2.2.0 开始，提供了一个名为 `composer` 的新平台包，它代表正在执行的 Composer 的确切版本。
因此，依赖这个平台包的资源包可以依赖（或冲突于）某个具体的 Composer 版本，以覆盖
`composer-runtime-api` 版本和 `composer-plugin-api` 都没有变化的边缘情况。

由于这一选项是在 Composer 2.2.0 中引入的，建议同时添加对 `composer-plugin-api` 至少 `>=2.2.0` 的依赖，
以便为使用旧版 Composer 的用户提供更有意义的错误信息。

一般来说，始终建议依赖 `composer-plugin-api` 或 `composer-runtime-api`，
而不是通过 `composer` 平台包依赖具体的 Composer 版本。
