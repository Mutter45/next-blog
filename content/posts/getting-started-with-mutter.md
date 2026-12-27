---
title: '把整个项目跑起来：从本地预览到发布第一篇双语文章'
date: '2026-12-25'
excerpt: '用四条命令启动完整的 Next.js 博客，逐页验证功能，再换上自己的站名、文章和 GitHub 账号。'
category: 'general'
tags: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Markdown', 'next-intl']
translations:
  en:
    title: 'Run the Full Project and Publish Your First Bilingual Post'
    excerpt: 'Start the full Next.js blog in four commands, check each page, then add your own site name, posts and GitHub profile.'
---

这个示例把首页、文章、每日推荐、提交记录和 RSS 放在同一个 Next.js 项目里。只需启动一个开发服务，就能浏览整站。文章存在仓库的 Markdown 文件中，本地写作无需数据库、GitHub 令牌或 AI 密钥。

## 启动完整项目

准备好 Git 和 Node.js。仓库的 `.nvmrc` 固定为 `22.21.1`，用 `node -v` 可以查看当前版本。打开终端，进入你平时存放项目的目录，依次执行：

```bash
git clone https://github.com/Mutter45/next-blog.git
cd next-blog
npm ci
npm run dev
```

等终端出现 Ready，打开 [中文首页](http://localhost:3000/zh) 或 [英文首页](http://localhost:3000/en)。如果 3000 端口已被占用，以终端里 Local 后面的地址为准。浏览时保持终端运行，结束时按 Ctrl+C。

已经下载过代码、装好依赖的话，下次在 `next-blog` 目录执行 `npm run dev` 就够了。只想写文章或调样式，可以先跳过环境变量。首次编译会通过 `next/font/google` 获取 Geist 字体，遇到字体下载错误时先检查网络。

## 怎样确认整个站点都跑通了？

在本地首页按下面的顺序走一遍。以下路径都接在终端显示的本地地址后面。

1. 打开 `/zh`，记下文章总数。切换到英文，确认地址变成 `/en`，导航也换成英文。
2. 在 `/zh/blog` 选择一个分类，打开一篇文章，再切换语言。地址中的文章文件名应保持不变。
3. 访问 `/zh/about` 看作者资料，打开 `/zh/feed.xml` 查找刚才的文章标题。RSS 返回的是 XML。
4. 打开 `/zh/trending` 和 `/zh/commits`。前者读取公开榜单快照，后者请求 GitHub API。如果只有这两页缺数据，先检查网络和 GitHub 请求额度。

## 写一篇文章，验证首页统计

这个站用 Next.js 16 的 App Router。以你正在读的文章为例，中文原稿是 `content/posts/getting-started-with-mutter.md`。去掉扩展名，文件名就是链接最后的 `getting-started-with-mutter`。以后改标题不影响别人收藏的地址，改文件名就会。

新文章可以从这份最小示例开始，保存为 `content/posts/queue-notes.md`。

```markdown
---
title: '用两个栈实现队列'
date: '2026-12-25'
excerpt: '从一次出队操作看懂元素何时需要搬动。'
category: 'leetcode'
tags: ['栈', '队列']
translations:
  en:
    title: 'A Queue with Two Stacks'
    excerpt: 'When does a dequeue actually move elements?'
---

## 什么时候需要倒栈？

只有输出栈为空时，才需要把输入栈中的元素逐个移过去。否则，直接弹出输出栈的栈顶元素就行了。
```

`src/lib/posts.ts` 先用 gray-matter 拆出文件头，再用 Zod 校验字段。文件名只用英文字母、数字、连字符和下划线。页面会显示文章标题，所以正文直接从二级标题开始。

英文正文写进 `content/translations/en/queue-notes.md`，无需重复文件头。要让程序读取这份译文，中文原稿里也要有示例中的英文标题和摘要。如果另外设置了 `translations.en.content`，它会优先于独立文件。译文缺失时，读者仍能看到中文正文。阅读时间按最终选用的正文计算。

保存后打开 [文章列表](http://localhost:3000/zh/blog)，搜索“两个栈”，再点进 [刚写的文章](http://localhost:3000/zh/blog/queue-notes)。如果你只是在阅读这篇指南，先创建示例文件，这个地址才会有内容。

## 刚才那两句话是怎么出现在页面上的？

浏览器访问 `/zh/blog/queue-notes` 时，Next.js 会找到 `src/app/[locale]/blog/[slug]/page.tsx`。两个方括号里分别填进 `zh` 和 `queue-notes`。换成 `/en/blog/queue-notes`，文章没换，只换了读取语言。

沿着这条路径，有三个地方值得打开看看。

1. **正文**。`src/lib/article.ts` 中的 `parseArticle` 用 remark 解析 Markdown，再转换并清理节点。你写的两个井号，在浏览器里就成了二级标题。
2. **首页数字**。`src/app/[locale]/page.tsx` 读取文章列表，按文章数和分类统计。刚才的示例属于 `leetcode`，所以文章总数和算法文章数会各加一。英文译文放在单独的目录，不会重复计数。
3. **界面文字**。next-intl 负责按钮和导航的翻译，文案放在 `messages/zh.json` 和 `messages/en.json`。想改“开始阅读”，去这里找。想改文章标题，回到原稿的文件头。

TypeScript 可以检查页面拿到的数据类型，但我在 Markdown 里把日期写成 `2026-02-30` 时，真正拦住它的是 `src/lib/post-schema.ts` 里的日期校验。看到 `Invalid metadata`，先看报错里的文件名，再查日期和分类拼写。

## 把示例换成自己的网站

先在 `messages/zh.json` 和 `messages/en.json` 修改 `home.title`、`home.subtitle` 和 `home.footer`。刷新首页，对照浏览器标签、主标题、页脚和 RSS 频道标题。改站名后，同步更新 `tests/smoke.mjs` 里两个首页的预期标题。

再检查 `src/components/Header.tsx`、`src/app/[locale]/HomeContent.tsx` 和 `src/app/[locale]/about/page.tsx` 中的 GitHub 链接。换上自己的头像和简介，逐个点击确认跳转到了你的主页。下文的 `GITHUB_USERNAME` 只控制提交记录的数据来源。

页面样式用 Tailwind CSS 4。默认是深色背景和粉色强调色，调色盘会把选择保存到当前浏览器。想看手写签名和首页曲线如何跟着主题变色，可以接着读[用 AI 改造个人博客](/zh/blog/ai-assisted-blog-redesign)。

临时试色直接用右上角的调色盘。要让第一次打开页面的人也看到新颜色，记得同时检查 `src/lib/palette.ts` 的 `DEFAULT_COLOR` 和 `src/app/globals.css` 的默认颜色变量。用无痕窗口看一次，避免旧偏好盖住新设置。

## 部署前，哪些值需要自己填？

在部署平台设置 `NEXT_PUBLIC_SITE_URL`，填入自己的站点地址，例如 `https://blog.example.com`，让 RSS 和页面元数据指向你的域名。未配置时回退到 `http://localhost:3000`。

[提交记录](/zh/commits)单独读取 GitHub 公开事件。服务端的 `GITHUB_USERNAME` 默认是 `Mutter45`，可选的 `GITHUB_TOKEN` 用于提高 API 请求额度。这部分最多取最近 20 次公开推送各自的末次提交，所以一次推送包含五个提交，页面也只会采样其中一个。令牌只放在服务端或对应的 Secrets 中。

如果只想展示现有的每日推荐，站点可以直接读取公开快照。想自己采集，再配置下面这部分。

克隆项目自用时，需要先建好 `trending-data` 分支，并把`src/lib/trending.ts` 中的公开读取地址改到自己的仓库。工作流通过内置仓库令牌写入，所需权限是 `contents: write`。

在 GitHub 仓库的 Actions 设置中，有两种配置方式。

- 在 Secrets 里添加 `GROQ_API_KEY`，脚本优先使用 Groq 上的 `openai/gpt-oss-120b`。相邻模型请求至少间隔 25 秒。
- 未配置 Groq 时，可以在 Variables 里设置 `TRENDING_AI_URL` 和 `TRENDING_AI_MODEL`，再把 `TRENDING_AI_KEY` 放进 Secrets。地址应指向可信的 HTTPS Chat Completions 完整端点。

没有配置模型、README 太短、请求被限流或返回字段不完整时，基础说明仍然可用。排查时要区分两件事，工作流成功说明采集流程跑通，具体项目是否拿到模型解读还要看快照中的 `analysisModel` 和解读字段。

任务在 [GitHub Actions](https://github.com/Mutter45/next-blog/actions) 的 **Daily GitHub Trending** 中运行。关于定时补跑和旧数据为什么不会被覆盖，我在[早上九点，为什么榜单还是昨天的？](/zh/blog/how-mutter-works)里用一天的榜单举了例子。

## 发布前再走一遍

先打开本地的 `/zh/blog` 和 `/en/blog`，检查标题、译文和详情页，再从 AI 榜切换历史日期，确认地址仍然带着 `tab=ai`。最后看一眼 `/zh/feed.xml`，确认订阅者也能找到新文章。

提交前，Husky 和 lint-staged 会对暂存文件运行检查，自动修复可处理的 ESLint 问题、Tailwind 类名和格式。剩余警告或弃用 API 会给出位置，需要手动判断。完整验证可以分两步跑。

```bash
npm run check:warnings
npm run typecheck
npm test
npm run build
npm run smoke
```

构建通过后，首次运行浏览器测试可先执行 `npx playwright install chromium`，再执行 `npm run test:e2e`。已有 Chrome 时，也可以用环境变量 `PLAYWRIGHT_CHROME_EXECUTABLE` 指定可执行文件。

如果 `queue-notes.md` 只是练习，发布前把它和对应译文一起移走。要在本机查看生产构建的效果，先停掉开发服务，构建成功后执行 `npm run start`。最后从文章列表点进详情，切一次语言，确认刚写的两句话和标题都对得上。
