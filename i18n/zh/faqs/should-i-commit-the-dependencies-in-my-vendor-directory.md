# 我应该把 vendor 目录中的依赖包提交到版本库吗？ {#should-i-commit-the-dependencies-in-my-vendor-directory}

通常的建议是**不要**。vendor 目录（或任何安装依赖包的目录）应该添加到
`.gitignore`/`svn:ignore` 等文件中。

最佳实践是让所有开发人员都使用 Composer 来安装依赖包。同样，构建服务器、CI、
部署工具等也应该进行调整，把运行 Composer 作为项目初始化的一部分。

虽然在某些环境中把它提交到版本库很有诱惑力，但这会带来以下几个问题：

- 更新代码时，VCS 版本库的体积和 diff 会很大。
- 在你自己的 VCS 中重复保存所有依赖包的历史记录。
- 把通过 git 安装的依赖包添加到 git 版本库中，它们会显示为子模块（submodule）。
  这会带来问题，因为它们并不是真正的子模块，你会遇到各种麻烦。

如果你确实认为必须这样做，有以下几个选择：

1. 只安装打过标签（tag）的发布版本（不使用 dev 版本），这样只会得到 zip 压缩包形式的安装，
   从而避免 git“子模块”带来的问题。
2. 使用 --prefer-dist，或者在你的 [config](../04-schema.md#config-root-only)
   中把 `preferred-install` 设置为 `dist`。
3. 安装完成后删除每个依赖包的 `.git` 目录，然后就可以把它们添加到你的 git 版本库中。
   在 ZSH 中可以用 `rm -rf vendor/**/.git`，在 Bash 中可以用
   `find vendor/ -type d -name ".git" -exec rm -rf {} \;` 来完成。
   但这意味着在运行 `composer update` 之前，你必须先从磁盘上删除这些依赖包。
4. 添加一条 .gitignore 规则（`/vendor/**/.git`），忽略 vendor 下所有的 `.git` 目录。
   这种方法不要求你在运行 `composer update` 之前从磁盘上删除依赖包。
