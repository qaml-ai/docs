# camelAI Docs - Agent Documentation

> **Note to agents:** Keep this file up to date. When you add new features, routes, components, or make significant architectural changes, update the relevant sections of this document.

## Overview

This is the **docs page** for camelAI — not the product itself.

**What is camelAI?** An AI coding assistant built on Cloudflare's edge infrastructure. Users chat with a Codex-powered agent that has a persistent workspace where files survive across sessions. Users create applications by having the agent write code, then publish them to live `*.camelai.app` URLs. The product repo is at `/Users/illiana/Projects/camelai` (internal codename: chiridion). Please feel free to access and explore the repo at anytime to research, plan, or audit how we do things in that codebase.

For additional context on camelAI, our sales site is available in this machine at `/Users/illiana/Projects/camelai-salessite`.

If you need in depth Company context (for building content, writing copy, etc.), please read - docs/camelAI-company-context.md

You have complete access to the codebase that these docs cover at /Users/illiana/Projects/camelai. Chiridion is the internal name for camelAI. (live site link is camelai.dev)

We also have 2 legacy offerings covered in these docs that are no longer actively maintained. 
/Users/illiana/Projects/camel-app - our old product offering was a data analytics chat where users could connect a database and “chat with their data” (live site link is app.camelai.com)
/Users/illiana/Projects/camel-api - our API product offering that creates an embedded data chat so users can embed our data chat into their own product (live site link is console.camelai.com)

## Tech Stack

The content uses Mintlify-compatible `docs.json` and MDX, but the current renderer is
`open-mdx-docs`. Mintlify hosting and the Mintlify CLI preview are legacy. Never use
`mint dev` or `mintlify dev` to run this site.

Site-specific shadcn tokens live in `theme.css` next to `docs.json`. The header wordmarks
are `logo/light.svg` and `logo/dark.svg`; the boxed brand mark is `favicon.svg`.

For local setup, preview, verification, and troubleshooting, use the project-local
`running-camelai-docs` skill. The normal Conductor command is:

```bash
bun install --frozen-lockfile
bun run dev -- --port "$CONDUCTOR_PORT"
```

Open `http://localhost:$CONDUCTOR_PORT/docs/`.

## Product names

The coding agent product is **camelCode**. Its tabs are **camelCode** and
**Self-host camelCode**, and the matching global anchor and header button in `docs.json`
read "camelCode" and "Open camelCode" (all four said "Coding Agent" until October 2026).
Use "camelCode" wherever the product is named. Keep the lowercase generic term, as in
"a coding agent such as Claude Code or Codex," and don't rename URL paths or files.

## Partner guides

Per-tool integration guides live in the **Partners** group under the **camelCode** tab
(one `getting-started/partners/<tool>.mdx` page per guide). The first guide is Resend;
OpenRouter is planned next.

Every partner page follows the same structure so the next one is quick to add and the
section stays consistent: **Intro + disambiguation → What you can build (agent prompts) →
Connect (Steps, both Settings and agent paths) → Use it (no-code prompt first, code second)
→ How it works → FAQ → Stop using or remove.** When you add a guide, register it in the
Partners group in `docs.json` and link it from the relevant tab in
`getting-started/connections.mdx`. Verify connection details (UI labels, the
`CONNECTIONS.find()` signature, code examples) against the product repo before publishing.

## camelRun documentation

The **camelRun** tab (`camelrun/`) documents camelRun, the hosted agent runtime at
run.camelai.com. The source of truth is the runtime repository (`qaml-ai/run`, locally
`~/agent-runtime`) at **origin/main**: its `docs/` guides and references, `examples/`,
and, where they disagree, the code (`src/`, `packages/`). These pages are rewritten for
a developer on hosted camelRun, not copied: keep every fact exact, copy code samples
verbatim, and leave out internals (process model, sandbox engine, nodes, storage
internals, how platform keys are routed).

- Document only what is on origin/main and available on run.camelai.com. A feature
  that needs self-host configuration says so (email channels need your own mail domain;
  scheduled report email needs SES account mail, see `configuration.mdx`).
- Computers need the user's own provider account, and the provider bills the compute.
- Don't list the ChatGPT subscription provider (`openai-codex`); it isn't self-serve.
- The sidebar has three guide groups: Guides, Channels and voice, Users and spend.
- When the runtime ships features, compare each page against its runtime source
  (`git -C ~/agent-runtime log origin/main -- docs src packages`), and add a page for a
  new runtime guide.
