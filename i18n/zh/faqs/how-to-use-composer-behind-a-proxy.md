# 如何在代理后使用 Composer {#how-to-use-composer-behind-a-proxy}

和许多其他工具一样，Composer 使用环境变量来控制代理服务器的使用，
支持以下变量：

- `http_proxy` - 用于 HTTP 请求的代理
- `https_proxy` - 用于 HTTPS 请求的代理
- `CGI_HTTP_PROXY` - 在非 CLI 环境中用于 HTTP 请求的代理
- `no_proxy` - 不需要使用代理的域名

这些变量名只是一种约定，而不是官方标准，它们在不同操作系统和工具之间的演变和用法都比较复杂。
Composer 优先使用小写名称，但在适当的情况下也接受大写名称。

## 用法 {#usage}

Composer 需要为 HTTP 和 HTTPS 请求分别设置特定的环境变量。例如：

```
http_proxy=http://proxy.com:80
https_proxy=http://proxy.com:80
```

也可以使用大写名称。

### 非 CLI 环境中的用法 {#non-cli-usage}

在非 CLI 环境中，Composer 不会查找 `http_proxy` 或 `HTTP_PROXY`。如果你以这种方式运行 Composer
（例如集成到 CMS 或类似的使用场景中），则必须为 HTTP 请求使用 `CGI_HTTP_PROXY`：

```
CGI_HTTP_PROXY=http://proxy.com:80
https_proxy=http://proxy.com:80

# 也可以使用 cgi_http_proxy
```

> **注意：** CGI_HTTP_PROXY 由 Perl 于 2001 年引入，用于防止请求头被篡改；
2016 年这一漏洞被广泛报道后，它开始流行起来：https://httpoxy.org

## 语法 {#syntax}

请像上面的例子那样使用 `scheme://host:port`。虽然缺少 scheme 时默认为 http，
缺少端口时对于 http/https scheme 分别默认为 80/443，但其他工具可能要求提供这些值。

主机可以指定为 IP 地址：IPv4 使用点分十进制表示法，IPv6 则需要用方括号括起来。

### 认证 {#authorization}

Composer 支持 Basic 认证，使用 `scheme://user:pass@host:port` 语法。用户名或密码中的 URL 保留字符
必须进行百分号编码。例如：

```
user:  me@company
pass:  p@ssw$rd
proxy: http://proxy.com:80

# 百分号编码后的认证信息
me%40company:p%40ssw%24rd

scheme://me%40company:p%40ssw%24rd@proxy.com:80
```

> **注意：** 用户名和密码必须分别进行百分号编码，然后再用冒号分隔符组合起来。
用户名中不能包含冒号（即使经过百分号编码也不行），因为代理会在遇到的第一个冒号处拆分各个部分。

## HTTPS 代理服务器 {#https-proxy-servers}

Composer 支持 HTTPS 代理服务器（即使用 HTTPS 作为连接代理的 scheme），
但仅限于 PHP 7.3 及以上版本，且 curl 版本为 7.52.0 及以上。

```
http_proxy=https://proxy.com:443
https_proxy=https://proxy.com:443
```

## 为特定域名绕过代理 {#bypassing-the-proxy-for-specific-domains}

使用 `no_proxy`（或 `NO_PROXY`）环境变量设置一个以逗号分隔的域名列表，
这些域名将**不**使用代理。

```
no_proxy=example.com
# 对 example.com 及其子域名绕过代理

no_proxy=www.example.com
# 对 www.example.com 及其子域名绕过代理，但对 example.com 不绕过
```

域名可以限定到特定端口（例如 `:80`），也可以指定为 IP 地址或 CIDR 表示法的 IP 地址段。

IPv6 地址不需要像在 http_proxy/https_proxy 的值中那样用方括号括起来，不过这种格式也是可以接受的。

将值设置为 `*` 会让所有请求都绕过代理。

> **注意：** 域名开头的点没有任何意义，会在处理之前被移除。

## 已弃用的环境变量 {#deprecated-environment-variables}

Composer 最初提供了 `HTTP_PROXY_REQUEST_FULLURI` 和 `HTTPS_PROXY_REQUEST_FULLURI`，
用于帮助缓解一些行为异常的代理所导致的问题。现在已不再需要，也不再使用这两个变量。
