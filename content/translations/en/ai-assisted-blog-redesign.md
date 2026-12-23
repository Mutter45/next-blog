# Redesigning My Blog with AI: From UI Iteration to an Animated Signature

I worked with AI to improve my Next.js blog. The initial goals were practical. I wanted a more distinctive page, better layouts and interactions, and a local preview of the result. After several iterations, the blog gained theme selection, a color palette, and an animated signature.

## Starting with the page structure

The home page, blog list, article pages, and commit history each have different content. I worked toward consistent navigation, footers, spacing, and card styles. A vertical flex layout keeps the footer at the bottom of the viewport when a page has little content.

The visual design changed several times. Early versions used more gradients, borders, and decorative details than I liked. After looking at the motion examples on [GSAP](https://gsap.com/), I reduced the borders and focused on typography, whitespace, and moving lines. The current animations mainly use CSS and SVG.

## Letting readers choose a color

Theme mode and accent color are separate settings. Readers can choose light, dark, or system mode, then pick a preset color or enter a HEX value in the palette.

The browser saves the selection in `localStorage`. The page derives accent colors for light and dark backgrounds and applies them through CSS variables. Buttons, icons, the home page artwork, and the signature update together.

## Drawing the signature in SVG

I tried a code icon, a geometric M, and a full wordmark before settling on a handwritten signature in the navigation. The current design uses a simplified set of paths with main, thin, and wider supporting strokes.

SVG's `pathLength="1"` normalizes each path's length. With `stroke-dasharray` and `stroke-dashoffset`, the same values can control strokes of different lengths. Staggered delays draw the strokes, hold the completed signature briefly, and fade it before the next cycle.

The signature repeats every six seconds. When the reader requests reduced motion at the system level, the full signature remains visible and the home page line animation stops.

## Verifying the result

After changes, I had AI start or check the local service and inspect desktop and mobile layouts in a browser. The palette originally sat beside the signature. I later moved it to the right side of the navigation, near the theme switcher, and checked that the panel stayed within the mobile viewport.

Lint, TypeScript checks, and the production build passed. Existing end-to-end tests cover article filtering, language switching, sharing, and saved theme and palette choices. I also checked the signature's color changes and reduced-motion behavior in the browser.

## What I learned

AI made it quick to turn ideas into running pages so I could compare options directly. The visual judgment still came from trying them. The geometric M was tidy in code, but it felt rigid on the page, so I returned to flowing lines and handwritten strokes.

For the next iteration, I would define the intended feel first and use local previews and tests to narrow the changes. Specific design feedback made the collaboration more productive.
