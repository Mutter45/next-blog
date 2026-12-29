# 文章评论与点赞

中英文文章共用 slug。GitHub 数字 ID 用于去重，公开显示发表评论时的账号名。会话有效期七天，数据库只保存会话令牌摘要。

## 阿里云单机配置

1. 在博客主机准备专用 PostgreSQL 数据库和非超级用户。只监听回环地址，使用密码认证，不对公网开放 5432。先备份已有数据库。迁移账号需要在专用库建表和创建迁移记录 schema 的权限。
2. 在服务端环境配置以下变量。请勿将真实值写入仓库、客户端变量或构建日志。
   - `BLOG_DATABASE_URL` 形如 `postgresql://blog:URL编码的密码@127.0.0.1:5432/blog`
   - `BLOG_ORIGIN` 为浏览器访问的 HTTPS 源，不带末尾斜杠。反向代理需保留 Origin，禁用 /api/community 缓存，限制请求体大小并避免记录 OAuth 回调查询串。
   - `BLOG_GITHUB_ID` 和 `BLOG_GITHUB_SECRET` 来自 GitHub OAuth App。回调 URL 为 `BLOG_ORIGIN` 后接 `/api/community`。本地调试使用单独的应用和 http://localhost:3000。
3. 在已注入数据库变量的发布环境安装含开发依赖的项目依赖，执行 `npm run db:migrate`，再启动新版本。运行账号需要相应表的读写权限。Drizzle Kit 从进程环境读取连接串。变更表定义后执行 `npm run db:generate` 并复核迁移。不要在请求期间建表。
4. 验证匿名读取和未登录写入分别返回 200、401，然后验证登录、重复点赞、评论和退出。若使用多台应用服务器，所有实例需连接同一个数据库。未配置 OAuth 时只能读取，数据库不可用时正文仍可访问。

## Vercel 国外站配置

- 连接独立的 Neon PostgreSQL，集成为 Production 注入 `DATABASE_URL` 和 `DATABASE_URL_UNPOOLED`；不使用阿里云连接串，不开放北京服务器数据库端口。请启用 Vercel 系统环境变量。
- Production 单独配置 `BLOG_ORIGIN` 为国外站 HTTPS 源，以及回调 URL 对应的专用 GitHub OAuth App 的 `BLOG_GITHUB_ID`、`BLOG_GITHUB_SECRET`。真实凭据只存 Vercel 环境变量。
- Vercel 构建成功后由 `scripts/vercel-build.sh` 在 Production 执行 Drizzle 迁移（优先直连连接串）；预览或未连接数据库时跳过。迁移失败不发布新版本。
- 国内、国外数据库独立，评论和点赞不会自动同步。中英文文章在各自部署中仍共用同一 slug。

## 隔离测试

将 `BLOG_TEST_DATABASE_URL` 指向本机专用测试库，执行 `npm run test:community`。测试创建随机 schema，执行两次迁移并在结束时清理。只模拟 GitHub 的两次网络响应。不要使用生产库。

## 国内站邮箱登录

仅在国内服务进程设置 BLOG_ORIGIN=https://mutter.beauty、RESEND_API_KEY（限定发信域名的发送权限）、BLOG_MAIL_FROM（已验证发件地址）、BLOG_MAIL_KEY（独立随机密钥，至少 32 字节，长期保存，变更会影响已有邮箱身份）。先执行迁移。Vercel 或缺配置时关闭。反向代理要覆盖 X-Real-IP 并限制请求体。邮箱标识只存 HMAC，负数用户 ID 为邮箱账号保留。

使用独立 Resend 免费账号，不升级。每 24 小时最多预留 80 次，每 IP 每小时 12 次，每邮箱每天 8 次，重发间隔 60 秒。失败请求也计数。验证码 5 分钟失效，最多 5 次尝试。发信地址及验证码由 Resend 处理。勿记录请求正文或凭据。
