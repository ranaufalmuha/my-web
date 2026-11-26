"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Container } from "@/shared/components/ui/Container";
import { ContainerCard } from "@/shared/components/ui/ContainerCard";
import { TypoH2 } from "@/shared/components/ui/TypoH2";
import { PROJECTS, type ProjectItem } from "@/shared/assets/projects";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const RATIO = 16 / 9;
const COLUMNS = 2;

type Tile = {
  project: ProjectItem;
  x: number;
  y: number;
  w: number;
  h: number;
};

// Masonry packing: shortest column wins, so 16:9 covers fill row by row.
function pack(width: number): { tiles: Tile[]; height: number } {
  const gap = width >= 720 ? 16 : 12;
  const w = (width - gap * (COLUMNS - 1)) / COLUMNS;
  const h = w / RATIO;
  const heights = new Array<number>(COLUMNS).fill(0);
  const tiles = PROJECTS.map((project) => {
    let column = 0;
    for (let i = 1; i < COLUMNS; i++) {
      if (heights[i] < heights[column] - 0.5) column = i;
    }
    const tile = { project, x: column * (w + gap), y: heights[column], w, h };
    heights[column] += h + gap;
    return tile;
  });
  return { tiles, height: Math.max(...heights) - gap };
}

export const MyProjectsSection = () => {
  const reduce = useReducedMotion() ?? false;
  const [width, setWidth] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect;
      if (box) setWidth(Math.round(box.width));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const layout = useMemo(() => (width ? pack(width) : null), [width]);

  return (
    <section
      id="my-projects"
      className="relative flex w-full flex-col overflow-hidden border-y bg-surface"
    >
      <Container>
        <div className="pointer-events-none relative z-3">
          <ContainerCard className="mt-8 flex justify-center">
            <TypoH2 className="py-8">
              My
              <span className="font-fraunces-italic"> Projects</span>
            </TypoH2>
          </ContainerCard>
        </div>

        <ContainerCard className="relative">
          <div className="relative" style={{ height: layout?.height ?? 0 }}>
            <div ref={stage} className="absolute inset-0">
              {layout?.tiles.map((tile, index) => (
                <motion.a
                  key={tile.project.title}
                  href={tile.project.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${tile.project.title}. ${tile.project.subtitle}`}
                  initial={{ opacity: 0, scale: reduce ? 1 : 0.96, x: tile.x, y: tile.y }}
                  whileInView={{ opacity: 1, scale: 1, x: tile.x, y: tile.y }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{
                    x: { duration: 0, delay: 0 },
                    y: { duration: 0, delay: 0 },
                    opacity: { duration: 0.5, ease: EASE, delay: reduce ? 0 : index * 0.06 },
                    scale: { duration: 0.5, ease: EASE, delay: reduce ? 0 : index * 0.06 },
                  }}
                  style={{ width: tile.w, height: tile.h }}
                  className="group @container absolute left-0 top-0 isolate block overflow-hidden rounded-[20px] bg-neutral-900 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-white"
                >
                  <img
                    src={tile.project.src}
                    alt={tile.project.alt}
                    decoding="async"
                    draggable={false}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/[0.06]"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 bottom-2 flex translate-y-1.5 items-center justify-between gap-3 rounded-[12px] bg-neutral-900 px-3.5 py-2.5 opacity-0 transition duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:@min-[240px]:translate-y-0 [@media(hover:none)]:@min-[240px]:opacity-100"
                  >
                    <span className="truncate text-sm font-medium text-white">
                      {tile.project.title}
                    </span>
                    <span className="shrink-0 text-sm text-neutral-400">
                      {tile.project.subtitle}
                    </span>
                  </span>
                </motion.a>
              ))}
            </div>
          </div>
        </ContainerCard>
      </Container>
    </section>
  );
};
