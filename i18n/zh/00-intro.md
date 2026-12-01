# 简介 {#introduction}

Composer 是 PHP 中的依赖（dependency）管理工具。它允许你声明项目所依赖的库（library），
并为你管理（安装/更新）它们。

## 依赖管理 {#dependency-management}

Composer **并不是** Yum 或 Apt 那种意义上的包管理器。是的，它处理的是「资源包（package）」或者库，
但它是按项目来管理它们的，把它们安装在你项目内的某个目录中（例如 `vendor`）。
默认情况下，它不会在全局范围内安装任何东西。因此，它是一个依赖管理器。
不过为了方便起见，它也支持通过 [global](03-cli.md#global) 命令来操作一个「全局」项目。

这个想法并不新鲜，Composer 深受 node 的 [npm](https://www.npmjs.com/) 和 ruby 的 [bundler](https://bundler.io/) 的启发。

假设：

1. 你有一个依赖于多个库的项目。
2. 其中一些库又依赖于其他库。

Composer：

1. 允许你声明所依赖的库。
2. 找出哪些资源包的哪些版本可以安装、需要安装，并安装它们（即把它们下载到你的项目中）。
3. 你可以用一条命令更新所有依赖。

请参阅 [基本用法](01-basic-usage.md) 一章，了解声明依赖的更多细节。

## 系统要求 {#system-requirements}

最新版本的 Composer 需要 PHP 7.2.5 才能运行。如果你不得不使用旧版本的 PHP，
长期支持版本（2.2.x）仍然支持 PHP 5.3.2+。一些敏感的 PHP 设置和编译标志也是必需的，
不过使用安装程序时，如果存在任何不兼容的情况，你都会收到警告。

Composer 需要若干辅助程序才能高效工作，让处理资源包依赖的过程更加高效。
解压文件时，Composer 依赖 `7z`（或 `7zz`）、`gzip`、`tar`、`unrar`、`unzip` 和 `xz` 等工具。
在版本控制系统方面，Composer 可以与 Fossil、Git、Mercurial、Perforce 和 Subversion 无缝集成，
从而确保应用顺畅运行，并顺利管理库的资源库（repository）。在使用 Composer 之前，
请确保这些依赖已在你的系统上正确安装。

Composer 是多平台的，我们努力使它在 Windows、Linux 和 macOS 上运行得同样出色。

## 安装 - Linux / Unix / macOS {#installation---linux--unix--macos}

### 下载 Composer 可执行文件 {#downloading-the-composer-executable}

Composer 提供了一个方便的安装程序，可以直接在命令行中执行。
如果你想了解更多关于安装程序内部工作原理的信息，可以 [下载此文件](https://getcomposer.org/installer)
或在 [GitHub](https://github.com/composer/getcomposer.org/blob/main/web/installer) 上查看。
源码是纯 PHP 编写的。

简而言之，安装 Composer 有两种方式：局部安装，作为项目的一部分；或者全局安装，作为系统范围的可执行文件。

#### 局部安装 {#locally}

要局部安装 Composer，请在项目目录中运行安装程序。
相关说明请参阅 [下载页面](https://getcomposer.org/download/)。

安装程序会检查一些 PHP 设置，然后把 `composer.phar` 下载到你的工作目录。
这个文件就是 Composer 的二进制文件。它是一个 PHAR（PHP archive）文件，
这是一种 PHP 的归档格式，除其他用途外，还可以在命令行中运行。

现在，执行 `php composer.phar` 就可以运行 Composer 了。

你可以使用 `--install-dir` 选项把 Composer 安装到特定目录，还可以使用 `--filename` 选项为它（重新）命名。
按照 [下载页面说明](https://getcomposer.org/download/) 运行安装程序时，添加以下参数：

```shell
php composer-setup.php --install-dir=bin --filename=composer
```

现在，执行 `php bin/composer` 就可以运行 Composer 了。

#### 全局安装 {#globally}

你可以把 Composer PHAR 放在任何你想放的地方。如果把它放在属于 `PATH` 的目录中，就可以全局访问它。
在 Unix 系统上，你甚至可以使它可执行，并直接调用它，而无需显式使用 `php` 解释器。

按照 [下载页面说明](https://getcomposer.org/download/) 运行安装程序后，
你可以执行以下命令，把 composer.phar 移动到 PATH 中的某个目录：

```shell
mv composer.phar /usr/local/bin/composer
```

如果你只想为当前用户安装，避免需要 root 权限，可以改用 `~/.local/bin`，
在某些 Linux 发行版上它默认就是可用的。

> **注意：** 如果由于权限原因导致上述操作失败，你可能需要使用 `sudo` 再次运行。

> **注意：** 在某些版本的 macOS 上，默认不存在 `/usr` 目录。
> 如果收到错误提示 "/usr/local/bin/composer: No such file or directory"，
> 则必须先手动创建该目录再继续：`mkdir -p /usr/local/bin`。

> **注意：** 关于如何修改 PATH，请阅读
> [维基百科文章](https://en.wikipedia.org/wiki/PATH_(variable)) 和/或使用你常用的搜索引擎查找。

现在执行 `composer` 就可以运行 Composer，而不用再执行 `php composer.phar`。

## 安装 - Windows {#installation---windows}

### 使用安装程序 {#using-the-installer}

这是在你的机器上安装 Composer 最简单的方法。

下载并运行 [Composer-Setup.exe](https://getcomposer.org/Composer-Setup.exe)。
它会安装最新版本的 Composer，并设置好 PATH，以便你可以在命令行的任何目录下调用 `composer`。

> **注意：** 关闭当前终端，打开一个新终端进行测试：
> 这一点很重要，因为 PATH 只在终端启动时才会加载。

### 手动安装 {#manual-installation}

切换到 `PATH` 中的某个目录，按照 [下载页面说明](https://getcomposer.org/download/)
运行安装程序，下载 `composer.phar`。

在 `composer.phar` 旁边创建一个新的 `composer.bat` 文件：

使用 cmd.exe：

```shell
C:\bin> echo @php "%~dp0composer.phar" %*>composer.bat
```

使用 PowerShell：

```shell
PS C:\bin> Set-Content composer.bat '@php "%~dp0composer.phar" %*'
```

如果该目录尚未加入 PATH 环境变量，请将其添加进去。
关于如何修改 PATH 变量，请参阅 [这篇文章](https://www.computerhope.com/issues/ch000549.htm)
和/或使用你常用的搜索引擎查找。

关闭当前终端，打开一个新终端进行测试：

```shell
C:\Users\username>composer -V
```
```text
Composer version 2.4.0 2022-08-16 16:10:48
```

## Docker 镜像 {#docker-image}

Composer 以 Docker 容器的形式发布在多个地方，具体列表请参阅 [composer/docker README](https://github.com/composer/docker)。

使用示例：

```shell
docker pull composer/composer
docker run --rm -it -v "$(pwd):/app" composer/composer install
```

要把 Composer 添加到已有的 **Dockerfile** 中，只需从预构建的小体积镜像中复制二进制文件即可：

```Dockerfile
# Latest release
COPY --from=composer/composer:latest-bin /composer /usr/bin/composer

# Specific release
COPY --from=composer/composer:2-bin /composer /usr/bin/composer
```

**注意：** 使用这种方法时，你需要在镜像中手动安装其他运行时依赖；
另请参阅 https://github.com/composer/composer/blob/main/README.md#binary-dependencies 。

更多用法请阅读 [镜像说明](https://hub.docker.com/r/composer/composer)。

**注意：** Docker 相关的问题应提交到 [composer/docker 资源库](https://github.com/composer/docker/issues)。

**注意：** 你也可以把上面的镜像名 `composer/composer` 换成 `composer`。它更短，并且是 Docker 官方镜像，但不是由我们直接发布的，因此通常会延迟几天才收到新版本。**重要**：短别名镜像没有对应的仅含二进制文件的版本，所以采用 `COPY --from` 方式时，最好使用 `composer/composer` 镜像。

## 使用 Composer {#using-composer}

现在你已经安装好了 Composer，可以开始使用它了！请前往下一章，查看一个简短的演示。

[基本用法](01-basic-usage.md) &rarr;
