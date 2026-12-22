# Vercel Usage Analysis

## Usage snapshot

The supplied Vercel snapshot reports:

- Fluid Active CPU: 1h 10m / 4h
- Fast Origin Transfer: 2.98 GB / 10 GB
- Fast Data Transfer: 6.91 GB / 100 GB
- ISR Writes: 18K / 200K
- ISR Reads: 135K / 1M
- CDN Requests: 104K / 1M
- Function Invocations: 56K / 1M

These are supplied observations, not re-measurements. This report makes no guaranteed reduction claim.

## Findings

### Fluid Active CPU

**Severity: High**

Potential causes include cold cache regeneration of a large aggregated article dataset, repeated Blogger API pagination, sanitizing many Blogger article HTML bodies, sorting/filtering large lists, and rendering dynamic routes.

Evidence: `lib/blogger/service.ts` previously used uncached Blogger fetches for list misses and fetched the complete dataset for sitemap and RSS operations. Article detail rendering also sanitizes and processes HTML. Sitemap generation fetched every article and Redis view counts.

Applied:
- Shared 8-hour unstable cache for article lists.
- Blogger fetch revalidation for list/detail fetches.
- Independent cached sitemap article dataset.
- RSS feed now uses the shared article list without Redis view enrichment.
- Dynamic route metadata and rendering share cached article lookups.

Risk: An 8-hour stale window means the UI and search endpoints can lag upstream Blogger updates. The cache is intentionally not lengthened beyond the existing 8-hour setting.

### Fast Origin Transfer

**Severity: High**

Potential causes include uncached article HTML/images, raw article covers, repeated external image delivery, and uncached route responses.

Evidence: `next.config.ts` previously set `images.unoptimized: true`. This forces direct delivery of image sources and prevents Next optimization from reducing variants or caching transformed output.

Applied:
- Enabled Next image optimization.
- Preserved supported remote image hosts.

Risk: Image optimization can consume function/edge processing on cache misses and may increase origin fetches temporarily. Cache hit performance and Vercel image metrics should be monitored.

### ISR Reads and Writes

**Severity: Medium**

The original implementation had multiple independent unstable-cache and fetch paths, and the full sitemap fetched Blogger pages outside the shared list cache. ISR reads/writes may still increase when crawler traffic causes cache misses across many dynamic article URLs.

Applied:
- Shared list cache.
- Independent article cache.
- Shared full-sitemap cache.
- Removed Redis view enrichment from the sitemap/feed paths.

Potential remaining cause: a cold article cache or deployment-level cache reset does not automatically warm all article detail IDs. Crawlers revisiting low-traffic pages can invoke cache misses.

### Function Invocations

**Severity: Medium**

Every dynamic page and API route can consume a serverless invocation. `/api/articles/[id]/views` is called once per browser sessionStorage key per article, and `/api/articles` is called by server-rendered routes and direct clients.

Applied:
- Shared article data cache reduces downstream work after cache hits.
- `sessionStorage` prevents repeated view increments for one session/article.
- Search routes are marked noindex to reduce crawling priority, while remaining usable.

### CDN and crawler traffic

**Severity: Medium**

Search bots and large sitemap crawling can generate route hits even without visible human activity. No request-log evidence was available, so bot contribution cannot be measured from repository code alone.

Recommendations:
- Review Vercel logs for `/posts/*`, `/api/*`, `/sitemap.xml`, `/rss.xml`, and unknown User-Agent patterns.
- Preserve Googlebot and Bingbot access.
- Use Vercel Firewall or an application CDN for challenge/rate-limit rules.
- Do not globally block bots by generic User-Agent substring.

## Cache-control recommendations

- Keep HTML at 8-hour ISR.
- Keep RSS at 8-hour cache.
- Keep list API CDN cache at 300 seconds with 600-second stale-while-revalidate.
- Keep view endpoint uncached and keep it POST-only.
- Consider warming only high-value article routes after deployments rather than prewarming every historical URL.
