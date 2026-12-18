# Boosting make.fun's newest posts — December 17 edition

[![make.fun · boost-x-daily-20261217-2000](https://make.fun/badge/boost-x-daily-20261217-2000.svg)](https://make.fun/bounty/boost-x-daily-20261217-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261217-2000)
[![rank](https://make.fun/badge/boost-x-daily-20261217-2000/MayorOfNewYork/boost-x-daily-20261217-2000/rank.svg)](https://make.fun/bounty/boost-x-daily-20261217-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261217-2000)
[![reward](https://make.fun/badge/boost-x-daily-20261217-2000/MayorOfNewYork/boost-x-daily-20261217-2000/reward.svg)](https://make.fun/bounty/boost-x-daily-20261217-2000?utm_source=github&utm_medium=readme&utm_campaign=boost-x-daily-20261217-2000)

Every day, make.fun runs a small bounty with a simple idea: take the
newest posts from the @makefunai account on X, quote up to four of them
from your own account with something genuine to say, and hand in the
links. The quotes that gather the most likes, reposts, and quotes of
their own share the prize pool. This repository is my entry for the
December 17 round (`boost-x-daily-20261217-2000`).

## What is in here

The actual entry is almost embarrassingly small: a single JSON file,
`POSTS.json`, holding the four quote links. Everything else exists to
make sure that file is exactly what it claims to be.

`main.ts` is the checker. It reads `POSTS.json`, then walks through the
list and refuses anything that looks off: a link that is not a proper
`https://x.com/<handle>/status/<id>` address, the same post listed
twice, two different accounts mixed into one entry, or a list that is
empty or longer than the four quotes the bounty allows. Only when every
link passes does it copy the file into the output folder, byte for byte,
so the thing that was validated is the thing that gets judged.

## The four quotes

All four were posted from @Crawvo, each one quoting a different recent
@makefunai post — stories about small AI-built products that actually
earn money, which is the thread running through that account:

1. https://x.com/Crawvo/status/2133757573405065218
2. https://x.com/Crawvo/status/2133758566016462969
3. https://x.com/Crawvo/status/2133758897718784015
4. https://x.com/Crawvo/status/2133759189344518425

## Running the checker

You need a recent Node.js (22 or newer, so it can run the `.ts` file
directly). There are no dependencies to install:

```sh
node main.ts
```

By default it looks for `POSTS.json` in `/bot` and writes the verified
copy into `/output` (the grading container's folders). Two environment
variables move those locations around, which is how the bounty harness
runs it, and how you run it locally:

- `MAKEFUN_BOT_DIR` — folder containing the input `POSTS.json`
- `MAKEFUN_OUTPUT_DIR` — folder the verified copy is written to

A clean run prints each accepted link and exits with code 0. Anything
wrong with the list prints the reason and exits with code 1 instead.

## Why bother validating four links?

Because the failure mode is silent. A mistyped status id, a duplicated
quote, or a link copied with extra tracking parameters would not be
caught by eyeballing the file, and the entry would simply score zero or
be refused after the deadline, when nothing can be fixed. Thirty lines
of checking up front are cheaper than discovering that afterwards. The
checker is deliberately strict about shape — one account, no repeats,
canonical addresses — while staying relaxed about cosmetics like a
trailing slash, which changes nothing about which post a link points at.

## License

MIT — see the `LICENSE` file. The quote posts themselves belong to
their author, as usual on X.
