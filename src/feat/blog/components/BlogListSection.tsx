"use client";

import { useState, type ReactNode } from "react";
import { Container } from "@/shared/components/ui/Container";
import { ContainerCard } from "@/shared/components/ui/ContainerCard";
import { TypoH2 } from "@/shared/components/ui/TypoH2";
import { WritingGrid } from "@/feat/blog/components/WritingGrid";
import { INDUSTRIES, WRITING, type Industry } from "@/feat/blog/posts";

export const BlogListSection = () => {
  const [industry, setIndustry] = useState<Industry | null>(null);

  const posts = industry
    ? WRITING.filter((post) => post.industry === industry)
    : WRITING;

  return (
    <section id="blog">
      <Container>
        <ContainerCard className="border-b bg-surface">
          <TypoH2 className="py-14">
            All <span className="font-fraunces-italic">Writing</span>
          </TypoH2>
        </ContainerCard>

        <ContainerCard className="border-b">
          <p className="font-ibm-plex-mono text-xs uppercase text-muted-foreground">
            Industry
          </p>
          <div className="mt-4 flex flex-wrap gap-1">
            <FilterButton active={!industry} onClick={() => setIndustry(null)}>
              All
            </FilterButton>
            {INDUSTRIES.map((name) => (
              <FilterButton
                key={name}
                active={industry === name}
                onClick={() => setIndustry(name)}
              >
                {name}
              </FilterButton>
            ))}
          </div>
        </ContainerCard>

        {posts.length > 0 ? (
          <WritingGrid posts={posts} />
        ) : (
          <p className="border-b p-6 text-sm text-muted-foreground lg:p-10">
            No posts yet.
          </p>
        )}
      </Container>
    </section>
  );
};

const FilterButton = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={
      "px-3 py-1 transition-colors hover:bg-foreground/5 " +
      (active ? "bg-foreground/10 text-foreground" : "text-muted-foreground")
    }
  >
    {children}
  </button>
);
