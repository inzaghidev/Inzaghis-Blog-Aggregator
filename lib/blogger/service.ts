import sanitizeHtml from "sanitize-html";
import { unstable_cache } from "next/cache";
import { excerpt } from "@/lib/utils";
import { mockArticles } from "./mock";
import type { Article, Blog, BlogSource } from "./types";
import { getViewCounts } from "./views";

const names: Record<BlogSource, string> = {
  legacy: "IB Legacy",
  teknoblog: "Teknoblog",
  miniblog: "Miniblog",
};
const sourceFor = (position: number): BlogSource =>
  (["legacy", "teknoblog", "miniblog"] as BlogSource[])[position % 3];

const categoryRules = [
  {
    slug: "agama",
    label: "Agama",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "artikel-pendek",
    label: "Artikel Pendek",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "berita",
    label: "Berita",
    sources: ["legacy", "teknoblog", "miniblog"] as BlogSource[],
  },
  {
    slug: "campus-life",
    label: "Campus Life",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "careers",
    label: "Careers",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "doa-dan-ibadah",
    label: "Doa dan Ibadah",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "edukasi",
    label: "Edukasi",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "ekobisnis",
    label: "Ekobisnis",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "doa-dan-ibadah",
    label: "Doa dan Ibadah",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "games",
    label: "Games",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "graphics-design",
    label: "Graphics Design",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "hiburan",
    label: "Hiburan",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "hobi-dan-keperawatan",
    label: "Hobi dan Keperawatan",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "kesehatan",
    label: "Kesehatan",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "kesenian",
    label: "Kesenian",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "kode-program",
    label: "Kode Program",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "lingustik",
    label: "Lingustik",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "musik",
    label: "Musik",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "olahraga",
    label: "Olahraga",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "politik",
    label: "Politik",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "properti",
    label: "Properti",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "prompt-ai",
    label: "Prompt AI",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "rumus-rumus",
    label: "Rumus-rumus",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "resep",
    label: "Resep",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "sainstek",
    label: "Sainstek",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "soshum",
    label: "Soshum",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "tekno",
    label: "Tekno",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "terjemahan-bahasa",
    label: "Terjemahan Bahasa",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "tutorial-dan-tips",
    label: "Tutorial dan Tips",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "tutorial",
    label: "Tutorial (Blogs)",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "ucapan-dan-gambar",
    label: "Ucapan dan Gambar",
    sources: ["miniblog"] as BlogSource[],
  },
  {
    slug: "umum-dan-lain-lain",
    label: "Umum dan Lain-lain",
    sources: ["legacy", "teknoblog"] as BlogSource[],
  },
  {
    slug: "vlog",
    label: "VLOG",
    sources: ["legacy", "teknoblog", "miniblog"] as BlogSource[],
  },
] as const;

export function normalizeCategoryKey(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "")
    .trim();
}

export function isArticleInCategory(
  article: Article,
  categorySlug: string,
): boolean {
  const normalizedSlug = normalizeCategoryKey(categorySlug);
  const rule = categoryRules.find(
    (entry) =>
      normalizeCategoryKey(entry.slug) === normalizedSlug ||
      normalizeCategoryKey(entry.label) === normalizedSlug,
  );

  if (rule) {
    return (
      rule.sources.includes(article.source) &&
      article.labels.some(
        (label) =>
          normalizeCategoryKey(label) === normalizeCategoryKey(rule.label),
      )
    );
  }

  return article.labels.some(
    (label) =>
      normalizeCategoryKey(label) === normalizedSlug ||
      normalizeCategoryKey(label).includes(normalizedSlug),
  );
}
const ids = () =>
  (process.env.BLOGGER_BLOG_IDS || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const api = async (
  path: string,
  attempts = 2,
  revalidateSeconds?: number,
): Promise<any> => {
  const key = process.env.BLOGGER_API_KEY;
  if (!key) throw new Error("Blogger API is not configured");
  const url = `https://www.googleapis.com/blogger/v3${path}${path.includes("?") ? "&" : "?"}key=${key}`;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(
        url,
        { next: { revalidate: revalidateSeconds ?? 28800 } },
      );
      if (response.ok) return response.json();
      const retryable = response.status === 429 || response.status >= 500;
      if (attempt < attempts && retryable) {
        await wait(attempt * 400);
        continue;
      }
      throw new Error(`Blogger API returned ${response.status}`);
    } catch (error) {
      if (attempt < attempts) {
        await wait(attempt * 400);
        continue;
      }
      throw error;
    }
  }
};

const safeApi = async (path: string): Promise<any> => {
  try {
    return await api(path, 2, 28800);
  } catch {
    return null;
  }
};

