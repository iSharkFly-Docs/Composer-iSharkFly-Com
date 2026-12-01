# 配置 {#config}

本章将介绍 `composer.json` [架构（schema）](04-schema.md)中的 `config` 配置段。

## process-timeout {#process-timeout}

进程执行的超时时间（以秒为单位），默认值为 300（5 分钟）。
像 `git clone` 这类进程在 Composer 认定其已经失效之前可以运行的时长。
如果你的网速较慢或者供应商（vendor）资源包很大，可能需要调高此配置项的值。

示例：

```json
{
    "config": {
        "process-timeout": 900
    }
}
```

### 为单个脚本命令禁用超时 {#disabling-timeouts-for-an-individual-script-command}

要为 `scripts` 下的自定义命令禁用进程超时，可以使用一个静态辅助方法：

```json
{
    "scripts": {
        "test": [
            "Composer\\Config::disableProcessTimeout",
            "phpunit"
        ]
    }
}
```

## allow-plugins {#allow-plugins}

默认值为 `{}`，即不允许加载任何插件（plugin）。

从 Composer 2.2.0 开始，`allow-plugins` 配置项增加了一层安全保护，
让你可以限制哪些 Composer 插件能够在 Composer 运行期间执行代码。

当一个尚未列在此配置项中的新插件首次被激活时，Composer 会输出一条警告。
如果你以交互方式运行 Composer，它会提示你决定是否执行该插件。

使用此设置，只允许你信任的资源包（package）执行代码。将其设置为一个以资源包名称模式为键的对象。
值为 **true** 表示允许，值为 **false** 表示不允许，同时不再显示后续的警告和提示。

```json
{
    "config": {
        "allow-plugins": {
            "third-party/required-plugin": true,
            "my-organization/*": true,
            "unnecessary/plugin": false
        }
    }
}
```

也可以将该配置项本身设置为 `false` 以禁止所有插件，或设置为 `true` 以允许所有插件运行（**不推荐**）。例如：

```json
{
    "config": {
        "allow-plugins": false
    }
}
```

## use-include-path {#use-include-path}

默认值为 `false`。如果设置为 `true`，Composer 的自动加载器（autoloader）还会在 PHP 的
include path 中查找类。

## preferred-install {#preferred-install}

默认值为 `dist`，可选值为 `source`、`dist` 或 `auto`。此配置项
用于设置 Composer 首选的安装方式。还可以设置为一个以资源包名称模式为键的对象，
以便更细粒度地设置安装偏好。

```json
{
    "config": {
        "preferred-install": {
            "my-organization/stable-package": "dist",
            "my-organization/*": "source",
            "partner-organization/*": "auto",
            "*": "dist"
        }
    }
}
```

- `source` 表示如果资源包存在 `source`，Composer 将从中安装资源包。
  这通常是 git clone，或者该资源包所用版本控制系统的等效检出操作。
  如果你想修复某个项目的 bug，并希望直接得到依赖包的本地 git 克隆，这会很有用。
- `auto` 是旧的行为：对于开发版本，Composer 自动使用 `source`，
  其他情况则使用 `dist`。
- `dist`（从 Composer 2.1 开始为默认值）表示 Composer 尽可能从 `dist` 安装。
  这通常是下载一个 zip 文件，比克隆整个资源库（repository）要快。

> **注意：** 顺序很重要。更具体的模式应该放在
> 更宽松的模式之前。在全局和资源包配置中混合使用字符串写法
> 和键/值对写法时，字符串写法
> 会被转换为 `*` 资源包模式。

> **提示：** 如果你希望某些资源包以源码方式检出，以便在本地修改，
> 但只在你自己的机器上（而不是在 CI 中），建议在全局配置
> `preferred-install`，而不是将其提交到项目中。
> 例如：
>
> ```
> composer config --global preferred-install.my-vendor/* source
> ```
>
> 这样 CI 默认仍然从 `dist` 安装，而你的开发机器
> 总是从源码拉取这些资源包。这避免了依赖源码安装失败后回退到 dist，
> 也避免了 CI 先尝试克隆，从而让输出更简洁、CI 更快。

## source-fallback {#source-fallback}

> **已弃用：** 此配置项已弃用，并将在 Composer 2.11 中移除。
> 除非绝对必要，否则不要设置它。它只是一个临时的可选项，
> 因为出于安全原因我们正在禁用 dist → source 回退（悄悄地从 dist
> 切换到可信度较低或被篡改的源码检出会带来安全隐患）。如果你有重新启用
> dist → source 回退的正当理由，并且不希望我们在 2.11 中移除它，请
> 在 https://github.com/composer/composer/issues 提交 issue 告诉我们。

默认值为 `false`。设置为 `true` 时，**dist** 安装失败后将回退到
**source** 检出。此配置项只控制 dist → source 方向；
源码检出失败后回退到 dist 构件，
无论此设置如何都始终允许。

```json
{
    "config": {
        "source-fallback": true
    }
}
```

> **注意：** 在此配置项为默认值（`false`）时，如果 dist 下载
> 失败，Composer 会立即抛出错误，而不会尝试源码检出。
> 请确保你的首选安装方式（`preferred-install`）
> 配置正确。

## policy {#policy}

