"use client";

import { useEffect, useState } from "react";
import { List, X } from "lucide-react";
import { ArticleOutline } from "./article-outline";

interface MobileArticleOutlineProps {
  html: string;
}

export function MobileArticleOutline({ html }: MobileArticleOutlineProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close article navigation"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          />
          <section
            id="mobile-article-outline-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-article-outline-title"
            className="fixed inset-y-2 right-2 z-50 flex w-[min(26rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl lg:hidden dark:border-zinc-700 dark:bg-zinc-950"
          >
            <header className="flex items-center gap-4 border-b border-zinc-200 px-5 py-3 dark:border-zinc-800">
              <List aria-hidden="true" className="size-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <h2
                  id="mobile-article-outline-title"
                  className="text-base font-semibold"
                >
                  On This Page
                </h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  Mobile navigation
                </p>
              </div>
              <button
                type="button"
                aria-label="Close article navigation"
                onClick={() => setIsOpen(false)}
                className="rounded-full p-1 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-24">
              <ArticleOutline html={html} onNavigate={() => setIsOpen(false)} />
            </div>
          </section>
        </>
      )}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-article-outline-dialog"
        onClick={() => setIsOpen((open) => !open)}
        className="fixed bottom-5 right-5 z-[60] inline-flex items-center gap-2 rounded-full border border-zinc-300 bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-lg transition hover:bg-white dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 lg:hidden"
      >
        {isOpen ? (
          <X aria-hidden="true" className="size-4" />
        ) : (
          <List aria-hidden="true" className="size-4" />
        )}
        Daftar Isi
      </button>
    </>
  );
}
