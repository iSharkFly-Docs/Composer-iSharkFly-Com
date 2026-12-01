# 默认求解器策略 {#default-solver-policy}

求解器策略定义了依赖求解器的行为变量。它决定哪些版本被视为比其他版本更新、
哪些资源包应当优先于其他资源包，以及是否允许降级或卸载等操作。

## 优先资源包的选择 {#selection-of-preferred-packages}

下面描述了在不同用户请求下的资源包池情形，以及求解器尝试安装这些资源包的最终顺序。

这些规则按照以下描述的顺序依次应用。

### 资源库优先级 {#repository-priorities}

资源包 Repo1.Av1、Repo2.Av1

* priority(Repo1) >= priority(Repo2) => (Repo1.Av1, Repo2.Av1)
* priority(Repo1) <  priority(Repo2) => (Repo2.Av1, Repo1.Av1)

### 资源包版本 {#package-versions}

资源包：Av1、Av2、Av3

* 已安装：Av2

请求：install A

* (Av3)

### 虚拟资源包（provides） {#virtual-packages-provides}

资源包 Av1、Bv1

* Av1 provides Xv1
* Bv1 provides Xv1

请求：install X

* priority(Av1.repo) >= priority(Bv1.repo) => (Av1, Bv1)
* priority(Av1.repo) <  priority(Bv1.repo) => (Bv1, Av1)

### 资源包替换 {#package-replacements}

资源包：Av1、Bv2

* Bv2 replaces Av1

请求：install A

* priority(Av1.repo) >= priority(Bv2.repo) => (Av1, Bv2)
* priority(Av1.repo) <  priority(Bv2.repo) => (Bv2, Av1)

Bv2 的版本会被忽略，只有替换 A 的版本才有意义。