统一的依赖策略配置。控制 Composer 如何处理存在安全公告、被标记为恶意软件、
已废弃的依赖包，以及自定义依赖策略。可以通过 `composer audit` 生成审计报告；
拦截则会阻止在 `composer update`、`require` 或 `remove` 期间安装不安全或被标记的资源包版本。
[malware](#block-scope) 策略和[自定义依赖策略](#block-scope-1)还可以通过其 `block-scope`
设置在 `composer install` 期间进行拦截。

设置为 `false` 可禁用所有依赖策略的执行：

```json
{
    "config": {
        "policy": false
    }
}
```

这也会禁用审计：在 `install`/`update` 期间不会进行任何检查，而 `composer audit`
只会输出一条依赖策略已禁用的警告，并以零退出码退出。
将 [`COMPOSER_POLICY`](03-cli.md#composer_policy) 环境变量设置为 `0` 效果相同。

> **正在从 `config.audit` 迁移？** 请参阅
> [`config.audit` 与 `config.policy` 如何相互作用](#how-configaudit-interacts-with-configpolicy)，
> 了解在迁移期间旧的配置键如何仍作为回退被采用。

### advisories {#advisories}

受安全公告影响的资源包的配置。

#### block {#block}

默认值为 `true`。设置为 `true` 时，存在有效安全公告的资源包版本会被拦截，
在 `update`/`require`/`remove` 期间无法安装，除非该公告或资源包被忽略。

```json
{
    "config": {
        "policy": {
            "advisories": {
                "block": false
            }
        }
    }
}
```

安全公告是按版本号匹配的，因此来自 `dev-main` 这类分支名的 `dev-*` 版本永远不会被
拦截，即使是通过 `dev-main as 1.0.0` 这样的内联别名（alias）引入也一样。数字形式的分支名（会被转换为
`3.3.x-dev` 这样带编号的开发版本）以及数字形式的分支别名则会正常匹配。例如，如果 `dev-main` 的分支别名
是 `3.3.x-dev`，那么影响 `<3.5` 的公告会拦截对 `^3.3` 的引入，但显式引入 `dev-main`
仍然可行。不过审计仍然会报告它，因为已安装的代码通过其分支别名
与该公告匹配。

对于公告作者而言，这意味着公告无法直接以 `dev-*` 版本指向某个命名分支，即使
受影响版本列为 `*` 也不行。要覆盖这样的分支，受影响版本必须包含其分支别名，例如
上面的 `3.3.x-dev`。

#### audit {#audit}

默认值为 `fail`。`composer audit` 如何处理存在安全公告的资源包。

- `ignore` — 不检查也不报告安全公告
- `report` — 报告安全公告，但不会导致非零退出码
- `fail` — 安全公告会导致 `composer audit` 以非零退出码退出

```json
{
    "config": {
        "policy": {
            "advisories": {
                "audit": "report"
            }
        }
    }
}
```

将 `policy.advisories` 或整个 `policy` 配置设置为 `false` 等同于 `ignore`。

#### ignore-id {#ignore-id}

要忽略的安全公告 ID 列表（CVE、GHSA、PKSA 等）。每个条目可以选择性地包含原因
以及作用范围（`on-block`/`on-audit`），以限制忽略生效的场合。

##### 简单列表： {#simple-list}

```json
{
    "config": {
        "policy": {
            "advisories": {
                "ignore-id": ["CVE-1234", "GHSA-xx"]
            }
        }
    }
}
```

##### 附带原因： {#with-reasons}

```json
{
    "config": {
        "policy": {
            "advisories": {
                "ignore-id": {
                    "CVE-1234": "Not affected.",
                    "GHSA-xx": "Patch applied."
                }
            }
        }
    }
}
```

##### 限定作用范围： {#with-scoping}

`on-block: false` 表示该公告不再拦截更新，但仍会在审计中报告。
`on-audit: false` 表示该公告仍然拦截更新，但不再在审计中报告。

```json
{
    "config": {
        "policy": {
            "advisories": {
                "ignore-id": {
                    "CVE-1234": {"on-block": false, "reason": "Patch applied, still want blocking."},
                    "GHSA-xx":  {"on-audit": false, "reason": "False positive, still report."}
                }
            }
        }
    }
}
```

#### ignore {#ignore}

在处理安全公告时要忽略的资源包名称列表。支持通配符和可选的
版本约束（version constraint）。所有支持的语法形式请参阅 [ignore 格式](#ignore-format)。

#### ignore-severity {#ignore-severity}

要忽略的安全公告严重级别列表：`low`、`medium`、`high`、`critical`。

##### 简单列表： {#simple-list-1}

```json
{
    "config": {
        "policy": {
            "advisories": {
                "ignore-severity": ["low", "medium"]
            }
        }
    }
}
```

##### 限定作用范围： {#with-scoping-1}

```json
{
    "config": {
        "policy": {
            "advisories": {
                "ignore-severity": {
                    "low":    {"on-block": false},
                    "medium": {"on-audit": false, "reason": "Handled via WAF"}
                }
            }
        }
    }
}
```

### abandoned {#abandoned}

已废弃资源包的配置。

#### block {#block-1}

默认值为 `false`。设置为 `true` 时，在 `update`/`require`/`remove` 期间
无法安装已废弃的资源包。

```json
{
    "config": {
        "policy": {
            "abandoned": {
                "block": true
            }
        }
    }
}
```

#### audit {#audit-1}

默认值为 `fail`。`composer audit` 如何处理已废弃的资源包。

- `ignore` — 不报告已废弃的资源包
- `report` — 报告已废弃的资源包，但不会导致非零退出码
- `fail` — 已废弃的资源包会导致 `composer audit` 以非零退出码退出

```json
{
    "config": {
        "policy": {
            "abandoned": {
                "audit": "report"
            }
        }
    }
}
```

可以通过 [`COMPOSER_AUDIT_ABANDONED`](03-cli.md#composer_audit_abandoned)
环境变量或 [`--abandoned`](03-cli.md#audit) 命令行选项覆盖。

#### ignore {#ignore-1}

在废弃检查中要忽略的资源包名称（或模式）列表，无论其是否处于
废弃状态。所有支持的语法形式请参阅 [ignore 格式](#ignore-format)。

```json
{
    "config": {
        "policy": {
            "abandoned": {
                "ignore": {
                    "acme/*": "Scheduled for replacement next quarter.",
                    "vendor/legacy": {"on-block": false, "reason": "Allow in updates but still report."}
                }
            }
        }
    }
}
```

### malware {#malware}

被标记为包含恶意软件的资源包版本的配置。

#### block {#block-2}

默认值为 `true`。设置为 `true` 时，被标记为恶意软件的资源包版本会被拦截。

#### block-scope {#block-scope}

默认值为 `all`。控制哪些命令会触发拦截：

- `all` — 在 `update`/`require`/`remove` 和 `install` 期间都进行拦截
- `update` — 仅在 `update`/`require`/`remove` 期间拦截
- `install` — 仅在 `install` 期间拦截

```json
{
    "config": {
        "policy": {
            "malware": {
                "block-scope": "update"
            }
        }
    }
}
```

#### audit {#audit-2}

默认值为 `fail`。可选值与 [advisories.audit](#audit) 相同。

#### ignore {#ignore-2}

要从恶意软件检查中排除的资源包名称。所有支持的语法形式请参阅 [ignore 格式](#ignore-format)。

#### ignore-source {#ignore-source}

要从恶意软件检查中排除的来源名称列表。

```json
{
    "config": {
        "policy": {
            "malware": {
                "ignore-source": ["aikido"]
            }
        }
    }
}
```

### cooldown {#cooldown}

在一段可配置的时间内暂缓采用新发布的资源包版本，以降低遭受供应链攻击的风险。
在新版本可被安装之前引入一段等待期，可以降低引入发布后不久即遭篡改的版本的风险——
许多恶意版本会在发布后的几小时或几天内被发现并移除。

冷却策略在 `composer update`/`require` 解析依赖时生效。`composer require`、
`init` 和 `create-project` 在选择版本约束或项目版本时也会跳过被暂缓的版本，
以确保它们写入的约束能够被解析。`composer outdated` 和
`composer show --latest` 会报告策略允许安装的最新版本，并标记出仍处于冷却期的
更新版本。

冷却期从资源包资源库报告的发布时间
（`published-time`，Packagist.org 会提供）开始计算，因为资源包作者无法影响它。在配置了冷却期时，
Composer 资源库必须为 Composer 考虑的每个版本提供该字段，否则命令会报错，并指出缺少该字段的资源包。
对于无法提供该字段的资源库，可以将其 [`require-published-time`](05-repositories.md#require-published-time) 设置为 `false`，
以回退到每个资源包 `composer.json` 中的 `time` 字段。来自
VCS、path 或 artifact 资源库的资源包总是使用这种回退方式，Composer 在暂缓此类版本时会予以说明。

#### period {#period}

一个形如 `"<number> <unit>"` 的时长字符串，其中单位为 `second`、`minute`、
`hour`、`day` 或 `week` 之一（小写，单数或复数均可——例如 `"7 days"`、`"24 hours"`、`"30 minutes"`、
`"1 week"`）；也可以是表示秒数的整数，或者 `null` 表示禁用。像
`"tomorrow"` 或 `"next week"` 这样的相对表述会被拒绝。默认值为 `null`（无冷却期）。只有设置了时长后，
该策略才会生效。

```json
{
    "config": {
        "policy": {
            "cooldown": {
                "period": "7 days"
            }
        }
    }
}
```

以下内容永远不会被冷却策略暂缓：

- **开发版本**（例如 `dev-main`）——它们代表的是可变的分支状态
- **未被更新的已锁定资源包**——部分更新（`composer update vendor/pkg`、
  `composer require`）会保留其他所有资源包的锁定版本。完整的 `composer update`
  会重新评估所有版本，因此仍处于冷却期内的锁定版本会被替换为
  更旧的发布版本；如果没有其他版本满足要求，则更新失败
- **平台包（platform package）**——PHP、扩展以及其他平台要求
- **没有任何发布日期的资源包**——例如在
  [`package` 资源库](05-repositories.md#package-1)中内联定义且没有 `time` 字段的版本，或者
  `composer.json` 中没有该字段的 path 资源库。Composer 无法判断这类版本的发布时长，因此会放行，
  而不是永远拦截它。省略 `published-time` 的 Composer 资源库则会报错，
  见上文

#### block {#block-3}

默认值为 `true`。设置为 `true` 时，在 `update`/`require` 期间无法安装仍处于冷却期内的版本。
设置为 `false` 则完全跳过冷却期拦截。

#### ignore {#ignore-3}

列在 `ignore` 下的资源包会绕过冷却策略。它使用与其他策略相同的
[ignore 格式](#ignore-format)，因此每个条目都可以附带原因和
可选的版本约束，资源包名称也支持通配符（例如 `vendor/*`）。

```json
{
    "config": {
        "policy": {
            "cooldown": {
                "period": "7 days",
                "ignore": {
                    "mycompany/*": "We trust the code in our own packages",
                    "symfony/security-bundle": "Security fixes need to be applied immediately"
                }
            }
        }
    }
}
```

#### 绕过冷却期 {#bypassing-the-cooldown}

要在单次运行中绕过冷却期，可以向 `update`、`require`、`remove`
或 `create-project` 传入 `--no-cooldown`。与 `--no-blocking` 不同，其他策略仍然生效。

#### 环境变量 {#environment-variables}

`COMPOSER_POLICY_COOLDOWN_PERIOD` 会覆盖配置的 `period`（`composer.json` 中的 `ignore` 规则
仍然有效），`COMPOSER_POLICY_COOLDOWN_BLOCK` 会覆盖 `block`。
当 `cooldown` 设置为 `false` 时，非零的 `COMPOSER_POLICY_COOLDOWN_PERIOD` 也会启用冷却策略，
但当整个 `policy` 配置设置为 `false` 时它会被忽略：

```bash
# 临时禁用冷却策略
COMPOSER_POLICY_COOLDOWN_PERIOD=0 composer update

# 设置特定的时长
COMPOSER_POLICY_COOLDOWN_PERIOD="24 hours" composer update
```

### ignore-unreachable {#ignore-unreachable}

默认值为 `["update", "install"]`。当操作列在此处时，无法访问或
返回非 200 响应的资源库和带有 URL 来源的策略会被静默忽略，而不会导致错误。适用于并非所有资源包
资源库都可访问的环境。

设置为 `true` 则在所有操作中忽略无法访问的资源库和自定义依赖策略来源，设置为 `false` 则在任何操作中都不忽略。
可选值为：`audit`、`install` 和 `update`。

```json
{
    "config": {
        "policy": {
            "ignore-unreachable": ["install", "update", "audit"]
        }
    }
}
```

### 自定义依赖策略 {#custom-dependency-policies}

除了内置的 `advisories`、`malware` 和 `abandoned` 依赖策略之外，你还可以
定义具名的自定义依赖策略。自定义依赖策略需要有自己的一组资源包
版本，由一个或多个来源提供（由资源包资源库公布，或在此处显式设置）。

```json
{
    "config": {
        "policy": {
            "my-policy": {
                "block": true,
                "audit": "fail",
                "sources": [
                    {"type": "url", "url": "https://example.org/my-bad-packages-list.json"}
                ],
                "ignore": {
                    "vendor/package": "Assessed and accepted."
                }
            }
        }
    }
}
```

来源 URL 必须使用 `https://`。`http://` 和其他协议在
架构校验时（`composer validate`）和加载配置时都会被拒绝。

`url` 来源的查询方式与资源库的 [`api-url`](05-repositories.md#filter) 相同：
Composer 发送一个 POST 请求，其中包含相关资源包的 PURL 和自定义依赖策略名称，
并期望返回匹配的过滤条目。由于每次请求的请求体都不同，客户端不会缓存该请求。
实现者应当注意，可能会提交大量的资源包名称（几百个是很正常的）。提交的 PURL
是在依赖解析*之前*收集到的全部候选资源包名称，因此只按名称标识资源包（尚无版本
约束），而且并非每个提交的资源包之后都一定会被解析器选中。

该端点接收如下形式的 JSON 请求体：

```json
{
    "packages": ["pkg://composer/vendor/package", "pkg://composer/other/package"],
    "lists": ["my-policy"]
}
```

该请求体沿用了 Composer 资源库 [`api-url`](05-repositories.md#filter) 的传输格式。
在那里，单个端点可以提供多个具名的过滤列表（例如 `malware` 和
`typosquatting`），因此 `lists` 是一个数组，指明 Composer 需要其中哪些列表，而响应是一个
以列表名为键的 `filter` 对象。自定义依赖策略没有这种多路复用：它的 `url`
来源只为这一个策略服务。因此 Composer 总是把策略名称作为 `lists` 的
唯一元素发送（所以这里的数组恰好只有一个值），端点应当把
收到的任何列表名都视为指向该策略。

该端点必须返回如下形式的 JSON：

```json
{
    "filter": [
        {
            "package": "vendor/package",
            "constraint": ">=1.0.0,<1.2.0",
            "url": "https://example.org/filters/123",
            "reason": "Assessed and rejected.",
            "id": "PKFE-xxxx-xxxx-xxxx"
        }
    ]
}
```

由于 `url` 来源只为这一个策略服务，响应中去掉了资源库 `api-url` 所用的按列表分键
（在那里 `filter` 是一个将每个请求的列表名映射到其条目的对象）。这里的 `filter` 则是一个扁平数组，
其中所有条目都属于该策略。每个条目的
`package` 和 `constraint` 字段是必需的；`url`、`reason` 和 `id` 是可选的。
如果条目中的资源包与请求中的资源包都不匹配，则该条目会被忽略。

自定义依赖策略名称不得与保留名称 `advisories`、`malware` 或
`abandoned` 冲突，也不得以 `ignore` 开头（在这一层级唯一允许的以 `ignore` 开头的键
是文档中说明的 `ignore-unreachable` 设置）。

以下名称为将来的内置依赖策略保留，不能用作自定义
依赖策略名称：`package`、`packages`、`license`、`licence`、`licenses`、`licences`、`support`、
`maintenance`、`security`、`minimum-release-age`。Composer 会在
架构校验时（`composer validate`）和加载配置时拒绝任何冲突的键。

#### block-scope {#block-scope-1}

默认值为 `update`。控制哪些命令会触发此自定义策略的拦截：

- `all` — 在 `update`/`require`/`remove` 和 `install` 期间都进行拦截
- `update` — 仅在 `update`/`require`/`remove` 期间拦截
- `install` — 仅在 `install` 期间拦截

与 [`malware`](#malware) 策略（默认值为 `all`）不同，自定义依赖策略
默认值为 `update`，因此只有当你选择将
`block-scope` 设置为 `install` 或 `all` 时，它们才会在 `composer install` 期间进行拦截。这适用于在
只运行 `composer install` 的环境（例如 CI 或部署）中强制执行策略。

```json
{
    "config": {
        "policy": {
            "my-policy": {
                "block-scope": "all"
            }
        }
    }
}
```

### ignore 格式 {#ignore-format}

每个依赖策略上的 `ignore` 键都接受资源包名称模式，并可附带版本约束
和按规则限定的作用范围。所有格式都可以在同一个映射中混合使用。

##### 简单列表（忽略所有版本）： {#simple-list-ignore-all-versions}

```json
{
    "config": {
        "policy": {
            "<policy>": {
                "ignore": ["vendor/package", "acme/*"]
            }
        }
    }
}
```

##### 附带原因： {#with-reason}

```json
{
    "config": {
        "policy": {
            "<policy>": {
                "ignore": {
                    "vendor/package": "Assessed, no risk."
                }
            }
        }
    }
}
```

##### 附带版本约束： {#with-version-constraint}

```json
{
    "config": {
        "policy": {
            "<policy>": {
                "ignore": {
                    "vendor/package": {"constraint": "^2.0", "reason": "Only v2 is affected."}
                }
            }
        }
    }
}
```

##### 限定作用范围： {#with-scoping-2}

`on-block: false` 表示仅在审计中忽略（由于禁用了拦截时的忽略，该资源包在更新期间仍会被拦截）。
`on-audit: false` 表示仅在拦截时忽略（该资源包仍会在审计中报告）。

```json
{
    "config": {
        "policy": {
            "<policy>": {
                "ignore": {
                    "vendor/package": {"on-audit": false, "reason": "Workaround applied; keep reporting."}
                }
            }
        }
    }
}
```

##### 同一资源包的多条规则： {#multiple-rules-for-the-same-package}

```json
{
    "config": {
        "policy": {
            "<policy>": {
                "ignore": {
                    "vendor/package": [
                        {"constraint": "^1.0", "on-audit": false},
                        {"constraint": "^2.0", "reason": "v2 is patched."}
                    ]
                }
            }
        }
    }
}
```

## audit {#audit-3}

> **已弃用。** 请改用 [`config.policy`](#policy)。所有 `config.audit` 键仍然
> 出于向后兼容而受到支持，但将在未来的某个主版本中移除。

安全审计和版本拦截的配置项。可以通过 `composer audit` 生成审计报告，
并且在 update 或 require 命令结束时会自动输出简短格式的报告。版本拦截
会在解析依赖之前，根据配置剔除被认定为不安全或已废弃的资源包版本，
确保它们无法被安装。

### `config.audit` 与 `config.policy` 如何相互作用 {#how-configaudit-interacts-with-configpolicy}

只有在相应的 [`config.policy`](#policy) 部分**不存在**时，才会将旧的 `config.audit` 键
作为回退读取。这种回退对每个内置依赖策略而言是全有或全无的：

- 如果设置了 [`config.policy.advisories`](#advisories)（任何值，包括 `false`），
  所有与安全公告相关的 `audit.*` 键（[`audit.block-insecure`](#block-insecure)、[`audit.ignore`](#ignore-3)、
  [`audit.ignore-severity`](#ignore-severity-1)）都会被**完全忽略**——只读取
  [`policy.advisories.block`](#block)、[`policy.advisories.ignore`](#ignore) 和
  [`policy.advisories.ignore-severity`](#ignore-severity)。不支持混合使用，
  例如设置了 `policy.advisories.block`，却期望 `audit.ignore-severity` 仍然
  生效。请将所有与安全公告相关的设置一起迁移。
- 如果设置了 [`config.policy.abandoned`](#abandoned)（任何值，包括 `false`），
  所有与废弃相关的 `audit.*` 键（[`audit.block-abandoned`](#block-abandoned)、[`audit.abandoned`](#abandoned-1)、
  [`audit.ignore-abandoned`](#ignore-abandoned)）都会被**完全忽略**——只读取
  [`policy.abandoned.block`](#block-1)、[`policy.abandoned.audit`](#audit-1) 和
  [`policy.abandoned.ignore`](#ignore-1)。
- 两个内置依赖策略彼此独立：可以配置 `policy.advisories`，同时将
  废弃相关的设置保留在 `audit.*` 下，反之亦然。
- 设置 [`policy.ignore-unreachable`](#ignore-unreachable) 会取代旧的
  [`audit.ignore-unreachable`](#ignore-unreachable-1) 键。

### ignore {#ignore-4}

> **已弃用。** 对于安全公告 ID（CVE、GHSA、PKSA），请改用 [`config.policy.advisories.ignore-id`](#ignore-id)；
> 对于资源包名称，请改用 [`config.policy.advisories.ignore`](#ignore)。
> 注意：新格式使用 `on-block`/`on-audit` 布尔值，而不是 `"apply": "audit|block|all"`。

在审计报告和/或版本拦截中被忽略的安全公告 ID、远程 ID、CVE ID 或资源包名称（不推荐）列表。

#### 附带原因的简单格式： {#simple-format-with-reasons}

```json
{
    "config": {
        "audit": {
            "ignore": {
                "CVE-1234": "The affected component is not in use.",
                "GHSA-xx": "The security fix was applied as a patch.",
                "PKSA-yy": "Due to mitigations in place the update can be delayed."
            }
        }
    }
}
```

#### 不附带原因的简单格式： {#simple-format-without-reasons}

```json
{
    "config": {
        "audit": {
            "ignore": ["CVE-1234", "GHSA-xx", "PKSA-yy"]
        }
    }
}
```

#### 带有 apply 作用范围的详细格式： {#detailed-format-with-apply-scope}

详细格式允许你控制忽略是仅适用于审计报告、仅适用于版本拦截，还是两者都适用。`apply` 字段接受：
- `audit` - 仅在审计报告中忽略（公告不会出现在审计报告中，但资源包在更新期间仍会被拦截）
- `block` - 仅在版本拦截中忽略（资源包可以在更新期间使用，但公告仍会出现在审计报告中）
- `all` - 在审计报告和版本拦截中都忽略（默认行为）

```json
{
    "config": {
        "audit": {
            "ignore": {
                "CVE-1234": {
                    "apply": "audit",
                    "reason": "Not applicable to us, so don't report, but still want to make sure we don't use this version in updates."
                },
                "GHSA-xx": {
                    "apply": "block",
                    "reason": "Workaround applied, can only fix next week, allow during updates but still report in audits"
                },
                "PKSA-yy": {
                    "apply": "all",
                    "reason": "False report, Ignore completely in all contexts"
                }
            }
        }
    }
}
```

所有格式都可以在同一配置中混合使用。

### abandoned {#abandoned-1}

> **已弃用。** 请改用 [`config.policy.abandoned.audit`](#audit-1)。

从 Composer 2.7 开始默认值为 `fail`（在添加此配置项的 Composer 2.6 中默认值为 `report`）。定义审计报告是否以及如何报告已废弃的资源包。可选值有三个：

- `ignore` 表示审计报告完全不考虑已废弃的资源包。
- `report` 表示已废弃的资源包会作为错误报告，但不会导致 composer audit 命令返回非零退出码。
- `fail` 表示已废弃的资源包会导致 audit 命令失败，并返回非零退出码。

注意，这只适用于审计报告，此设置不影响对不安全
资源包版本的拦截。要配置对已废弃资源包的拦截，请参阅 [`block-abandoned`](#block-abandoned)
配置项。

```json
{
    "config": {
        "audit": {
            "abandoned": "report"
        }
    }
}
```

从 Composer 2.7 开始，可以通过 [`COMPOSER_AUDIT_ABANDONED`](03-cli.md#composer_audit_abandoned) 环境变量覆盖此配置项。

从 Composer 2.8 开始，可以通过
[`--abandoned`](03-cli.md#audit) 命令行选项覆盖此配置项，它会同时覆盖
配置值和环境变量。

### ignore-abandoned {#ignore-abandoned}

> **已弃用。** 请改用 [`config.policy.abandoned.ignore`](#ignore-1)。
> 注意：新格式使用 `on-block`/`on-audit` 布尔值，而不是 `"apply": "audit|block|all"`。

在审计报告和/或版本拦截中被忽略的已废弃资源包名称列表。允许你选择那些尽管已废弃
但仍想继续使用的资源包。

#### 附带原因的简单格式： {#simple-format-with-reasons-1}

```json
{
    "config": {
        "audit": {
            "ignore-abandoned": {
                "acme/*": "Work scheduled for removal next month.",
                "acme/package": "Transitive dependency but unreachable and not in active use within our project context."
            }
        }
    }
}
```

#### 不附带原因的简单格式： {#simple-format-without-reasons-1}

```json
{
    "config": {
        "audit": {
            "ignore-abandoned": ["acme/*", "acme/package"]
        }
    }
}
```

#### 带有 apply 作用范围的详细格式： {#detailed-format-with-apply-scope-1}

详细格式允许你控制忽略是仅适用于审计报告、仅适用于版本拦截，还是两者都适用。`apply` 字段接受：
- `audit` - 仅在审计报告中忽略（资源包不会出现在审计报告中，但如果启用了 [`block-abandoned`](#block-abandoned)，在更新期间仍会被拦截）
- `block` - 仅在版本拦截中忽略（即使启用了 [`block-abandoned`](#block-abandoned)，资源包也可以在更新期间使用，但仍会出现在审计报告中）
- `all` - 在审计报告和版本拦截中都忽略（默认行为）

```json
{
    "config": {
        "audit": {
            "ignore-abandoned": {
                "acme/package": {
                    "apply": "block",
                    "reason": "Allow during updates but still report as abandoned"
                },
                "vendor/*": {
                    "apply": "all",
                    "reason": "We maintain these packages internally"
                }
            }
        }
    }
}
```

所有格式都可以在同一配置中混合使用。

### ignore-severity {#ignore-severity-1}

> **已弃用。** 请改用 [`config.policy.advisories.ignore-severity`](#ignore-severity)。
> 注意：新格式使用 `on-block`/`on-audit` 布尔值，而不是 `"apply": "audit|block|all"`。

默认值为 `[]`。在审计报告和/或版本拦截中被忽略的严重级别列表。

#### 简单格式： {#simple-format}

```json
{
    "config": {
        "audit": {
            "ignore-severity": ["low", "medium"]
        }
    }
}
```

#### 带有 apply 作用范围的详细格式： {#detailed-format-with-apply-scope-2}

详细格式允许你控制忽略是仅适用于审计报告、仅适用于版本拦截，还是两者都适用。`apply` 字段接受：
- `audit` - 仅在审计报告中忽略（该严重级别的公告不会出现在审计报告中，但资源包在更新期间仍会被拦截）
- `block` - 仅在版本拦截中忽略（资源包可以在更新期间使用，但该严重级别的公告仍会出现在审计报告中）
- `all` - 在审计和拦截中都忽略（默认行为）

```json
{
    "config": {
        "audit": {
            "ignore-severity": {
                "low": {
                    "apply": "all"
                },
                "medium": {
                    "apply": "block"
                }
            }
        }
    }
}
```

所有格式都可以在同一配置中混合使用。

### ignore-unreachable {#ignore-unreachable-1}

> **已弃用。** 请改用 [`config.policy.ignore-unreachable`](#ignore-unreachable)。

默认值为 `false`。在执行 `composer audit` 时是否忽略无法访问的资源库。如果你运行该命令的
环境无法访问所有资源库，这会很有帮助。此设置不适用于版本拦截，也不适用于在
`composer audit` 命令之外的其他地方生成的审计报告。

```json
{
    "config": {
        "audit": {
            "ignore-unreachable": true
        }
    }
}
```

### block-insecure {#block-insecure}

> **已弃用。** 请改用 [`config.policy.advisories.block`](#block)。

默认值为 `true`。如果设置为 `true`，任何受安全公告影响的资源包版本都会被拦截，
在 composer update/require/delete 命令期间无法使用，除非这些安全公告被忽略。如果启用了 [`block-abandoned`](#block-abandoned)，
版本拦截还会阻止使用已废弃的资源包。

```json
{
    "config": {
        "audit": {
            "block-insecure": false
        }
    }
}
```

### block-abandoned {#block-abandoned}

> **已弃用。** 请改用 [`config.policy.abandoned.block`](#block-1)。

默认值为 `false`。如果设置为 `true`，在 composer update/required/delete 命令期间无法使用任何已废弃的资源包。仅在
版本拦截未因将 [`block-insecure`](#block-insecure) 设置为 false 而被禁用时生效。


```json
{
    "config": {
        "audit": {
            "block-abandoned": true
        }
    }
}
```

## use-parent-dir {#use-parent-dir}

当在没有 composer.json 的目录中运行 Composer 时，如果
上级目录中存在 composer.json，Composer 默认会询问你
是否要改用那个目录中的 composer.json。

如果你总是想对此提示回答「是」，可以将此配置项设置为
`true`。如果不想被提示，则设置为 `false`。默认值为 `"prompt"`。

> **注意：** 此配置必须在你的全局用户级配置中设置
> 才能生效。例如可以使用 `php composer.phar config --global use-parent-dir true`
> 进行设置。

## store-auths {#store-auths}

提示身份验证后要执行的操作，可选值为：`true`（总是保存）、
`false`（不保存）和 `"prompt"`（每次都询问），默认值为 `"prompt"`。

## github-protocols {#github-protocols}

默认值为 `["https", "ssh", "git"]`。从 github.com 克隆时使用的协议列表，
按优先级排列。默认情况下包含 `git`，但只有在 [secure-http](#secure-http)
被禁用时才会使用，因为 git 协议是未加密的。如果你希望 origin 远程的
推送 URL 使用 https 而不是 ssh（`git@github.com:...`），可以将协议
列表设置为只有 `["https"]`，这样 Composer 就不会再把推送 URL 改写为 ssh
URL。

## github-oauth {#github-oauth}

域名和 oauth 密钥的列表。例如，使用 `{"github.com":
"oauthtoken"}` 作为此配置项的值，将使用 `oauthtoken` 访问
github 上的私有资源库，并绕过其 API 基于 IP 地址的较低调用频率限制。
Composer 会在需要时提示输入凭据，但也可以
手动设置。关于如何获取 GitHub 的 OAuth 令牌以及命令行语法，请
[在这里](articles/authentication-for-private-packages.md#github-oauth)阅读更多信息。

## gitlab-domains {#gitlab-domains}

默认值为 `["gitlab.com"]`。GitLab 服务器的域名列表。
在使用 `gitlab` 资源库类型时会用到。

## gitlab-oauth {#gitlab-oauth}

域名和 oauth 密钥的列表。例如，使用 `{"gitlab.com":
"oauthtoken"}` 作为此配置项的值，将使用 `oauthtoken` 访问
gitlab 上的私有资源库。请注意：如果资源包并未托管在
gitlab.com 上，则还必须通过
[`gitlab-domains`](06-config.md#gitlab-domains) 配置项指定域名。
更多信息也可以[在这里](articles/authentication-for-private-packages.md#gitlab-oauth)找到。

## gitlab-token {#gitlab-token}

域名和私有令牌的列表。私有令牌可以是简单的
字符串，也可以是包含用户名和令牌的数组。例如，使用 `{"gitlab.com":
"privatetoken"}` 作为此配置项的值，将使用 `privatetoken` 访问
gitlab 上的私有资源库。使用 `{"gitlab.com": {"username": "gitlabuser",
 "token": "privatetoken"}}` 则会同时使用用户名和令牌，以使用 gitlab 的部署
令牌功能（https://docs.gitlab.com/ee/user/project/deploy_tokens/）。
如果改用 `gitlab-ci-token` 作为用户名，则会保存一个
[GitLab CI 作业令牌](https://docs.gitlab.com/ci/jobs/ci_job_token/)，Composer 会将其作为
`JOB-TOKEN` 请求头发送（以这种方式从 `vcs` 资源库下载 dist 归档文件需要 GitLab
19.3 或更高版本）；但 GitLab 的 Composer 资源包仓库（package registry）例外，它只接受通过
HTTP basic 认证、以 `gitlab-ci-token` 为用户名提供的作业令牌，因此 Composer 在那里使用这种方式。
请注意：如果资源包并未托管在
gitlab.com 上，则还必须通过
[`gitlab-domains`](06-config.md#gitlab-domains) 配置项指定域名。令牌必须具有
`api` 或 `read_api` 权限范围。
更多信息也可以[在这里](articles/authentication-for-private-packages.md#gitlab-token)找到。

## gitlab-protocol {#gitlab-protocol}

为资源包元数据中的 `source` 值创建资源库 URL 时强制使用的协议。
可选值为 `git` 或 `http`。（`https` 被视为
`http` 的同义词。）当项目引用了私有资源库，而这些资源库之后会在 GitLab CI 作业中
使用 [GitLab CI_JOB_TOKEN](https://docs.gitlab.com/ee/ci/variables/predefined_variables.html#predefined-variables-reference)
通过 HTTP basic 认证进行克隆时，这会很有帮助。默认情况下，Composer 会为私有资源库生成
基于 SSH 的 git URL，只为公开资源库生成 HTTP(S) URL。

## forgejo-domains {#forgejo-domains}

默认值为 `["codeberg.org"]`。Forgejo 服务器的域名列表。
在使用 `forgejo` 资源库类型时会用到。

## forgejo-token {#forgejo-token}

用于进行身份验证的域名和用户名/访问令牌列表。
例如，使用 `{"codeberg.org": {"username": "forgejo-user", "token": "access-token"}}` 作为
此配置项的值，将使 Composer 能够通过 codeberg.org 的身份验证。
请注意：如果资源包并未托管在
codeberg.org 上，则还必须通过
[`forgejo-domains`](06-config.md#forgejo-domains) 配置项指定域名。
更多信息也可以[在这里](articles/authentication-for-private-packages.md#forgejo-token)找到。


## disable-tls {#disable-tls}

默认值为 `false`。如果设置为 true，所有 HTTPS URL 都会改用 HTTP 进行尝试，
并且不会进行网络层加密。启用此选项存在
安全风险，**不推荐**这样做。更好的方式是在 php.ini 中启用
php_openssl 扩展。启用此选项还会隐式地禁用
`secure-http` 配置项。

## secure-http {#secure-http}

默认值为 `true`。如果设置为 true，只允许通过 Composer 下载
HTTPS URL。如果你确实绝对需要通过 HTTP 访问某些资源，
可以禁用此选项，但通常更好的选择是使用 [Let's Encrypt](https://letsencrypt.org/)
获取免费的 SSL 证书。

## bitbucket-oauth {#bitbucket-oauth}

域名和 consumer 的列表。例如 `{"bitbucket.org":
{"consumer-key": "myKey", "consumer-secret": "mySecret"}}`。
更多信息请[在这里](articles/authentication-for-private-packages.md#bitbucket-oauth)阅读。

## cafile {#cafile}

证书颁发机构（Certificate Authority）文件在本地文件系统中的位置。在 PHP 5.6+ 中，你
更应该通过 php.ini 中的 openssl.cafile 进行设置，不过 PHP 5.6+ 应该
能够自动检测到你系统的 CA 文件。

## capath {#capath}

如果未指定 cafile，或者在其中找不到证书，
则会在 capath 所指向的目录中查找合适的证书。
capath 必须是一个经过正确哈希处理的证书目录。

## http-basic {#http-basic}

用于进行身份验证的域名和用户名/密码列表。
例如，使用 `{"example.org": {"username": "alice", "password": "foo"}}` 作为
此配置项的值，将使 Composer 能够通过 example.org 的身份验证。
更多信息可以[在这里](articles/authentication-for-private-packages.md#http-basic)找到。

## bearer {#bearer}

用于进行身份验证的域名和令牌列表。例如，使用
`{"example.org": "foo"}` 作为此配置项的值，将使 Composer 使用
`Authorization: Bearer foo` 请求头通过 example.org 的身份验证。

## custom-headers {#custom-headers}

域名以及要发送给它们的 HTTP 请求头列表。例如，使用
`{"example.org": ["API-TOKEN: foo", "X-Custom-Header: bar"]}` 作为
此配置项的值，将在发往 example.org 的每个请求中同时发送这两个请求头。每个
请求头都必须采用 `Header-Name: Header-Value` 格式。
更多信息可以[在这里](articles/authentication-for-private-packages.md#custom-headers)找到。

## client-certificate {#client-certificate}

域名以及要对其使用的客户端 TLS 证书列表。例如，
使用 `{"example.org": {"local_cert": "/path/to/cert.pem", "local_pk": "/path/to/key.pem", "passphrase": "foo"}}`
作为此配置项的值，将使 Composer 使用该证书通过 example.org 的身份验证。
`local_cert` 是必需的，`local_pk` 和 `passphrase` 是
可选的。更多信息可以[在这里](articles/authentication-for-private-packages.md#client-tls-certificates)找到。

## platform {#platform}

用于伪造平台包（PHP 及其扩展），以便你可以模拟
生产环境，或在配置中定义目标平台。例如：`{"php":
"7.0.3", "ext-something": "4.0.3"}`。

这将确保无论你在本地实际运行的 PHP 版本是多少，都不会安装要求高于 PHP 7.0.3 的资源包。
但这也意味着不再能正确检查依赖：如果你运行的是 PHP 5.6，
安装会顺利完成，因为它假定是 7.0.3，但之后会在运行时失败。这还意味着如果
指定了 `{"php":"7.4"}`，那么将不会使用任何把 `7.4.1` 定义为最低版本的资源包。

因此，如果使用了此配置项，建议（也更安全）同时将
[`check-platform-reqs`](03-cli.md#check-platform-reqs) 命令作为
部署策略的一部分来运行。

如果某个依赖需要一个你本地没有安装的扩展，
你可以向 `update`、`install` 或 `require` 传入 `--ignore-platform-req=ext-foo` 来忽略它。
但从长远来看，你应该安装所需的扩展，因为如果你现在忽略了某个扩展，而一个月后添加的新资源包也
需要它，你可能会在不知不觉中给生产环境带来问题。

如果你在本地安装了某个扩展，但生产环境中*没有*，你可能希望
使用 `{"ext-foo": false}` 人为地对 Composer 隐藏它。

## vendor-dir {#vendor-dir}

默认值为 `vendor`。如果你愿意，可以将依赖安装到其他目录中。
在 vendor-dir 以及下面所有 `*-dir` 配置项中，`$HOME` 和 `~` 都会被替换为
你的主目录路径。

## bin-dir {#bin-dir}

默认值为 `vendor/bin`。如果项目包含二进制文件，它们会以软链接（symlink）的形式
链接到此目录中。

## data-dir {#data-dir}

在 Windows 上默认值为 `C:\Users\<user>\AppData\Roaming\Composer`，
在遵循 XDG Base Directory 规范的 unix 系统上默认值为 `$XDG_DATA_HOME/composer`，
在其他 unix 系统上默认值为 `$COMPOSER_HOME`。目前它仅
用于存储以前的 composer.phar 文件，以便能够回滚到旧
版本。另请参阅 [COMPOSER_HOME](03-cli.md#composer_home)。

由于 `self-update --rollback` 会从此目录中恢复以前存储的 `composer.phar`，
该目录必须只能由拥有该 Composer 安装的用户写入，并应被视为可信位置。
如果其他用户可以写入该目录，他们就可以放入一个恶意的 phar，
而以特权身份执行的回滚会安装它。

## cache-dir {#cache-dir}

在 Windows 上默认值为 `C:\Users\<user>\AppData\Local\Composer`，
在 macOS 上默认值为 `/Users/<user>/Library/Caches/composer`，在遵循 XDG Base Directory 规范的
unix 系统上默认值为 `$XDG_CACHE_HOME/composer`，在其他 unix 系统上默认值为
`$COMPOSER_HOME/cache`。用于存放 Composer 使用的所有缓存。
另请参阅 [COMPOSER_HOME](03-cli.md#composer_home)，以及关于在 CI 中缓存的
[缓存 Composer 依赖](articles/caching.md)。

## cache-files-dir {#cache-files-dir}

默认值为 `$cache-dir/files`。用于存放资源包的 zip 归档文件。

## cache-repo-dir {#cache-repo-dir}

默认值为 `$cache-dir/repo`。用于存放 `composer` 类型的资源库元数据，
以及 `svn`、`fossil`、`github` 和 `bitbucket` 类型的 VCS 资源库元数据。

## cache-vcs-dir {#cache-vcs-dir}

默认值为 `$cache-dir/vcs`。用于存放 VCS 克隆，以加载 `git`/`hg` 类型的
VCS 资源库元数据，并加快安装速度。

## cache-ttl {#cache-ttl}

默认值为 `15552000`（6 个月）。运行 `composer clear-cache --gc` 时应用于
repo 和 vcs 缓存的存活时间（以秒为单位），这也是这些缓存唯一
会被垃圾回收的时机。超过此时长未被使用的条目
会被删除。除非设置了 [cache-files-ttl](#cache-files-ttl)，
它也用于文件缓存。

将其设置为 0 会使 `composer clear-cache --gc` 清空 repo 和 vcs 缓存，
并且在未设置 [cache-files-ttl](#cache-files-ttl) 时禁用文件缓存。

## cache-files-ttl {#cache-files-ttl}

默认值为 [cache-ttl](#cache-ttl) 的值，因此除非修改过，否则为 `15552000`（6 个月）。
Composer 会缓存所有下载的 dist（zip、tar 等）资源包。
这些缓存在超过该时长未被使用后会被清除。此配置项
允许你调整这个时长（以秒为单位），或者将其设置为 0
以完全禁用缓存。

## cache-files-maxsize {#cache-files-maxsize}

默认值为 `300MiB`。Composer 会缓存所有下载的 dist（zip、tar 等）资源包。
定期执行垃圾回收时，这是缓存所能使用的最大
空间。较旧（较少使用）的文件会被优先删除，
直到缓存大小不超过此值。

## cache-read-only {#cache-read-only}

默认值为 `false`。是否以只读模式使用 Composer 缓存。

## bin-compat {#bin-compat}

默认值为 `auto`。决定要安装的二进制文件的兼容性。
如果设置为 `auto`，Composer 只会在 Windows 或 WSL 上安装 .bat 代理文件。如果
设置为 `full`，则会为每个二进制文件同时安装用于 Windows 的 .bat 文件和用于类 Unix
操作系统的脚本。这主要适用于你
在 linux 虚拟机中运行 Composer，但仍希望 `.bat` 代理文件可以在
Windows 宿主系统中使用的情况。如果设置为 `proxy`，Composer 只会创建 bash/Unix 风格的
代理文件，即使在 Windows/WSL 上也不会创建 .bat 文件。

## prepend-autoloader {#prepend-autoloader}

默认值为 `true`。如果设置为 `false`，Composer 自动加载器将不会被添加到
已有自动加载器的前面。有时需要这样做来修复
与其他自动加载器的互操作性问题。

## autoloader-suffix {#autoloader-suffix}

默认值为 `null`。当设置为非空字符串时，该值将被用作
生成的 Composer 自动加载器的后缀。如果设置为 `null`，
则会使用 `composer.lock` 文件中的 `content-hash` 值（如果有的话）；
否则会生成一个随机后缀。

## optimize-autoloader {#optimize-autoloader}

默认值为 `false`。如果设置为 `true`，则每次导出自动加载器时都会进行优化。

## strict-psr-autoloader {#strict-psr-autoloader}

默认值为 `false`。如果设置为 `true`，当当前项目中（不包括依赖）存在 PSR-4 或 PSR-0 映射错误时，
`install` 和 `update` 会返回失败退出码（6），
`dump-autoload` 会返回失败退出码（1）。需要启用 `optimize-autoloader`
或 `classmap-authoritative` 才能生效。

## sort-packages {#sort-packages}

默认值为 `false`。如果设置为 `true`，`require` 命令在添加新资源包时，
会让 `composer.json` 中的资源包按名称保持排序。

## classmap-authoritative {#classmap-authoritative}

默认值为 `false`。如果设置为 `true`，Composer 自动加载器将只
从 classmap 中加载类。隐含启用 `optimize-autoloader`。

## apcu-autoloader {#apcu-autoloader}

默认值为 `false`。如果设置为 `true`，Composer 自动加载器会检查 APCu，
并在该扩展启用时用它来缓存已找到/未找到的类。

## github-domains {#github-domains}

默认值为 `["github.com"]`。以 github 模式使用的域名列表。此配置项
用于 GitHub Enterprise 环境。

## github-expose-hostname {#github-expose-hostname}

默认值为 `true`。如果设置为 `false`，为访问 github API 而创建的 OAuth 令牌
将使用日期，而不是机器的主机名。

## use-github-api {#use-github-api}

默认值为 `true`。与特定资源库上的 `no-api` 键类似，
将 `use-github-api` 设置为 `false` 会定义所有
GitHub 资源库的全局行为：像克隆其他任何 git
资源库一样克隆该资源库，而不是使用 GitHub API。但与直接使用 `git`
驱动不同，Composer 仍会尝试使用 GitHub 的 zip 文件。

## notify-on-install {#notify-on-install}

默认值为 `true`。Composer 允许资源库定义一个通知 URL，
以便每当从该资源库安装资源包时都能收到通知。
此配置项允许你禁用该行为。

## discard-changes {#discard-changes}

默认值为 `false`，可选值为 `true`、`false` 或 `"stash"`。此配置项
允许你设置在非交互模式下处理脏更新（dirty updates）的默认方式。
`true` 会总是丢弃供应商目录中的修改，而
`"stash"` 会尝试暂存（stash）并重新应用。如果你经常会修改供应商目录中的内容，
可以在 CI 服务器或部署脚本中使用此配置项。

## archive-format {#archive-format}

默认值为 `tar`。覆盖 archive 命令使用的默认格式。

## archive-dir {#archive-dir}

默认值为 `.`。archive 命令所创建归档文件的默认
存放位置。

示例：

```json
{
    "config": {
        "archive-dir": "/home/user/.composer/repo"
    }
}
```

## htaccess-protect {#htaccess-protect}

默认值为 `true`。如果设置为 `false`，Composer 将不会在
Composer 主目录、缓存目录和数据目录中创建 `.htaccess` 文件。

## lock {#lock}

默认值为 `true`。如果设置为 `false`，Composer 将不会创建 `composer.lock`
文件，并且在该文件存在时也会忽略它。

## platform-check {#platform-check}

默认值为 `php-only`，即只检查 PHP 版本。设置为 `true` 则还会
检查扩展是否存在。如果设置为 `false`，Composer 将不会创建
`platform_check.php` 文件，也不会在自动加载器引导过程中引入它。

## secure-svn-domains {#secure-svn-domains}

默认值为 `[]`。列出应被信任/标记为使用安全
Subversion/SVN 传输的域名。默认情况下 svn:// 协议被视为不安全并会
抛出异常，但你可以将此配置项设置为 `["example.org"]`，以允许在该主机名上使用 svn
URL。与完全禁用 `secure-http` 相比，这是更好/更安全的
替代方案。

## bump-after-update {#bump-after-update}

默认值为 `false`，可选值为 `true`、`false`、`"dev"` 或 `"no-dev"`。如果
设置为 true，Composer 会在运行 `update` 命令之后运行 `bump` 命令。
如果设置为 `"dev"` 或 `"no-dev"`，则只提升（bump）相应的依赖。

## allow-missing-requirements {#allow-missing-requirements}

默认值为 `false`。在 `install` 期间，如果存在缺失的要求
（即锁文件（lock file）没有与 `composer.json` 中的最新变更保持同步），则忽略该错误。

## update-with-minimal-changes {#update-with-minimal-changes}

默认值为 `false`。如果设置为 true，Composer 在更新时只会对传递依赖
进行绝对必要的修改。
也可以通过 `COMPOSER_MINIMAL_CHANGES=1` 环境变量进行设置。

&larr; [资源库](05-repositories.md)  |  [运行时](07-runtime.md) &rarr;
