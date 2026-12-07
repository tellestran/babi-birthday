"use client";

import { useEffect, useRef } from "react";
import { Caveat, Cormorant_Garamond, Courier_Prime } from "next/font/google";
import gsap from "gsap";
import styles from "./Postcard.module.css";

const hand = Caveat({ subsets: ["latin", "latin-ext"], weight: ["500"] });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500"] });
const typewriter = Courier_Prime({ subsets: ["latin"], weight: ["400", "700"] });

const VIDEO = "/assets/postcard.mp4"; // IMG_0293.MOV, B&W, cropped 3:2
const BG = "/assets/bg2.jpg"; // frame of IMG_0293.MOV, B&W
const NOTE = ["For my bé iu", "I love"]; // one line of handwriting per ruled address line
const LINE_Y = [48, 58.2, 68.4, 78.6]; // % of the card height, matches the reference postcard
const CAPTION = ["2/8", "Portraits of my friends, from", "dusk of Aug to dawn to sep"];

export default function Postcard() {
  const root = useRef<HTMLDivElement>(null);
  const replayFn = useRef<() => void>(() => {});

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (name: string) => root.current!.querySelector<HTMLElement>(`[data-part=${name}]`)!;
      const chars = gsap.utils.toArray<HTMLElement>("[data-char]");

      gsap.set(q("bg"), { opacity: 0 });
      gsap.set(q("front"), { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(q("video"), { filter: "grayscale(1) brightness(2.8) contrast(0.3)" });
      gsap.set(q("back"), { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(q("write"), { opacity: 0, "--p": -15 });
      gsap.set(chars, { opacity: 0 });
      gsap.set(q("cursor"), { opacity: 0 });

      // same stepped, old-film timing as page 1
      const intro = gsap
        .timeline()
        .to(q("bg"), { opacity: 1, duration: 2.2, ease: "steps(11)" }, 0)
        .to(q("front"), { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "steps(12)" }, 1.2)
        .to(q("video"), { filter: "grayscale(1) brightness(1) contrast(1.05)", duration: 2.4, ease: "steps(10)" }, 1.2)
        .to(q("back"), { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "steps(12)" }, 2.4)
        .set(q("write"), { opacity: 1 }, 4)
        .to(q("write"), { "--p": 100, duration: 2.2, ease: "steps(22)" }, 4)
        .to(chars, { opacity: 1, duration: 0.001, stagger: 0.05 }, 5.6)
        .set(q("cursor"), { opacity: 1 }, ">");

      replayFn.current = () => intro.restart();
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={root} className={styles.stage}>
      <div data-part="bg" className={styles.bg} style={{ backgroundImage: `url(${BG})` }} />

      <div className={styles.pos}>
        <div className={styles.stack}>
          <div data-part="front" className={`${styles.card} ${styles.front}`}>
            <video
              data-part="video"
              src={VIDEO}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Black and white street video"
            />
          </div>

          <div data-part="back" className={`${styles.card} ${styles.back}`}>
            <p className={`${serif.className} ${styles.title}`}>
              Post<span>Card</span>
            </p>
            <p className={styles.sub}>This space for writing messages.</p>
            <i className={styles.divider} />
            <div className={styles.stamp}>
              <span>Place</span>
              <span>Stamp</span>
              <span>Here</span>
            </div>
            {LINE_Y.map((y) => (
              <i key={y} className={styles.rule} style={{ top: `${y}%` }} />
            ))}
            <div data-part="write" className={styles.write}>
              {NOTE.map((text, i) => (
                <span key={text} className={`${hand.className} ${styles.note}`} style={{ top: `${LINE_Y[i]}%` }}>
                  {text}
                </span>
              ))}
            </div>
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

      <button className={styles.replay} type="button" onClick={() => replayFn.current()}>
        ↻ replay
      </button>
    </div>
  );
}
