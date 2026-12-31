import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repositoryRoot = fileURLToPath(new URL('../', import.meta.url));
const packageRoot = path.join(repositoryRoot, 'node_modules', 'open-mdx-docs');

const edits = [
	{
		file: 'react-router.config.ts',
		original:
			"\treturn withSlash.endsWith('/') ? withSlash.slice(0, -1) : withSlash;",
		patched:
			"\treturn withSlash.endsWith('/') ? withSlash : `${withSlash}/`;",
	},
	{
		file: 'vite.config.ts',
		original: "\tserver: {\n\t\tport: 3000,\n\t},",
		patched:
			"\tserver: {\n\t\tport: 3000,\n\t\tfs: {\n\t\t\tallow: [process.cwd(), process.env.DOCS_DIR ?? process.cwd()],\n\t\t},\n\t},",
	},
	{
		// Redirects. open-mdx-docs has no redirect config, so they go at the top
		// of its Worker entry, which serves both `dev` and production. The
		// retired Stream docs (`/docs/stream` and everything under it) go to the
		// sales site's Stream page. See "Redirects" in CLAUDE.md.
		file: 'workers/app.ts',
		original:
			'\tasync fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {\n\t\tconst url = new URL(request.url);\n',
		patched:
			"\tasync fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {\n\t\tconst url = new URL(request.url);\n\t\tif (url.pathname === '/docs/stream' || url.pathname.startsWith('/docs/stream/')) {\n\t\t\treturn Response.redirect('https://camelai.com/stream', 301);\n\t\t}\n",
	},
	{
		// Renamed camelRun pages (v3 names). Each old slug goes permanently (301) to
		// its new slug, keeping a trailing slash, a `.md`/`.mdx` twin suffix and the
		// query string. See "Redirects" in CLAUDE.md.
		file: 'workers/app.ts',
		original:
			"\t\t\treturn Response.redirect('https://camelai.com/stream', 301);\n\t\t}\n",
		patched:
			"\t\t\treturn Response.redirect('https://camelai.com/stream', 301);\n\t\t}\n\t\tconst renamed = url.pathname.match(/^\\/docs\\/camelrun\\/(definitions)(\\/|\\.mdx?)?$/);\n\t\tif (renamed) {\n\t\t\tconst renamedSlugs: Record<string, string> = { definitions: 'agents' };\n\t\t\treturn new Response(null, { status: 301, headers: { Location: `/docs/camelrun/${renamedSlugs[renamed[1]]}${renamed[2] ?? ''}${url.search}` } });\n\t\t}\n",
	},
	// Canonical URLs. Every page names its own URL, without a trailing slash, as
	// `<link rel="canonical">`, from docs.json's `url` (https://camelai.com) and
	// the base path, the same URL the sitemap lists. The page's Markdown twin
	// (`.md`, `.mdx`, or `Accept: text/markdown`) names it in a `Link` header.
	// See "Canonical URLs" in CLAUDE.md.
	{
		file: 'app/routes/docs-page.tsx',
		original: 'export function loader({ params }: Route.LoaderArgs) {',
		patched: 'export function loader({ params, request }: Route.LoaderArgs) {',
	},
	{
		file: 'app/routes/docs-page.tsx',
		original: "\t\tdescription: page.frontmatter.description ?? '',\n\t};\n}",
		patched:
			"\t\tdescription: page.frontmatter.description ?? '',\n\t\tcanonical: `${docsConfig.url ?? new URL(request.url).origin}${withBase(`/${slug}`)}`,\n\t};\n}",
	},
	{
		file: 'app/routes/docs-page.tsx',
		original:
			"\t\t...(data.description ? [{ name: 'description', content: data.description }] : []),\n\t];",
		patched:
			"\t\t...(data.description ? [{ name: 'description', content: data.description }] : []),\n\t\t{ tagName: 'link', rel: 'canonical', href: data.canonical },\n\t];",
	},
	{
		file: 'workers/app.ts',
		original:
			"import { redirectBareBasePath, stripBase } from '~/lib/base';\nimport { firstPageSlug } from '~/lib/docs';\nimport { negotiateMarkdown } from '~/lib/negotiation';",
		patched:
			"import { redirectBareBasePath, stripBase, withBase } from '~/lib/base';\nimport { docsConfig, firstPageSlug } from '~/lib/docs';\nimport { negotiateMarkdown, slugFromPathname } from '~/lib/negotiation';",
	},
	{
		file: 'workers/app.ts',
		original: '\t\tif (negotiated) return negotiated;\n',
		patched:
			"\t\tif (negotiated) {\n\t\t\tconst canonicalSlug = slugFromPathname(appPath)?.slug ?? firstPageSlug();\n\t\t\tconst headers = new Headers(negotiated.headers);\n\t\t\theaders.set('Link', `<${docsConfig.url ?? url.origin}${withBase(`/${canonicalSlug}`)}>; rel=\"canonical\"`);\n\t\t\treturn new Response(negotiated.body, { status: negotiated.status, headers });\n\t\t}\n",
	},
	// Sidebar titles. As in Mintlify, a page's `sidebarTitle` labels it in the
	// sidebar and the Previous/Next links, and `title` stays its heading, its
	// <title> and its name in search and llms.txt. See "Page titles" in CLAUDE.md.
	{
		file: 'app/lib/docs.ts',
		original:
			"\treturn page?.frontmatter.title ?? slug.split('/').pop() ?? slug;\n}\n\nfunction resolveNode(raw: NavEntryRaw): NavNode | null {\n\tif (typeof raw === 'string') {\n\t\tif (!allPages[raw]) return null;\n\t\tconst page: NavPage = { type: 'page', slug: raw, title: pageTitle(raw) };",
		patched:
			"\treturn page?.frontmatter.title ?? slug.split('/').pop() ?? slug;\n}\n\nexport function navTitle(slug: string): string {\n\tconst sidebarTitle = allPages[slug]?.frontmatter.sidebarTitle;\n\treturn typeof sidebarTitle === 'string' && sidebarTitle.trim() ? sidebarTitle : pageTitle(slug);\n}\n\nfunction resolveNode(raw: NavEntryRaw): NavNode | null {\n\tif (typeof raw === 'string') {\n\t\tif (!allPages[raw]) return null;\n\t\tconst page: NavPage = { type: 'page', slug: raw, title: navTitle(raw) };",
	},
	{
		file: 'app/lib/docs.ts',
		original:
			'\t\tprev: prev ? { slug: prev, title: pageTitle(prev) } : undefined,\n\t\tnext: next ? { slug: next, title: pageTitle(next) } : undefined,',
		patched:
			'\t\tprev: prev ? { slug: prev, title: navTitle(prev) } : undefined,\n\t\tnext: next ? { slug: next, title: navTitle(next) } : undefined,',
	},
	// Hydration. On camelai.com, Cloudflare's Google tag gateway puts three
	// scripts, with whitespace between them, at the top of every page's <head>.
	// React matches the elements it renders in <head> that aren't metadata (here
	// the inline theme script and the stylesheet links from <Links />) against
	// the nodes there in order, and stops at the first text node, so every page
	// failed to hydrate (React error #418) and was rendered again in the browser.
	// Both move to the start of <body>, where Cloudflare adds nothing (its Web
	// Analytics script goes at the end, after React's own). They still load
	// before any content, so the theme and styles apply before the first paint.
	// <Meta /> stays in <head>: React places titles, metas and links like those
	// itself. See "Analytics" in CLAUDE.md.
	{
		file: 'app/root.tsx',
		original:
			'\t\t\t\t<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />\n\t\t\t\t<Meta />\n\t\t\t\t<Links />\n\t\t\t</head>\n\t\t\t<body suppressHydrationWarning>\n\t\t\t\t{children}\n',
		patched:
			'\t\t\t\t<Meta />\n\t\t\t</head>\n\t\t\t<body suppressHydrationWarning>\n\t\t\t\t<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />\n\t\t\t\t<Links />\n\t\t\t\t{children}\n',
	},
	// Analytics. Let the scripts Cloudflare adds on camelai.com run: the Google
	// tag, served through Google tag gateway at /gtm1231osdifuwer/ (the gateway's
	// measurement path; update it here if that changes), and Web Analytics. Hosts
	// from Google's CSP guide for the Google tag and Cloudflare's for Web
	// Analytics. Only the gateway's path, not 'self', which would admit every
	// script on camelai.com. See "Analytics" in CLAUDE.md.
	{
		file: 'workers/app.ts',
		original:
			"\t// Do NOT use script-src 'self' — camelai.com hosts a first-party GTM\n\t// gateway at /gtm* that would still match and break React hydration.\n\tconst scriptRoots = [`${origin}/docs/`, `${origin}/docs/assets/`];\n\treturn [\n\t\t\"default-src 'self'\",\n\t\t`script-src 'unsafe-inline' 'unsafe-eval' ${scriptRoots.join(' ')}`,\n\t\t\"style-src 'self' 'unsafe-inline'\",\n\t\t\"img-src 'self' data: blob: https:\",\n\t\t\"font-src 'self' data:\",\n\t\t\"connect-src 'self'\",\n",
		patched:
			"\t// Not script-src 'self', which would admit every script on camelai.com:\n\t// the docs' own, plus the analytics Cloudflare adds (the Google tag through\n\t// Google tag gateway at /gtm1231osdifuwer/, and Web Analytics).\n\tconst scriptRoots = [`${origin}/docs/`, `${origin}/docs/assets/`, `${origin}/gtm1231osdifuwer/`];\n\tconst analyticsScripts = 'https://www.googletagmanager.com https://static.cloudflareinsights.com';\n\tconst analyticsConnect =\n\t\t'https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com https://*.g.doubleclick.net https://cloudflareinsights.com';\n\treturn [\n\t\t\"default-src 'self'\",\n\t\t`script-src 'unsafe-inline' 'unsafe-eval' ${scriptRoots.join(' ')} ${analyticsScripts}`,\n\t\t\"style-src 'self' 'unsafe-inline'\",\n\t\t\"img-src 'self' data: blob: https:\",\n\t\t\"font-src 'self' data:\",\n\t\t`connect-src 'self' ${analyticsConnect}`,\n",
	},
];

let changed = 0;

for (const edit of edits) {
	const filename = path.join(packageRoot, edit.file);
	let source;

	try {
		source = await readFile(filename, 'utf8');
	} catch (error) {
		throw new Error(`Cannot patch ${filename}. Run bun install first.`, {
			cause: error,
		});
	}

	if (source.includes(edit.patched)) continue;
	if (!source.includes(edit.original)) {
		throw new Error(
			`Refusing to patch ${filename}: the expected open-mdx-docs source changed.`,
		);
	}

	// A function, so `$` in a patch is never read as a replacement pattern.
	await writeFile(filename, source.replace(edit.original, () => edit.patched));
	changed += 1;
}

console.log(
	changed === 0
		? 'open-mdx-docs patches (preview compatibility, redirects, canonical URLs, sidebar titles, analytics, hydration) already applied.'
		: `Applied ${changed} open-mdx-docs patches (preview compatibility, redirects, canonical URLs, sidebar titles, analytics, hydration).`,
);
