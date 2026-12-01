# 基本用法 {#basic-usage}

## 简介 {#introduction}

为了介绍基本用法，我们将安装一个日志库 `monolog/monolog`。
如果你还没有安装 Composer，请参考 [简介](00-intro.md) 一章。

> **注意：** 为了简单起见，本章假定你已经完成了 Composer 的 [局部安装](00-intro.md#locally)。

## `composer.json`：项目设置 {#composerjson-project-setup}

要在项目中开始使用 Composer，你只需要一个 `composer.json` 文件。
这个文件描述了项目的依赖（dependency），也可能包含其他元数据。
它通常应当放在项目/VCS 资源库（repository）的最顶层目录中。从技术上讲，你可以在任何地方运行 Composer，
但如果你想把资源包（package）发布到 Packagist.org，Packagist.org 必须能在 VCS 资源库的顶层找到这个文件。

### `require` 键 {#the-require-key}

你在 `composer.json` 中指定的第一样东西就是 [`require`](04-schema.md#require) 键。
你通过它告诉 Composer，你的项目依赖哪些资源包。

```json
{
    "require": {
        "monolog/monolog": "2.0.*"
    }
}
```

如你所见，[`require`](04-schema.md#require) 接收一个对象，它把 **资源包名称**（例如 `monolog/monolog`）
映射到 **版本约束**（version constraint，例如 `1.0.*`）。

Composer 根据这些信息，在你通过 [`repositories`](04-schema.md#repositories-root-only) 键注册的资源包「资源库」中，
或者在默认的资源包资源库 [Packagist.org](https://packagist.org) 中，搜索正确的文件集合。
在上面的例子中，由于 `composer.json` 文件中没有注册其他资源库，
因此假定 `monolog/monolog` 资源包注册在 Packagist.org 上。（请阅读更多 [关于 Packagist](#packagist)
和 [关于资源库](05-repositories.md) 的内容。）

### 资源包名称 {#package-names}

资源包名称由供应商（vendor）名称和项目名称组成。这两者通常是相同的——供应商名称的存在只是为了防止命名冲突。
例如，它允许两个不同的人各自创建一个名为 `json` 的库：一个可以叫 `igorw/json`，另一个可以叫 `seldaek/json`。

请阅读更多关于 [发布资源包和资源包命名](02-libraries.md) 的内容。
（注意，你还可以把「平台包」指定为依赖，从而要求特定版本的服务器软件。
请参阅下文的 [平台包](#platform-packages)。）

### 资源包版本约束 {#package-version-constraints}

在我们的示例中，我们请求的是版本约束为
[`2.0.*`](https://semver.madewithlove.com/?package=monolog%2Fmonolog&constraint=2.0.*) 的 Monolog 资源包。
这表示 `2.0` 开发分支中的任何版本，或者大于等于 2.0 且小于 2.1 的任何版本（`>=2.0 <2.1`）。

请阅读 [版本](articles/versions.md) 一文，深入了解版本、版本之间的关系以及版本约束。

> **Composer 如何下载正确的文件？** 当你在 `composer.json` 中指定一个依赖时，
> Composer 首先获取你所请求的资源包名称，并在你通过
> [`repositories`](04-schema.md#repositories-root-only) 键注册的所有资源库中搜索它。
> 如果你没有注册任何额外的资源库，或者在你指定的资源库中找不到该名称的资源包，
> 它就会回退到 Packagist.org 上查找（详见 [下文](#packagist)）。
>
> 当 Composer 在 Packagist.org 或你指定的资源库中找到正确的资源包后，
> 它会利用该资源包 VCS 的版本功能（即分支和标签），尝试找到与你指定的版本约束最匹配的版本。
> 请务必阅读 [版本](articles/versions.md) 一文中关于版本和资源包解析的内容。

> **注意：** 如果你试图引入一个资源包，但 Composer 抛出了与资源包稳定性有关的错误，
> 那么可能是你指定的版本不满足默认的最低稳定性（stability）要求。默认情况下，
> 在 VCS 中搜索有效的资源包版本时，只会考虑稳定版本。
>
> 如果你试图引入资源包的 dev、alpha、beta 或 RC 版本，就可能会遇到这种情况。
> 请在 [schema 页面](04-schema.md) 阅读关于稳定性标志和 `minimum-stability` 键的更多内容。

## 安装依赖 {#installing-dependencies}

要首次为项目安装已定义的依赖，你应当运行 [`update`](03-cli.md#update--u--upgrade) 命令。

```shell
php composer.phar update
```

这会让 Composer 做两件事：

- 解析 `composer.json` 文件中列出的所有依赖，并把所有资源包及其确切版本写入 `composer.lock` 文件，
  从而把项目锁定到这些特定版本。你应当把 `composer.lock` 文件提交到项目的资源库中，
  这样参与项目的所有人都会被锁定到相同版本的依赖（下文会详细介绍）。这是 `update` 命令的主要作用。
- 然后，它会隐式运行 [`install`](03-cli.md#install--i) 命令，把依赖的文件下载到项目中的 `vendor` 目录。
  （`vendor` 目录是项目中存放所有第三方代码的约定位置。）在上面的示例中，
  你最终会在 `vendor/monolog/monolog/` 中得到 Monolog 的源文件。由于 Monolog 依赖 `psr/log`，
  该资源包的文件也会出现在 `vendor/` 中。

> **提示：** 如果你的项目使用 git，你可能需要把 `vendor` 添加到 `.gitignore` 中。
> 你肯定不希望把所有这些第三方代码都添加到受版本控制的资源库中。

### 把 `composer.lock` 文件提交到版本控制 {#commit-your-composerlock-file-to-version-control}

把这个文件提交到版本控制非常重要，因为它会让任何搭建该项目的人都使用与你完全相同版本的依赖。
你的 CI 服务器、生产环境机器、团队中的其他开发人员——所有环境和所有人都运行在相同的依赖之上，
从而降低只影响部分部署环境的 bug 出现的可能性。即使你是独自开发，六个月后重新安装项目时，
你也可以确信所安装的依赖仍然能正常工作，哪怕这些依赖在此期间已经发布了许多新版本。
（请参阅下文关于使用 `update` 命令的说明。）

> **注意：** 库也应当提交锁文件（lock file），另请参阅：
> [库 - 锁文件](02-libraries.md#lock-file)。

### 从 `composer.lock` 安装 {#installing-from-composerlock}

如果项目文件夹中已经有一个 `composer.lock` 文件，说明要么你之前运行过 `update` 命令，
要么项目中的其他人运行过 `update` 命令并把 `composer.lock` 文件提交到了项目中（这很好）。

无论哪种情况，存在 `composer.lock` 文件时运行 `install`，都会解析并安装你在 `composer.json` 中列出的所有依赖，
但 Composer 会使用 `composer.lock` 中列出的确切版本，以确保项目中每个人的资源包版本都是一致的。
因此，你将拥有 `composer.json` 文件所要求的全部依赖，但它们未必都是最新的可用版本
（`composer.lock` 文件中列出的某些依赖可能在该文件创建之后发布了更新的版本）。
这是有意为之的设计，可以确保你的项目不会因为依赖中的意外变更而出问题。

因此，从 VCS 资源库拉取新的变更之后，建议运行一次 Composer `install`，
以确保 vendor 目录与 `composer.lock` 文件保持同步。

```shell
php composer.phar install
```

Composer 默认支持可复现构建。这意味着多次运行同一命令，生成的 `vendor/` 目录中的文件
（包括自动加载器（autoloader）文件）都是完全相同的（*时间戳除外*）。
这对需要严格验证流程的环境特别有益，对希望以安全、可预测的方式打包 PHP 应用的 Linux 发行版也是如此。

## 将依赖更新到最新版本 {#updating-dependencies-to-their-latest-versions}

如上所述，`composer.lock` 文件会阻止你自动获取依赖的最新版本。要更新到最新版本，请使用
[`update`](03-cli.md#update--u--upgrade) 命令。它会获取最新的匹配版本（根据你的 `composer.json` 文件），
并用新版本更新锁文件。

```shell
php composer.phar update
```

> **注意：** 如果对 `composer.json` 做了可能影响依赖解析的修改之后，`composer.lock` 没有随之更新，
> 那么执行 `install` 命令时 Composer 会显示一条警告。

如果只想安装、升级或移除某一个依赖，可以把它作为参数显式列出：

```shell
php composer.phar update monolog/monolog [...]
```

## Packagist {#packagist}

[Packagist.org](https://packagist.org/) 是主要的 Composer 资源库。Composer 资源库基本上就是资源包的来源：
一个你可以从中获取资源包的地方。Packagist 的目标是成为所有人都使用的中央资源库。
这意味着你可以自动 `require` 那里提供的任何资源包，而无需进一步指定 Composer 应该去哪里查找该资源包。

访问 [Packagist.org 网站](https://packagist.org/)，你就可以浏览和搜索资源包。

建议所有使用 Composer 的开源项目都在 Packagist 上发布自己的资源包。
库并不一定要在 Packagist 上才能被 Composer 使用，但发布到 Packagist 能让其他开发者更快地发现和采用它。

## 平台包 {#platform-packages}

Composer 提供了平台包（platform package），它们是虚拟的资源包，代表那些已经安装在系统上、
但实际上无法由 Composer 安装的东西。这包括 PHP 本身、PHP 扩展和一些系统库。

* `php` 表示用户的 PHP 版本，允许你对其应用约束，例如 `^7.1`。
  如果需要 64 位版本的 PHP，你可以 require `php-64bit` 资源包。

* `hhvm` 表示 HHVM 运行时的版本，允许你对其应用约束，例如 `^2.3`。

* `ext-<name>` 允许你要求 PHP 扩展（包括核心扩展）。
  这里的版本号可能非常不一致，所以通常把约束设置为 `*` 是个好主意。
  扩展资源包名称的一个示例是 `ext-gd`。

* `lib-<name>` 允许对 PHP 所使用的库的版本进行约束。
  可用的有：`curl`、`iconv`、`icu`、`libxml`、`openssl`、`pcre`、`uuid`、`xsl`。

你可以使用 [`show --platform`](03-cli.md#show--info) 获取本地可用平台包的列表。

## 自动加载 {#autoloading}

对于指定了自动加载（autoloading）信息的库，Composer 会生成一个 `vendor/autoload.php` 文件。
你只需引入这个文件，就可以开始使用这些库提供的类，无需任何额外工作：

```php
require __DIR__ . '/vendor/autoload.php';

$log = new Monolog\Logger('name');
$log->pushHandler(new Monolog\Handler\StreamHandler('app.log', Monolog\Logger::WARNING));
$log->warning('Foo');
```

你甚至可以在 `composer.json` 中添加一个 [`autoload`](04-schema.md#autoload) 字段，
把你自己的代码加入自动加载器。

```json
{
    "autoload": {
        "psr-4": {"Acme\\": "src/"}
    }
}
```

Composer 会为 `Acme` 命名空间注册一个 [PSR-4](https://www.php-fig.org/psr/psr-4/) 自动加载器。

你定义的是从命名空间到目录的映射。`src` 目录位于项目根目录中，与 `vendor` 目录处于同一级别。
例如，文件 `src/Foo.php` 中包含一个 `Acme\Foo` 类。

添加 [`autoload`](04-schema.md#autoload) 字段之后，你必须重新运行以下命令：

```shell
php composer.phar dump-autoload
```

该命令会重新生成 `vendor/autoload.php` 文件。
更多信息请参阅 [`dump-autoload`](03-cli.md#dump-autoload--dumpautoload) 一节。

引入该文件还会返回自动加载器实例，因此你可以把 include 调用的返回值保存在变量中，并添加更多命名空间。
例如，这在测试套件中自动加载类时很有用。

```php
$loader = require __DIR__ . '/vendor/autoload.php';
$loader->addPsr4('Acme\\Test\\', __DIR__);
```

除了 PSR-4 自动加载之外，Composer 还支持 PSR-0、classmap 和 files 自动加载。
更多信息请参阅 [`autoload`](04-schema.md#autoload) 参考。

另请参阅关于 [优化自动加载器](articles/autoloader-optimization.md) 的文档。

> **注意：** Composer 提供了自己的自动加载器。如果你不想使用它，
> 可以引入 `vendor/composer/autoload_*.php` 文件，这些文件会返回关联数组，
> 让你可以配置自己的自动加载器。

&larr; [简介](00-intro.md)  |  [库](02-libraries.md) &rarr;
