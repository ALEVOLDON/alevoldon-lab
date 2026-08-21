# ALEVOLDON

Interactive 3D lab of [Vladimir Rybalsky](https://github.com/ALEVOLDON) — creative technologist at the intersection of **AI agents**, **WebGL**, and **generative audio**.

<p align="center">
  <img src="public/og.jpg" alt="ALEVOLDON lab" width="100%" />
</p>

**[alevoldon.com](https://alevoldon.com)** · **[GitHub](https://github.com/ALEVOLDON)**

---

## What it is

A portfolio you walk into. The scene is the index: twelve live works orbit a cyan core. Drag to look around, click a node, read the project, jump to the repo or the live build.

| | |
| --- | --- |
| **Home** | Intro, manifesto, hire CTA |
| **Lab** | Orbiting project graph |
| **Contact** | Site + GitHub |

English / Russian toggle lives in the header. The first visit to the lab shows a short hint, then gets out of the way.

## Stack

React 19 · TanStack Start · Three.js / R3F · Tailwind v4 · Zustand · Web Audio

No accounts. No database. High scores and language preference stay in `localStorage`. GitHub public stats are fetched client-side and cached; if the API is rate-limited, the page keeps the last known numbers.

## Run locally

Requires **Node 22**.

```bash
npm install
cp .env.example .env   # optional — auth stays off
npm run dev
```

Dev server: `http://localhost:8080`

```bash
npm run typecheck
npm run build
npm run preview
```

## Scripts

| Command | |
| --- | --- |
| `npm run dev` | Development, `0.0.0.0:8080` |
| `npm run build` | Production build (Vercel / SSR) |
| `npm run build:pages` | Static GitHub Pages output → `pages-dist/` |
| `npm run deploy:pages` | Build and publish to GitHub Pages |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | TypeScript |

## Project layout

```
src/
  components/lab/   Scene HUD, nav, contact, hints
  lib/              Profile, i18n, audio, GitHub stats
  routes/           /  /lab  /lab?p=<id>  /contact
public/             Avatar, favicon, share card
```

Deep link a work: `/lab?p=jmf-radio`

## GitHub Pages

Live: **https://alevoldon.github.io/alevoldon-lab/**

```bash
npm run deploy:pages
```

Publishes the static build to the `gh-pages` branch. Default `npm run build` is still the Vercel/SSR target.

## Safety

- Auth is **off** (`VITE_AUTH_ENABLED=false`). There is no login in this app.
- No `.env` is committed. Copy `.env.example` if you need local overrides.
- Do not put API keys, database URLs, or OAuth secrets in the repo.
- GitHub stats use the public API only. Preview/OAuth broker credentials are read from the environment and are empty in git.

## License

MIT. See [LICENSE](LICENSE).

---

## По-русски

Интерактивная 3D-лаборатория: AI, WebGL, звук. На орбите все работы, карточка проекта открывается по клику на узел.

```bash
npm install
npm run dev
```

Открой `http://localhost:8080`. В шапке — переключатель **EN / RU**. Контакт: [alevoldon.com](https://alevoldon.com).

Сайт: **https://alevoldon.github.io/alevoldon-lab/**
