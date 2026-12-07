"use client";

import { useEffect, useRef } from "react";
import { Inter_Tight } from "next/font/google";
import gsap from "gsap";
import styles from "./Page4.module.css";

const grotesk = Inter_Tight({ subsets: ["latin"], weight: ["500", "700"] });

const HEADER = "FOR BABI · A BIRTHDAY NOTE";
const NUMBER = "(04)";
const LINES = ["He bows, she smiles.", " She gives, he treasures.", " Two hands, one story,", "quiet and still unfolding."];
const QUOTE_ALT = "Where every year together feels like coming home.";

type Props = { shown: boolean; active: boolean; onBack: () => void; onNext: () => void };

const chars = (text: string) =>
  [...text].map((c, i) => (
    <span key={i} data-char>
      {c}
    </span>
  ));

export default function Page4({ shown, active, onBack, onNext }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;
      const headerChars = gsap.utils.toArray<HTMLElement>("[data-header] [data-char]");
      const bodyChars = gsap.utils.toArray<HTMLElement>("[data-body] [data-char]");

      gsap.set([...headerChars, ...bodyChars], { opacity: 0 });
      gsap.set(q("num"), { opacity: 0 });
      gsap.set(q("photo"), { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(q("img"), { filter: "brightness(2.8) contrast(0.3) saturate(0)" });
      gsap.set([q("quote"), q("arrow")], { opacity: 0, "--p": -8 });
      gsap.set(q("back"), { opacity: 0 });
      gsap.set(q("next"), { opacity: 0 });

      // Same retro rule: nothing glides. The 0.9s offset waits for the stepped slide-in.
      tlRef.current = gsap
        .timeline({ paused: true })
        // small header is typed
        .to(headerChars, { opacity: 1, duration: 0.001, stagger: 0.035 }, 0.9)
        // page number flickers on
        .to(q("num"), { opacity: 1, duration: 0.6, ease: "steps(4)" }, 1.4)
        // main text is typed character by character
        .to(bodyChars, { opacity: 1, duration: 0.001, stagger: 0.04 }, 2.0)
        // photo is wiped in from the top, then "develops" from a washed-out, colourless print
        .set(q("photo"), { opacity: 1 }, 3.4)
        .to(q("photo"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "steps(10)" }, 3.4)
        .to(q("img"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 3, ease: "steps(12)" }, 3.4)
        // handwritten quote is inked, then the arrow is drawn towards the photo
        .set(q("quote"), { opacity: 1 }, 5.0)
        .to(q("quote"), { "--p": 108, duration: 2.2, ease: "steps(20)" }, 5.0)
        .set(q("arrow"), { opacity: 1 }, ">0.1")
        .to(q("arrow"), { "--p": 108, duration: 1.4, ease: "steps(16)" }, ">")
        .to([q("back"), q("next")], { opacity: 0.95, duration: 0.5, ease: "steps(3)" }, ">0.2");
    }, root);
    return () => ctx.revert();
  }, []);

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

  return (
    <div ref={root} className={`${styles.page} ${shown ? styles.shown : ""}`} inert={!active} aria-hidden={!active}>
      <article className={`${styles.sheet} ${grotesk.className}`}>
        <div className={styles.stage}>
        <p data-header className={styles.header} aria-label={HEADER}>
          {chars(HEADER)}
        </p>
        <p data-part="num" className={styles.num}>
          {NUMBER}
        </p>

        <div data-body className={styles.body} aria-label={LINES.join(" ")}>
          {LINES.map((l, i) => (
            <p key={i} aria-hidden="true">
              {chars(l)}
            </p>
          ))}
        </div>

        <div data-part="quote" className={styles.quote}>
          <div className={styles.boil}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/quote.png" alt={QUOTE_ALT} />
          </div>
        </div>
        <div data-part="arrow" className={styles.arrow} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/arrow.png" alt="" />
        </div>

        <figure data-part="photo" className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-part="img" src="/assets/page4-photo.jpg" alt="A man kissing a hand held out to him" />
        </figure>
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
