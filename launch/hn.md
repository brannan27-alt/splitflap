# Hacker News — Show HN

Post to news.ycombinator.com/submit as a "Show HN" when you've got energy to
engage in comments for ~2 hours. Don't post and disappear; early replies from
the author move the post up the page.

---

**Title** (80 chars max)

Show HN: Split-flap display for React, pure CSS 3D

---

**URL**

https://github.com/codemanshan/splitflap

---

**Text** (optional — add only if the URL alone doesn't tell the story)

Hi HN — I kept staring at the Solari-style split-flap board at a Starbucks Reserve in Manhattan instead of reading my book, so I built one for the web. It's pure DOM + CSS 3D transforms, no canvas. Each slat walks forward through the alphabet one letter at a time, matching how the mechanical version actually works (each flap is on a chain, so it can't skip).

Live demo + writeup: https://codyshanley.com/playground/split-flap?utm_source=hn&utm_medium=show_hn&utm_campaign=split-flap

MIT, three files total. Install with shadcn:

    npx shadcn add https://codyshanley.com/r/split-flap.json

Happy to answer questions about the CSS tricks (forward-only alphabet, perspective setup, the fold/unfold keyframes) or the attribution approach for a copy-paste component.

---

## HN comment prep

Expect questions on:
- Why no canvas? (CSS gives you accessibility + text-selection semantics for free, and the animation is simple enough that CPU-side transform math isn't a problem.)
- Performance at 50+ slats? (Fine — each slat is GPU-composited via `transform: translateZ(0)` and `backface-visibility: hidden`.)
- Why shadcn over npm? (You own the code. Upgrades are diffs you can read. Theming doesn't need runtime CSS-in-JS.)
- Where's the font? (System font stack by default. `--splitflap-font` variable to override. Historical Solari boards used a custom typeface called "Solari Nuova"; I'd love a free open-source recreation if anyone knows one.)
