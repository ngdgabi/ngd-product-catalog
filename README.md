# NGD Atlas 2026 — Unified Product Portfolio & Interactive Catalog (HU / EN / 中文)

> **129 public digital products** by Dr. habil. Nagy Gábor Dániel — updated for **December 2026** (+23 new products including **Rust Academy**, **CNPROOF**, **Machiavelli Masterclass**, **Quantum Computing / Linear Algebra / Discrete Math / Quant Trading Academies**, **MTMT Manager**, **DuoFiler**, and more).

## Live Showcase & Design Links

- **Live Catalog (GitHub Pages):** https://ngdgabi.github.io/ngd-product-catalog/
- **Figma Design System & Desktop Showcase:** https://www.figma.com/design/zGDphtu0jWoGCyFu9dm6Tj
- **Refero Aesthetic Reference:** *Wallpaper Projects — material meets monument* (`#fbf9f3` warm ivory, `#1e1e1e` charcoal, `Instrument Serif` + `IBM Plex Mono`, 40px/20px capsule actions) × *Josephmark — culture on a black stage* (Obsidian dark mode).
- **Quarantine-Free Public Export:** All 13 internal `K0` quarantine entries are strictly excluded from this public repository. Full 142-row internal master catalog is maintained privately in `ngdgabi/ngd-atlas-portal`.

## Deploy to `https://cnproof.com/catalog/` (Caddy)

Because `cnproof.com` runs behind Caddy (`43.163.251.177`), you can mount this exact showcase at `https://cnproof.com/catalog/` in seconds:

1. Run `./deploy/deploy_cnproof_catalog.sh` (or `SSH_USER=<user> ./deploy/deploy_cnproof_catalog.sh`).
2. Paste [`deploy/Caddyfile.cnproof-catalog`](./deploy/Caddyfile.cnproof-catalog) inside your `cnproof.com { ... }` Caddy block and run `sudo systemctl reload caddy`.
3. Every route uses relative paths (`./assets/`, `./css/`, `./js/`, `./data/`), so it works identically at `/`, `/catalog/`, GitHub Pages, or Netlify without rebuilding.
