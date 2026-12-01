---
description: "配置在哪些资源库中查找哪些资源包"
---

# 资源库优先级 {#repository-priorities}

## 规范资源库 {#canonical-repositories}

Composer 解析依赖（dependency）时，会先在最顶部的资源库（repository）中查找某个资源包（package）。
如果该资源库中没有这个资源包，就继续查找下一个资源库，直到某个资源库包含它，查找过程随即结束。

规范（canonical）资源库有以下几点好处：

- 从性能上讲，一旦在某处找到资源包就停止查找，效率更高。如果同一个资源包同时存在于
  你的多个资源库中，这样做还能避免加载重复的资源包。
- 从安全上讲，把资源库视为规范资源库更安全，因为这意味着你期望来自最重要资源库的资源包，
  永远不会改为从其他资源库加载。
  举个例子，假设你有一个非规范的私有资源库，并且依赖了你的私有资源包 `foo/bar ^2.0`。
  如果此时有人向 packagist.org 发布了 `foo/bar 2.999`，由于它的版本高于你最新发布的版本（比如 2.4.3），
  Composer 就会突然选中这个资源包，最终你可能安装了并非本意的东西。
  然而，如果私有资源库是规范资源库，那么 packagist.org 上的 2.999 版本根本不会被考虑。

不过，在某些情况下，你可能只想从某个资源库中加载特定的一部分资源包，而不是全部。
或者，你可能希望某个资源库不是规范资源库，只有当它的资源包版本高于后面定义的资源库时才优先使用它。

## 默认行为 {#default-behavior}

在 Composer 2.x 中，所有资源库默认都是规范资源库。而 Composer 1.x 会把所有资源库都视为非规范资源库。

另一个默认行为是：packagist.org 资源库总会被隐式地添加为最后一个资源库，除非你 [禁用它](../05-repositories.md#disabling-packagistorg)。

## 将资源库设为非规范资源库 {#making-repositories-non-canonical}

你可以为任意资源库添加 canonical 选项来禁用这一默认行为，
确保即使该资源库包含某个资源包，Composer 也会继续在其他资源库中查找。

```json
{
    "repositories": [
        {
            "type": "composer",
            "url": "https://example.org",
            "canonical": false
        }
    ]
}
```

## 过滤资源包 {#filtering-packages}

你还可以过滤某个资源库能够加载的资源包：既可以选择你想要的资源包，也可以排除你不想要的资源包。

例如，在下面的例子中，我们只想从这个 Composer 资源库中选取 `foo/bar` 资源包以及
`some-vendor/` 下的所有资源包。

```json
{
    "repositories": [
        {
            "type": "composer",
            "url": "https://example.org",
            "only": ["foo/bar", "some-vendor/*"]
        }
    ]
}
```

而在另一个例子中，我们从某个资源库中排除了 `toy/package`，因为我们可能不想在这个项目中加载它。

```json
{
    "repositories": [
        {
            "type": "composer",
            "url": "https://example.org",
            "exclude": ["toy/package"]
        }
    ]
}
```

`only` 和 `exclude` 都应当是由资源包名称组成的数组，其中也可以包含通配符（`*`），通配符可以匹配任意字符。
