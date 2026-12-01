---
description: "托管和安装私有 Composer 资源包"
---

# 处理私有资源包 {#handling-private-packages}

# Private Packagist {#private-packagist}

[Private Packagist](https://packagist.com/?utm_source=getcomposer.org&utm_medium=docs&utm_campaign=privatepackages)
是由 Composer 和 Packagist.org 背后的团队提供的商业 Composer 资源库（repository）服务。
它托管你的私有资源包（package），并镜像你的第三方依赖（dependency）（包括它们的 zip 文件），
因此安装速度更快，即使 GitHub 或其他来源宕机，你也能照常部署。

Private Packagist 还可以：

- 在你推送代码后，立即通过来自 GitHub、GitLab 和 Bitbucket 的 webhook 更新资源包信息，无需等待重新构建
- 为每位开发者和每个 CI 环境提供独立的认证令牌，并按团队和资源包进行访问控制，
  与你的 GitHub、GitLab 或 Bitbucket 组织保持同步
- 提供子组织：为客户或项目提供独立的资源库，每个资源库都有各自的资源包和访问权限
- 监控你项目的 `composer.lock` 文件中的安全公告，并通过电子邮件、Slack 或 Microsoft Teams 提醒你
- 在服务器端为所有 Composer 版本拦截被标记为恶意软件的资源包版本，并可以通过冷却期暂缓新版本的发布
- 在 pull request 中发表评论，汇总所有依赖变更
- 显示哪些项目使用了某个资源包，并提供安装统计和许可证概览
- 让你向客户分发资源包，为每个客户提供一个资源库，并可按版本或到期日期限制访问

Private Packagist 既可以作为云服务使用，也可以自托管在你自己的基础设施上。

Private Packagist 的部分收入用于资助 Composer 和 Packagist.org 的开发与托管。
关于功能、价格和免费试用，请参阅
[packagist.com](https://packagist.com/?utm_source=getcomposer.org&utm_medium=docs&utm_campaign=privatepackagesmore)；
关于 Satis 与 Private Packagist 的对比，请参阅
[Satis 文档](https://composer.github.io/satis/private-packagist)。

# Satis {#satis}

[Satis](https://composer.github.io/satis/) 是一个开源的静态 `composer` 资源库生成器。
它有点像一个超轻量级、基于静态文件的 packagist，可以用来托管你公司或你自己的私有资源包的元数据。
关于如何安装、配置和运行它，请参阅 [Satis 文档](https://composer.github.io/satis/)。

# 使用私有资源库 {#using-a-private-repository}

在你的项目中，只需添加你自己的 Composer 资源库 URL，就可以 require 你的私有资源包，一切都应该顺利运行。
你不再需要在每个项目中复制所有资源库，只需要那一个会自动更新的唯一资源库。

```json
{
    "repositories": [ { "type": "composer", "url": "http://packages.example.org/" } ],
    "require": {
        "company/package": "1.2.0",
        "company/package2": "1.5.2",
        "company/package3": "dev-master"
    }
}
```

## 安全性 {#security}

为了保护你的私有资源库，你可以通过 SSH 托管它，或者通过使用客户端证书的 SSL 托管它。
在你的项目中，可以使用 `options` 参数指定与服务器的连接选项。

使用 SSH 访问自定义资源库的示例（需要 SSH2 PECL 扩展）：

```json
{
    "repositories": [{
        "type": "composer",
        "url": "ssh2.sftp://example.org",
        "options": {
            "ssh2": {
                "username": "composer",
                "pubkey_file": "/home/composer/.ssh/id_rsa.pub",
                "privkey_file": "/home/composer/.ssh/id_rsa"
            }
        }
    }]
}
```

> **提示：** 更多信息请参阅 [ssh2 上下文选项](https://secure.php.net/manual/en/wrappers.ssh2.php#refsect1-wrappers.ssh2-options)。

使用客户端证书通过 SSL/TLS（HTTPS）访问的示例：

```json
{
    "repositories": [{
         "type": "composer",
         "url": "https://example.org",
         "options": {
             "ssl": {
                 "local_cert": "/home/composer/.ssl/composer.pem"
             }
         }
    }]
}
```

> **提示：** 更多信息请参阅 [ssl 上下文选项](https://secure.php.net/manual/en/context.ssl.php)。

使用自定义 HTTP 请求头字段进行令牌认证的示例：

```json
{
    "repositories": [{
        "type": "composer",
        "url": "https://example.org",
        "options":  {
            "http": {
                "header": [
                    "API-TOKEN: YOUR-API-TOKEN"
                ]
            }
        }
    }]
}
```

## 认证 {#authentication}

认证可以通过[多种不同的方式](authentication-for-private-packages.md)进行处理。
