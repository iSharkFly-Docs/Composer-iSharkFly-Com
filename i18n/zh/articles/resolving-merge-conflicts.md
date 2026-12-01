---
description: "如何妥善解决合并时的冲突"
---

# 解决合并冲突 {#resolving-merge-conflicts}

当团队在同一个 Composer 项目上协作时，迟早会遇到这样的情况：多个人在多个分支中对 `composer.json` 和
`composer.lock` 文件进行了添加、更新或删除操作。当这些分支最终合并到一起时，就会产生合并冲突。
解决这些合并冲突不像处理其他文件那样简单，尤其是 `composer.lock` 文件。

> **注意：** 为什么不能对锁文件（lock file）进行基于文本的合并，这一点可能不是一眼就能看出来的。
> 我们来设想下面这个例子，要合并两个分支：
>
> - 分支 1 添加了资源包（package）A，它依赖资源包 B。资源包 B 被锁定在版本 `1.0.0`。
> - 分支 2 添加了资源包 C，它与资源包 B 低于 `1.2.0` 的所有版本冲突。
>
> 基于文本的合并会得到资源包 A 版本 `1.0.0`、资源包 B 版本 `1.0.0` 和资源包 C 版本 `1.0.0`。
> 这是一个无效的结果，因为它没有考虑资源包 C 的冲突，而该冲突需要升级资源包 B。

## 1. 重新应用变更 {#1-reapplying-changes}

合并 Composer 文件最安全的方法是：接受其中一个分支的版本，然后应用另一个分支的变更。

举个例子，我们有两个分支：

1. 添加了资源包「A」
2. 删除了资源包「B」，并添加了资源包「C」。

合并这两个分支时，按以下方式解决冲突：

- 选择变更最多的分支，接受该分支的 `composer.json` 和 `composer.lock` 文件。
  在本例中，我们选择分支 2 的 Composer 文件。
- 重新应用另一个分支（分支 1）的变更。在本例中，我们需要再次运行
  `composer require package/A`。

## 2. 验证合并后的文件 {#2-validating-your-merged-files}

在提交之前，请确保合并得到的 `composer.json` 和 `composer.lock` 文件是有效的。
为此，请运行以下命令：

```shell
php composer.phar validate
php composer.phar install [--dry-run]
```

## 使用 git 自动解决合并冲突 {#automating-merge-conflict-resolving-with-git}

通过使用自定义的 git 合并驱动，_或许_ 可以对 git 的冲突解决做出一些改进。

一个例子是 [balbuf 的 composer git 合并驱动](https://github.com/balbuf/composer-git-merge-driver)。

### 处理简单的情况 {#handling-the-trivial-case}

在少数情况下，只有 `content-hash` 会显示为冲突，因为版本控制系统也许能干净地合并文件中其余的文本。
这通常发生在合并的两侧各自添加或更新了不同的资源包，并且它们之间没有重叠或冲突的依赖（dependency）时。
遇到这种情况，运行 `composer update --lock` 可能就足以移除冲突标记并更新锁文件的哈希值。
你也可以运行 `composer update` 的其他变体来移除冲突标记，并可能顺带更新资源包。

## 重要注意事项 {#important-considerations}

请记住，每当锁文件出现合并冲突时，其中一个分支中新资源包被锁定的确切版本信息就会丢失。
如果分支 1 中的资源包 A 的约束为 `^1.2.0`、锁定在 `1.2.0`，那么当以分支 2 为基准并重新执行
`composer require package/A:^1.2.0` 时，它可能会被更新，因为该命令会尽可能使用约束所允许的最新版本。
此时该资源包可能已经有了 1.3.0 版本，于是就会改用这个版本。

选择正确的 [版本约束](../articles/versions.md)，并在使用
[下一个重要版本运算符](versions.md#next-significant-release-operators) 时确保资源包遵循
[语义化版本](https://semver.org/)，就能保证合并分支时不会因意外更新某个依赖而造成破坏。

# 从错误解决的合并冲突中恢复 {#recovering-from-incorrectly-resolved-merge-conflicts}

如果没有按照上述步骤操作，而是直接进行了基于文本的合并，那么你的 Composer 项目可能会出现意想不到的行为，
因为 `composer.lock` 文件与 `composer.json` 文件不（完全）同步。

这时可能出现两种情况：

1. `composer.json` 文件的 `require` 或 `require-dev` 部分中有些资源包不在锁文件里，因此从未被安装

> **注意：** 从 Composer 2.5 开始，如果有资源包被 require 但不在 `composer.lock` 中，运行 `install` 时会报错

2. `composer.lock` 文件中有些资源包并不是任何被 require 的资源包的直接或间接依赖。结果就是某个资源包被安装了，尽管运行 `composer why vendor/package` 显示并没有谁需要它。

有几种方法可以修复这些问题：

## A. 从头开始 {#a-start-from-scratch}

最简单但影响也最大的办法是运行 `composer update`，从头解析出正确的状态。

这样做的缺点是，之前锁定的资源包版本现在都会被更新，因为之前的资源包版本信息已经丢失。如果你的所有依赖都遵循 [语义化版本](https://semver.org/)，并且你的 [版本约束](../articles/versions.md) 使用的是 [下一个重要版本运算符](versions.md#next-significant-release-operators)，这应该不成问题；否则你可能会在不经意间破坏你的应用。

## B. 从 git 历史中重建 {#b-reconstruct-from-the-git-history}

这个办法在很多情况下可能不太可行，但值得一提：

或许可以通过回溯 git 历史，找到最近一个有效的 `composer.lock` 文件，然后在此基础上重新 require 新的依赖，从而重建正确的资源包状态。

## C. 手动解决问题 {#c-resolve-issues-manually}

还有一种办法，可以在不翻查 git 历史、也不从头开始的情况下，修复 `composer.json` 与 `composer.lock` 文件之间的不一致。为此，我们需要分别解决问题 1 和问题 2。

### 1. 检测并修复缺失的必需资源包 {#1-detecting-and-fixing-missing-required-packages}

要检测被 require 但未安装的资源包，只需运行：

```shell
php composer.phar validate
```

如果存在被 require 但未安装的资源包，你应该会得到类似这样的输出：

```shell
./composer.json is valid but your composer.lock has some errors
# Lock file errors
- Required package "vendor/package-name" is not present in the lock file.
This usually happens when composer files are incorrectly merged or the composer.json file is manually edited.
Read more about correctly resolving merge conflicts https://getcomposer.org/doc/articles/resolving-merge-conflicts.md
and prefer using the "require" command over editing the composer.json file directly https://getcomposer.org/doc/03-cli.md#require-r
```

要从中恢复，只需对这里列出的每个资源包运行 `composer update vendor/package-name`。对列出的每个资源包都执行之后，再次运行 `composer validate` 应该就不会再有锁文件错误：

```shell
./composer.json is valid
```

### 2. 检测并修复多余的资源包 {#2-detecting-and-fixing-superfluous-packages}

要检测并修复那些被锁定但并非直接/间接依赖的资源包，可以运行以下命令：

```shell
php composer.phar remove --unused
```

如果没有被锁定却不属于依赖的资源包，该命令会输出：

```shell
No unused packages to remove
```

如果有需要清理的资源包，输出如下：

```shell
vendor/package-name is not required in your composer.json and has not been removed
./composer.json has been updated
Running composer update vendor/package-name
Loading composer repositories with package information
Updating dependencies
Lock file operations: 0 installs, 0 updates, 1 removal
  - Removing vendor/package-name (1.0)
Writing lock file
Installing dependencies from lock file (including require-dev)
Nothing to install, update or remove
```
