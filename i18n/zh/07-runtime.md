# Composer 运行时工具 {#runtime-composer-utilities}

虽然 Composer 主要用于在项目中安装依赖（dependency），但也有一些功能可以在运行时供你使用。

如果你需要依赖其中某些功能的特定版本，可以 require `composer-runtime-api` 资源包（package）。

## 自动加载 {#autoload}

自动加载器（autoloader）是最常用的一项，在我们的 [基本用法指南](01-basic-usage.md#autoloading) 中已经介绍过。
所有版本的 Composer 都提供它。

## 已安装的版本 {#installed-versions}

composer-runtime-api 2.0 引入了一个新的 `Composer\InstalledVersions` 类，它提供了几个静态方法，
用于检查当前安装了哪些版本。只要你引入了 Composer 自动加载器，你的代码就可以自动使用这个类。

这个类的主要用途如下：

### 判断资源包 X（或虚拟资源包）是否存在 {#knowing-whether-package-x-or-virtual-package-is-present}

```php
\Composer\InstalledVersions::isInstalled('vendor/package'); // 返回 bool
\Composer\InstalledVersions::isInstalled('psr/log-implementation'); // 返回 bool
```

从 Composer 2.1 开始，你还可以把第二个参数设为 false，检查某个资源包是否是通过 require-dev 安装的：

```php
\Composer\InstalledVersions::isInstalled('vendor/package'); // 假设该资源包已安装，返回 true
\Composer\InstalledVersions::isInstalled('vendor/package', false); // 如果 vendor/package 在 require 中，返回 true；如果在 require-dev 中，返回 false
```

注意，这不能用来检查平台包（platform package）是否已安装。

### 判断资源包 X 是否安装了版本 Y {#knowing-whether-package-x-is-installed-in-version-y}

> **注意：** 要使用此功能，你的资源包必须 require `"composer/semver": "^3.0"`。

```php
use Composer\Semver\VersionParser;

\Composer\InstalledVersions::satisfies(new VersionParser, 'vendor/package', '2.0.*');
\Composer\InstalledVersions::satisfies(new VersionParser, 'psr/log-implementation', '^1.0');
```

例如，如果 vendor/package 安装的版本匹配 `2.0.*`，这会返回 true；如果给定的资源包名称被其他资源包
替换（replace）或提供（provide），同样也会返回 true。

### 获取资源包 X 的版本 {#knowing-the-version-of-package-x}

> **注意：** 如果你查询的资源包名称本身并未安装，而只是由另一个资源包提供或替换，这会返回 `null`。
> 因此我们建议至少在库（library）代码中使用 satisfies()。在应用代码中你的控制权更大一些，这一点就没那么重要。

```php
// 如果 vendor/package 已安装，返回规范化后的版本（例如 1.2.3.0），
// 如果它是被提供/替换的，返回 null，
// 如果该资源包根本没有安装，则抛出 OutOfBoundsException
\Composer\InstalledVersions::getVersion('vendor/package');
```

```php
// 如果 vendor/package 已安装，返回原始版本（例如 v1.2.3），
// 如果它是被提供/替换的，返回 null，
// 如果该资源包根本没有安装，则抛出 OutOfBoundsException
\Composer\InstalledVersions::getPrettyVersion('vendor/package');
```

```php
// 如果 vendor/package 已安装，返回资源包的 dist 或 source 引用（例如 git 提交哈希），
// 如果它是被提供/替换的，返回 null，
// 如果该资源包根本没有安装，则抛出 OutOfBoundsException
\Composer\InstalledVersions::getReference('vendor/package');
```

### 获取资源包自身的已安装版本 {#knowing-a-packages-own-installed-version}

如果你只想获取某个资源包自身的版本，例如在 acme/foo 的源码中，你想知道当前运行的 acme/foo 是哪个版本，
以便展示给用户，那么使用 getVersion/getPrettyVersion/getReference 是可以接受的。

上一节中的警告不适用于这种情况，因为只要你的代码在运行，就可以确定该资源包存在，而且没有被替换。

尽管如此，为安全起见，最好还是尽可能妥善地处理返回值为 `null` 的情况。

----

还有一些其他方法可用于更复杂的场景，请参阅 [该类本身](https://github.com/composer/composer/blob/main/src/Composer/InstalledVersions.php)
的源码/文档注释。

### 获取资源包的安装路径 {#knowing-the-path-in-which-a-package-is-installed}

`getInstallPath` 方法用于获取资源包的绝对安装路径。

> **注意：** 该路径虽然是绝对路径，但可能包含 `../` 或软链接（symlink）。它不保证与 `realpath()`
> 的结果相同，因此如果这一点对你很重要，你应该再对它执行一次 realpath。

```php
// 如果 vendor/package 已安装，返回该资源包安装位置的绝对路径，
// 如果它是被提供/替换的，或者该资源包是一个元资源包（metapackage），返回 null，
// 如果该资源包根本没有安装，则抛出 OutOfBoundsException
\Composer\InstalledVersions::getInstallPath('vendor/package');
```

> 从 Composer 2.1 开始可用（即 `composer-runtime-api ^2.1`）

### 获取已安装的指定类型资源包 {#knowing-which-packages-of-a-given-type-are-installed}

`getInstalledPackagesByType` 方法接受一个资源包类型（例如 foo-plugin），并列出已安装的该类型资源包。
如有需要，你可以再使用上面的方法获取每个资源包的更多信息。

有了这个方法，就不必再借助自定义安装器把插件（plugin）放到特定路径，而可以让它们留在 vendor 目录中。
你可以在运行时通过 InstalledVersions 找到需要初始化的插件，如有需要，还可以通过 getInstallPath 获取它们的路径。

```php
\Composer\InstalledVersions::getInstalledPackagesByType('foo-plugin');
```

> 从 Composer 2.1 开始可用（即 `composer-runtime-api ^2.1`）

## 平台检查 {#platform-check}

composer-runtime-api 2.0 引入了一个新的 `vendor/composer/platform_check.php` 文件，
当你引入 Composer 自动加载器时，它会被自动引入。

它会验证当前运行的 PHP 进程是否满足平台要求（即 php 和 php 扩展）。如果不满足要求，
该脚本会输出一条列出缺失要求的警告，并以退出码 104 退出。

为了避免在生产环境中因某个冷门 PHP 扩展的警告而意外出现白屏，你可以在部署/构建过程中运行
`composer check-platform-reqs`，如果它返回非 0 的退出码，就应该中止。

默认值是 `php-only`，即只检查 PHP 版本。

如果出于某种原因你不想使用这项安全检查，宁愿承担代码执行时出现运行时错误的风险，
可以把 [`platform-check`](06-config.md#platform-check) 配置项设为 `false` 来禁用它。

如果你希望检查也包括验证 PHP 扩展是否存在，请把该配置项设为 `true`。这样 `ext-*` 要求也会被验证，
不过出于性能考虑，Composer 只检查扩展是否存在，而不检查其确切版本。

平台检查功能从不支持/检查 `lib-*` 要求。

## 二进制文件中的自动加载器路径 {#autoloader-path-in-binaries}

composer-runtime-api 2.2 引入了一个新的全局变量 `$_composer_autoload_path`，
在运行通过 Composer 安装的二进制文件时会设置该变量。详见
[二进制供应库文档](articles/vendor-binaries.md#finding-the-composer-autoloader-from-a-binary)。

该变量由二进制代理设置，因此 Composer 的 `vendor/autoload.php` 不会向项目提供它——那样做也没有意义，
因为它会指回 `vendor/autoload.php` 自身。

## 二进制文件中的二进制（bin-dir）路径 {#binary-bin-dir-path-in-binaries}

composer-runtime-api 2.2.2 引入了一个新的全局变量 `$_composer_bin_dir`，
在运行通过 Composer 安装的二进制文件时会设置该变量。详见
[二进制供应库文档](articles/vendor-binaries.md#finding-the-composer-bin-dir-from-a-binary)。

该变量由二进制代理设置，因此 Composer 的 `vendor/autoload.php` 不会向项目提供它。

&larr; [配置](06-config.md)  |  [社区](08-community.md) &rarr;
