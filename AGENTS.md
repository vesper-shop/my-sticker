# Repository instructions

- Read [docs/DESIGN.md](docs/DESIGN.md) before changing visuals or content.
- Conventional Commits; commit only when asked. TypeScript and Vite+ only; pin dependencies exactly.
- Copy lives in `src/content/site.json` and `site.zh.json` with the same shape.
- Physical colours only in `palette.css`; components use `tokens.css` roles.
- Do not commit generated assets. Tests live in `tests/`; run `pnpm run check` and `pnpm test`.
