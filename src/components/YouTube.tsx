"use client";

import { useState } from "react";

/**
 * Click-to-load YouTube embed. Nothing is requested from YouTube until the
 * visitor presses play, and playback uses the privacy-enhanced domain.
 */
export function YouTube({ id, title }: { id: string; title: string }) {
  const [play, setPlay] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-olive-deep">
      {play ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlay(true)}
          className="group absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-olive-deep to-olive p-6 text-center text-white"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-olive-deep transition group-hover:scale-105">
            <svg aria-hidden width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="max-w-md text-lg leading-snug">{title}</span>
          <span className="text-sm text-white/80">Plays from YouTube</span>
        </button>
      )}
    </div>
  );
}