const MAX_RESULTS = (() => {
  const raw = process.env.BLOGGER_MAX_RESULTS;
  if (raw === "0" || raw === "all") return Number.POSITIVE_INFINITY;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 100;
})();

const fetchBlogPosts = async (
  blogId: string,
  position: number,
  options: {
    maxResults?: number;
    revalidateSeconds?: number;
    strict?: boolean;
  } = {},
): Promise<Article[]> => {
  const maxResults = options.maxResults ?? MAX_RESULTS;
  const articles: Article[] = [];
  let pageToken = "";
  do {
    const pageSize = Math.min(500, maxResults - articles.length);
    const params = new URLSearchParams({
      maxResults: String(pageSize),
      fetchImages: "true",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const path = `/blogs/${blogId}/posts?${params.toString()}`;
    const data = options.strict
      ? await api(path, 2, options.revalidateSeconds)
      : await safeApi(path);
    if (!data) break;
    articles.push(
      ...(data.items || []).map((p: any) =>
        normalize(p, blogId, position, false, !options.strict),
      ),
    );
    pageToken = data.nextPageToken || "";
  } while (pageToken && articles.length < maxResults);
  return articles;
};
const extractFirstImage = (content: string): string | null => {
  if (!content) return null;
  const match = content.match(/src=(?:"([^"]*)"|'([^']*)')/i);
  const src = match ? (match[1] ?? match[2]) : "";
  if (!src) return null;
  const normalized = src.replace(/ /g, "%20");
  try {
    return new URL(normalized, "https://blogger.googleusercontent.com").href;
  } catch {
    return null;
  }
};

const sanitizeOptions = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    "img",
    "pre",
    "code",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
    "caption",
    "figure",
    "figcaption",
    "div",
    "span",
    "iframe",
    "video",
    "embed",
    "object",
    "source",
  ]),
  allowedAttributes: {
    "*": ["class", "style"],
    a: ["href", "target", "rel", "style"],
    img: ["src", "alt", "width", "height", "style"],
    iframe: [
      "src",
      "title",
      "width",
      "height",
      "allow",
      "allowfullscreen",
      "frameborder",
      "scrolling",
      "loading",
      "referrerpolicy",
      "allowtransparency",
    ],
    video: [
      "src",
      "poster",
      "controls",
      "autoplay",
      "loop",
      "muted",
      "playsinline",
      "width",
      "height",
      "style",
    ],
    embed: ["src", "type", "width", "height", "style"],
    object: ["data", "type", "width", "height", "style"],
    source: ["src", "type"],
    td: ["colspan", "rowspan", "style"],
    th: ["colspan", "rowspan", "style"],
  },
};

