# Performance Optimization Report

## Changes made

### 1. Shared Blogger Data Cache

**Severity: High**

**Root cause:** Article fetching had several independent paths and some no-store fetches.

**Evidence:** `lib/blogger/service.ts` used `cache: "no-store"` for ordinary list and detail fetches, and sitemap/feed paths fetched separately.

**Solution:** Added/standardized 8-hour Data Cache revalidation and retained shared `unstable_cache` entries for lists, sitemap, and IDs.

**Expected impact:** Fewer repeated external Blogger calls and less CPU/sanitization work on cache hits.

**Risk:** Upstream article changes can take up to 8 hours to appear.

### 2. Full sitemap cache

**Severity: High**

**Root cause:** Sitemap generation fetched every article in the Blogger API and rebuilt/enriched the result on sitemap misses.

**Evidence:** `getSitemapArticles()` fetched all pages and Redis view counts before each full sitemap generation.

**Solution:** Added a shared full-sitemap unstable cache and removed Redis view enrichment from sitemap URLs.

**Expected impact:** Fewer Blogger pagination calls and no unnecessary Redis traffic during sitemap generation.

**Risk:** Sitemap cache and article cache may need separate invalidation after URL removals.

### 3. RSS cache separation

**Severity: Medium**

**Root cause:** RSS used `getArticles()`, which fetched Redis view counts even though RSS does not publish view counts.

**Solution:** Added `getFeedArticles()` backed by the shared article cache.

**Expected impact:** Lower CPU and Redis invocations for RSS.

**Risk:** RSS items use cached article data only, consistent with the 8-hour revalidation.

### 4. Image delivery

**Severity: Medium**

**Root cause:** `images.unoptimized: true` bypassed Next image optimization.

**Solution:** Enabled Next image optimization for supported remote patterns.

**Expected impact:** Better image caching and potentially lower browser/data transfer.

**Risk:** Cache misses can use image optimization resources; monitor Vercel image metrics.

### 5. Search-index quality

**Severity: Medium**

**Root cause:** Search pages and query variants are crawlable and can increase duplicate low-value indexing.

**Solution:** Added noindex/follow and canonical behavior for search utility pages.

**Expected impact:** Reduced crawl and index pressure on thin utility URLs.

**Risk:** Search pages remain link-crawlable for discovery, and noindex does not remove already-indexed URLs immediately.

### 6. Article metadata and links

**Severity: Medium**

**Root cause:** Article metadata was minimal and the UI's Original Post link pointed to an internal route.

**Solution:** Added Open Graph/article JSON-LD fields and source URL linking.

**Expected impact:** Improved crawl and sharing interpretation without changing the article layout.

**Risk:** JSON-LD must match visible content. Blogger data can contain missing author or date fields.

### 7. Lint/build quality

**Severity: Medium**

**Root cause:** The project used the deprecated interactive `next lint` workflow and had no standard ESLint CLI configuration.

**Solution:** Added ESLint 9 and `eslint-config-next`, with a standard `npm run lint` script.

**Expected impact:** Deterministic CI validation.

**Risk:** Existing warnings remain, primarily raw image warnings.

## Validation

Passed:
- `npx tsc --noEmit`
- `npm run lint` with 0 errors
- Clean-copy `npm run build`

Route build output:
- 18 static/dynamic routes generated successfully.
- Article, category, author, and search routes remain dynamic where required.
- Static pages and ISR pages are prerendered.

## Remaining performance opportunities

1. Replace raw Blogger `<img>` tags in article HTML with Next-compatible image components or an approved HTML sanitizer/image transform where practical.
2. Add Vercel log sampling for route, status, and User-Agent.
3. Warm the home, blog index, microblog index, sitemap, and RSS after deployments only if cache-hit evidence justifies it.
4. Consider distributed rate limiting for `/api/articles/[id]/views` and `/api/articles` if abuse appears in logs.
5. Add an article URL cleanup process that removes deleted/unpublished IDs after they fail repeated cache lookups.
