# 个人博客项目

一个基于 Next.js 15 构建的现代化个人博客，具有炫酷的动画效果、Markdown 博客系统、国际化支持。

## ✨ 功能特性

### 🎨 炫酷的动画效果

- 使用 Framer Motion 实现流畅的页面动画
- 背景粒子动画效果
- 悬停和点击交互动画
- 页面加载时的渐入动画

### 📝 Markdown 博客系统

- 支持 Markdown 格式的博客文章
- 自动解析 frontmatter 元数据
- 支持多种分类：LeetCode、TypeScript、React、Node.js
- 自动计算阅读时间
- 标签系统支持

### 🌍 国际化支持

- 支持简体中文和英语
- 语言切换组件
- 本地存储语言偏好
- 响应式语言切换界面

### 📱 响应式设计

- 完全响应式布局
- 移动端友好设计
- 平板端优化
- 触摸设备支持

## 🚀 技术栈

- **框架**: Next.js 15 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **动画**: Framer Motion
- **Markdown**: remark + remark-html
- **图标**: Lucide React
- **字体**: Geist Sans & Geist Mono

## 📁 项目结构

```
src/
├── app/                    # Next.js App Router 页面
│   ├── blog/              # 博客相关页面
│   │   ├── [slug]/        # 博客详情页
│   │   └── BlogListClient.tsx
│   ├── commits/           # GitHub 提交记录页面
│   ├── globals.css        # 全局样式
│   ├── layout.tsx         # 根布局
│   └── page.tsx           # 首页
├── components/            # 可复用组件
│   └── LanguageSwitcher.tsx
├── lib/                   # 工具函数和配置
│   ├── i18n/             # 国际化配置
│   ├── github.ts         # GitHub 类型定义
│   ├── github-api.ts     # GitHub API 函数
│   ├── posts.ts          # 博客文章处理
│   └── types.ts          # TypeScript 类型定义
content/
└── posts/                # Markdown 博客文章
```

## 🛠️ 安装和运行

### 1. 克隆项目

```bash
git clone <repository-url>
cd next-blog
```

### 2. 安装依赖

```bash
npm install
```

### 3. 运行开发服务器

```bash
npm run dev
```

### 4. 构建生产版本

```bash
npm run build
npm start
```

## 📝 添加博客文章

1. 在 `content/posts/` 目录下创建 `.md` 文件
2. 在文件开头添加 frontmatter：

```markdown
---
title: '文章标题'
date: '2024-01-15'
excerpt: '文章摘要'
category: 'leetcode' # leetcode, typescript, react, nodejs, general
tags: ['算法', '哈希表', '数组']
---

# 文章内容

这里是文章的正文内容...
```

## ⚙️ 配置

### GitHub 集成配置

在 `src/lib/github-api.ts` 中修改 GitHub 用户名：

```typescript
const GITHUB_USERNAME = 'your-username' // 替换为实际的GitHub用户名
```

### 国际化配置

在 `src/lib/i18n/messages.ts` 中添加或修改翻译内容。

## 🎨 自定义样式

项目使用 Tailwind CSS，可以在以下文件中自定义样式：

- `src/app/globals.css` - 全局样式和响应式规则
- 组件文件中的 `className` - 组件特定样式

## 📱 响应式断点

- **移动端**: < 768px
- **平板端**: 768px - 1024px
- **桌面端**: > 1024px

## 🔧 开发工具

- **ESLint**: 代码质量检查
- **TypeScript**: 类型安全
- **Tailwind CSS**: 样式框架
- **Framer Motion**: 动画库

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📞 联系方式

如有问题，请通过以下方式联系：

- GitHub Issues
- Email: mutter45@foxmail.com

---

⭐ 如果这个项目对你有帮助，请给它一个星标！

## 运行与验证

使用 `.nvmrc` 中的 Node.js 22，执行 `npm ci` 安装依赖。开发时运行 `npm run dev`。

执行 `npm run typecheck`、`npm run lint` 和 `npm test` 进行检查。执行 `npm run build` 后，可运行 `npm run smoke` 验证生产页面、RSS 和 SEO 路由。

部署时设置 `NEXT_PUBLIC_SITE_URL` 为站点的完整域名，例如 `https://blog.example.com`。未设置时 SEO 和 RSS 使用 `http://localhost:3000`。可选的服务端变量 `GITHUB_USERNAME` 用于选择公开活动账号，`GITHUB_TOKEN` 用于提高 GitHub API 请求额度。请勿将令牌提交到仓库。

提交统计仅采样最近最多 20 次公开推送的末次提交，受 GitHub Events API 的保留范围和请求额度限制。

## 文章翻译

在 `content/posts` 的文章 frontmatter 中添加 `translations.en.title` 和 `translations.en.excerpt`，英文正文放在 `content/translations/en/<文章 slug>.md`。也可直接设置 `translations.en.content`。缺少译文时页面显示中文原文提示。

## 浏览器测试

构建后执行 `npx playwright install chromium` 安装浏览器，再运行 `npm run test:e2e`。也可通过 `PLAYWRIGHT_CHROME_EXECUTABLE` 指定本机 Chrome 可执行文件。

## GitHub 每日推荐

中英文入口为 /zh/trending 和 /en/trending。GitHub Actions 每日北京时间 09:00 触发采集，实际运行可能因排队延后。仅比较 GitHub Trending 日榜中的项目，按 stars today 降序取前 10 名。页面显示实际快照日期及北京时间。

独立分支 trending-data 保存 YYYY-MM-DD.json 和 index.json。任务用 Actions 内置的仓库写权限，无需提供个人令牌。首次部署到其他仓库时需先创建该分支并修改 src/lib/trending.ts 的公开读取地址。可在 Actions → Daily GitHub Trending 中从 main 手动补跑当天任务。同日重跑保留首次成功快照，采集失败不覆盖历史。GitHub 页面结构改变时检查 scripts/trending.mjs。公开仓库长期无活动时需检查 Actions 定时任务是否仍启用。

### 定时补偿与 AI 榜

北京时间 09:00 主任务，09:17、09:47、10:17、10:47、12:23、17:23 补跑检查。同一天已有快照时跳过。Actions 调度可能延迟，页面以采集时间为准。AI 榜从完整日榜的名称和简介按关键词筛选，独立取前十。排名和新增 Star 的变化均与上一期同榜比较。旧快照未保存 AI 数据，无法完整还原。

可在 GitHub Actions 仓库 Variables 中配置 TRENDING_AI_URL（可信 HTTPS Chat Completions 完整地址）、TRENDING_AI_MODEL，在 Secrets 中配置 TRENDING_AI_KEY。仅向该服务发送公开项目名和描述。未配置或请求失败时沿用内置中文介绍，其他项目展示原简介和按 Star 数据生成的推荐理由。

### README 中文分析

GitHub Actions 的 Repository secrets 添加 GROQ*API_KEY 即可选用 Groq 的 openai/gpt-oss-120b。该密钥优先于上述自定义接口，仅供采集任务使用。未配置 Groq 时可以继续使用 TRENDING_AI*\* 兼容接口。仅使用公开仓库 README 的前 3000 个清洗后字符和最多 500 字的项目描述，模型返回用途、技术亮点、适用人群、推荐理由。Groq 模式下请求间隔至少 25 秒。缺失 README、接口受限或响应不完整时保留默认理由。手动运行已有快照的日期仅验证新结果，不覆盖原记录。
