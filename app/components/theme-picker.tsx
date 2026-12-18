"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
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

  const activeTheme = THEMES[theme];
  const nextMode: ThemeMode = mode === "dark" ? "light" : "dark";

  return (
    <div
      ref={containerRef}
      className="relative ml-auto flex shrink-0 items-center gap-2.5 sm:gap-3"
    >
      {/* Theme selector */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Theme: ${activeTheme.name}. Choose color theme`}
        className="inline-flex items-center gap-1.5 font-mono text-[0.74rem] lowercase text-faint transition-colors hover:text-foreground"
      >
        <span
          aria-hidden="true"
          className="size-[7px] rounded-full transition-colors"
          style={{ backgroundColor: activeTheme[mode].accent }}
        />
        <span>{activeTheme.label}</span>
      </button>

      <span aria-hidden="true" className="h-3 w-px bg-line" />

      {/* Minimalist Dark / Light toggle */}
      <button
        type="button"
        onClick={() => applyThemeChoice(theme, nextMode)}
        aria-label={`Switch to ${nextMode} mode`}
        title={`Switch to ${nextMode} mode`}
        className="inline-flex items-center gap-1.5 font-mono text-[0.74rem] lowercase text-faint transition-colors hover:text-foreground"
      >
        {mode === "dark" ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-3 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M13.2 10.2A5.5 5.5 0 0 1 5.8 2.8a5.5 5.5 0 1 0 7.4 7.4Z" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="size-3 text-accent"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="8" cy="8" r="2.8" />
            <path d="M8 1.5v1.4M8 13.1v1.4M1.5 8h1.4M13.1 8h1.4M3.4 3.4l1 1M11.6 11.6l1 1M12.6 3.4l-1 1M4.4 11.6l-1 1" />
          </svg>
        )}
        <span>{mode}</span>
      </button>

      {/* Compact editorial dropdown menu */}
      {open && (
        <div
          role="menu"
          aria-label="Color themes"
          className="absolute top-full right-0 z-30 mt-2.5 min-w-[152px] border border-dashed border-line bg-background/95 p-1.5 shadow-lg backdrop-blur-md"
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
                className={`flex w-full items-center justify-between gap-3 px-2 py-1.5 text-left font-mono text-[0.72rem] lowercase transition-colors ${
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
