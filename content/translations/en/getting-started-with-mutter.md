## Run the full project

One Next.js server runs the homepage, posts, daily recommendations, commit history and RSS feed. Posts live in Markdown files in the repository. You can write locally without a database, GitHub token or AI key.

Install Git and Node.js first. The repository pins Node.js 22.21.1 in `.nvmrc`. Check your version with `node -v`, then run these commands from your usual projects directory.

```bash
git clone https://github.com/Mutter45/next-blog.git
cd next-blog
npm ci
npm run dev
```

Once the terminal says Ready, open the [Chinese homepage](http://localhost:3000/zh) or [English homepage](http://localhost:3000/en). If port 3000 is busy, use the Local address printed in the terminal. Leave the terminal open and press Ctrl+C to stop the server.

On subsequent visits, run `npm run dev` from the installed project. You can write posts and change styles without API keys. The first compilation downloads Geist through `next/font/google`, so check network access if font downloads fail.

## Check the site locally

Use the base address printed in your terminal.

1. Open `/zh`, note the post count and switch to English. Check that the path changes to `/en` and the navigation switches languages.
2. Filter posts by category at `/en/blog`, open a post and switch languages. The slug should stay the same.
3. Check the author profile at `/en/about` and look for the post title in the XML at `/en/feed.xml`.
4. Visit `/en/trending` and `/en/commits`. These pages use public snapshots and the GitHub API respectively. If only these pages lack data, check connectivity and GitHub rate limits.

## Add a post and check the count

This blog uses the Next.js 16 App Router. The Chinese source for this article lives at `content/posts/getting-started-with-mutter.md`. Its filename gives both languages the same URL slug, `getting-started-with-mutter`. Changing a title keeps bookmarks working. Renaming the file changes the URL.

Here is a small example for `content/posts/queue-notes.md`.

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

In `src/lib/posts.ts`, gray-matter separates the metadata from the body and Zod validates it. Use letters from A to Z, digits, hyphens and underscores in the slug. The page supplies the title, so start the body with a second-level heading.

Put the English body in `content/translations/en/queue-notes.md` without another header. Include the English metadata in the original file so the loader looks for the translation. Inline `translations.en.content` takes precedence over the separate file. If the translation is missing, the page displays the Chinese original. Reading time follows the body that actually appears.

After creating the file, find it in the [local archive](http://localhost:3000/en/blog) and open [the sample post](http://localhost:3000/en/blog/queue-notes). That address exists only after you create the example.

## Follow the post through the code

Next.js matches `/en/blog/queue-notes` to `src/app/[locale]/blog/[slug]/page.tsx`. Here the locale is `en` and the slug is `queue-notes`. Switching to Chinese changes the locale and keeps the slug.

1. In `src/lib/article.ts`, `parseArticle` parses Markdown with remark, then converts and sanitizes the nodes. The two hash marks in the example become a second-level heading.
2. In `src/app/[locale]/page.tsx`, the homepage counts posts and categories. The sample adds one to both the total and the algorithm count. The translation lives outside the posts directory and adds no extra entry.
3. For navigation and button text, next-intl reads `messages/zh.json` and `messages/en.json`. Edit those files to change “Start Reading”. Edit the Markdown header to change the article title.

TypeScript checks the types used by the page. For dates like `2026-02-30` entered in a Markdown file, the runtime check lives in `src/lib/post-schema.ts`. If you see `Invalid metadata`, check the filename in the error, then the date and category.

## Make it yours

Edit `home.title`, `home.subtitle` and `home.footer` in both `messages/zh.json` and `messages/en.json`. Check the browser tab, heading, footer and RSS title. Update the two expected homepage titles in `tests/smoke.mjs` when renaming the site.

Replace the GitHub links in `src/components/Header.tsx`, `src/app/[locale]/HomeContent.tsx` and `src/app/[locale]/about/page.tsx`. Update the avatar and bio, then check each link. The `GITHUB_USERNAME` setting below only changes the commit data source.

Tailwind CSS 4 supplies the styles. The default is dark with pink accents, and the browser remembers palette choices. For the story behind the signature and artwork, see [Redesigning My Blog with AI](/en/blog/ai-assisted-blog-redesign).

Try colors in the palette first. To change the default for new visitors, update `DEFAULT_COLOR` in `src/lib/palette.ts` and the default color variables in `src/app/globals.css`. Check a private window so a saved preference cannot hide the change.

## Configure the site

Set `NEXT_PUBLIC_SITE_URL` to your own domain, such as `https://blog.example.com`, in your deployment settings for RSS and metadata. It defaults to `http://localhost:3000` during local development.

The [commits page](/en/commits) reads public events separately. The server uses `GITHUB_USERNAME`, defaulting to `Mutter45`, and an optional `GITHUB_TOKEN` for a higher API allowance. It samples the last commit of each of up to 20 public pushes. A push containing five commits contributes at most one entry. Keep tokens in server settings or repository secrets.

## Optional daily collection

The site can display existing public snapshots without a model key. If you fork the blog, create the `trending-data` branch and change the public archive URL in `src/lib/trending.ts`. The workflow uses its built-in repository token with `contents: write` permission.

There are two ways to configure the repository’s Actions settings.

- Set `GROQ_API_KEY` in Secrets to use Groq’s `openai/gpt-oss-120b`. This option takes priority and spaces model requests at least 25 seconds apart.
- Without Groq, set `TRENDING_AI_URL` and `TRENDING_AI_MODEL` in Variables and `TRENDING_AI_KEY` in Secrets. Use the full HTTPS Chat Completions endpoint of a provider you trust.

Missing credentials, a short README, rate limits or incomplete output leave the fallback in place. To verify an individual analysis, check the snapshot for `analysisModel` and the generated fields. A green workflow alone cannot tell you which projects received model output.

The job is called **Daily GitHub Trending** in [Actions](https://github.com/Mutter45/next-blog/actions). For a worked example, see [Why is yesterday’s chart still here at 9 a.m.?](/en/blog/how-mutter-works).

## Before publishing

Check both `/zh/blog` and `/en/blog`, open the translated article and look for it in `/en/feed.xml`. On AI picks, choose a date and verify that `tab=ai` stays in the URL.

Husky and lint-staged run checks on staged files. They fix supported ESLint issues, Tailwind utilities and formatting. Review any remaining warnings or deprecated APIs at the reported locations. For a broader check, run the following sequence.

```bash
npm run check:warnings
npm run typecheck
npm test
npm run build
npm run smoke
```

After building, install Chromium once with `npx playwright install chromium` and run `npm run test:e2e`. Alternatively, set `PLAYWRIGHT_CHROME_EXECUTABLE` to the path of an existing Chrome executable.

Remove the practice post and its translation if they were only a test. To preview production locally, stop the development server and run `npm run start` after a successful build. Open the post from the article list and switch languages once to check the title and body together.
