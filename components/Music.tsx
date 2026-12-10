"use client";

import { useEffect, useRef, useState } from "react";

const SRC = "/audio/em-trang-tri.mp3";

// Background music for the whole site.
// Browsers refuse sound before the visitor touches the page, so:
//  1. try to play with sound right away (works if the browser allows it);
//  2. otherwise start playing MUTED immediately (always allowed);
//  3. on the first real tap/click/key, unmute and restart the song from the beginning.
// Listeners stay attached until sound is actually playing (iOS ignores touchstart).
export default function Music() {
  const audio = useRef<HTMLAudioElement>(null);
  const userMuted = useRef(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const el = audio.current!;
    el.volume = 0.6;
    let unlocked = false;

    const startMuted = () => {
      el.muted = true;
      return el.play().catch(() => {});
    };
    el.muted = false;
    el.play().then(() => (unlocked = true)).catch(startMuted);

    const events = ["pointerup", "click", "touchend", "keydown"] as const;
    const cleanup = () => events.forEach((e) => window.removeEventListener(e, onGesture));
    const onGesture = () => {
      if (unlocked) return;
      const wasSilent = el.muted;
      el.muted = userMuted.current;
      if (wasSilent) el.currentTime = 0; // let the song start from its beginning
      el.play()
        .then(() => {
          unlocked = true;
          cleanup();
        })
        .catch(() => {
          // not allowed yet: keep listening for the next gesture
          if (wasSilent) el.muted = true;
        });
    };
    events.forEach((e) => window.addEventListener(e, onGesture, { passive: true }));

    // pause while the tab is hidden, resume when it comes back
    let wasPlaying = false;
    const onVis = () => {
      if (document.hidden) { wasPlaying = !el.paused; el.pause(); }
      else if (wasPlaying) el.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cleanup();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const toggle = () => {
    const el = audio.current!;
    userMuted.current = !muted;
    el.muted = userMuted.current;
    setMuted(userMuted.current);
    if (el.paused) el.play().catch(() => {});
  };

  return (
    <>
      <audio ref={audio} src={SRC} loop preload="auto" playsInline />
      <button
        type="button"
        onClick={toggle}
        aria-label={muted ? "Turn music on" : "Turn music off"}
        aria-pressed={!muted}
        style={{
          position: "fixed", top: 12, right: 12, zIndex: 1000, width: 38, height: 38, borderRadius: "50%",
          border: "1px solid rgba(255,255,255,.55)", background: "rgba(0,0,0,.45)", color: "#fff",
          font: "16px system-ui, sans-serif", cursor: "pointer", display: "grid", placeItems: "center",
          backdropFilter: "blur(4px)",
        }}
      >
        {muted ? "🔇" : "♪"}
      </button>
    </>
  );
}
