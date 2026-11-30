"use client";

import Link from "next/link";
import { Container } from "@/shared/components/ui/Container";
import { ContainerCard } from "@/shared/components/ui/ContainerCard";
import { TypoH2 } from "@/shared/components/ui/TypoH2";
import { WritingGrid } from "@/feat/blog/components/WritingGrid";
import { WRITING } from "@/feat/blog/posts";

export const WritingSection = () => {
  return (
    <section id="writing">
      <Container>
        <ContainerCard className="border-b bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-4 py-14">
            <TypoH2>
              Latest <span className="font-fraunces-italic">Writing</span>
            </TypoH2>
            <Link
              href="/blog"
              className="w-fit border bg-foreground/5 px-3 py-1 font-ibm-plex-mono text-xs uppercase text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              View all blogs <span aria-hidden>→</span>
            </Link>
          </div>
        </ContainerCard>

        <WritingGrid posts={WRITING} />
      </Container>
    </section>
  );
};
