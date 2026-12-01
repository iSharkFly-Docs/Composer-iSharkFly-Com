---
description: "如何降低自动加载器对性能的影响"
---

# 自动加载器优化 {#autoloader-optimization}

默认情况下，Composer 自动加载器（autoloader）的运行速度相对较快。不过，由于 PSR-4 和 PSR-0
自动加载规则的设计方式，它在最终解析出一个类名之前需要检查文件系统。这会让速度慢不少，
但在开发环境中很方便，因为你新增一个类后，无需重新构建自动加载器配置，就能立即发现并使用它。

然而问题在于，在生产环境中你通常希望一切都尽可能快，因为你可以在每次部署时重新构建配置，
而且在两次部署之间不会凭空出现新的类。

因此，Composer 提供了几种优化自动加载器的策略。

> **注意：** 你 **不应** 在 **开发** 环境中启用任何这些优化，因为在添加/删除类时它们都会引发各种问题。
> 在开发环境中，这点性能提升不值得带来这些麻烦。

## 优化级别 1：生成类映射 {#optimization-level-1-class-map-generation}

### 如何启用？ {#how-to-run-it}

有以下几种方式可以启用：

- 在 composer.json 的 config 键中设置 `"optimize-autoloader": true`
- 调用 `install` 或 `update` 时加上 `-o` / `--optimize-autoloader`
- 调用 `dump-autoload` 时加上 `-o` / `--optimize`

### 它做了什么？ {#what-does-it-do}

生成类映射本质上是把 PSR-4/PSR-0 规则转换为 classmap 规则。这会让一切都快很多，
因为对于已知的类，类映射会立即返回其路径，并且 Composer 可以保证该类就在那里，因此无需检查文件系统。

在 PHP 5.6+ 上，类映射还会被缓存到 opcache 中，从而大大缩短初始化时间。只要确保启用了 opcache，
类映射就几乎可以瞬间加载，之后类的加载也会很快。

### 权衡 {#trade-offs}

这种方法并没有真正的代价。在生产环境中应当始终启用它。

唯一的问题是，它不会记录自动加载未命中的情况（即找不到某个类时），因此这些情况会回退到 PSR-4 规则，
仍然可能导致缓慢的文件系统检查。为了解决这个问题，Composer 提供了两种级别 2 的优化选项。
如果你的项目中有大量针对不存在的类所做的 class_exists 检查，可以选择启用其中之一。

## 优化级别 2/A：权威类映射 {#optimization-level-2a-authoritative-class-maps}

### 如何启用？ {#how-to-run-it-1}

有以下几种方式可以启用：

- 在 composer.json 的 config 键中设置 `"classmap-authoritative": true`
- 调用 `install` 或 `update` 时加上 `-a` / `--classmap-authoritative`
- 调用 `dump-autoload` 时加上 `-a` / `--classmap-authoritative`

### 它做了什么？ {#what-does-it-do-1}

启用此选项会自动启用级别 1 的类映射优化。

此选项表示：如果某个类在 classmap 中找不到，那么它就不存在，自动加载器不应再按照 PSR-4 规则去文件系统中查找。

### 权衡 {#trade-offs-1}

此选项让自动加载器总是能非常快地返回。但另一方面，这也意味着如果某个类出于某种原因是在运行时生成的，
它将无法被自动加载。如果你的项目或任何依赖（dependency）这样做了，你可能会在生产环境中遇到「class not found」问题。
请谨慎启用。

> 注意：此选项不能与级别 2/B 优化同时使用。你只能二选一，因为它们以不同的方式解决同一个问题。

## 优化级别 2/B：APCu 缓存 {#optimization-level-2b-apcu-cache}

### 如何启用？ {#how-to-run-it-2}

有以下几种方式可以启用：

- 在 composer.json 的 config 键中设置 `"apcu-autoloader": true`
- 调用 `install` 或 `update` 时加上 `--apcu-autoloader`
- 调用 `dump-autoload` 时加上 `--apcu`

### 它做了什么？ {#what-does-it-do-2}

此选项为类映射添加一个 APCu 缓存作为后备。不过它不会自动生成类映射，因此如果你需要，
仍然应当手动启用级别 1 优化。

无论某个类是否找到，这一结果都会被缓存到 APCu 中，以便在下一次请求时快速返回。

### 权衡 {#trade-offs-2}

此选项需要 APCu，而你的环境中不一定有它。它还会占用 APCu 内存用于自动加载，但它可以安全使用，
不会像上面的权威类映射优化那样导致类找不到。

> 注意：此选项不能与级别 2/A 优化同时使用。你只能二选一，因为它们以不同的方式解决同一个问题。