- `overview.mdx` embeds camelRun's film (Cloudflare Stream
  `80dd69dfe060dfa69e90f0046b98805a`, 2:01, captions burned in) in a `Frame`, the same
  film as the sales site (`app/lib/camelrun-film.ts`). Its music is "Divider" by Chris
  Zabriskie under CC BY 4.0, so keep the credit in the frame's caption; if the film is
  replaced, update the credit to match its music.

camelRun pages use the v3 names (December 2026): **agent** (reusable instructions, model, tools; was "definition"),
**session** (one conversation with history and files; was "agent"), **run**, **step** (prose; the API says "calls") and
**person** (prose; API fields keep `actor`). REST and hosted MCP examples use `/v3/*` and `/v3/mcp`. Anything without a
v3 operation (channels, voice, images, camelFS files, providers and keys, decisions, workflows, WebSocket, per-session
MCP, OTel export) and the published SDKs and CLI stay on v2 and say so; check `docs/v3/openapi.json` in the runtime repo
before moving one. `camelrun/v2-to-v3.mdx` holds the mapping table.

## camelBot documentation

The **camelBot** tab (`camelbot/`, after camelRun) documents camelBot, the Discord
bot builder at bots.camelai.com. The product repository is
`/Users/illiana/Projects/camel-discord-bots`. Take UI labels, quoted exactly, from
`web/src/pages/discord/**`, `web/src/pages/bot/**`, `web/src/lib/*.ts` and
`web/src/components/discord/token-field.tsx`, and limits from `docs/builder.md` and
`docs/bot-authoring.md`. The sales site's fact sheet, with sources, is
`app/components/bot/content.ts` in camelai-salessite.

- Names: the app calls itself "Camel"; the shared Discord app is "Camel's app" (its bot
  user is "camel"); the assistant is "camel-builder". camelRun's Discord channels
  were removed in November 2026; Discord bots live in camelBot.
- Plans (since 2026-11-30): Free, camelBot Plus and camelBot Pro. Take each plan's
  limits from `src/shared/tiers.ts` in the product repo. Free AI is one monthly pool
  shared by camel-builder and every bot (`src/shared/free-tier.ts`), and a paid plan's
  monthly credits replace it. People buy on the web (Stripe) or in Discord at the same
  prices. The "Plans and AI" section of `camelbot/limits.mdx` is the one place that
  states the free monthly credits and welcome credits; elsewhere say "free AI every
  month". Don't state prices here: link camelai.com/pricing#bot, which keeps them.
  Since 2026-12-01 every plan includes your own Discord apps (1 on Free, 5 on Plus,
  15 on Pro) and unlimited servers per bot, so never call your own app a paid feature.
- Check capabilities and their boundaries against `src/runtime/bot-sdk.d.ts`,
  `src/discord/install.ts`, `src/discord/manage.ts` and `src/discord/host.ts` in the
  product repo. Bots can edit and delete their own messages. Permission-gated
  capabilities include moderation, roles, channels and threads, message history,
  reactions, and member join/leave events. Bans can optionally delete up to seven
  days of that user's messages; this is separate from deleting individual messages.
  Member events need Discord's Server Members intent. Bots can have custom pages
  (dashboards members open inside Discord from the App Launcher); don't call them a
  website.
- Camel's shared app supports a per-server profile (`src/discord/server-profiles.ts`):
  every bot there shares the first-added profiled bot's look. The app name in the
  command picker and the APP tag do not change. Your own app has its own identity
  everywhere.
- People use camelBot through the web app and Discord, not an API. Don't document
  internals (runtime, sandbox, storage engine, infrastructure, internal APIs).

## Hidden: Changelog

The Changelog tab is hidden from the navigation (October 2026) because it hasn't
been kept up to date. Its pages (`changelog/platform`, `changelog/legacy`) stay in
the repo. To bring it back, add a "Changelog" tab to `docs.json` with an
"Updates" group listing those two pages.

## Redirects

open-mdx-docs ignores a `redirects` list in `docs.json`, and the root `worker.ts` is an
unused stub, so redirects are added to the renderer's own Worker entry
(`node_modules/open-mdx-docs/workers/app.ts`) by `scripts/prepare-open-mdx-docs.mjs`. That
script runs on `bun install` and before `dev`, `build` and `deploy`, and the same Worker
entry serves the dev server and production. Today there is one redirect: `/docs/stream` and
every path under it go permanently (301) to `https://camelai.com/stream`, the sales site's
page for the retired Stream product, so old links still land somewhere useful. The renamed camelRun page `/docs/camelrun/definitions` (now `agents`) also redirects (301), keeping a trailing
slash, a `.md`/`.mdx` suffix and the query string; add new renames to its `renamedSlugs` map in the script. Don't add
pages under `stream/`; the redirect would hide them. If an open-mdx-docs update changes the
Worker entry, the script stops with an error instead of skipping the redirect.

