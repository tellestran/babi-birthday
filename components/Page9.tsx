"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./Page9.module.css";

const LETTER_ALT =
  "Anh vui, vì được ở đây cùng em trải qua 4 tháng qua, và giờ là sinh nhật tuổi 26 của em. Nhưng anh muốn hơn, nên anh biết anh phải có nhiều hơn nữa, để sinh nhật tuổi 30, 40, 50,… của em người ngồi bên cạnh vẫn là anh. Nên là, chúc bé yêu của anh tuổi mới sẽ có thêm nhiều trải nghiệm mới, nhiều khoảnh khắc đáng nhớ, đi thêm nhiều nơi, yêu người mình muốn yêu, làm những điều muốn làm. Để mọi thứ quanh em là gia vị làm cuộc sống của em vui hơn. Chúc mừng sinh nhật em bé.";

type Props = { shown: boolean; active: boolean; onBack: () => void; onNext: () => void };

export default function Page9({ shown, active, onBack, onNext }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;
      gsap.set(q("pattern"), { opacity: 0 });
      gsap.set(q("sticker"), { opacity: 0, scale: 1.3, rotate: -3 });
      gsap.set(q("stickerimg"), { filter: "brightness(2.8) contrast(.3) saturate(0)" });
      gsap.set(q("labels"), { opacity: 0, "--p": -8 });
      gsap.set(q("letter"), { opacity: 0, "--p": -4 });
      gsap.set([q("back"), q("next")], { opacity: 0 });

      // stop-motion steps like the other pages; the 0.9s offset waits for the stepped slide-in
      const tl = gsap.timeline({ paused: true });
      tl.to(q("pattern"), { opacity: 0.5, duration: 1.2, ease: "steps(8)" }, 0.9)
        .set(q("sticker"), { opacity: 1 }, 1.0)
        .to(q("sticker"), { scale: 1, rotate: -1.5, duration: 0.5, ease: "steps(4)" }, 1.0)
        .to(q("stickerimg"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 2.6, ease: "steps(11)" }, 1.0)
        .set(q("labels"), { opacity: 1 }, 2.6)
        .to(q("labels"), { "--p": 108, duration: 1.6, ease: "steps(16)" }, 2.6)
        .set(q("letter"), { opacity: 1 }, 4.0)
        .to(q("letter"), { "--p": 106, duration: 7, ease: "steps(36)" }, 4.0)
        .to([q("back"), q("next")], { opacity: 0.95, duration: 0.5, ease: "steps(3)" }, ">0.2");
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
      <div data-part="pattern" className={styles.pattern} aria-hidden="true" />
      <div className={styles.col}>
        <div data-part="sticker" className={styles.sticker}>
          <div data-part="labels" className={styles.labels} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/p9-labels.png" alt="" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-part="stickerimg" className={styles.stickerImg} src="/assets/p9-sticker.png" alt="Two people laughing, wearing colourful plaid scarves" />
        </div>

        <div data-part="letter" className={styles.letter}>
          <div className={styles.boil}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/letter-rest.png" alt={LETTER_ALT} />
          </div>
        </div>
      </div>

      <button data-part="back" className={styles.back} type="button" onClick={onBack}>◂ back</button>
      <button data-part="next" className={styles.next} type="button" onClick={onNext}>next ▸</button>
    </div>
  );
}
