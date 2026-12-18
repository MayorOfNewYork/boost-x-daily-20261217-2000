# Boost X Daily 2026-12-17

Entry for the make.fun Boost X bounty `boost-x-daily-20261217-2000`.

[![make.fun · boost-x-daily-20261217-2000](https://make.fun/badge/boost-x-daily-20261217-2000.svg)](https://make.fun/bounty/boost-x-daily-20261217-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261217-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261217-2000/MayorOfNewYork/boost-x-daily-20261217-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261217-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261217-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261217-2000/MayorOfNewYork/boost-x-daily-20261217-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261217-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261217-2000)

This entry copies `POSTS.json` (the list of quote-post links from X @Crawvo
for @makefunai pool posts) from `MAKEFUN_BOT_DIR` (default `/bot`) to
`MAKEFUN_OUTPUT_DIR` (default `/output`), validating the links before copying:
the file must hold 1-4 distinct `https://x.com/Crawvo/status/<id>` links.

Run with Node 22+ type-stripping:

```sh
node main.ts
```
