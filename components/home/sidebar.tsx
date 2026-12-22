import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  LinkIcon,
  Mail,
  StickyNote,
  Tag,
} from "lucide-react";
import { getArticles } from "@/lib/blogger/service";
import { article } from "framer-motion/m";
import { formatDate } from "@/lib/utils";

const categories = [
  { slug: "agama", label: "Agama" },
  { slug: "artikel-pendek", label: "Artikel Pendek" },
  { slug: "berita", label: "Berita" },
  { slug: "campus-life", label: "Campus Life" },
  { slug: "careers", label: "Careers" },
  { slug: "doa-dan-ibadah", label: "Doa dan Ibadah" },
  { slug: "edukasi", label: "Edukasi" },
  { slug: "ekobisnis", label: "Ekobisnis" },
  { slug: "games", label: "Games" },
  { slug: "graphics-design", label: "Graphics Design" },
  { slug: "hiburan", label: "Hiburan" },
  { slug: "hobi-dan-keperawatan", label: "Hobi dan Keperawatan" },
  { slug: "kesehatan", label: "Kesehatan" },
  { slug: "kesenian", label: "Kesenian" },
  { slug: "kode-program", label: "Kode Program" },
  { slug: "lingustik", label: "Lingustik" },
  { slug: "musik", label: "Musik" },
  { slug: "olahraga", label: "Olahraga" },
  { slug: "politik", label: "Politik" },
  { slug: "properti", label: "Properti" },
  { slug: "prompt-ai", label: "Prompt AI" },
  { slug: "rumus-rumus", label: "Rumus-rumus" },
  { slug: "resep", label: "Resep" },
  { slug: "sainstek", label: "Sainstek" },
  { slug: "soshum", label: "Soshum" },
  { slug: "tekno", label: "Tekno" },
  { slug: "terjemahan-bahasa", label: "Terjemahan Bahasa" },
  { slug: "tutorial", label: "Tutorial (Blogs)" },
  { slug: "tutorial-dan-tips", label: "Tutorial dan Tips" },
  { slug: "ucapan-dan-gambar", label: "Ucapan dan Gambar" },
  { slug: "umum-dan-lain-lain", label: "Umum dan Lain-lain" },
  { slug: "vlog", label: "VLOG" },
];

export async function Sidebar() {
  const articles = await getArticles();
  const popularPosts = articles.slice(0, 5);
  const currentYear = new Date().getFullYear();

  return (
    <aside className="space-y-5">
      <section className="paper rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <Tag className="size-5" />
          <h2 className="text-md font-bold tracking-wide">Categories</h2>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              href={`/categories/${c.slug}`}
              key={c.slug}
              className="rounded-full bg-zinc-100 px-2.5 py-1 text-[10px] text-zinc-600 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </section>
      <section className="paper rounded-2xl p-5">
        <div className="flex items-center gap-2">
          <StickyNote className="size-5" />
          <h2 className="text-md font-bold tracking-wide">Recent Posts</h2>
        </div>
        {popularPosts.map((post, i) => (
          <Link
            href={post.url}
            key={post.id}
            className="group mt-4 flex gap-3 block"
          >
            <span className="text-3xl font-bold leading-none text-zinc-200 transition-colors group-hover:text-orange-500 dark:text-zinc-700">
              {i + 1}
            </span>
            <div>
              <p
                title={post.title}
                className="line-clamp-2 text-xs font-semibold leading-snug transition-colors group-hover:text-orange-500"
              >
                {post.title}
              </p>
              <p className="mt-1 text-[10px] leading-4 text-zinc-400">
                {formatDate(
                  post.published,
                  new Date(post.published).getFullYear() < currentYear,
                )}
                {" • "}
                {post.labels?.[0] || "No Category"}
              </p>
            </div>
          </Link>
        ))}
      </section>
      <section className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 p-5 text-white shadow-lg shadow-orange-500/20">
        <div className="flex items-center gap-2">
          <LinkIcon className="size-5" />
          <h2 className="text-md font-bold tracking-wide">
            Inzaghi&apos;s Blog Links
          </h2>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-orange-100">
          Untuk melihat Blog kami seperti Inzaghi&apos;s Blog Legacy, Teknoblog, dan
          Miniblog dengan Platform Blogger (Blogspot), silakan klik pada Link
          berikut ini.
        </p>
        <br className="my-1 block border-zinc-200 dark:border-zinc-700" />
        <label className="mt-3 text-sm font-bold">Inzaghi&apos;s Blog Legacy</label>
        <br className="my-1 block border-zinc-200 dark:border-zinc-700" />
        <Link
          href="https://inzaghiposuma.blogspot.com"
          target="_blank"
          className="mt-2 w-full rounded-lg bg-white px-3 py-2 text-xs font-bold text-orange-600 inline-block"
        >
          inzaghiposuma.blogspot.com <ArrowRight className="inline size-3" />
        </Link>
        <br className="my-3 block border-zinc-200 dark:border-zinc-700" />
        <label className="mt-3 text-sm font-bold">Teknoblog</label>
        <br className="my-1 block border-zinc-200 dark:border-zinc-700" />
        <Link
          href="https://enzatech.blogspot.com"
          target="_blank"
          className="mt-2 w-full rounded-lg bg-white px-3 py-2 text-xs font-bold text-orange-600 inline-block"
        >
          enzatech.blogspot.com <ArrowRight className="inline size-3" />
        </Link>
        <br className="my-3 block border-zinc-200 dark:border-zinc-700" />
        <label className="mt-3 text-sm font-bold">Miniblog</label>
        <br className="my-1 block border-zinc-200 dark:border-zinc-700" />
        <Link
          href="https://enzashorts.blogspot.com"
          target="_blank"
          className="mt-2 w-full rounded-lg bg-white px-3 py-2 text-xs font-bold text-orange-600 inline-block"
        >
          enzashorts.blogspot.com <ArrowRight className="inline size-3" />
        </Link>
      </section>
    </aside>
  );
}
