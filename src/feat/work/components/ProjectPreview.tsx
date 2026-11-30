"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { ProjectItem } from "@/shared/assets/projects";

// Only one preview plays at a time; hovers move fast, so a module ref beats context plumbing.
let current: HTMLVideoElement | null = null;

type Props = {
  project: ProjectItem;
};

export const ProjectPreview = ({ project }: Props) => {
  const reduce = useReducedMotion() ?? false;
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const [poster, setPoster] = useState(`/projects/${project.slug}/thumbnail.webp`);
  const video = useRef<HTMLVideoElement>(null);

  // The element is always mounted with preload="none", so hovering starts playback in this tick
  // instead of waiting for a mount, and still downloads nothing until the first hover.
  const start = useCallback(() => {
    const el = video.current;
    if (!el || reduce || failed) return;
    // Touch devices tap through to the project link; never spend their data on a preview.
    if (!window.matchMedia("(hover: hover)").matches) return;
    if (current && current !== el) {
      current.pause();
      current.currentTime = 0;
    }
    current = el;
    // Reveal immediately: a bufferless video paints nothing, so the poster stays visible
    // underneath until the first frame decodes. Hides the network wait without eager loading.
    setVisible(true);
    el.preload = "auto";
    el.play().catch(() => setVisible(false));
  }, [reduce, failed]);

  const stop = useCallback(() => {
    const el = video.current;
    if (!el) return;
    el.pause();
    el.currentTime = 0;
    setVisible(false);
  }, []);

  // The whole card is the hover target, and keyboard focus lands on its link, so listen there.
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const card = root.current?.closest("a,button,[tabindex]");
    if (!card) return;
    card.addEventListener("pointerenter", start);
    card.addEventListener("pointerleave", stop);
    card.addEventListener("focus", start);
    card.addEventListener("blur", stop);
    return () => {
      card.removeEventListener("pointerenter", start);
      card.removeEventListener("pointerleave", stop);
      card.removeEventListener("focus", start);
      card.removeEventListener("blur", stop);
    };
  }, [start, stop]);

  return (
    <div
      ref={root}
      className="absolute inset-0 will-change-transform transition-transform duration-[700ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    >
      {/* biome-ignore lint/a11y/useAltText: alt already on the card link */}
      <img
        src={poster}
        alt=""
        decoding="async"
        draggable={false}
        onError={() => setPoster(project.src)}
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      {!failed && (
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onError={() => setFailed(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ease-out motion-reduce:hidden motion-reduce:transition-none ${
            visible ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={`/projects/${project.slug}/preview.webm`} type="video/webm" />
          <source src={`/projects/${project.slug}/preview.mp4`} type="video/mp4" />
        </video>
      )}
    </div>
  );
};
