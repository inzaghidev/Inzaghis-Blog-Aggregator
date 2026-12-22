# SEO Audit

## Summary

The production host returned HTTP 200 for core HTML, sitemap, robots, RSS, search, articles, and a tested article route. The site has 246 indexed pages and 1,610 non-indexed pages in the supplied Search Console report. Repository changes should target crawl efficiency and index quality rather than forcing all pages into the index.

## Robots

- `app/robots.ts` allows `/` and disallows `/api/`.
- The production `/robots.txt` is HTTP 200.
- The sitemap is declared as `/sitemap.xml`.
- `host` was added for a consistent public host declaration.

Severity: Low. Missing host and overly broad API disallowing can contribute to crawler ambiguity, although `/api/` disallow is appropriate.

## Sitemap

- `app/sitemap.ts` generates article URLs and core static pages.
- Article `lastModified` uses Blogger `updated` or `published`.
- Core static pages are included.
- The sitemap route is revalidated every 8 hours.
- Full sitemap article work now uses a shared unstable cache.

Severity: High for index bloat if article slugs include stale/deleted or duplicate content.

Risk: Sitemap URLs must return 200 and canonicalize to themselves. Article IDs that no longer exist must return 404. Deleted URLs should be removed from the sitemap after cache expiration.

## RSS

- `/rss.xml` is HTTP 200 and revalidated every 8 hours.
- RSS cache headers are set to 8 hours with stale-while-revalidate.
- RSS now shares the article list cache and no longer performs Redis view queries.

Severity: Low.

## Metadata

Added or strengthened:
- Article canonical URL.
- Article Open Graph article type, authors, publish date, modify date, and cover.
- Article JSON-LD with BlogPosting fields.
- Category canonical and article canonical metadata.
- Author canonical metadata and noindex fallback for unknown authors.
- Search noindex/follow.
- Query-search `/articles?q=...` noindex/follow and canonical to `/articles`.
- HTML sitemap noindex/follow.
- Canonicals for About, Blog Lists, Privacy, and Disclaimer.

## Structured data

The article JSON-LD now includes `@id`, canonical URL, `mainEntityOfPage`, headline, description, article body, published/modified dates, image, author, and publisher. This improves machine interpretation but does not guarantee rich results.

## Internal linking

Internal links exist for article cards, authors, categories, and static navigation. The Original Post label now links to the Blogger source URL when available, instead of incorrectly linking to the aggregator URL.

## Search Console risk areas

The supplied report does not establish HTTP status or URL-level causes. The repository evidence maps as follows:

### Crawled - currently not indexed

Likely causes: duplicate or thin search/category pages, weak internal value, low link authority, or article quality. Search and HTML sitemap utility pages are noindexed/follow. Author/category/index pages remain crawlable if they contain real articles.

### Discovered - currently not indexed

Likely causes: crawl-budget limits or a sitemap containing too many low-value URLs. The sitemap now omits utility routes and deduplicates via shared cache, but no historical URL cleanup can be inferred without Search Console URL samples.

### Server error (5xx)

Potential cause: Blogger API or Redis failures can previously surface during uncached route work. Live route status was 200 at audit time, but URL-level Search Console samples are required to identify the affected pages.

### Not found (404)

Potential cause: deleted Blogger posts, stale crawls, or old route variants. Article detail routes call `notFound()` for unknown IDs. No global redirect map is present.

### Duplicate without user-selected canonical

Potential causes: `/articles?q=...`, search routes, and category URL variants. Query search variants now noindex and canonical `/articles`; category canonical is explicit. Article canonical is relative to metadataBase.

### Alternate page with proper canonical

This is not necessarily an error. Legitimate query variants and AMP/mobile variants should remain canonicalized. The implementation now avoids canonicalizing query search to itself.

## Image SEO

Article hero image metadata uses the cover URL. Image optimization is enabled for Next-served covers. Article content embeds remain third-party images and require alt/text quality inside Blogger source content.

## Remaining validation

Use Search Console URL Inspection for a representative article, category, author, search URL, sitemap, RSS, and robots. Verify:
- HTTP 200
- Canonical equals the inspected URL or intended canonical
- User-declared robots index value
- rendered title and H1
- valid JSON-LD
- no redirect loop
