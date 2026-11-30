"use client";

import { useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { gsap } from "@/shared/lib/gsap";
import { Container } from "@/shared/components/ui/Container";
import { PROJECTS, type ProjectItem } from "@/shared/assets/projects";
import { useTilt } from "@/shared/hooks/useTilt";
import { ProjectPreview } from "./ProjectPreview";

// Two cards per row with an empty middle column, like My Experiences.
const ROWS: ProjectItem[][] = [];
for (let i = 0; i < PROJECTS.length; i += 2) {
  ROWS.push(PROJECTS.slice(i, i + 2));
}

export const MyProjectsSection = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const scroller = document.querySelector(
        "[data-lenis-wrapper]",
      ) as HTMLElement | null;

      const runway = runwayRef.current;
      const title = titleRef.current;
      if (!runway || !title || !scroller) return;

      // Slides from behind My Experiences down behind the project cards.
      gsap.fromTo(
        title,
        { y: () => -title.offsetHeight * 3 },
        {
          y: () => runway.offsetHeight + title.offsetHeight,
          ease: "none",
          scrollTrigger: {
            trigger: runway,
            scroller,
            start: "top bottom",
            end: "bottom 30%",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="my-projects" ref={sectionRef}>
      <Container className="relative">
        <div
          ref={runwayRef}
          className="relative md:h-[70dvh] max-md:min-h-[50dvh] flex justify-center items-start max-md:py-20 overflow-hidden"
        >
          <h2
            ref={titleRef}
            className="lg:text-8xl md:text-7xl sm:text-6xl text-5xl text-white pointer-events-none"
          >
            My <span className="font-fraunces-italic">Projects</span>
          </h2>
        </div>

        <div className="relative bg-background border-y">
          {ROWS.map((row, index) => (
            <div
              key={index}
              className="grid grid-cols-1 lg:grid-cols-[1fr_3rem_1fr] border-b"
            >
              <ProjectCard project={row[0]} />
              {/* Thin empty gutter, like My Experiences */}
              <div aria-hidden className="hidden border-x lg:block" />
              {row[1] ? (
                <ProjectCard project={row[1]} />
              ) : (
                <div aria-hidden className="hidden lg:block" />
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};

const ProjectCard = ({ project }: { project: ProjectItem }) => {
  const reduce = useReducedMotion() ?? false;
  const tiltRef = useTilt({
    max: reduce ? 0 : 6,
    reverse: true,
    scale: reduce ? 1 : 1.04,
    speed: 500,
  });

  return (
    <a
      href={project.href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${project.title} — ${project.href}`}
      className="group relative flex h-full flex-col outline-none transition-colors duration-300 hover:z-10 hover:bg-foreground/5 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-foreground motion-reduce:transition-none"
    >
      <div
        ref={tiltRef}
        className="relative aspect-8/5 w-full overflow-hidden bg-foreground/5 will-change-transform"
      >
        <ProjectPreview project={project} />
      </div>

      <div className="flex flex-1 flex-col p-6 lg:p-8">
        <h3 className="text-2xl text-foreground lg:text-3xl">{project.title}</h3>
        <p className="mt-2 truncate font-ibm-plex-mono text-xs text-paragraph">
          {project.href}
        </p>
      </div>
    </a>
  );
};
