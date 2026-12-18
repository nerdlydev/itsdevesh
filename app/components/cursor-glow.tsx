"use client";

import { useEffect, useRef } from "react";

// A pool of accent light that trails the pointer, behind the page content.
// Only the transform changes frame to frame, and the loop pauses automatically
// whenever the glow settles at the cursor, leaves the window, or the tab hides.
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = ref.current;
    if (!glow) return;

    // nothing to follow without a real pointer, and it's motion either way
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let frame = 0;
    let running = false;
    let initialized = false;

    const stopLoop = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      running = false;
    };

    const draw = () => {
      const dx = targetX - x;
      const dy = targetY - y;

      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        x = targetX;
        y = targetY;
        glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        stopLoop();
        return;
      }

      // ease toward the pointer instead of pinning to it — the lag is what
      // keeps it feeling like light rather than a cursor
      x += dx * 0.1;
      y += dy * 0.1;
      glow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      frame = requestAnimationFrame(draw);
    };

    const startLoop = () => {
      if (running || document.hidden) return;
      running = true;
      frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;

      if (!initialized) {
        // start where the pointer already is, so it doesn't sweep in from 0,0
        initialized = true;
        x = targetX;
        y = targetY;
        glow.style.transform = `translate3d(${x}px, ${y}px, 0)`;
        glow.style.opacity = "1";
        return;
      }

      glow.style.opacity = "1";
      startLoop();
    };

    const onLeave = () => {
      glow.style.opacity = "0";
      stopLoop();
    };

    const onEnter = () => {
      if (initialized) glow.style.opacity = "1";
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    document.documentElement.addEventListener("pointerenter", onEnter);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.removeEventListener("pointerenter", onEnter);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stopLoop();
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="cursor-glow" />;
}
