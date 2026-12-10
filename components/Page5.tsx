"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Page5.module.css";

type Props = { shown: boolean; active: boolean; onBack: () => void; onNext: () => void };

export default function Page5({ shown, active, onBack, onNext }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;
      const ropes = gsap.utils.toArray<HTMLElement>("[data-part=rope]");

      gsap.set(ropes, { opacity: 0, "--p": -6 });
      gsap.set(q("stamp"), { opacity: 0, scale: 1.18 });
      gsap.set(q("photo"), { opacity: 0, filter: "brightness(2.8) contrast(0.3) saturate(0)" });
      gsap.set(q("words"), { opacity: 0, "--p": -8 });
      gsap.set(q("note"), { opacity: 0, scale: 1.25 });
      gsap.set(q("noteink"), { "--p": -8 });
      gsap.set(q("back"), { opacity: 0 });
      gsap.set(q("next"), { opacity: 0 });

      // Same retro rule as the other pages: nothing glides, everything moves in steps.
      // The 0.9s offset waits for the stepped slide-in of the page.
      tlRef.current = gsap
        .timeline({ paused: true })
        // the lace-bow ropes are stitched in from the left, top and bottom
        .set(ropes, { opacity: 1 }, 0.9)
        .to(ropes, { "--p": 106, duration: 2.2, ease: "steps(22)" }, 0.9)
        // the photo develops behind the frame like a print in a tray
        .set(q("photo"), { opacity: 1 }, 2.6)
        .to(q("photo"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 3, ease: "steps(12)" }, 2.6)
        // the stamp is "thumped" down onto the page: big, then snapping to size in 4 jumps
        .set(q("stamp"), { opacity: 1 }, 2.4)
        .to(q("stamp"), { scale: 1, duration: 0.5, ease: "steps(4)" }, 2.4)
        // handwriting is inked last
        .set(q("words"), { opacity: 1 }, 5.0)
        .to(q("words"), { "--p": 108, duration: 2.4, ease: "steps(22)" }, 5.0)
        // the paper note is thumped onto the corner of the stamp, then the handwriting is inked
        .set(q("note"), { opacity: 1 }, 3.4)
        .to(q("note"), { scale: 1, duration: 0.5, ease: "steps(4)" }, 3.4)
        .to(q("noteink"), { "--p": 108, duration: 2.2, ease: "steps(20)" }, 4.0)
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
      <article className={styles.sheet}>
        <div data-part="rope" className={`${styles.rope} ${styles.ropeTop}`} aria-hidden="true">
          <i />
        </div>
        <div data-part="rope" className={`${styles.rope} ${styles.ropeBottom}`} aria-hidden="true">
          <i />
        </div>

        <div className={styles.comp}>
          <div className={styles.stampBox}>
            <div className={styles.window}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-part="photo" src="/assets/page5-photo.jpg" alt="A bride and groom holding hands" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-part="stamp" className={styles.stamp} src="/assets/stamp.png" alt="" aria-hidden="true" />
          </div>

          <div data-part="note" className={styles.note}>
            <div data-part="noteink" className={styles.noteInk}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/note2.png" alt="Chiếc 2nd date cũng gọi là định mệnh phết, em nhể!!!" />
            </div>
          </div>

          <div data-part="words" className={styles.words}>
            <div className={styles.boil}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/ever-after.png" alt="And Happily Ever After" />
            </div>
          </div>
        </div>
      </article>

      <button data-part="back" className={styles.back} type="button" onClick={onBack}>
        ◂ back
      </button>
      <button data-part="next" className={styles.next} type="button" onClick={onNext}>
        next ▸
      </button>
    </div>
  );
}
