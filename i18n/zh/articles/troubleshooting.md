---
description: "解决问题"
---

# 故障排除 {#troubleshooting}

这里列出了使用 Composer 时的常见陷阱，以及如何避免它们。


## 通用 {#general}

1. 使用 Composer 遇到任何问题时，请确保**使用的是最新版本**。详见 [self-update](../03-cli.md#self-update--selfupdate)。

2. 在向别人求助之前，先运行 [`composer diagnose`](../03-cli.md#diagnose) 检查常见问题。如果检查全部通过，再继续下面的步骤。

3. 通过 `curl -sS https://getcomposer.org/installer | php -- --check` 运行安装程序的检查，确保你的环境配置没有问题。

4. 运行 `composer clear-cache` 尝试清除 Composer 的缓存。

5. 排查问题时，通过 `rm -rf vendor && composer update -v` 确保**直接根据 `composer.json` 安装依赖**，排除已有的 vendor 安装或 `composer.lock` 条目可能造成的干扰。


## 找不到资源包 {#package-not-found}

1. 仔细检查你的 `composer.json` 以及资源库（repository）的分支名和标签名中**没有拼写错误**。

2. 确保**设置了正确的 [minimum-stability](../04-schema.md#minimum-stability-root-only)**。刚开始使用时，或者为了确认问题不在这里，可以把 `minimum-stability` 设置为 "dev"。

3. **不是来自 [Packagist](https://packagist.org/) 的资源包（package）**应该总是**在根包（root package）中定义**（根包即依赖所有其他资源包的那个包）。

4. 在资源库的所有分支和标签中使用**相同的供应商名和资源包名**，尤其是在维护第三方 fork 并使用 `replace` 时。

5. 如果你要更新到某个资源包刚发布的版本，请注意 Packagist 有最长 1 分钟的延迟，之后新的资源包才对 Composer 可见。

6. 如果你只更新单个资源包，它本身可能依赖更新版本的其他资源包。这种情况下请加上 `--with-dependencies` 参数，**或者**把所有需要更新的依赖都加到命令中。


## 资源包没有更新到预期的版本 {#package-is-not-updating-to-the-expected-version}

尝试运行 `php composer.phar why-not [package-name] [expected-version]`。


## 对根包的依赖 {#dependencies-on-the-root-package}

当根包所依赖的某个资源包最终（直接或间接地）又依赖回根包本身时，在以下两种情况下可能会出现问题：

1. 在开发过程中，如果你位于 `dev-main` 这样的分支上，而该分支没有定义 [branch-alias](aliases.md#branch-alias)，同时对根包的依赖要求的版本是 `^2.0`，那么 `dev-main` 版本就无法满足该依赖。最好的解决办法是先确保定义了分支别名（alias）。

2. 在 CI（持续集成）运行中，问题可能在于 Composer 无法正确检测根包的版本。如果是 git 克隆，通常没有问题，Composer 能检测到当前分支的版本；但有些 CI 使用浅克隆，因此在测试 pull request 和特性分支时检测可能会失败。在这些情况下，分支别名也可能无法被识别。最好的解决办法是通过名为 `COMPOSER_ROOT_VERSION` 的环境变量定义当前所处的版本。例如，把它设置为 `dev-main`，即把根包的版本定义为 `dev-main`。例如使用 `COMPOSER_ROOT_VERSION=dev-main composer install` 只为这一次 composer 调用导出该变量，或者也可以在 CI 的环境变量中全局定义它。

## 根包版本检测 {#root-package-version-detection}

Composer 需要知道根包的版本，才能有效地解析依赖（dependency）。根包的版本按以下层级顺序确定：

1. **composer.json 中的 version 字段**：Composer 首先在项目根目录的 `composer.json` 文件中查找 `version` 字段。如果存在，该字段会直接指定根包的版本。通常不推荐这样做，因为需要不断更新它，但这也是一种选择。

2. **环境变量**：接着 Composer 会检查 `COMPOSER_ROOT_VERSION` 环境变量。用户可以显式设置该变量来定义根包的版本，这是告诉 Composer 确切版本的一种直接方式，尤其适用于 CI/CD 环境或无法使用 VCS 方式的场景。

3. **版本控制系统（VCS）检查**：然后 Composer 会尝试通过项目的版本控制系统来推测版本。例如，在使用 Git 进行版本管理的项目中，Composer 会执行特定的 Git 命令，根据标签、分支和提交历史推断项目的当前版本。如果缺少 `.git` 目录，或者由于 CI 使用浅克隆等原因导致历史不完整，此检测可能无法找到正确的版本。

4. **回退**：如果以上方法都失败了，Composer 会使用 `1.0.0` 作为默认版本。

注意，依赖默认/回退版本可能会导致依赖解析问题，尤其是当根包所依赖的某个资源包最终（直接或间接地）[又依赖回根包本身](#dependencies-on-the-root-package)时。

## 网络超时问题，curl 错误 {#network-timeout-issues-curl-error}

如果你看到类似这样的信息：

```
Failed to download * curl error 28 while downloading * Operation timed out after 300000 milliseconds
```

这意味着你的网络可能太慢，以致一个请求花了超过 300 秒才完成。这是 Composer 使用的最小超时时间，但你可以把 php.ini 中的 `default_socket_timeout` 值调高来增加它。

如果你看到的是类似这样的信息：

```
Failed to download * curl error 28 while downloading * Operation too slow. Less than 1 bytes/sec transferred the last 30 seconds
```

这意味着服务器接受了请求，但 30 秒内没有返回任何内容，因此 Composer 放弃了该请求。如果服务器只是开始响应得比较慢，你可以把 [`COMPOSER_HTTP_STALL_TIMEOUT`](../03-cli.md#composer-http-stall-timeout) 环境变量设置为更大的秒数来提高这个限制，或者设置为 `0` 来禁用它。


## 在 Jenkins 构建中找不到资源包 {#package-not-found-in-a-jenkins-build}

1. 检查上面的[「找不到资源包」](#package-not-found)一节。

2. Jenkins 中的 git-clone / checkout 会让分支处于「detached HEAD」状态。因此，Composer 可能无法识别当前检出分支的版本，也可能无法解析[对根包的依赖](#dependencies-on-the-root-package)。要解决这个问题，你可以在 Jenkins 任务的 Git 设置中使用「Additional Behaviours」->「Check out to specific local branch」，其中「local branch」应与你检出的分支相同。这样检出后就不会再处于 detached 状态，对根包的依赖也应该能够得到满足。


## 我的某个依赖在其 composer.json 中包含 "repositories" 定义，但似乎被忽略了。 {#i-have-a-dependency-which-contains-a-repositories-definition-in-its-composerjson-but-it-seems-to-be-ignored}

[`repositories`](../04-schema.md#repositories-root-only) 配置属性被定义为[仅限根包](../04-schema.md#root-package)（root-only），不会被继承。关于其背后的原因，可以阅读「[为什么 Composer 不能递归加载资源库？](../faqs/why-cant-composer-load-repositories-recursively.md)」一文。绕过这一限制最简单的办法，是把 `repositories` 定义移动或复制到你的根 composer.json 中。


## 我把某个依赖锁定到了特定的提交，但得到了意外的结果。 {#i-have-locked-a-dependency-to-a-specific-commit-but-get-unexpected-results}

虽然 Composer 支持使用 `#commit-ref` 语法把依赖锁定到特定的提交，但有一些注意事项需要考虑。其中最重要的一条已经[写在文档中](../04-schema.md#package-links)，却经常被忽视：

> **注意：** 虽然这有时很方便，但它不应该成为你长期使用资源包的方式，因为它有一个技术限制：composer.json 元数据仍然会从你在哈希值之前指定的分支名中读取。因此在某些情况下，它并不是一个实用的变通方法，你应该总是尽快切换到打了标签的发布版本。

对于这个限制没有简单的变通方法。因此强烈建议你不要使用它。


## 需要覆盖某个资源包的版本 {#need-to-override-a-package-version}

假设你的项目依赖资源包 A，而 A 又依赖资源包 B 的某个特定版本（比如 0.1）。但你需要资源包 B 的另一个版本（比如 0.11）。

你可以通过把 0.11 版本别名为 0.1 来解决这个问题：

composer.json：

```json
{
    "require": {
        "A": "0.2",
        "B": "0.11 as 0.1"
    }
}
```

更多信息请参阅[别名](aliases.md)。


## 找出配置值的来源 {#figuring-out-where-a-config-value-came-from}

使用 `php composer.phar config --list --source` 查看每个配置值来自哪里。

## 内存限制错误 {#memory-limit-errors}

首先要做的是确保你运行的是 Composer 2，如果可能的话，使用 2.2.0 或更高版本。

Composer 1 占用的内存要多得多，升级到最新版本会给你更好、更快的结果。

Composer 有时可能会在某些命令上失败，并显示以下信息：

`PHP Fatal error:  Allowed memory size of XXXXXX bytes exhausted <...>`

这种情况下，应该提高 PHP 的 `memory_limit`。

> **注意：** Composer 内部会把 `memory_limit` 提高到 `1.5G`。

要获取当前的 `memory_limit` 值，运行：

```shell
php -r "echo ini_get('memory_limit').PHP_EOL;"
```

尝试在你的 `php.ini` 文件中提高该限制（例如类 Debian 系统中的 `/etc/php5/cli/php.ini`）：

```ini
; 使用 -1 表示不限制，或定义一个明确的值，例如 2G
memory_limit = -1
```

Composer 也会遵循 `COMPOSER_MEMORY_LIMIT` 环境变量定义的内存限制：

```shell
COMPOSER_MEMORY_LIMIT=-1 composer.phar <...>
```

或者，你可以通过命令行参数提高该限制：

```shell
php -d memory_limit=-1 composer.phar <...>
```

不过请注意，用这些方法设置内存限制，主要解决的是 Composer 本身及其直接进程中的内存问题。Composer 调用的子进程或外部命令如果有自己的内存需求，可能仍需要单独调整。

在启用了 shell fork 炸弹防护的 cPanel 实例上也可能出现这个问题。更多信息请参阅 cPanel 网站上关于 fork 炸弹功能的[文档](https://documentation.cpanel.net/display/68Docs/Shell+Fork+Bomb+Protection)。

## Xdebug 对 Composer 的影响 {#xdebug-impact-on-composer}

为了在启用 Xdebug 扩展时提高性能，Composer 会自动在不加载该扩展的情况下重启 PHP。你可以通过环境变量覆盖这一行为：`COMPOSER_ALLOW_XDEBUG=1`。

如果正在使用 Xdebug，Composer 总是会显示一条警告，但你可以通过环境变量覆盖它：`COMPOSER_DISABLE_XDEBUG_WARN=1`。如果你意外地看到这条警告，说明重启过程失败了：请报告这个[问题](https://github.com/composer/composer/issues)。


## "The system cannot find the path specified"（Windows） {#the-system-cannot-find-the-path-specified-windows}

1. 打开 regedit。
2. 在 `HKEY_LOCAL_MACHINE\Software\Microsoft\Command Processor`、`HKEY_CURRENT_USER\Software\Microsoft\Command Processor` 或 `HKEY_LOCAL_MACHINE\Software\Wow6432Node\Microsoft\Command Processor` 中查找 `AutoRun` 键。
3. 检查它是否包含指向不存在文件的路径，如果有，请删除这些路径。


## SSL certificate problem: unable to get local issuer certificate {#ssl-certificate-problem-unable-to-get-local-issuer-certificate}

1. 检查你的根证书存储 / CA 证书包是否为最新版本。运行 `composer diagnose -vvv`，在输出的前几行中查找 `Checked CA file ...` 或 `Checked directory ...`。这会显示 Composer 在哪里查找 CA 证书包。你可以[从 cURL 获取新的 cacert.pem](https://curl.se/docs/caextract.html) 并存放到该位置。
2. 如果 Composer 找到了有效的 CA 证书包，但问题仍然存在，请尝试禁用杀毒软件和防火墙软件，看看是否有帮助。我们遇到过一些问题，例如 Windows 上的 Avast 会妨碍 Composer 正常运行。要在 Avast 中禁用 HTTPS 扫描，可以进入「Protection > Core Shields > Web Shield > **取消勾选** Enable HTTPS scanning」。如果这样有效，你应该把问题报告给软件厂商，希望他们能加以改进。


## API 速率限制和 OAuth 令牌 {#api-rate-limit-and-oauth-tokens}

由于 GitHub 对其 API 有速率限制，Composer 可能会提示你进行身份验证，要求输入用户名和密码，以便继续工作。

如果你不想把 GitHub 凭据提供给 Composer，可以按照[这里记录的步骤](authentication-for-private-packages.md#github-oauth)手动创建一个令牌。

之后 Composer 在安装/更新时就不会再要求身份验证了。


## proc_open(): fork failed 错误 {#proc_open-fork-failed-errors}

如果 Composer 在某些命令上显示 proc_open() fork failed：

`PHP Fatal error: Uncaught exception 'ErrorException' with message 'proc_open(): fork failed - Cannot allocate memory' in phar`

这可能是因为 VPS 内存不足，并且没有启用 Swap 交换空间。

```shell
free -m
```
```text
total used free shared buffers cached
Mem: 2048 357 1690 0 0 237
-/+ buffers/cache: 119 1928
Swap: 0 0 0
```

要启用交换空间，例如可以使用：

```shell
/bin/dd if=/dev/zero of=/var/swap.1 bs=1M count=1024
/sbin/mkswap /var/swap.1
/bin/chmod 0600 /var/swap.1
/sbin/swapon /var/swap.1
```
你可以按照这篇[教程](https://www.digitalocean.com/community/tutorials/how-to-add-swap-on-ubuntu-14-04)创建一个永久的交换文件。


## proc_open(): failed to open stream 错误（Windows） {#proc_open-failed-to-open-stream-errors-windows}

如果 Composer 在 Windows 上显示 proc_open(NUL) 错误：

`proc_open(NUL): failed to open stream: No such file or directory`

这可能是因为你在 _OneDrive_ 目录中工作，而使用的 PHP 版本不支持该服务的文件系统语义。这个问题已在 PHP 7.2.23 和 7.3.10 中修复。

也可能是因为 Windows Null Service 没有启用。更多信息请参阅这个 [issue](https://github.com/composer/composer/issues/7186#issuecomment-373134916)。


## 降级模式 {#degraded-mode}

由于 Travis 和其他系统上的一些间歇性问题，我们引入了一种降级网络模式，它可以帮助 Composer 顺利完成，但会禁用一些优化。首次检测到问题时会自动启用该模式。如果你只是偶尔看到这个问题，可能不必担心（网络缓慢或过载也会导致这些超时），但如果它反复出现，你可能需要查看下面的选项来定位并解决它。

如果你是被引导到这个页面的，请检查以下几点：

- 如果你使用的是 ESET 杀毒软件，进入「Advanced Settings」，在「web access protection」下禁用「HTTP-scanner」
- 如果你使用的是 IPv6，尝试禁用它。如果这样解决了问题，请联系你的 ISP 或服务器托管商，问题不在 Packagist 这一层，而在于你和 Packagist 之间的路由规则（也就是整个互联网）。解决这类问题的最好方法，是让有能力修复它的网络工程师意识到这个问题。IPv6 的变通方法请参阅下一节。
- 如果以上方法都没有帮助，请报告该错误。


## 操作超时（IPv6 问题） {#operation-timed-out-ipv6-issues}

如果 IPv6 配置不正确，你可能会遇到错误。一个常见的错误是：

```text
The "https://getcomposer.org/version" file could not be downloaded: failed to
open stream: Operation timed out
```

我们建议你修复 IPv6 配置。如果无法做到，可以尝试以下变通方法：

**通用变通方法：**

设置 [`COMPOSER_IPRESOLVE=4`](../03-cli.md#composer_ipresolve) 环境变量，强制 curl 使用 IPv4 解析域名。这只在使用 curl 扩展下载时有效。

**Linux 变通方法：**

在 Linux 上，运行下面这条命令似乎有助于让 IPv4 流量的优先级高于 IPv6，这比完全禁用 IPv6 更好：

```shell
sudo sh -c "echo 'precedence ::ffff:0:0/96 100' >> /etc/gai.conf"
```

**Windows 变通方法：**

在 Windows 上，恐怕唯一的办法是完全禁用 IPv6（在 Windows 中或在你的家用路由器中禁用）。

**Mac OS X 变通方法：**

获取你的网络设备名称：

```shell
networksetup -listallnetworkservices
```

在该设备上禁用 IPv6（本例中为 "Wi-Fi"）：

```shell
networksetup -setv6off Wi-Fi
```

运行 Composer ……

你可以通过以下命令重新启用 IPv6：

```shell
networksetup -setv6automatic Wi-Fi
```

话虽如此，如果这样解决了你的问题，请与你的 ISP 沟通，尝试解决路由错误。这是让所有人的问题都得到解决的最好方法。


## Composer 在使用 SSH ControlMaster 时卡住 {#composer-hangs-with-ssh-controlmaster}

当你尝试从 Git 资源库安装资源包，并且 SSH 连接使用了 `ControlMaster` 设置时，Composer 可能会无限期卡住，并且你会在进程列表中看到一个处于 `defunct` 状态的 `sh` 进程。

原因是一个 SSH Bug：https://bugzilla.mindrot.org/show_bug.cgi?id=1988

作为变通方法，在运行 Composer 之前先打开一个到 Git 主机的 SSH 连接：

```shell
ssh -t git@mygitserver.tld
php composer.phar update
```

更多信息另请参阅 https://github.com/composer/composer/issues/4180 。


## Zip 压缩包没有被正确解压。 {#zip-archives-are-not-unpacked-correctly}

Composer 可以使用系统提供的 `unzip` 或 `7z`（7-Zip）工具，或者 PHP 原生的 `ZipArchive` 类来解压 zip 包。在 ZIP 文件可以包含权限和软链接（symlink）的操作系统上，我们建议安装 `unzip` 或 `7z`，因为 `ZipArchive` 不支持这些特性。


## 禁用 pool 优化器 {#disabling-the-pool-optimizer}

在 Composer 中，`Pool` 类包含了与依赖解析过程相关的所有资源包。它被用来生成所有规则，这些规则随后会传递给依赖求解器。为了提高性能，Composer 会尝试尽早移除无用的资源包信息，以此优化这个 `Pool`。

如果一切正常，你应该永远不会注意到它带来的任何问题；但如果你遇到了意外的结果，例如一组无法解析的依赖，或者你认为 Composer 判断错误的冲突，你可能需要通过环境变量 `COMPOSER_POOL_OPTIMIZER` 禁用优化器，然后像这样再次运行更新：

```shell
COMPOSER_POOL_OPTIMIZER=0 php composer.phar update
```

然后再仔细检查结果是否仍然相同。依赖解析过程会花费明显更长的时间，并占用多得多的内存。

如果结果不同，你很可能遇到了 pool 优化器的问题。请[报告这个问题](https://github.com/composer/composer/issues)，以便修复。
