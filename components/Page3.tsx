"use client";

import { useEffect, useRef } from "react";
import { DM_Sans } from "@/lib/fonts";
import gsap from "gsap";
import styles from "./Page3.module.css";

const sans = DM_Sans;

const LETTER_ALT =
  "Nói chung là, mọi thứ xảy ra, anh không nghĩ là một sự tình cờ. Anh chỉ hay trêu rằng em chả yêu anh, nhưng anh thật sự biết em cũng cố gắng vì mối quan hệ của mình. Anh không muốn làm em buồn, không muốn làm em chán, không muốn bất kỳ cảm xúc tiêu cực nào xảy đến với em cả. Lỡ mà nó có xảy ra, thì nhớ cho anh biết nhé. Đừng giấu anh, đừng phải tự gồng gánh gì cả. Đừng có vừa khóc vừa cười hì hì, trông cutie đấy nhưng mà anh hiểu, chả vui tí nào.";

type Props = { shown: boolean; active: boolean; onBack: () => void; onNext: () => void };

export default function Page3({ shown, active, onBack, onNext }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;

      gsap.set(q("photo"), { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(q("img"), { filter: "brightness(3) contrast(0.3)" });
      gsap.set(q("letter"), { opacity: 0, "--p": -6 });
      gsap.set(q("mark"), { opacity: 0 });
      gsap.set(q("back"), { opacity: 0 });
      gsap.set(q("next"), { opacity: 0 });

      // Stepped like the other pages. The 0.9s offset waits for the stepped slide-in.
      tlRef.current = gsap
        .timeline({ paused: true })
        // dark photo is wiped in from the left in 10 jumps and "develops" out of a white-out
        .to(q("photo"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "steps(10)" }, 0.9)
        .to(q("img"), { filter: "brightness(1) contrast(1)", duration: 2.6, ease: "steps(13)" }, 0.9)
        // the letter is written down the page, a few lines at a time
        .set(q("letter"), { opacity: 1 }, 2.6)
        .to(q("letter"), { "--p": 106, duration: 7, ease: "steps(34)" }, 2.6)
        // maker's mark flickers on
        .to(q("mark"), { opacity: 1, duration: 0.8, ease: "steps(5)" }, ">0.3")
        .to([q("back"), q("next")], { opacity: 0.95, duration: 0.5, ease: "steps(3)" }, ">0.1");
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
      <article className={`${styles.sheet} ${sans.className}`}>
        <div data-part="photo" className={styles.photo}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-part="img" src="/assets/page3-photo.jpg" alt="Black and white close-up of a man being kissed on the hand" />
        </div>

        <div data-part="letter" className={styles.letterPos}>
          <div className={styles.boil}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/letter.png" alt={LETTER_ALT} />
          </div>
        </div>

        <div data-part="mark" className={styles.mark}>
          <i aria-hidden="true">♥</i>
          <b>HAPPY BIRTHDAY</b>
          <span>BABI</span>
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
