---
description: "在 CI 和容器中安全地缓存 Composer 下载"
---

# 缓存 Composer 依赖 {#caching-composer-dependencies}

Composer 会在其运行的机器上缓存它下载的所有内容，这样之后在同一台机器上运行时就不必再次下载。不过，CI 任务和容器构建通常是在一台全新的机器或一个全新的容器中开始的，因此除非你在构建之间持久化这份缓存（例如使用 CI 服务商的缓存功能或 Docker BuildKit 缓存挂载），否则每次构建开始时缓存都是空的。

本文介绍 Composer 缓存中哪些部分值得在构建之间持久化，以及如何安全地做到这一点。这里涉及两种缓存：

- **Composer 缓存**：Composer 自身存放已下载文件的目录，参见 [`cache-dir`](../06-config.md#cache-dir)；
- **CI 缓存**：CI 服务商提供的一项功能，它在任务结束时把某个目录以一个**缓存键**保存起来，并在之后请求相同（或匹配）键的任务开始时恢复它。

在构建之间持久化 Composer 缓存应该始终只是一种优化：缓存为空时，构建也必须产生相同的结果。

对于大多数项目，应该持久化 Composer 缓存，而不是已安装的 `vendor/` 目录。这样 Composer 就可以重用之前下载过的资源包（package）归档，而无需再次下载；同时 `composer install` 仍然会严格安装 `composer.lock` 指定的版本，并且仍然会检查构建环境的 PHP 版本和扩展是否满足这些资源包的要求。

## 缓存什么 {#what-to-cache}

Composer 缓存由几个部分组成，每个部分存放在缓存目录下各自的子目录中。你可以用以下命令打印当前机器上缓存目录的位置：

```sh
composer config cache-dir --absolute
```

这些部分是：

- **文件缓存**（[`cache-files-dir`](../06-config.md#cache-files-dir)），存放 Composer 已下载的资源包的 dist 归档（zip、tar 等）；
- **资源库元数据缓存**（[`cache-repo-dir`](../06-config.md#cache-repo-dir)），存放 Composer 为解析依赖而从 Packagist.org 等资源库（repository）获取的资源包元数据；
- **VCS 缓存**（[`cache-vcs-dir`](../06-config.md#cache-vcs-dir)），存放 VCS 资源库的克隆，用于从 `vcs` 资源库读取元数据，以及从源码安装资源包。

在构建之间持久化时，文件缓存是最节省时间的部分，因为 `composer install` 会从 dist 归档中解压每个资源包，而对于给定的 `composer.lock`，每次构建所需的归档都是相同的。Composer 会自动从文件缓存中移除旧条目：六个月未使用的归档会被删除，并且文件缓存的大小上限为 300 MiB，参见 [`cache-files-ttl`](../06-config.md#cache-files-ttl) 和 [`cache-files-maxsize`](../06-config.md#cache-files-maxsize)。资源库元数据缓存和 VCS 缓存只有在你运行 `composer clear-cache --gc` 时才会被清理，你可以在保存 CI 缓存之前运行它，防止缓存无限增长。

下面的 CI 示例持久化了整个 Composer 缓存目录，因为这是最简单的配置。只使用 `composer.lock` 运行 `composer install` 的任务主要从文件缓存中读取（对于从源码安装的资源包，还会读取 VCS 缓存），所以如果 CI 缓存的存储空间有限，你可以只持久化 `cache-files-dir`。运行 `composer update` 的任务还能从资源库元数据缓存中受益，因为此时 Composer 需要加载资源包元数据来解析依赖。

许多 CI 服务商只能保存任务工作目录内的目录，而 Composer 的默认缓存目录位于用户的主目录中。你可以设置 `COMPOSER_CACHE_DIR` 环境变量，把 Composer 缓存移到工作目录中，这样 CI 缓存就可以从一个已知路径保存它：

```sh
COMPOSER_CACHE_DIR="$PWD/.composer-cache" composer install --no-interaction --prefer-dist
```

把项目中的这类缓存目录添加到 `.gitignore`；如果你从同一份检出代码构建镜像，还要添加到 `.dockerignore`，这样它就不会显示为未跟踪的更改，也不会进入归档、Docker 构建上下文和代码分析中。

CI 缓存通常在任务之间共享，而且常常在分支之间共享，所以不要把凭据、`auth.json`、SSH 密钥、令牌或其他机密信息放到它保存的路径中。特别是，应该持久化 Composer 缓存目录，而不是整个 [`COMPOSER_HOME`](../03-cli.md#composer_home) 目录，因为后者可能包含 `auth.json`。

## 缓存下载，而不是已安装的依赖 {#cache-downloads-not-installed-dependencies}

在 CI 缓存中持久化 `vendor/` 可能很诱人，因为恢复它就可以跳过 `composer install`，但这往往并不更快：`vendor/` 通常包含大量小文件，而在大多数 CI 系统上，保存和恢复大量小文件比保存和恢复 Composer 缓存中少量较大的归档要花更长时间。恢复的 `vendor/` 也很容易与当前任务中全新安装所产生的结果不同。它的内容不只取决于 `composer.lock`，还取决于 `--no-dev` 或 `--optimize-autoloader` 等安装选项、Composer 插件（plugin）或脚本（script）生成的文件，以及对 `vendor/` 内文件所做的任何修改，而 `composer install` 既不会检测也不会撤销这些修改。

恢复的 Composer 缓存不会导致这些问题：它只提供已下载的归档，Composer 仍然会读取 `composer.lock`、检查平台要求，并像没有缓存时一样把每个资源包安装到 `vendor/` 中。因此，持久化 Composer 缓存是一个很好的默认选择。只有当每个恢复 `vendor/` 的任务都使用相同的安装选项、PHP 版本和 PHP 扩展，并且你把这些全部包含在缓存键中时，才持久化 `vendor/`。

应用程序应该始终把 `composer.lock` 提交到版本控制中，并在 CI 中运行 `composer install`。恢复的 Composer 缓存只应该通过避免下载来加快安装，而不是取代安装。

## 缓存键 {#cache-keys}

CI 缓存会把每个保存的目录以一个缓存键存为一个条目，并在之后的任务请求某个键时恢复与之匹配的条目。好的缓存键既能防止构建恢复由不兼容的构建环境创建的条目，又能让构建重用依赖变更之前创建的条目。

无论在什么 PHP 版本或操作系统上下载，文件缓存中的 dist 归档都是相同的，因此一个项目的所有任务（例如 PHP 版本矩阵中的各个任务）通常可以共享同一个 Composer 缓存条目。

持久化 Composer 缓存时，请配置回退键（在 GitHub Actions 中称为 `restore-keys`，在 GitLab 中称为 `fallback_keys`），这样当 `composer.lock` 发生变化、没有条目与其键匹配时，CI 缓存会转而恢复之前某个 `composer.lock` 的最新条目。大多数归档仍然相同，因此 Composer 只需要下载发生变化的资源包。

持久化 `vendor/` 时，不要使用回退键，并且要在键中包含 `composer.lock` 的哈希值、安装选项、PHP 版本以及已启用的 PHP 扩展列表。`composer install` 会根据 PHP 版本和扩展检查已锁定资源包的平台要求（除非你使用 `--ignore-platform-reqs`），而从不同环境恢复的 `vendor/` 会跳过这一检查。

运行 `composer update` 的 CI 任务（例如针对最新依赖版本进行测试的库任务）需要采用不同的方法。此时基于 `composer.lock` 哈希值的键在每次运行中都相同，因为它是根据已提交的文件（或者根本没有文件）计算的，而不是根据实际安装的版本计算的。大多数 CI 服务商不会覆盖已有的条目，因此 Composer 缓存只会保存一次，之后永远不会更新为更新版本的资源包。正确的做法是，用 `composer.json` 的哈希值加上一个每次运行都不同的值来构建键，并使用该键的前缀作为回退键，这样每次运行都会恢复最新的条目并保存一个新条目。以 GitHub Actions 为例：

```yaml
key: composer-${{ hashFiles('composer.json') }}-${{ github.run_id }}
restore-keys: |
  composer-${{ hashFiles('composer.json') }}-
  composer-
```

有些 CI 服务商允许来自不受信任贡献者（例如 fork）的 pull request 任务保存 CI 缓存条目，而受信任分支上的任务之后会恢复这些条目。这样的任务可能会保存包含被篡改的资源包归档的 Composer 缓存，之后受信任的构建就会安装它们。请按照 CI 服务商的安全文档，不要让不受信任的任务保存会被受信任任务恢复的缓存条目，并且永远不要把机密信息放进 CI 缓存。

## GitHub Actions {#github-actions}

对于大多数工作流，[ramsey/composer-install](https://github.com/ramsey/composer-install) 是最简单的选择。它会运行 `composer install`，并默认把 Composer 缓存目录持久化到 CI 缓存中，因此你通常不需要单独的缓存步骤，也不需要自定义 `COMPOSER_CACHE_DIR`：

```yaml
- uses: shivammathur/setup-php@v2
  with:
    php-version: ${{ matrix.php }}

- uses: ramsey/composer-install@v4
```

如果你需要显式控制缓存的路径或键，请直接使用 `actions/cache`。下面的示例把 Composer 缓存移到工作区中，以基于 `composer.lock` 的键保存它，并在没有条目与当前 `composer.lock` 匹配时，恢复以 `composer-` 开头的最新条目：

```yaml
jobs:
  tests:
    runs-on: ubuntu-latest
    env:
      COMPOSER_CACHE_DIR: ${{ github.workspace }}/.composer-cache
    steps:
      - uses: actions/checkout@v7

      - uses: actions/cache@v6
        with:
          path: .composer-cache
          key: composer-${{ hashFiles('composer.lock') }}
          restore-keys: |
            composer-

      - name: Install dependencies
        run: composer install --no-interaction --prefer-dist --no-progress
```

在任务（job）上而不是在单个步骤上设置 `COMPOSER_CACHE_DIR`，可以让该任务中的每条 Composer 命令都使用这个持久化的目录。

当工作流针对来自 fork 的 pull request 运行时，请遵循 GitHub Actions 的缓存安全指南（参见[缓存键](#cache-keys)），使这些任务无法保存会被受信任分支上的任务恢复的缓存条目。

## GitLab CI/CD {#gitlab-cicd}

GitLab 可以根据 `composer.lock` 的内容计算缓存键。GitLab 只缓存项目目录内的路径，因此示例把 Composer 缓存移到了那里：

```yaml
variables:
  COMPOSER_CACHE_DIR: "$CI_PROJECT_DIR/.composer-cache"

default:
  cache:
    key:
      files:
        - composer.lock
    paths:
      - .composer-cache/
  before_script:
    - composer install --no-interaction --prefer-dist --no-progress
```

使用这个键时，`composer.lock` 一旦发生变化，就会从空的 Composer 缓存开始。要重用之前某个 `composer.lock` 的归档，可以使用不随 `composer.lock` 变化的键，或者在 `cache:fallback_keys` 中列出旧的键。如果项目没有 `composer.lock`，GitLab 会使用永远不变的键 `default`，替代方案参见[缓存键](#cache-keys)。

## Bitbucket Pipelines {#bitbucket-pipelines}

Bitbucket Pipelines 提供了一个预定义的 `composer` 缓存。它总是保存 `~/.composer/cache`，但在许多环境中 Composer 使用的是另一个缓存目录，例如官方 `composer` Docker 镜像中的 `/tmp/cache`，或遵循 XDG 规范的系统上的 `~/.cache/composer`。请把 `COMPOSER_CACHE_DIR` 设置为 `~/.composer/cache`，否则 Bitbucket 保存的会是一个空目录，而 Composer 在每次构建时都会重新下载所有内容，而且不会报任何错误：

```yaml
pipelines:
  default:
    - step:
        caches:
          - composer
        script:
          - export COMPOSER_CACHE_DIR="$HOME/.composer/cache"
          - composer install --no-interaction --prefer-dist --no-progress
```

预定义缓存的条目一经保存就不会再更新，并且只有在一周未使用后才会被删除，因此在此期间新加入 `composer.lock` 的资源包在每次构建时都会被下载。如果你希望每当依赖变化时都保存一个新条目，或者需要使用不同的路径，请定义一个自定义缓存，并使用基于 `composer.lock` 的键。

## CircleCI {#circleci}

CircleCI 的缓存条目是不可变的：一个条目一旦以某个键保存，就永远不会更新。请在键中包含 `composer.lock` 的校验和，这样依赖变化时就会保存一个新条目。在运行 Composer 之前恢复缓存，之后再保存它。示例把 Composer 缓存移到工作目录中，这样就可以在 `save_cache` 中使用相同的相对路径：

```yaml
steps:
  - checkout
  - restore_cache:
      keys:
        - composer-v1-{{ checksum "composer.lock" }}
        - composer-v1-
  - run:
      name: Install dependencies
      command: |
        export COMPOSER_CACHE_DIR="$PWD/.composer-cache"
        composer install --no-interaction --prefer-dist --no-progress
  - save_cache:
      key: composer-v1-{{ checksum "composer.lock" }}
      paths:
        - .composer-cache
```

要丢弃之前保存的所有条目（例如在缓存损坏之后），请把两处键前缀中的 `v1` 都改为 `v2`。

## Docker 和 BuildKit {#docker-and-buildkit}

在 Docker 构建中，BuildKit 缓存挂载可以让 Composer 缓存从一次构建持续保留到下一次构建，而不会被复制到最终生成的镜像中：

```dockerfile
# syntax=docker/dockerfile:1
FROM php:8.4-cli
RUN apt-get update && apt-get install -y --no-install-recommends git unzip \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY . .
RUN --mount=type=bind,from=composer/composer:2-bin,source=/composer,target=/usr/bin/composer \
    --mount=type=cache,target=/tmp/composer-cache \
    COMPOSER_CACHE_DIR=/tmp/composer-cache \
    composer install --no-interaction --prefer-dist --no-progress
```

请在与应用程序运行镜像具有相同 PHP 版本和扩展的镜像中运行 `composer install`。这个示例的做法是直接在应用程序镜像中安装，并且只在安装步骤期间从 [`composer/composer:2-bin` 镜像](../00-intro.md#docker-image)挂载 Composer 二进制文件，因此 Composer 二进制文件不会出现在最终生成的镜像中。不要改为在完整的 `composer` 或 `composer/composer` 镜像中运行安装：它们附带的是最新的 PHP 版本，且只有少数扩展，因此对于许多项目来说，`composer install` 会无法通过平台要求检查，或者生成一个面向与应用程序实际运行环境不同的 PHP 环境的 `vendor/` 目录。

BuildKit 会把缓存挂载保留在执行构建的构建器上。它们不会包含在 `--cache-to` 等导出的构建缓存中，因此在每个任务都从全新状态开始的 CI 运行器上，每次构建时缓存挂载都是空的，除非你使用持久化的构建器，或者使用 [buildkit-cache-dance](https://github.com/reproducible-containers/buildkit-cache-dance) 这类能保存和恢复缓存挂载的工具。

在 `.dockerignore` 中排除 `vendor/` 和项目内的任何 Composer 缓存目录，这样 `COPY . .` 就不会把它们复制到镜像中。

与 Composer 缓存无关，只要某个构建步骤（一个层）之前复制的文件没有变化，Docker 就会重用该步骤的结果。因此，如果把 `COPY . .` 放在 `composer install` 之前，应用程序源码的任何变化都会导致重新执行安装。如果你的 Composer 脚本和插件不需要应用程序源码，可以先只复制 `composer.json` 和 `composer.lock`，执行安装，之后再复制其余源码，这样只有依赖变化时才会重新执行安装步骤。由于在复制源码之前无法生成自动加载器（autoloader），请在单独的步骤中生成它：

```dockerfile
COPY composer.json composer.lock ./
RUN --mount=type=bind,from=composer/composer:2-bin,source=/composer,target=/usr/bin/composer \
    --mount=type=cache,target=/tmp/composer-cache \
    COMPOSER_CACHE_DIR=/tmp/composer-cache \
    composer install --no-interaction --prefer-dist --no-progress --no-autoloader
COPY . .
RUN --mount=type=bind,from=composer/composer:2-bin,source=/composer,target=/usr/bin/composer \
    composer dump-autoload --optimize
```

每个调用 `composer` 的 `RUN` 步骤（例如上面的 `composer dump-autoload` 步骤）都需要绑定挂载，因为 Composer 二进制文件只在挂载期间可用。

如果你的脚本或插件确实需要应用程序文件，请继续在 `composer install` 之前复制完整的源码。不要仅仅为了更多地重用层，就用 `--no-scripts` 或 `--no-plugins` 禁用脚本或插件，因为这样生成的 `vendor/` 目录会缺少它们生成的内容。

## 诊断缓存问题 {#diagnosing-cache-problems}

当恢复了缓存的构建与没有缓存的构建表现不同时，首先在不恢复缓存的情况下重新运行一次（例如通过更改缓存键），以确定问题是否真的出在缓存上。在本地，你可以用以下命令找到并清空 Composer 缓存：

```sh
composer config cache-dir --absolute
composer clear-cache
```

在 CI 中，还要检查恢复的条目是以哪个键保存的，以及是由哪个任务、分支和构建环境保存的。恢复的 `vendor/` 目录过时，最常见的原因是缓存键没有考虑到安装选项、Composer 插件或脚本生成的文件，或者 `vendor/` 内被修改过的文件。

一个可靠的缓存配置具备三个特性：没有恢复任何缓存条目时构建仍然可以正常工作；恢复的条目永远不会提供机密信息；缓存键能防止构建恢复为不同构建环境安装的 `vendor/` 目录。

## 延伸阅读 {#further-reading}

- [Composer 配置：缓存设置](../06-config.md#cache-dir)
- [Composer 命令行：`clear-cache`](../03-cli.md#clear-cache--clearcache--cc)
- [GitHub Actions 依赖缓存](https://docs.github.com/actions/reference/workflows-and-actions/dependency-caching)
- [ramsey/composer-install](https://github.com/ramsey/composer-install)
- [GitLab CI/CD 缓存示例](https://docs.gitlab.com/ci/caching/examples/)
- [Bitbucket Pipelines 依赖缓存](https://support.atlassian.com/bitbucket-cloud/docs/cache-dependencies/)
- [CircleCI 依赖缓存](https://circleci.com/docs/guides/optimize/caching/)
