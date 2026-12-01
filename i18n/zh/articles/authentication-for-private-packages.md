---
description: "访问私有托管的资源包/资源库"
---

# 私有托管资源包和资源库的认证 {#authentication-for-privately-hosted-packages-and-repositories}

你的[私有资源包服务器](handling-private-packages.md)或版本控制系统很可能使用了一种或多种认证方式来保护。
为了让你的项目能够访问这些资源包（package）和资源库（repository），你需要告诉 Composer 如何与托管它们的服务器进行认证。

# 认证原则 {#authentication-principles}

每当 Composer 遇到受保护的 Composer 资源库时，它会先尝试使用已定义的凭据进行认证。
如果这些凭据都不适用，它会提示你输入凭据并将其保存下来（如果 Composer 能够获取令牌，则保存令牌）。

|                        类型                         | 是否可通过提示生成？ |
|:---------------------------------------------------:|:--------------------:|
|              [http-basic](#http-basic)              |          是          |
|       [内联 http-basic](#inline-http-basic)         |          否          |
|             [HTTP Bearer](#http-bearer)             |          否          |
|          [自定义请求头](#custom-headers)            |          否          |
|   [内联自定义请求头](#inline-custom-headers)        |          否          |
|            [gitlab-oauth](#gitlab-oauth)            |          是          |
|            [gitlab-token](#gitlab-token)            |          是          |
|            [github-oauth](#github-oauth)            |          是          |
|         [bitbucket-oauth](#bitbucket-oauth)         |          是          |
| [客户端 TLS 证书](#client-tls-certificates)         |          否          |
|           [forgejo-token](#forgejo-token)           |          是          |

有时无法进行自动认证，或者你可能希望预先定义认证凭据。

凭据可以存储在 4 个不同的位置：项目的 `auth.json`、全局 `auth.json`、`composer.json` 文件本身，或者 `COMPOSER_AUTH` 环境变量中。

## 在项目的 auth.json 中进行认证 {#authentication-in-authjson-per-project}

使用这种认证存储方式时，`auth.json` 文件位于与项目 `composer.json` 文件相同的目录中。
你可以通过命令行创建和编辑该文件，也可以手动创建或编辑它。

> **注意：请确保 `auth.json` 文件已加入 `.gitignore`**，以免凭据泄露到 git 历史记录中。

## 全局认证凭据 {#global-authentication-credentials}

如果你不想为每个项目单独提供凭据，那么全局存储凭据可能是更好的选择。
这些凭据存储在 Composer 主目录下的全局 `auth.json` 中。

### 通过命令行编辑全局凭据 {#command-line-global-credential-editing}

所有认证方式都可以通过命令行进行编辑：

- [http-basic](#command-line-http-basic)
- [内联 http-basic](#command-line-inline-http-basic)
- [HTTP Bearer](#command-line-http-bearer-authentication)
- [自定义请求头](#command-line-custom-headers)
- [gitlab-oauth](#command-line-gitlab-oauth)
- [gitlab-token](#command-line-gitlab-token)
- [github-oauth](#command-line-github-oauth)
- [bitbucket-oauth](#command-line-bitbucket-oauth)
- [forgejo-token](#command-line-forgejo-token)

### 手动编辑全局认证凭据 {#manually-editing-global-authentication-credentials}

> **注意：** 不建议手动编辑认证选项，因为这可能导致 json 格式无效。建议优先使用[命令行](#command-line-global-credential-editing)。

如需手动编辑，请运行：

```shell
php composer.phar config --global --editor [--auth]
```

各种认证方式的具体实现请参见对应章节：

- [http-basic](#manual-http-basic)
- [内联 http-basic](#manual-inline-http-basic)
- [HTTP Bearer](#manual-http-bearer-authentication)
- [自定义请求头](#manual-custom-headers)
- [内联自定义请求头](#manual-inline-custom-headers)
- [gitlab-oauth](#manual-gitlab-oauth)
- [gitlab-token](#manual-gitlab-token)
- [github-oauth](#manual-github-oauth)
- [bitbucket-oauth](#manual-bitbucket-oauth)
- [客户端 TLS 证书](#manual-client-certificates)
- [forgejo-token](#manual-forgejo-token)

不使用命令行而手动编辑该文件，可能会导致 json 格式无效的错误。
要修复这类错误，你需要在编辑器中打开该文件并修正错误。要查找全局 `auth.json` 的位置，请执行：

```shell
php composer.phar config --global home
```

如果全局 `auth.json` 存在，它就位于该目录中。

你可以用自己喜欢的编辑器打开该文件并修正错误。

## 在 composer.json 文件中进行认证 {#authentication-in-composerjson-file-itself}

> **注意：** **不推荐这种方式**，因为任何能够访问 composer.json 的人都能看到这些凭据，
> 无论是通过 git 这样的版本控制系统共享该文件，还是攻击者获得了生产服务器文件的（读取）权限。

你也可以在每个项目的 `composer.json` 中添加凭据，既可以写在 `config` 部分，也可以直接写在资源库定义中。

## 使用 COMPOSER_AUTH 环境变量进行认证 {#authentication-using-the-composer_auth-environment-variable}

> **注意：** 使用命令行环境变量的方式同样存在安全隐患。
> 这些凭据很可能会保存在内存中，并且在关闭会话时可能被持久化到 `~/.bash_history`（linux）
> 或 `ConsoleHost_history.txt`（Windows 上的 PowerShell）这样的文件中。

向 Composer 提供凭据的最后一种方式是使用 `COMPOSER_AUTH` 环境变量。
这些变量既可以作为命令行变量传入，也可以设置为实际的环境变量。
关于该环境变量的用法，请阅读[这里](../03-cli.md#composer_auth)。

# 认证方式 {#authentication-methods}

## http-basic {#http-basic}

### 通过命令行配置 http-basic {#command-line-http-basic}

```shell
php composer.phar config [--global] http-basic.repo.example.org username password
```

在上面的命令中，配置键 `http-basic.repo.example.org` 由两部分组成：

- `http-basic` 是认证方式。
- `repo.example.org` 是资源库的主机名，你需要将其替换为你的资源库的主机名。

### 手动配置 http-basic {#manual-http-basic}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "http-basic": {
        "example.org": {
            "username": "username",
            "password": "password"
        }
    }
}
```

## 内联 http-basic {#inline-http-basic}

使用内联 http-basic 认证方式时，凭据不会存储在项目或全局的单独 `auth.json` 中，
而是存储在 `composer.json` 或全局配置中定义 Composer 资源库的位置。

请确保用户名和密码已按照 [RFC 3986](https://www.rfc-editor.org/rfc/rfc3986#section-2.1)（2.1. 百分号编码）进行编码。
例如，如果用户名是电子邮件地址，则需要写成 `name%40example.com`。

### 通过命令行配置内联 http-basic {#command-line-inline-http-basic}

```shell
php composer.phar config [--global] repositories.unique-name composer https://username:password@repo.example.org
```

### 手动配置内联 http-basic {#manual-inline-http-basic}

```shell
php composer.phar config [--global] --editor
```

```json
{
    "repositories": [
        {
            "type": "composer",
            "url": "https://username:password@example.org"
        }
    ]
}
```

## HTTP Bearer {#http-bearer}

### 通过命令行配置 HTTP Bearer 认证 {#command-line-http-bearer-authentication}

```shell
php composer.phar config [--global] bearer.repo.example.org token
```

在上面的命令中，配置键 `bearer.repo.example.org` 由两部分组成：

- `bearer` 是认证方式。
- `repo.example.org` 是资源库的主机名，你需要将其替换为你的资源库的主机名。

### 手动配置 HTTP Bearer 认证 {#manual-http-bearer-authentication}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "bearer": {
        "example.org": "TOKEN"
    }
}
```

## custom-headers {#custom-headers}

对于需要基于请求头进行认证的私有资源库，可以使用自定义 HTTP 请求头进行认证。

### 通过命令行配置 custom-headers {#command-line-custom-headers}

```shell
php composer.phar config [--global] custom-headers.repo.example.org "API-TOKEN: YOUR-API-TOKEN" "X-CUSTOM-HEADER: Value"
```

在上面的命令中，配置键 `custom-headers.repo.example.org` 由两部分组成：

- `custom-headers` 是认证方式。
- `repo.example.org` 是资源库的主机名，你需要将其替换为你的资源库的主机名。

你可以将多个自定义请求头作为单独的参数传入。每个请求头都必须使用标准的 HTTP 请求头格式 `"Header-Name: Header-Value"`。

### 手动配置 custom-headers {#manual-custom-headers}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "custom-headers": {
        "repo.example.org": [
            "API-TOKEN: YOUR-API-TOKEN",
            "X-CUSTOM-HEADER: Value"
        ]
    }
}
```

## 内联 custom-headers {#inline-custom-headers}

### 手动配置内联 custom-headers {#manual-inline-custom-headers}

使用内联 custom-headers 认证方式时，自定义请求头作为资源库配置的一部分，直接定义在 `composer.json` 文件中。

```shell
php composer.phar config [--global] --editor
```

```json
{
    "repositories": [
        {
            "type": "composer",
            "url": "https://repo.example.org",
            "options": {
                "http": {
                    "header": [
                        "API-TOKEN: YOUR-API-TOKEN",
                        "X-CUSTOM-HEADER: Value"
                    ]
                }
            }
        }
    ]
}
```

## gitlab-oauth {#gitlab-oauth}

> **注意：** 要让 gitlab 认证在私有 gitlab 实例上生效，
> [`gitlab-domains`](../06-config.md#gitlab-domains) 部分中也必须包含该 URL。

### 通过命令行配置 gitlab-oauth {#command-line-gitlab-oauth}

```shell
php composer.phar config [--global] gitlab-oauth.gitlab.example.org token
```

在上面的命令中，配置键 `gitlab-oauth.gitlab.example.org` 由两部分组成：

- `gitlab-oauth` 是认证方式。
- `gitlab.example.org` 是 GitLab 实例的主机名，你需要将其替换为你的 GitLab 实例的主机名；
  如果你没有自托管的 GitLab 实例，则使用 `gitlab.com`。

### 手动配置 gitlab-oauth {#manual-gitlab-oauth}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "gitlab-oauth": {
        "example.org": "token"
    }
}
```

## gitlab-token {#gitlab-token}

> **注意：** 要让 gitlab 认证在私有 gitlab 实例上生效，
> [`gitlab-domains`](../06-config.md#gitlab-domains) 部分中也必须包含该 URL。

要创建新的访问令牌，请前往 [GitLab 上的访问令牌页面](https://gitlab.com/-/user_settings/personal_access_tokens)
（或私有实例上对应的 URL）创建一个新令牌。更多信息请参阅
[GitLab 访问令牌文档](https://docs.gitlab.com/ee/user/profile/personal_access_tokens.html#creating-a-personal-access-token)。

手动创建 gitlab 令牌时，请确保它具有 `read_api` 或 `api` 权限范围。

### 通过命令行配置 gitlab-token {#command-line-gitlab-token}

```shell
php composer.phar config [--global] gitlab-token.gitlab.example.org token
```

在上面的命令中，配置键 `gitlab-token.gitlab.example.org` 由两部分组成：

- `gitlab-token` 是认证方式。
- `gitlab.example.org` 是 GitLab 实例的主机名，你需要将其替换为你的 GitLab 实例的主机名；
  如果你没有自托管的 GitLab 实例，则使用 `gitlab.com`。

### 手动配置 gitlab-token {#manual-gitlab-token}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "gitlab-token": {
        "example.org": "token"
    }
}
```

### GitLab CI 作业令牌 {#gitlab-ci-job-tokens}

在 GitLab CI 作业中，你可以使用临时的 `CI_JOB_TOKEN` 代替个人访问令牌进行认证，
只需将其与用户名 `gitlab-ci-token` 一起保存：

```shell
php composer.phar config [--global] -- gitlab-token.gitlab.example.org gitlab-ci-token "${CI_JOB_TOKEN}"
```

之后 Composer 会以 `JOB-TOKEN` 请求头的形式发送作业令牌（以这种方式从 `vcs` 资源库下载 dist 压缩包需要 GitLab 19.3 或更高版本）。
GitLab 的 Composer 资源包仓库是个例外：它只接受通过 HTTP basic 认证、以 `gitlab-ci-token` 为用户名传递的作业令牌，
因此 Composer 在那里会使用这种方式。注意，作业令牌必须被
[允许访问](https://docs.gitlab.com/ci/jobs/ci_job_token/#control-job-token-access-to-your-project)
它要从中获取资源包的项目。

## github-oauth {#github-oauth}

GitHub 目前提供两种访问令牌：

- [细粒度令牌（Fine-grained tokens）](https://github.com/settings/personal-access-tokens)
- [经典令牌（Tokens (classic)）](https://github.com/settings/personal-access-tokens)

它们位于 [Settings](https://github.com/settings/profile) 中左侧菜单的最底部（[Developer options](https://github.com/settings/apps)）。要创建新的访问令牌，请前往 [GitHub 上的令牌设置页面](https://github.com/settings/personal-access-tokens)并[生成新令牌](https://github.com/settings/personal-access-tokens/new)。

关于[个人访问令牌（Personal Access Tokens）](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)的更多信息请参阅相关文档。

[推荐](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#types-of-personal-access-tokens)使用细粒度令牌，
因为你可以更严格地控制它能访问的内容。Composer 需要对资源库元数据和内容的只读访问权限。

大多数情况下，一个对公共资源库具有只读访问权限的细粒度令牌就足够了。即使不授予任何额外权限，这类令牌也能[提高你的 API 速率限制](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)。

以下情况需要额外的权限：

- 你在 `composer.json` 文件中使用了指向私有资源库的 `vcs` 类型 `repositories` 条目。
- 你通过 HTTPS（而不是 SSH 等方式）克隆私有资源库的 `source` 或下载其 `dist` 文件。

在这些情况下，请创建一个对“contents”具有只读访问权限的细粒度令牌。该令牌可以绑定到你或组织的所有资源库，也可以只限定于选定的资源库。

截至 2025 年 11 月，细粒度令牌有一个限制：一次只能用来访问单个用户*或*单个组织的私有资源库。相关详情可以查阅 [GitHub 文档](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens#fine-grained-personal-access-tokens-limitations)。如果你需要使用来自不同组织的资源库，请检查按目录配置认证是否能满足你的需求。

作为最后的选择，具有 `repo` 权限范围的“经典”令牌可以广泛访问你的所有私有资源库——包括写入权限以及更多权限。完整列表请参阅[权限范围文档](https://docs.github.com/en/developers/apps/building-oauth-apps/scopes-for-oauth-apps)。使用这类令牌时请务必谨慎。

无论使用哪种类型的令牌，我们都建议使用有效期有限的令牌。这样可以在令牌泄露时减小风险。

### 通过命令行配置 github-oauth {#command-line-github-oauth}

```shell
php composer.phar config [--global] github-oauth.github.com token
```

在上面的命令中，配置键 `github-oauth.github.com` 由两部分组成：

- `github-oauth` 是认证方式。
- `github.com` 是该令牌适用的主机名。对于 GitHub，你通常不需要修改它。

### 手动配置 github-oauth {#manual-github-oauth}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "github-oauth": {
        "github.com": "token"
    }
}
```

## bitbucket-oauth {#bitbucket-oauth}

Bitbucket 驱动通过 Bitbucket REST API 使用 OAuth 访问你的私有资源库。要使用该驱动，你需要创建一个 OAuth consumer，
请参阅 [Atlassian 的文档](https://support.atlassian.com/bitbucket-cloud/docs/use-oauth-on-bitbucket-cloud/)。
你需要填写一个回调 URL 以满足 Bitbucket 的要求，但该地址不需要指向任何地方，Composer 也不会使用它。

创建的 consumer 至少需要具有“Repository > Read”权限。

### 通过命令行配置 bitbucket-oauth {#command-line-bitbucket-oauth}

```shell
php composer.phar config [--global] bitbucket-oauth.bitbucket.org consumer-key consumer-secret
```

在上面的命令中，配置键 `bitbucket-oauth.bitbucket.org` 由两部分组成：

- `bitbucket-oauth` 是认证方式。
- `bitbucket.org` 是该令牌适用的主机名。除非你有私有实例，否则不需要修改它。

### 手动配置 bitbucket-oauth {#manual-bitbucket-oauth}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "bitbucket-oauth": {
        "bitbucket.org": {
            "consumer-key": "key",
            "consumer-secret": "secret"
        }
    }
}
```

### Bitbucket API 令牌 {#bitbucket-api-tokens}

除了 OAuth consumer，你还可以使用 Atlassian API 令牌。请在[你的 Atlassian 账户](https://id.atlassian.com/manage-profile/security/api-tokens)中
创建一个具有 `read:repository:bitbucket` 权限范围的令牌。

拿到令牌后，使用 HTTP Basic 认证进行配置，以你的 Atlassian 账户电子邮件作为用户名，令牌作为密码：

```shell
php composer.phar config [--global] http-basic.bitbucket.org your@email.com api-token
```

或者在 `auth.json` 中手动配置：

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "http-basic": {
        "bitbucket.org": {
            "username": "your@email.com",
            "password": "api-token"
        }
    }
}
```

## 客户端 TLS 证书 {#client-tls-certificates}

用于访问需要客户端 TLS 证书的私有资源库。

关于全局或项目范围的配置，
请参阅[处理私有资源包：安全性部分](handling-private-packages.md#security)。

### 手动配置客户端证书 {#manual-client-certificates}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "client-certificate": {
        "repo.example.org": {
            "local_cert": "/path/to/certificate",
            "local_pk": "/path/to/key",
            "passphrase": "MySecretPassword"
        }
    }
}
```

支持的选项有 `local_cert`（必填）、`local_pk`、`passphrase`。
有关这些选项的更多信息，请参阅 [SSL 上下文选项](https://www.php.net/manual/en/context.ssl.php)

以下选项可以省略：

- `local_pk`：证书和私钥保存在同一个文件中时；
- `passphrase`：私钥没有密码时。

## forgejo-token {#forgejo-token}

> **注意：** 要让认证在私有 Forgejo 实例上生效，
> [`forgejo-domains`](../06-config.md#forgejo-domains) 部分中也必须包含该域名。

要创建新的访问令牌，请前往 [Forgejo 上的应用页面](https://codeberg.org/user/settings/applications)
（或私有实例上对应的 URL）创建一个新的访问令牌。更多信息请参阅
[Forgejo 访问令牌文档](https://docs.codeberg.org/advanced/access-token/)。

创建 Forgejo 访问令牌时，请确保它具有 `read:repository` 权限范围。

### 通过命令行配置 forgejo-token {#command-line-forgejo-token}

```shell
php composer.phar config [--global] forgejo-token.forgejo.example.org username access-token
```

在上面的命令中，配置键 `forgejo-token.forgejo.example.org` 由两部分组成：

- `forgejo-token` 是认证方式。
- `forgejo.example.org` 是 Forgejo 实例的主机名，你需要将其替换为你的 Forgejo 实例的主机名；
  如果你没有自托管的 Forgejo 实例，则使用 `codeberg.org`。

### 手动配置 forgejo-token {#manual-forgejo-token}

```shell
php composer.phar config [--global] --editor --auth
```

```json
{
    "forgejo-token": {
        "forgejo.example.org": {
            "username": "forgejo-user",
            "token": "access-token"
        }
    }
}
```
