“Every morning at nine, show me which projects on GitHub are gaining stars the fastest.”

That was the whole idea for [Daily Picks](/en/trending). Then I added one more thing. I wanted to keep the old charts.

That second sentence took more thought. Suppose a repository catches my eye over breakfast. I don’t have time to open it. By dinner it’s fallen out of the top ten. Where do I go to find it again?

## Keep the version I saw over breakfast

In my local copy of the December 25 chart, stablyai/orca came first with 3,035 new stars. NVIDIA/NOCA came second with 1,669. I want to find those same numbers on the blog even if GitHub shows me something different that afternoon.

So the first successful run of the day puts both charts in a single file on the [data branch](https://github.com/Mutter45/next-blog/tree/trending-data). The filename is the date. Pick a day in the archive and the site opens that file.

There’s an awkward consequence. I can spend the afternoon improving the way recommendations are written, rerun the workflow, get a green check and come back to find **the exact same words**.

When the file already exists, a manual run writes fresh results to a temporary directory for verification. If every experiment rewrote the published chart, I’d be back to losing the project I saw at breakfast.

## What actually happens at nine?

At 9 a.m. Beijing time, the collection job is scheduled on GitHub Actions. It still has to get a runner, fetch the daily list, read the project descriptions and save the results.

Consider the model requests alone. When Groq analyzes the READMEs, the script leaves at least 25 seconds between requests. Even if the two charts have only ten projects to analyze between them, there are nine waits from the first request to the tenth. That’s **three minutes and 45 seconds**, before counting the queue or the final response.

At 9:01 I’d check [Actions](https://github.com/Mutter45/next-blog/actions) first. If the job is running, I leave it alone. If it never started, there’s another check at 9:17 and several more later in the day.

If the file exists and the page still shows yesterday’s date, I check the index. The site caches it with a two-minute revalidation interval. Redeploying the entire blog to Vercel at this point would mostly give me something to do while I wait.

## Two tenth places on the same day

On the [December 25 overall chart](/en/trending?date=2026-12-25), earendil-works/pi came tenth with 422 new stars. Switch to [AI picks](/en/trending?date=2026-12-25&tab=ai) and it moves up one place. Now anthropics/skills is tenth with 414.

Filtering just the overall top ten would have left that last project out entirely.

I sort the full list GitHub shows at capture time by stars gained that day. The first ten make up the overall chart. Then I go back to the full list, look for AI keywords in project names and descriptions, and take up to ten matches.

It’s a fairly blunt tool. A project might do model inference, but if the description just says “make your app faster,” I could easily miss it. I use the list to pick a few repositories to explore.

## It gained 3,035 stars. Now what?

Back to orca. That big number caught my eye, but I still had no idea what to look for once I opened the repository.

One line in the Chinese snapshot suggested comparing how tasks are assigned to multiple coding assistants on a desktop and in a remote environment.

“Assigned” was the word that stuck with me. If I send an assistant a task from my phone and then close my laptop, does the task keep running? Now I know which part of the README I want to find.

That’s why I set aside space for a recommendation. The numbers tell me what caught people’s attention today. I’d also like a question worth spending five minutes on.

When a README is too short or a model request fails, the Chinese page keeps a prepared note or a summary of the star counts. Even a labeled README analysis only draws on a description and an excerpt. To find out what happens when I close the laptop, I’d still have to try it.

If you want to run the blog yourself, I put installation, the first post and the settings for both charts in a [separate guide](/en/blog/getting-started-with-mutter).