## Canonical URLs

open-mdx-docs emits no canonical tag of its own, so `scripts/prepare-open-mdx-docs.mjs`
patches it in (October 2026). Every page's HTML carries
`<link rel="canonical" href="https://camelai.com/docs/<slug>">`: the origin is
`url` in `docs.json`, the path has no trailing slash, and it is the same URL the
sitemap lists. A page's Markdown twin (`<slug>.md`, `<slug>.mdx`, or the page's URL
with `Accept: text/markdown`) sends the same URL in a `Link: <...>; rel="canonical"`
header. Keep `url` in `docs.json` at `https://camelai.com`, also on previews, so a
preview never names itself canonical.

## Fonts

The docs set text in Figtree and code in Geist Mono, self-hosted in `fonts/` since
December 2026. The site's Content-Security-Policy allows styles and fonts only from
camelai.com, so the renderer's default Google Fonts link was blocked and every page fell
back to system fonts. `"source": "none"` under `fonts` in `docs.json` turns that link
off; the families there still set `--docs-font-sans` and `--docs-font-mono`. The
`@font-face` rules at the end of `theme.css` load the woff2 files from `/docs/fonts/`.
They are Google Fonts' own subsets (Figtree v9, Geist Mono v6, weights 400 to 700),
under the SIL Open Font License (`fonts/OFL-*.txt`). Don't add Google's font hosts to
the CSP. To update them or widen the weights, fetch
`https://fonts.googleapis.com/css2?family=Figtree:wght@400..700&family=Geist+Mono:wght@400..700&display=swap`
with a browser User-Agent, save each woff2 it lists in `fonts/` as
`<family>-<subset>.woff2`, and copy its `unicode-range` and `font-weight` into
`theme.css`.

## Analytics

On camelai.com, Cloudflare adds the site's analytics to every docs page (the docs repo
has none of its own): the Google tag (GA4 `G-F0EMHR80LE`) through Google tag gateway,
which serves it from `/gtm1231osdifuwer/` and puts three scripts at the top of `<head>`,
and Cloudflare Web Analytics, whose script goes at the end of `<body>`. Neither runs on
`*.workers.dev` previews or in local dev. Two patches in
`scripts/prepare-open-mdx-docs.mjs` (December 2026) make the docs work with them:

- **CSP.** The Worker's CSP allows the gateway's path, `www.googletagmanager.com` and
  `static.cloudflareinsights.com` in `script-src`, and Google Analytics' hosts in
  `connect-src` (Google's and Cloudflare's CSP guides). It names the gateway's path
  rather than `'self'`, which would admit every script on camelai.com. If the gateway's
  measurement path changes in Cloudflare, change it in the patch.
- **Hydration.** React matches the elements it renders in `<head>` that aren't
  metadata against the nodes there in order, and stops at the first text node, so
  Cloudflare's scripts made every page fail to hydrate (React error #418) and render
  again in the browser. The theme script and `<Links />` (the stylesheets) therefore
  render at the start of `<body>`. Keep `<head>` to `<Meta />` and the metadata React
  places itself, and don't add an inline `<script>` or a stylesheet link there.

To check after a deploy, open a docs page on camelai.com: the console should show no
CSP errors and no React error #418, and `window.gtag` should be a function.

## Page titles

A page's `title` is its H1, its `<title>` (with ` | camelAI Documentation` after
it), and its name in search and `llms.txt`, so write it for search: name the
product and the words a developer would search for, in about 60 characters. Its
`sidebarTitle`, when set, is its short label in the sidebar and the Previous/Next
links, as in Mintlify; `prepare-open-mdx-docs.mjs` patches that in too, since
open-mdx-docs ignored it until October 2026. `description` is the meta
description and the line under the H1: answer first, under about 155 characters.

## Self-hosting guides

Operator documentation lives in the **Self-host camelCode** tab under `self-hosting/`.
Keep it aligned with `SELF_HOSTING.md`, `infra/selfhost/README.md`, the Compose
files, and the deployment scripts in the public `qaml-ai/camelAI` repository.
The product repository is the source of truth for exact variables and release
behavior. Never imply that outbound SMTP, multi-node failover, or a release
artifact exists unless the product repository provides it.
