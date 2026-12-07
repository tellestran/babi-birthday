"use client";

import { useEffect, useRef } from "react";
import { Courier_Prime } from "next/font/google";
import gsap from "gsap";
import { createBackground } from "@/lib/background";
import styles from "./Story.module.css";

const typewriter = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"] });

const PHOTO = "/assets/trio.jpg";
const HAND = "/assets/handwriting.png";
const HAND_ALT = "I want to say that I'm so proud to be here with you";
const CAPTION = ["1/8", "Portraits of my friends, from", "dusk of Aug to dawn to sep"];

export default function Story({ onNext, started }: { onNext: () => void; started: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const replayFn = useRef<() => void>(() => {});
  const introRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const bg = createBackground(canvas.current!, "/assets/bg.jpg");

    const ctx = gsap.context(() => {
      const q = (name: string) => root.current!.querySelector<HTMLElement>(`[data-part=${name}]`)!;
      const chars = gsap.utils.toArray<HTMLElement>("[data-char]");

      gsap.set(q("frame"), { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(q("img"), { filter: "brightness(2.8) contrast(0.3) saturate(0)" });
      gsap.set(q("write"), { opacity: 0, "--p": -15 });
      gsap.set(chars, { opacity: 0 });
      gsap.set(q("leak"), { opacity: 0, xPercent: -70 });
      gsap.set(q("cursor"), { opacity: 0 });
      gsap.set(q("next"), { opacity: 0 });

      // Everything is stepped (steps(n) easing): it moves in jerks like old film, never smoothly.
      const intro = gsap
        .timeline({ paused: true }) // waits for the cover card to be opened
        // projector warms up: flickers on in 11 jumps
        .to(canvas.current!, { opacity: 1, duration: 2.2, ease: "steps(11)" }, 0)
        // orange light leak sweeps across the frame once
        .to(q("leak"), { opacity: 0.9, duration: 0.5, ease: "steps(4)" }, 0.9)
        .to(q("leak"), { xPercent: 70, duration: 3.2, ease: "none" }, 0.9)
        .to(q("leak"), { opacity: 0, duration: 0.8, ease: "steps(5)" }, 3.3)
        // photo is wiped in 12 chunks, then "develops" like a print in a darkroom tray
        .to(q("frame"), { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "steps(12)" }, 2.4)
        .to(q("img"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 3, ease: "steps(10)" }, 2.4)
        // handwriting is inked in short strokes
        .set(q("write"), { opacity: 1 }, 4.4)
        .to(q("write"), { "--p": 100, duration: 2.2, ease: "steps(22)" }, 4.4)
        // caption is typed out one character at a time, cursor blinking at the end
        .to(chars, { opacity: 1, duration: 0.001, stagger: 0.05 }, 6.4)
        .set(q("cursor"), { opacity: 1 }, ">")
        // "next" flickers on once everything has been typed
        .to(q("next"), { opacity: 1, duration: 0.6, ease: "steps(4)" }, ">0.3");

      introRef.current = intro;
      replayFn.current = () => intro.restart();
    }, root);

    return () => {
      ctx.revert();
      bg.dispose();
    };
  }, []);

  // the intro only starts once the cover has been opened
  useEffect(() => {
    if (started) introRef.current?.restart();
  }, [started]);

  return (
    <div ref={root} className={styles.stage}>
      <canvas ref={canvas} className={styles.canvas} />

      <figure className={styles.framePos}>
        <div data-part="frame" className={styles.frame}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-part="img" src={PHOTO} alt="Three photo-booth shots of a couple" />
        </div>
      </figure>

      <div className={styles.writePos}>
        <div className={styles.boil}>
          <div data-part="write" className={styles.write}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HAND} alt={HAND_ALT} />
          </div>
        </div>
      </div>

      <p className={`${typewriter.className} ${styles.caption}`} aria-label={CAPTION.join(" ")}>
        {CAPTION.map((line, i) => (
          <span key={i} aria-hidden="true">
            {[...line].map((c, k) => (
              <span key={k} data-char>
                {c}
              </span>
            ))}
            {i === CAPTION.length - 1 && <i data-part="cursor" className={styles.cursor} />}
          </span>
        ))}
      </p>

      <div data-part="leak" className={styles.leak} aria-hidden="true" />

      <button data-part="next" className={styles.next} type="button" onClick={onNext}>
        next <span aria-hidden="true">▸</span>
      </button>

      <button className={styles.replay} type="button" onClick={() => replayFn.current()}>
        ↻ replay
      </button>
    </div>
  );
}
