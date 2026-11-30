"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/shared/components/layouts/Navbar";
import { Footer } from "@/shared/components/layouts/Footer";
import Preloader from "@/shared/components/react-bits/preloader";
import { useCursorLayer } from "@/shared/components/cursor/useCursorLayer";
import { CursorLayer } from "@/shared/components/cursor/CursorLayer";

interface Props {
  children: React.ReactNode;
}

// teks preloader baru hilang setelah loading=false, jadi ini cuma penanda
// "halaman siap dilihat" untuk animasi yang menunggu di belakang overlay
export const PAGE_REVEAL_EVENT = "page-reveal";

export function AppShell({ children }: Props) {
  const { cursorRef } = useCursorLayer();
  const pathname = usePathname();
  // loading diturunkan dari pathname, bukan di-set di dalam effect (menghindari
  // setState sinkron); pathname berubah = preloader muncul lagi
  const [revealedPath, setRevealedPath] = useState<string | null>(null);
  const loading = revealedPath !== pathname;

  // preloader tampil di setiap pindah page, dan tiap page mulai dari atas.
  // shortcut: sinyal load-nya window load (sekali) + backstop 5s; navigasi
  // client-side langsung dianggap selesai.
  useEffect(() => {
    (
      window as unknown as {
        lenis?: {
          scrollTo: (target: number, opts?: { immediate?: boolean }) => void;
        };
      }
    ).lenis?.scrollTo(0, { immediate: true });

    const start = Date.now();
    let wait: ReturnType<typeof setTimeout> | undefined;
    let fired = false;

    const done = () => {
      if (fired) return;
      fired = true;
      // tahan 1.6s supaya tulisan sempat dibaca, jangan cuma kedip
      wait = setTimeout(
        () => {
          setRevealedPath(pathname);
          window.dispatchEvent(new Event(PAGE_REVEAL_EVENT));
        },
        Math.max(0, 1600 - (Date.now() - start)),
      );
    };

    if (document.readyState === "complete") done();
    else window.addEventListener("load", done);

    const cap = setTimeout(done, 5000);
    return () => {
      window.removeEventListener("load", done);
      clearTimeout(cap);
      clearTimeout(wait);
    };
  }, [pathname]);

  return (
    <main className="overflow-x-hidden">
      <Navbar />
      <div className="flex flex-col justify-between min-h-dvh relative">
        {children}
        <Footer />
      </div>

      <Preloader
        loading={loading}
        variant="stairs"
        position="fixed"
        zIndex={60}
        bgColor="#b979fc"
        loadingText={
          <>
            Start <span className="font-fraunces-italic">Level One</span>,
            <br />
            Think <span className="font-fraunces-italic">Late Game</span>.
          </>
        }
        textClassName="text-4xl md:text-6xl text-black dark:text-black text-center"
        ariaLabel="Loading page"
        respectReducedMotion
        className="h-full"
      />

      {/* <BackgroundRippleEffect /> */}
      <CursorLayer cursorRef={cursorRef} />
    </main>
  );
}
