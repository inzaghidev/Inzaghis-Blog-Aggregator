# Technical Audit

## Summary

The project is a Next.js 15 App Router application using React 19 and TypeScript. The repository is presently Next.js 15.5.21 from the installed lockfile, while package.json requests `^15.4.6`.

## Rendering and route inventory

| Route | Type | Revalidation |
|---|---|---:|
| `/` | ISR page | 28800 |
| `/articles` | Dynamic server page | none |
| `/authors/[slug]` | Dynamic ISR page | 28800 |
| `/blog-lists` | Static | none |
| `/blogs` | ISR page | 28800 |
| `/categories` | Static redirect | none |
| `/categories/[slug]` | Dynamic ISR page | 28800 |
| `/disclaimer` | Static | none |
| `/microblogs` | ISR page | 28800 |
| `/posts/[id]` | Dynamic ISR page | 28800 |
| `/privacy` | Static | none |
| `/search` | Dynamic server page | 28800 |
| `/sitemap-client` | ISR page | 28800 |
| `/api/articles` | Route Handler | CDN header 300s |
| `/api/articles/[id]` | Route Handler | none |
| `/api/articles/[id]/views` | Route Handler | none |
| `/sitemap.xml` | Metadata route | 28800 |
| `/rss.xml` | Route Handler | 28800 |
| `/robots.txt` | Metadata route | none |

The clean production build also identifies `/posts/[id]`, `/categories/[slug]`, `/authors/[slug]`, and `/search` as dynamic server routes. Article routes remain accessible and use shared cached article lookups.

## Revalidation

Revalidation is configured on the home page, blogs, microblogs, search, sitemap client, article detail, category, author, sitemap, and RSS. The same 8-hour value is also used by shared unstable-cache entries.

## External fetches

- Google Blogger API: `lib/blogger/service.ts`
- Upstash Redis REST API: `lib/blogger/views.ts`
- Browser view-increment call: `/api/articles/[id]/views`

The former Blogger implementation used `cache: "no-store"` for some list and detail fetches. This was replaced with Next fetch revalidation at 8 hours so repeated list/detail misses do not bypass the Next.js Data Cache. Upstash view reads/writes remain intentionally uncached because they are mutable counters.

## Cache implementations

- `all-articles`: one shared 8-hour unstable cache for aggregated article lists.
- `sitemap-page-articles`: bounded sitemap page cache.
- `sitemap-all-articles`: shared full sitemap cache.
- `article-by-id`: per-ID 8-hour unstable cache.
- 5-minute in-process list cache suppresses repeated Redis and list work.

## Rendering risks

The article detail route calls `getArticle()` for metadata and again for rendering. It uses one unstable-cache key, but independent page execution and cache misses should still be measured against Vercel logs. `getArticles()` adds Redis view lookup work to list pages. RSS now uses a feed-specific function that does not perform Redis lookups.

## Image delivery

`next.config.ts` previously set `images.unoptimized: true`, disabling Next image optimization. That setting was removed so supported Next.js image formats can be optimized and cached. Article HTML embeds `<img>` elements from Blogger content, which are rendered by custom article content and may remain outside Next image optimization.

## API behavior

The `/api/articles` handler has a 60-request-per-IP-per-minute in-memory limiter and CDN cache headers. That limiter is instance-local on serverless infrastructure and cannot be treated as a distributed guarantee. `/api/articles/[id]` and `/api/articles/[id]/views` do not have additional application-layer throttling.

## Build and toolchain

- `npm run build`: passes in a clean apostrophe-free copy of the workspace. The local Windows workspace path contains an apostrophe, which triggers a baseline Next metadata-loader/path issue in this environment.
- `npx tsc --noEmit`: passes.
- `npm run lint`: passes with 0 errors and 5 warnings.
- Remaining warnings are external/raw `<img>` usages and anonymous configuration exports.

## Route status

The production host returned HTTP 200 for `/`, `/sitemap.xml`, `/robots.txt`, `/rss.xml`, `/search`, `/articles`, and `/posts/demo-1` at audit time.
