"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import type { MouseEvent } from "react";
import {
  DEFAULT_MODE,
  DEFAULT_THEME,
  MODE_STORAGE_KEY,
  THEME_ORDER,
  THEME_STORAGE_KEY,
  THEMES,
  isThemeKey,
  isThemeMode,
} from "../../lib/themes";
import type { ThemeKey, ThemeMode } from "../../lib/themes";

const THEME_CHANGE_EVENT = "itsdevesh-theme-change";

function subscribe(callback: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function getThemeSnapshot(): ThemeKey {
  const val = document.documentElement.dataset.theme;
  return isThemeKey(val) ? val : DEFAULT_THEME;
}

function getModeSnapshot(): ThemeMode {
  const val = document.documentElement.dataset.mode;
  return isThemeMode(val) ? val : DEFAULT_MODE;
}

function applyThemeChoice(theme: ThemeKey, mode: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.mode = mode;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
    localStorage.setItem(MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors in private/restricted contexts
  }

  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = THEMES[theme][mode].bg;

  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function ThemePicker() {
  const theme = useSyncExternalStore(
    subscribe,
    getThemeSnapshot,
    () => DEFAULT_THEME
  );
  const mode = useSyncExternalStore(
    subscribe,
    getModeSnapshot,
    () => DEFAULT_MODE
  );

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const transitionRef = useRef<ViewTransition | null>(null);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Cancel any in-flight circle transition on resize or unmount so a stale
  // clip radius never lingers after viewport geometry changes.
  useEffect(() => {
    const cancelTransition = () => {
      transitionRef.current?.skipTransition();
    };
    window.addEventListener("resize", cancelTransition, { passive: true });
    return () => {
      window.removeEventListener("resize", cancelTransition);
      cancelTransition();
    };
  }, []);

  const activeTheme = THEMES[theme];
  const nextMode: ThemeMode = mode === "dark" ? "light" : "dark";

  const onModeToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const startViewTransition = document.startViewTransition?.bind(document);

    if (!startViewTransition || reducedMotion) {
      applyThemeChoice(theme, nextMode);
      return;
    }

    // Cancel any in-flight transition cleanly so rapid toggles stay in sync
    transitionRef.current?.skipTransition();

    const bodyRect = document.body.getBoundingClientRect();
    const elemRect = event.currentTarget.getBoundingClientRect();
    const zoomRatio = root.clientWidth / window.innerWidth;
    const x = elemRect.left + elemRect.width / 2;
    const y =
      (zoomRatio > 1 ? elemRect.top - bodyRect.top : elemRect.top) +
      elemRect.height / 2;

    const maxRadius =
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      ) + 4;

    const growing = nextMode === "light";
    root.style.setProperty("--vt-x", `${x.toFixed(1)}px`);
    root.style.setProperty("--vt-y", `${y.toFixed(1)}px`);
    root.style.setProperty("--vt-r", `${maxRadius.toFixed(1)}px`);
    root.dataset.modeTransition = growing ? "grow" : "shrink";

    // Snapshot the entire DOM atomically (bg, cards, borders, text, MusicPlayer)
    // while html[data-mode-transition] disables element transitions and triggers
    // the CSS @keyframes circular clip-path from frame 0.
    const transition = startViewTransition(() => {
      flushSync(() => {
        applyThemeChoice(theme, nextMode);
      });
    });

    transitionRef.current = transition;

    // Guard aborted transition promises on rapid clicks or resize
    transition.ready.catch(() => {});
    transition.updateCallbackDone.catch(() => {});
    transition.finished
      .catch(() => {})
      .finally(() => {
        if (transitionRef.current === transition) {
          transitionRef.current = null;
          delete root.dataset.modeTransition;
          root.style.removeProperty("--vt-x");
          root.style.removeProperty("--vt-y");
          root.style.removeProperty("--vt-r");
        }
      });
  };

  return (
    <div
      ref={containerRef}
      className="relative ml-auto flex shrink-0 items-center gap-2.5 sm:gap-3"
    >
      {/* Theme selector (dot only) */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${activeTheme.name}. Choose color theme`}
        title={`Theme: ${activeTheme.name}`}
        className="group inline-flex size-6 items-center justify-center transition-transform duration-200 hoverable:hover:scale-110"
      >
        <span
          aria-hidden="true"
          className={`size-[8px] rounded-full transition-[background-color,box-shadow,transform] duration-200 ${
            open ? "scale-110 ring-2 ring-accent/40 ring-offset-2 ring-offset-background" : ""
          }`}
          style={{ backgroundColor: activeTheme[mode].accent }}
        />
      </button>

      <span aria-hidden="true" className="h-3 w-px bg-line" />

      {/* Minimalist animated Dark / Light icon toggle (no text) */}
      <button
        type="button"
        onClick={onModeToggle}
        aria-label={`Switch to ${nextMode} mode`}
        title={`Switch to ${nextMode} mode`}
        className="relative inline-flex size-6 items-center justify-center text-accent transition-colors hover:text-accent-hover"
      >
        {/* Moon (dark mode) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`absolute size-3.5 transition-[transform,opacity] duration-300 ease-out ${
            mode === "dark"
              ? "rotate-0 scale-100 opacity-100"
              : "-rotate-90 scale-0 opacity-0"
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M13.2 10.2A5.5 5.5 0 0 1 5.8 2.8a5.5 5.5 0 1 0 7.4 7.4Z" />
        </svg>
        {/* Sun (light mode) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`absolute size-3.5 transition-[transform,opacity] duration-300 ease-out ${
            mode === "light"
              ? "rotate-0 scale-100 opacity-100"
              : "rotate-90 scale-0 opacity-0"
          }`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="8" cy="8" r="2.8" />
          <path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1" />
        </svg>
      </button>

      {/* Compact editorial dropdown menu */}
      {open && (
        <div
          role="menu"
          aria-label="Color themes"
          className="absolute top-full right-0 z-30 mt-2.5 min-w-[152px] rounded-[10px] border border-dashed border-line bg-background/95 p-1.5 shadow-lg backdrop-blur-md"
        >
          {THEME_ORDER.map((key) => {
            const item = THEMES[key];
            const selected = key === theme;
            return (
              <button
                key={key}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  applyThemeChoice(key, mode);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-[6px] px-2 py-1.5 text-left font-mono text-[0.72rem] lowercase transition-colors ${
                  selected
                    ? "bg-card text-foreground"
                    : "text-faint hover:bg-card hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="size-[7px] rounded-full"
                    style={{ backgroundColor: item[mode].accent }}
                  />
                  <span>{item.label}</span>
                </span>
                {selected && (
                  <span aria-hidden="true" className="text-[0.65rem] text-accent">
                    ●
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
