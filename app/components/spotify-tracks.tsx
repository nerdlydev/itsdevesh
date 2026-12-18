"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Track = {
  id: string;
  title: string;
  artist: string;
  thumb: string;
};

const TRACKS: Track[] = [
  {
    id: "e7wnBiqruXI",
    title: "Stardust",
    artist: "Kabir",
    thumb: "https://i.ytimg.com/vi/e7wnBiqruXI/mqdefault.jpg",
  },
  {
    id: "jp2NfmVhLGs",
    title: "Hood Harvest",
    artist: "Raf Saperra",
    thumb: "https://i.ytimg.com/vi/jp2NfmVhLGs/mqdefault.jpg",
  },
  {
    id: "-_OPJ2d86kE",
    title: "They Don't Care About Us",
    artist: "Michael Jackson",
    thumb: "https://i.ytimg.com/vi/-_OPJ2d86kE/mqdefault.jpg",
  },
];

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const YT_PLAYING = 1;

export function MusicPlayer() {
  const playerRef = useRef<any>(null); // eslint-disable-line @typescript-eslint/no-explicit-any
  const playerReadyRef = useRef(false);
  const pendingIndexRef = useRef<number | null>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [started, setStarted] = useState(false); // true after first play

  const track = TRACKS[trackIndex];

  // Defer loading the YouTube IFrame API until the user opens the player
  useEffect(() => {
    if (!activated || typeof window === "undefined") return;
    if (window.YT?.Player) {
      setApiReady(true);
      return;
    }
    window.onYouTubeIframeAPIReady = () => setApiReady(true);
    if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
    }
  }, [activated]);

  // Create hidden player after API is ready
  useEffect(() => {
    if (!apiReady || !mountRef.current || playerRef.current) return;
    playerRef.current = new window.YT.Player(mountRef.current, {
      height: "1",
      width: "1",
      videoId: "",
      playerVars: { autoplay: 0, rel: 0, modestbranding: 1, playsinline: 1 },
      events: {
        onReady: () => {
          playerReadyRef.current = true;
          if (pendingIndexRef.current !== null) {
            const idx = pendingIndexRef.current;
            pendingIndexRef.current = null;
            setTrackIndex(idx);
            setStarted(true);
            playerRef.current?.loadVideoById({ videoId: TRACKS[idx].id });
          }
        },
        onStateChange: (e: { data: number }) => {
          setPlaying(e.data === YT_PLAYING);
        },
      },
    });
  }, [apiReady]);

  const loadAndPlay = useCallback((index: number) => {
    setActivated(true);
    setTrackIndex(index);
    if (!playerRef.current || !playerReadyRef.current) {
      pendingIndexRef.current = index;
      return;
    }
    setStarted(true);
    playerRef.current.loadVideoById({ videoId: TRACKS[index].id });
  }, []);

  const togglePlay = useCallback(() => {
    setActivated(true);
    if (!playerRef.current || !playerReadyRef.current) {
      pendingIndexRef.current = pendingIndexRef.current === null ? trackIndex : null;
      return;
    }
    if (!started) {
      loadAndPlay(trackIndex);
      return;
    }
    const state = playerRef.current.getPlayerState?.() ?? -1;
    if (state === YT_PLAYING) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  }, [started, trackIndex, loadAndPlay]);

  const prev = useCallback(() => {
    const i = (trackIndex - 1 + TRACKS.length) % TRACKS.length;
    loadAndPlay(i);
  }, [trackIndex, loadAndPlay]);

  const next = useCallback(() => {
    const i = (trackIndex + 1) % TRACKS.length;
    loadAndPlay(i);
  }, [trackIndex, loadAndPlay]);

  return (
    <>
      {/* Hidden YT mount */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          opacity: 0,
          pointerEvents: "none",
        }}
      >
        <div ref={mountRef} />
      </div>

      {/* Fixed corner player */}
      <div
        className="fixed bottom-[18px] right-[18px] z-50 flex flex-col items-end gap-2 font-mono"
      >
        {/* Expanded panel */}
        {expanded && (
          <div
            className="flex min-w-[236px] items-center gap-3 rounded-[10px] border border-dashed border-line bg-background/85 px-3 py-2.5 shadow-lg backdrop-blur-md transition-colors hover:border-accent/50"
          >
            {/* album art */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={track.thumb}
              alt=""
              width={36}
              height={36}
              className="size-9 shrink-0 rounded-[6px] border border-line/60 object-cover"
            />

            {/* track info */}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.75rem] leading-tight text-foreground">
                {track.title}
              </p>
              <p className="mt-0.5 truncate text-[0.62rem] lowercase leading-tight text-faint">
                {track.artist}
              </p>
            </div>

            {/* controls */}
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous"
                className="text-faint transition-colors hover:text-foreground"
              >
                <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
                  <rect x="2" y="2.2" width="1.4" height="7.6" />
                  <path d="M9.8 2.2 4.2 6l5.6 3.8V2.2Z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={playing ? "Pause" : "Play"}
                className="text-accent transition-colors hover:text-accent-hover"
              >
                {playing ? (
                  <svg viewBox="0 0 12 12" className="size-3.5" fill="currentColor" aria-hidden="true">
                    <rect x="2.5" y="2" width="2.4" height="8" />
                    <rect x="7.1" y="2" width="2.4" height="8" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 12 12" className="size-3.5" fill="currentColor" aria-hidden="true">
                    <path d="M2.5 1.8 10 6 2.5 10.2V1.8Z" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="Next"
                className="text-faint transition-colors hover:text-foreground"
              >
                <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden="true">
                  <path d="M2.2 2.2 7.8 6l-5.6 3.8V2.2Z" />
                  <rect x="8.6" y="2.2" width="1.4" height="7.6" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Collapsed pill — styled after .ambient-pill */}
        <button
          type="button"
          onClick={() => {
            setActivated(true);
            setExpanded((v) => !v);
          }}
          aria-expanded={expanded}
          aria-label={expanded ? "Close music player" : "Open music player"}
          className={`inline-flex items-center gap-[7px] rounded-full border border-dashed bg-background/75 px-3 py-2 text-[10.5px] tracking-[0.04em] lowercase backdrop-blur-md transition-colors hover:border-accent hover:text-foreground ${
            playing
              ? "border-accent/60 text-foreground"
              : "border-line text-faint"
          }`}
        >
          <span className="inline-flex items-center justify-center text-accent">
            {playing ? (
              <span className="flex h-2.5 items-end gap-[2px]">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="w-[2px] rounded-full bg-accent"
                    style={{
                      height: "100%",
                      animation: `music-bar 0.7s ease-in-out ${i * 0.15}s infinite alternate`,
                    }}
                  />
                ))}
              </span>
            ) : (
              <svg
                viewBox="0 0 12 12"
                width="10"
                height="10"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M2.5 1.8L10 6L2.5 10.2V1.8Z" />
              </svg>
            )}
          </span>
          <span>{playing ? track.title.toLowerCase() : "music"}</span>
        </button>
      </div>
    </>
  );
}
