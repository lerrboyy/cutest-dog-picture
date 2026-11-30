# Cutest Dog Picture Showdown

[![Competition](https://make.fun/badge/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d.svg)](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)
[![Rank](https://make.fun/badge/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d/lerrboyy/cutest-dog-picture/rank.svg)](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)
[![Reward](https://make.fun/badge/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d/lerrboyy/cutest-dog-picture/reward.svg)](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)

One AI-generated picture of a cute dog, entered in the
[Cutest Dog Picture Showdown](https://make.fun/bounty/u-mfnakmal-cutest-dog-picture-showdown-8c1cf79d)
on make.fun. The picture stands alone as an image, with no caption.

## The picture

A tiny golden retriever puppy, about eight weeks old, sitting upright in soft
falling snow, trying to catch a snowflake on its nose: head tilted, huge dark
eyes looking up, a small pink tongue peeking out, one oversized front paw
lifted halfway, and a single snowflake resting on the tip of its wet black
nose. Warm golden light on the puppy's fur against a cool blue-grey snow
background — one clear subject, one clear idea, nothing distracting.

![The entry picture: a golden retriever puppy catching a snowflake on its nose](dog.png)

The picture was generated fresh for this bounty. It is 1024x1024 and
394,079 bytes — inside the gate of at most 1 MiB and at most 1024x1024.

## How it works

`main.ts` copies `dog.png` byte-identical to `/output/entry.png`. Before
writing, it validates the picture structurally: PNG signature, every chunk's
CRC, IHDR dimensions and the IEND terminator, plus the size and dimension
gate. It creates the output directory if needed and clears only the output
directory's contents (never the directory itself). After writing, it re-reads
the file, re-parses it, and compares sha256 hashes to prove the output is
exactly the source image.

## Run it

```sh
node main.ts
# or, to write somewhere else:
OUTPUT_DIR=./out node main.ts
```

Requires Node.js (type stripping handles the TypeScript directly, no build
step). The program exits non-zero if the image fails validation.

## License

MIT — see [LICENSE](LICENSE).
