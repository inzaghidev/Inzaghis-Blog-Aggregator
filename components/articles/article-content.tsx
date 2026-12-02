"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getArticleHeadings } from "./article-outline-utils";

interface ArticleContentProps {
  cover: string;
  html: string;
  title: string;
}

const isImageUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url, window.location.href);
    if (/\.(jpe?g|png|gif|webp|avif|bmp|svg)(\?|#|$)/i.test(parsed.pathname)) {
      return true;
    }
    return /googleusercontent\.com\/img\//i.test(
      parsed.hostname + parsed.pathname,
    );
  } catch {
    return false;
  }
};

export function ArticleContent({ cover, html, title }: ArticleContentProps) {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = copyRef.current;
    if (!root) return;

    const headingElements = root.querySelectorAll<HTMLHeadingElement>(
      "h1, h2, h3, h4, h5, h6",
    );
    const headings = getArticleHeadings(root);
    headingElements.forEach((heading, index) => {
      if (!heading.id) heading.id = headings[index].id;
      heading.style.scrollMarginTop = "6rem";
    });

    root.querySelectorAll("iframe").forEach((frame) => {
      const w = parseFloat(frame.getAttribute("width") || "");
      const h = parseFloat(frame.getAttribute("height") || "");
      if (w > 0 && h > 0) {
        frame.style.aspectRatio = `${w} / ${h}`;
        frame.style.maxWidth = "100%";
      }
    });

    const scrollWrappers: HTMLDivElement[] = [];
    root.querySelectorAll<HTMLTableElement>("table").forEach((table) => {
      if (table.classList.contains("tr-caption-container")) return;
      if (table.closest(".article-table-scroll")) return;
      if (table.parentElement?.closest("table")) return;

      const maxCols = Array.from(table.rows).reduce(
        (max, row) => Math.max(max, row.cells.length),
        0,
      );
      const textLen = (table.textContent ?? "").trim().length;
      if (maxCols >= 3 && textLen > maxCols * 25 && !table.style.minWidth) {
        table.style.minWidth = `${Math.min(maxCols * 165, 960)}px`;
      }

      const container = document.createElement("div");
      container.className = "article-table-container";

      const scrollWrapper = document.createElement("div");
      scrollWrapper.className = "article-table-scroll";

      table.parentNode?.insertBefore(container, table);
      scrollWrapper.appendChild(table);
      container.appendChild(scrollWrapper);
      scrollWrappers.push(scrollWrapper);
    });

    const updateScrollState = () => {
      scrollWrappers.forEach((scrollEl) => {
        const container = scrollEl.parentElement;
        if (!container) return;
        const isScrollable = scrollEl.scrollWidth > scrollEl.clientWidth + 1;
        container.dataset.scrollable = isScrollable ? "true" : "false";
      });
    };

    updateScrollState();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && scrollWrappers.length > 0) {
      resizeObserver = new ResizeObserver(updateScrollState);
      resizeObserver.observe(root);
      scrollWrappers.forEach((el) => resizeObserver?.observe(el));
    } else {
      window.addEventListener("resize", updateScrollState);
    }

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateScrollState);
    };
  }, [html]);

  return (
    <>
      <div className="relative mt-7 aspect-video overflow-hidden rounded-2xl">
        <Image
          src={cover}
          alt={title}
          title={title}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 720px"
          onClick={() => setPreviewSrc(cover)}
        />
      </div>
      <br />

      <div
        ref={copyRef}
        className="article-copy text-[15px]"
        dangerouslySetInnerHTML={{ __html: html }}
        onClick={(event) => {
          const target = event.target as HTMLElement;
          const img = target.closest("img");
          if (img) {
            const src =
              (img as HTMLImageElement).currentSrc || img.getAttribute("src");
            if (src) {
              event.preventDefault();
              setPreviewSrc(src);
            }
            return;
          }
          const anchor = target.closest("a");
          if (anchor && isImageUrl(anchor.href)) {
            event.preventDefault();
            setPreviewSrc(anchor.href);
          }
        }}
      />

      {previewSrc ? (
        <div
          className="fixed inset-0 z-50 flex cursor-zoom-out items-center justify-center bg-black/90 p-2"
          style={{ position: "fixed", inset: 0, zIndex: 50 }}
          onClick={() => setPreviewSrc(null)}
        >
          <div className="relative max-h-full max-w-full overflow-hidden rounded-lg bg-black shadow-2xl">
            <button
              onClick={() => setPreviewSrc(null)}
              className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-zinc-900 shadow-lg"
            >
              Close
            </button>
            <img
              src={previewSrc}
              alt="Preview"
              className="max-h-[97vh] max-w-[97vw] object-contain"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
