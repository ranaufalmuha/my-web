"use client";

import { Fragment } from "react";
import Link from "next/link";
import { useCursor } from "@/shared/components/cursor/CursorContext";
import { DEFAULT_SCALE, HOVER_SCALE_DEFAULT } from "@/shared/constants/scale";
import type { Writing } from "@/feat/blog/posts";

// Three cards per row with empty gutters, like My Projects.
export const WritingGrid = ({ posts }: { posts: Writing[] }) => {
  const rows: Writing[][] = [];
  for (let i = 0; i < posts.length; i += 3) {
    rows.push(posts.slice(i, i + 3));
  }

  return (
    <div className="border-b">
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="grid grid-cols-1 lg:grid-cols-[1fr_3rem_1fr_3rem_1fr] border-b last:border-b-0"
        >
          {Array.from({ length: 3 }, (_, index) => {
            const post = row[index];
            return (
              <Fragment key={post?.link ?? `empty-${index}`}>
                {index > 0 && (
                  <div aria-hidden className="hidden border-x lg:block" />
                )}
                {post ? (
                  <WritingCard post={post} />
                ) : (
                  <div aria-hidden className="hidden lg:block" />
                )}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const WritingCard = ({ post }: { post: Writing }) => {
  const { setScale } = useCursor();

  return (
    <Link
      href={post.link}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setScale(HOVER_SCALE_DEFAULT)}
      onMouseLeave={() => setScale(DEFAULT_SCALE)}
      className="group relative flex h-full flex-col border-b outline-none transition-colors duration-300 hover:z-10 hover:bg-foreground/5 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground lg:border-b-0"
    >
      <div className="relative aspect-16/9 w-full overflow-hidden border-b bg-foreground/5">
        <img
          src={post.img_url}
          alt={post.title}
          loading="lazy"
          draggable={false}
          className="h-full w-full object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6 lg:p-8">
        <h3 className="line-clamp-2 text-xl lg:text-2xl">{post.title}</h3>

        <p className="w-fit border bg-foreground/5 px-2 py-1 font-ibm-plex-mono text-xs uppercase text-muted-foreground">
          {post.source}
          {post.external && <span aria-hidden> ↗</span>}
        </p>
      </div>
    </Link>
  );
};
