# my-sticker

Vesper's stickers and character profile, served at [sticker.kawa.ee](https://sticker.kawa.ee). React, TypeScript and
Vite+.

```bash
pnpm install --frozen-lockfile
pnpm run dev        # generates assets, then starts Vite
pnpm run build      # check, test, assets, build
pnpm test:e2e       # build, then smoke-test the site in Chromium
pnpm run perf       # Lighthouse budgets on the live site; needs the global lhci (npm:@lhci/cli)
pnpm run telegram   # 512 × 512 PNGs and emoji.txt in telegram/v1/
```

Source art is in `art/`. `scripts/assets.ts` writes the generated WebP, sticker cutouts and `og.png` into `public/`;
they are not committed. Sticker crops and emoji are in `src/content/stickers.json`; its `version` names the set (v1 now) and keeps each set's files apart.

`pnpm run telegram:publish` creates the Telegram set `vesper_v<version>_by_<bot>` with the Bot API; copy
`.env.example` to `.env` and fill in the bot token and your Telegram user ID first. The sheet's stickers are about
250 px, so the 512 px exports are upscaled.

Cloudflare Workers Builds deploys `main` with `wrangler.jsonc`; the Worker serves `dist/` at sticker.kawa.ee.
