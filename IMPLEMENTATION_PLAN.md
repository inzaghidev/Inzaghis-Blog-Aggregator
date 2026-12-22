# Implementation Plan

## Completed

1. Shared 8-hour Data Cache for Blogger article lists.
2. Revalidated Blogger API fetches instead of no-store fetches.
3. Independent unstable cache for article IDs and full sitemap data.
4. RSS feed-specific shared cache without Redis view enrichment.
5. Enabled Next.js image optimization.
6. Added article, author, category, static-page canonical metadata.
7. Added noindex/follow behavior for search utility pages.
8. Improved article JSON-LD and Open Graph metadata.
9. Added source Blogger links to article pages.
10. Standardized ESLint CLI tooling.
11. Added sitemap core pages and explicit robots host declaration.

## Phase 1 - Verify deployment

- Deploy the changes.
- Confirm `/sitemap.xml`, `/robots.txt`, `/rss.xml`, `/posts/[id]`, `/categories/[slug]`, `/authors/[slug]`, `/search`, and `/api/articles` return expected status codes.
- Confirm the live JSON-LD and canonical tags.
- Confirm Next image optimization is returning cached optimized variants.

## Phase 2 - Measure Vercel

- Collect two to four comparable 30-day usage periods.
- Compare Fluid Active CPU, origin transfer, ISR reads/writes, invocations, and CDN requests.
- Export route-level function logs if available.
- Group by route and User-Agent.

Success evidence:
- A lower cache-miss rate on Blogger-backed routes.
- No sustained increase in 5xx or 404 responses.
- Stable ISR read/write counts.
- Reduced or stable origin transfer after image optimization warm-up.

## Phase 3 - Crawl-control cleanup

- Submit the production sitemap in Google Search Console.
- Use URL Inspection for representative indexed/non-indexed URLs.
- Remove stale article URLs after confirmed 404 status.
- Avoid submitting utility routes such as search and HTML sitemap.
- Convert category pages with no matching articles to 404 or noindex where appropriate.

## Phase 4 - Bot controls

- Review Vercel logs and Cloud logs for top route/User-Agent combinations.
- Verify Googlebot/Bingbot through reverse-DNS or provider verification.
- Add CDN/WAF rate limits only to abusive routes or User-Agent patterns.
- Keep `/robots.txt` and legitimate crawlers accessible.
- Consider distributed Redis-backed rate limiting for APIs if abuse is confirmed.

## Phase 5 - Ongoing cache policy

- Keep 8-hour revalidation unless logs show cache churn or missed freshness requirements.
- Increase revalidation only if measured cache misses and resource cost justify it.
- Do not increase revalidation blindly based on index bloat alone.
- Separate freshness-sensitive routes from historical article routes.

## Rollback conditions

Rollback or revert the cache/image changes if:
- Article freshness exceeds product expectations.
- Image optimization creates new 5xx or timeout rates.
- Vercel image or origin usage rises sharply without cache stabilization.
- Sitemap or article pages return inconsistent canonical/404 behavior.

## Risk register

| Risk | Severity | Mitigation |
|---|---|---|
| 8-hour cache stale content | Medium | Preserve explicit 8-hour policy and monitor upstream updates |
| Image optimizer resource usage | Medium | Monitor image cache hit and function metrics |
| Search Console index delay | Medium | Allow crawl and removal updates time to propagate |
| Instance-local API rate limiter | Medium | Move to Redis or Vercel Firewall if abuse is proven |
| Deleted article URLs remain in cache/sitemap | High | Return 404 and remove stale sitemap entries after cache expiry |
