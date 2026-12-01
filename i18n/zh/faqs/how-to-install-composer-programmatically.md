# 如何以编程方式安装 Composer？ {#how-do-i-install-composer-programmatically}

正如下载页面中所说明的，安装脚本中包含一个校验和，它会随着安装程序代码的变化而变化，
因此不应长期依赖它。

另一种方法是使用下面这个脚本，它只能配合 UNIX 工具使用：

```shell
#!/bin/sh

EXPECTED_CHECKSUM="$(php -r 'copy("https://composer.github.io/installer.sig", "php://stdout");')"
php -r "copy('https://getcomposer.org/installer', 'composer-setup.php');"
ACTUAL_CHECKSUM="$(php -r "echo hash_file('sha384', 'composer-setup.php');")"

if [ "$EXPECTED_CHECKSUM" != "$ACTUAL_CHECKSUM" ]
then
    >&2 echo 'ERROR: Invalid installer checksum'
    rm composer-setup.php
    exit 1
fi

php composer-setup.php --quiet
RESULT=$?
rm composer-setup.php
exit $RESULT
```

该脚本失败时以 1 退出，成功时以 0 退出，并且在没有错误发生时不会输出任何内容。

另外，如果你想依赖安装程序的某个确切副本，可以从 GitHub 的历史记录中获取特定版本。
只要你信任 GitHub 的服务器，提交哈希就足以保证其唯一性和真实性。
例如：

```shell
wget https://raw.githubusercontent.com/composer/getcomposer.org/f3108f64b4e1c1ce6eb462b159956461592b3e3e/web/installer -O - -q | php -- --quiet
```

你可以把提交哈希替换为
https://github.com/composer/getcomposer.org/commits/main 上最新的提交哈希。

## 使用 GitHub CLI 工具（`gh`） {#using-the-github-cli-util-gh}

你可以像下面这样使用 gh CLI 工具下载并验证 `composer.phar`：

```shell
gh release --repo composer/composer download --pattern composer.phar
gh attestation verify --repo composer/composer composer.phar
```

之后可以直接使用这个 composer.phar，或者把它移动到需要的位置。