const plainExcerpt = (html: string, max = 150): string => {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max).trim()}…` : text;
};

const normalize = (
  post: any,
  blogId: string,
  i = 0,
  includeContent = true,
  useMockCover = true,
): Article => {
  const raw = post.content || "";
  const content = includeContent ? sanitizeHtml(raw, sanitizeOptions) : "";
  const parsedCover = extractFirstImage(raw);
  const fallbackCover = useMockCover
    ? mockArticles[i % mockArticles.length].cover
    : "";
  let cover = post.images?.[0]?.url || parsedCover || fallbackCover;
  if (cover && cover.startsWith("//")) {
    cover = `https:${cover}`;
  }

  const bodyExcerpt = includeContent ? excerpt(content) : plainExcerpt(raw);
  const summary = typeof post.summary === "string" ? post.summary.trim() : "";

  return {
    id: post.id,
    blogId,
    source: sourceFor(i),
    title: post.title,
    content,
    excerpt: bodyExcerpt || summary || "",
    published: post.published,
    updated: post.updated,
    url: `/posts/${post.id}`,
    originalUrl: typeof post.url === "string" ? post.url : undefined,
    cover,
    labels: post.labels || ["No Category"],
    author: {
      name: post.author?.displayName || "Inzaghi's Blog",
      profileId: post.author?.id,
    },
    views: 0,
    comments: 0,
  };
};

let listCache: { articles: Article[]; at: number } | null = null;
const LIST_CACHE_TTL = 5 * 60 * 1000;

const fetchAllArticles = async (): Promise<Article[]> => {
  const blogIds = ids();
  if (!blogIds.length) return mockArticles;
  const groups = await Promise.all(
    blogIds.map((id, i) => fetchBlogPosts(id, i)),
  );
  const results = groups
    .flat()
    .sort((a, b) => +new Date(b.published) - +new Date(a.published));
  return results.length ? results : mockArticles;
};

// One shared Data Cache entry for the whole pipeline (all blogs + all pages
// of pagination). Without this, every page render would re-create ~6 fetch
// cache entries and multiply ISR writes on Vercel.
const getCachedAllArticles = unstable_cache(
  async (): Promise<Article[]> => fetchAllArticles(),
  ["all-articles"],
  { revalidate: 28800, tags: ["articles"] },
);

const SITEMAP_PAGE_MAX_RESULTS = 100;

const getCachedSitemapPageArticles = unstable_cache(
  async (): Promise<Article[]> => {
    const blogIds = ids();
    const groups = await Promise.all(
      blogIds.map((id, i) =>
        fetchBlogPosts(id, i, {
          maxResults: SITEMAP_PAGE_MAX_RESULTS,
          revalidateSeconds: 7200,
          strict: true,
        }),
      ),
    );
    return groups
      .flat()
      .sort((a, b) => +new Date(b.published) - +new Date(a.published));
  },
  ["sitemap-page-articles"],
  { revalidate: 28800, tags: ["articles"] },
);

export async function getSitemapPageArticles(): Promise<Article[]> {
  if (process.env.NODE_ENV !== "development") {
    return getSitemapArticles();
  }

  if (!ids().length) {
    throw new Error("Blogger blog IDs are required to generate the sitemap");
  }

  const articles = await getCachedSitemapPageArticles();
  const viewCounts = await getViewCounts(articles);
  return articles.map((article) => ({
    ...article,
    views: viewCounts.get(article.id) ?? 0,
  }));
}

const getCachedSitemapArticles = unstable_cache(
  async (): Promise<Article[]> => {
    const blogIds = ids();
    if (!blogIds.length) {
      throw new Error("Blogger blog IDs are required to generate the sitemap");
    }

    const groups = await Promise.all(
      blogIds.map((id, i) =>
        fetchBlogPosts(id, i, {
          maxResults: Number.POSITIVE_INFINITY,
          revalidateSeconds: 28800,
          strict: true,
        }),
      ),
    );
    return groups
      .flat()
      .sort((a, b) => +new Date(b.published) - +new Date(a.published));
  },
  ["sitemap-all-articles"],
  { revalidate: 28800, tags: ["articles", "sitemap"] },
);

export async function getSitemapArticles(): Promise<Article[]> {
  return getCachedSitemapArticles();
}

export async function getArticles(query?: string): Promise<Article[]> {
  if (!listCache || Date.now() - listCache.at > LIST_CACHE_TTL) {
    listCache = { articles: await getCachedAllArticles(), at: Date.now() };
  }
  const source = listCache.articles;
  const filtered = query
    ? source.filter((a) =>
        `${a.title} ${a.excerpt}`.toLowerCase().includes(query.toLowerCase()),
      )
    : source;
  const viewCounts = await getViewCounts(filtered);
  return filtered.map((article) => ({
    ...article,
    views: viewCounts.get(article.id) ?? article.views ?? 0,
  }));
}

export async function getFeedArticles(): Promise<Article[]> {
  if (!listCache || Date.now() - listCache.at > LIST_CACHE_TTL) {
    listCache = { articles: await getCachedAllArticles(), at: Date.now() };
  }
  return listCache.articles;
}
export async function getArticle(id: string): Promise<Article | undefined> {
  if (id.startsWith("demo-")) return mockArticles.find((a) => a.id === id);
  return getCachedArticle(id);
}

const getCachedArticle = unstable_cache(
  async (id: string): Promise<Article | undefined> => {
    const blogIds = ids();
    for (let i = 0; i < blogIds.length; i++) {
      const blogId = blogIds[i];
      try {
        const article = normalize(
          await api(`/blogs/${blogId}/posts/${id}`),
          blogId,
          i,
        );
        const viewCounts = await getViewCounts([article]);
        return { ...article, views: viewCounts.get(article.id) ?? 0 };
      } catch {
        /* next blog */
      }
    }
    return undefined;
  },
  ["article-by-id"],
  { revalidate: 28800 },
);
export async function getBlogs(): Promise<Blog[]> {
  const blogIds = ids();
  const demoBlogs = (["legacy", "teknoblog", "miniblog"] as BlogSource[]).map(
    (source, i) => ({ id: `demo-${i}`, source, name: names[source] }),
  );
  if (!blogIds.length) return demoBlogs;
  const blogs = await Promise.all(
    blogIds.map(async (id, i): Promise<Blog | null> => {
      const data = await safeApi(`/blogs/${id}`);
      if (!data) return null;
      return {
        id,
        source: sourceFor(i),
        name: data.name,
        description: data.description,
        url: data.url,
      };
    }),
  );
  const real = blogs.filter((blog): blog is Blog => blog !== null);
  return real.length ? real : demoBlogs;
}
