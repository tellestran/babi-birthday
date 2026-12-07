"use client";

import { useEffect, useRef } from "react";
import { Playwrite_VN, DM_Sans } from "next/font/google";
import gsap from "gsap";
import styles from "./Page2.module.css";

const scrawl = Playwrite_VN({ weight: "400" });
const sans = DM_Sans({ subsets: ["latin"], weight: ["400"] });

// Paragraphs of the page. Edit freely: layout stays justified like the reference.
const PETALS = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  s: 10 + ((i * 7) % 9),
  d: 7 + ((i * 5) % 6),
  t: ((i * 13) % 10) * 0.7,
  dx: ((i * 29) % 40) - 20,
  c: i % 3,
}));
const OPENER = ["Hiiii", ":p"];
const PARAGRAPHS = [
  "My name is Maria, but most people here know me as My Self",
  "I have doodled everything I see for as long as I can remember, but I only realized I was making art during the seclusion of the pandemic, when I found myself drawing and painting every day. That was when I created this Instagram. For months I had 50 followers whom I celebrated as if they were 50 million. It was also when I received my first commission, from a friend, in 2020.",
  "Today, years later and after so many beautiful things lived and learned, I understand that I was born to do what I do. It is what moves and nourishes me. I cannot see myself in this world as anything but an artist.",
  "Above all, I understood that what I do has so much value only because of who sees it. By sharing their stories and affections with me, you let me share with you all my art: my self.",
];
const SIGNATURE = "@my.self";

type Props = { shown: boolean; active: boolean; onBack: () => void; onNext: () => void };

export default function Page2({ shown, active, onBack, onNext }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  // build the (paused) timeline once
  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;
      const words = gsap.utils.toArray<HTMLElement>("[data-word]");

      gsap.set(q("banner"), { clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(q("img"), { filter: "brightness(2.6) contrast(0.3)" });
            gsap.set(q("petals"), { opacity: 0 });
      gsap.set(words, { opacity: 0 });
      gsap.set(q("sig"), { opacity: 0, "--p": -15 });
      gsap.set(q("back"), { opacity: 0 });
      gsap.set(q("next"), { opacity: 0 });

      // Same retro rule as page 1: nothing glides, everything moves in steps.
      // The 0.9s offset waits for the page to finish its stepped slide-in.
      tlRef.current = gsap
        .timeline({ paused: true })
        // picture is wiped in from the top in 10 chunks and "develops" from washed-out to full colour
        .to(q("banner"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "steps(10)" }, 0.9)
        .to(q("img"), { filter: "brightness(1) contrast(1)", duration: 2.4, ease: "steps(12)" }, 0.9)
        // sunflowers grow: stem draws up in steps, leaves pop, the head blooms and the petals unfold
        // petals start drifting once the photo has developed
        .to(q("petals"), { opacity: 1, duration: 0.8, ease: "steps(4)" }, 2.6)
        // body copy is typed word by word
        .to(words, { opacity: 1, duration: 0.001, stagger: 0.03 }, 3.5)
        // signature is inked last
        .set(q("sig"), { opacity: 1 }, ">0.2")
        .to(q("sig"), { "--p": 100, duration: 1.2, ease: "steps(14)" }, ">")
        .to([q("back"), q("next")], { opacity: 0.95, duration: 0.5, ease: "steps(3)" }, ">0.2");
    }, root);
    return () => ctx.revert();
  }, []);

  // play on enter, reset after leaving
  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (shown) {
      tl.restart();
      return;
    }
    const reset = gsap.delayedCall(0.9, () => {
      tl.pause(0);
    });
    return () => {
      reset.kill();
    };
  }, [shown]);

  const word = (text: string) =>
    text.split(" ").map((w, i, arr) => (
      <span key={i}>
        <span data-word>{w}</span>
        {i < arr.length - 1 ? " " : ""}
      </span>
    ));

  return (
    <div ref={root} className={`${styles.page} ${shown ? styles.active : ""}`} inert={!active} aria-hidden={!active}>
      <article className={`${styles.sheet} ${sans.className}`}>
        <div data-part="banner" className={styles.banner}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-part="img" src="/assets/page3-flowers.jpg" alt="A smiling girl in a pale yellow áo dài holding a bouquet in a Hanoi alley" />
<div data-part="petals" className={styles.petals} aria-hidden="true">
            {PETALS.map((p, i) => (
              <i
                key={i}
                className={`${styles.petal} ${styles["c" + p.c]}`}
                style={{ left: `${p.x}%`, width: p.s, height: p.s * 1.35, animationDuration: `${p.d}s`, animationDelay: `${p.t}s`, "--dx": `${p.dx}vw` } as React.CSSProperties}
              />
            ))}
          </div>
        </div>

        <div className={styles.paper}>
          <div className={styles.copy}>
            <p className={styles.opener}>
              <span data-word>{OPENER[0]}</span>
              <span data-word>{OPENER[1]}</span>
            </p>
            {PARAGRAPHS.map((p, i) => (
              <p key={i} className={styles.para}>
                {word(p)}
              </p>
            ))}
          </div>

          <p data-part="sig" className={`${scrawl.className} ${styles.sig}`}>
            {SIGNATURE}
          </p>
        </div>
      </article>

      <button data-part="back" className={styles.back} type="button" onClick={onBack}>
        ◂ back
      </button>
      <button data-part="next" className={styles.next} type="button" onClick={onNext}>
        next <span aria-hidden="true">▸</span>
      </button>
    </div>
  );
}
