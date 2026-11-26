"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import Cal, { getCalApi } from "@calcom/embed-react";

const HASH = "#booking";
const NAMESPACE = "30min";

const closeAndCleanHash = () => {
  if (window.location.hash === HASH) {
    history.replaceState(null, "", window.location.pathname + window.location.search);
  }
};

export const BookingModal = () => {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  const close = () => {
    setOpen(false);
    closeAndCleanHash();
  };

  useEffect(() => {
    (async function () {
      const cal = await getCalApi({ namespace: NAMESPACE });
      cal("ui", { theme: "dark", hideEventTypeDetails: false, layout: "month_view" });
    })();
  }, []);

  // Every CTA already points at #booking, so one capture listener turns all of
  // them (navbar, pricing, 3D wall) into modal triggers without touching callers.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement | null)?.closest?.(
        'a[href*="#"]',
      ) as HTMLAnchorElement | null;
      if (!link) return;
      let url: URL;
      try {
        url = new URL(link.href);
      } catch {
        return;
      }
      if (url.hash !== HASH || url.pathname !== window.location.pathname) return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // Direct or cross-page links to /#booking open the calendar too.
  useEffect(() => {
    if (window.location.hash !== HASH) return;
    const id = requestAnimationFrame(() => setOpen(true));
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      closeAndCleanHash();
    };
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4">
      <button
        aria-label="Close booking"
        onClick={close}
        className="absolute inset-0 cursor-default bg-black/80 backdrop-blur-sm"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Book a call"
        initial={{ opacity: 0, y: reduceMotion ? 0 : 16, scale: reduceMotion ? 1 : 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex h-[min(92dvh,900px)] w-full max-w-6xl flex-col border border-white/10 bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 pl-4">
          <p className="font-ibm-plex-mono text-xs uppercase tracking-widest text-paragraph">
            Book a Call
          </p>
          <button
            ref={closeRef}
            onClick={close}
            aria-label="Close booking"
            className="flex aspect-square h-10 items-center justify-center text-lg text-foreground transition-colors hover:bg-white/10"
          >
            ✕
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <Cal
            namespace={NAMESPACE}
            calLink="ranaufal-muha-psrr6g/30min"
            style={{ width: "100%", height: "100%", overflow: "scroll" }}
            config={{ layout: "month_view", useSlotsViewOnSmallScreen: "true" }}
          />
        </div>
      </motion.div>
    </div>,
    document.body,
  );
};
