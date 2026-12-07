"use client";

import { useEffect, useRef } from "react";
import { Courier_Prime, Playwrite_VN } from "next/font/google";
import gsap from "gsap";
import styles from "./Page7.module.css";

const mono = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"] });
const script = Playwrite_VN({ weight: "400" });

const TITLE = "behind the photo";
const LINES = ["ONE CARD WAS NOT ENOUGH.", "SO HERE IS THE WHOLE STORY."];

type Props = { shown: boolean; active: boolean; onBack: () => void };

export default function Page7({ shown, active, onBack }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;
      const chars = gsap.utils.toArray<HTMLElement>("[data-char]");
      gsap.set(q("env"), { yPercent: 40, opacity: 0 });
      gsap.set(q("polaroid"), { yPercent: 55, opacity: 0, rotate: -3 });
      gsap.set(q("img"), { filter: "brightness(2.6) contrast(.3) saturate(0)" });
      gsap.set(q("clip"), { opacity: 0, y: -60 });
      gsap.set(q("seal"), { opacity: 0, scale: 1.8 });
      gsap.set(q("title"), { opacity: 0, "--p": -10 });
      gsap.set(chars, { opacity: 0 });
      gsap.set(q("back"), { opacity: 0 });
      
      const tl = gsap.timeline({ paused: true });
      tl.set(q("env"), { opacity: 1 }, 0.9)
        .to(q("env"), { yPercent: 0, duration: 0.9, ease: "steps(8)" }, 0.9)
        // the print slides up out of the envelope in jumps, then develops
        .set(q("polaroid"), { opacity: 1 }, 2.0)
        .to(q("polaroid"), { yPercent: 0, rotate: 1.5, duration: 1.4, ease: "steps(12)" }, 2.0)
        .to(q("img"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 2.6, ease: "steps(11)" }, 2.0)
        // clip drops on, seal is stamped
        .set(q("clip"), { opacity: 1 }, 3.6)
        .to(q("clip"), { y: 0, duration: 0.4, ease: "steps(4)" }, 3.6)
        .set(q("seal"), { opacity: 1 }, 4.2)
        .to(q("seal"), { scale: 1, duration: 0.4, ease: "steps(4)" }, 4.2)
        .set(q("title"), { opacity: 1 }, 4.8)
        .to(q("title"), { "--p": 110, duration: 1.6, ease: "steps(16)" }, 4.8)
        .to(chars, { opacity: 1, duration: 0.001, stagger: 0.05 }, 6.5)
        .to(q("back"), { opacity: 0.95, duration: 0.5, ease: "steps(3)" }, ">0.2");
      tlRef.current = tl;
    }, root);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (shown) { tl.restart(); return; }
    const reset = gsap.delayedCall(0.9, () => { tl.pause(0); });
    return () => { reset.kill(); };
  }, [shown]);

  return (
    <div ref={root} className={`${styles.page} ${shown ? styles.shown : ""}`} inert={!active} aria-hidden={!active}>
      <div className={styles.stage}>
        <div data-part="polaroid" className={styles.polaroid}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-part="img" src="/assets/couple.jpg" alt="Two people leaning on a table, smiling" />
          <svg data-part="clip" className={styles.clip} viewBox="0 0 40 110" aria-hidden="true">
            <path d="M12 70 V18 a8 8 0 0 1 16 0 V86 a12 12 0 0 1-24 0 V30" fill="none" stroke="#d9dde2" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <i data-part="seal" className={styles.seal} />
        </div>

        <svg data-part="env" className={styles.env} viewBox="0 0 736 532" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="0,0 300,226 0,532" fill="#e3e0d9" />
          <polygon points="736,0 436,226 736,532" fill="#e3e0d9" />
          <polygon points="0,532 368,222 736,532" fill="#ecebe5" />
          <path d="M0,532 L368,222 L736,532" fill="none" stroke="#d3d0c8" strokeWidth="2" />
        </svg>

        <h2 data-part="title" className={`${script.className} ${styles.title}`}>{TITLE}</h2>
        <p className={`${mono.className} ${styles.cap}`} aria-label={LINES.join(" ")}>
          {LINES.map((l, i) => (
            <span key={i} aria-hidden="true">{[...l].map((c, k) => <span key={k} data-char>{c}</span>)}</span>
          ))}
        </p>
      </div>
      <button data-part="back" className={styles.back} type="button" onClick={onBack}>◂ back</button>
    </div>
  );
}
