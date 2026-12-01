# 如何安全地安装不受信任的资源包？以超级用户或 root 身份运行 Composer 安全吗？ {#how-do-i-install-untrusted-packages-safely-is-it-safe-to-run-composer-as-superuser-or-root}

## 为什么我会看到“Do not run Composer as root/super user”警告或错误？ {#why-am-i-seeing-a-do-not-run-composer-as-rootsuper-user-warningerror}

出于下文详述的原因，一直以来都不建议以 root 身份运行 Composer。

从 Composer 2.4.2 起，如果以 root 身份运行，并且没有迹象表明用户是有意这样做的，插件会被自动禁用。用户可以通过以下两种方式表示同意：

- 如果以交互方式运行，Composer 会询问你是否确定要继续以 root 身份运行。如果以非交互方式运行，插件会被禁用，除非……
- 如果将环境变量 [COMPOSER_ALLOW_SUPERUSER](../03-cli.md#composer_allow_superuser)
  设置为 `1`，同样表示你有意以 root 身份运行 Composer，并接受这样做的风险。

## 以超级用户或 root 身份运行 Composer 安全吗？ {#is-it-safe-to-run-composer-as-superuser-or-root}

某些 Composer 命令，包括 `exec`、`install` 和 `update`，允许第三方代码在你的系统上执行。
这源自 Composer 的“插件（plugins）”和“脚本（scripts）”功能。插件和脚本拥有运行 Composer 的
用户账户的全部权限。因此，强烈建议**避免以超级用户或 root 身份运行 Composer**。所有命令还会派发
可被插件捕获的事件，所以除非显式禁用，已安装的插件会在**每一条** Composer 命令中被加载和执行。

你可以使用以下语法在安装或更新资源包时禁用插件和脚本，这样就只会执行 Composer 自身的代码，
而不会执行任何第三方代码：

```shell
php composer.phar install --no-plugins --no-scripts ...
php composer.phar update --no-plugins --no-scripts ...
```

我们曾见过这样的情况：在某些操作系统上，通过特意构造的 `composer.json` 可以触发执行资源库中的文件。
因此，一般来说，如果你确实要安装不受信任的依赖，应该把它们完全隔离在容器或类似的沙箱环境中。

另外请注意，`exec` 命令始终以运行 `composer` 的用户身份执行第三方代码。

关于如何关闭这些警告，详见环境变量 [COMPOSER_ALLOW_SUPERUSER](../03-cli.md#composer_allow_superuser)。

## 在 Docker/Podman 容器中运行 Composer {#running-composer-inside-dockerpodman-containers}

Composer 会尽力检测自己是否运行在容器中，如果是，则允许以 root 身份运行，不会有任何问题。
但如果检测失败，你会看到警告，并且插件会被禁用，除非你设置了环境变量
[COMPOSER_ALLOW_SUPERUSER](../03-cli.md#composer_allow_superuser)。
