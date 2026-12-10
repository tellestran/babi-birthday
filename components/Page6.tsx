"use client";

import { useEffect, useRef } from "react";
import { Courier_Prime } from "@/lib/fonts";
import gsap from "gsap";
import styles from "./Page6.module.css";

const mono = Courier_Prime;

const TAG = "Notes from\na wanderer\nto a wanderer.";
const BODY =
  "Xin lỗi em bé vì first trip đầu tiên của hai đứa làm em bé hơi mệt, mí cả là thành quả cũng không được như mong đợi cho lắm. Nhưng mà ít nhiều thì anh cũng mong em bé có kỷ niệm gì đấy cùng anh, vì sự cố gắng của em bé, vì một số moment hay hay, vì túi đồ tẩy trang thất lạc ở đấy, vì cốc trà gừng nóng, vì cơn trúng gió gần đỉnh núi, vì đống bùn lầy đến nửa chân, vì cái lạnh 1 độ trên đỉnh Lùng Cúng anh được ôm em ngủ ngon thật là ngon.";

// small pinned prints: position (% of stage), rotation, size, photo
const PINS = [
  { k: "a", l: 3, t: 29, w: 17, r: -3 },
  { k: "c", l: 80, t: 24, w: 17, r: 4 },
  { k: "b", l: 0, t: 52, w: 25, r: -5 },
  { k: "d", l: 78, t: 47, w: 21, r: 5 },
  { k: "e", l: 66, t: 66, w: 17, r: -3 },
];

type Props = { shown: boolean; active: boolean; onBack: () => void; onNext: () => void };

export default function Page6({ shown, active, onBack, onNext }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;
      const pins = gsap.utils.toArray<HTMLElement>("[data-pin]");
      const chars = gsap.utils.toArray<HTMLElement>("[data-char]");
      gsap.set(q("tag"), { opacity: 0, y: -30 });
      gsap.set(q("main"), { opacity: 0, clipPath: "inset(0% 0% 100% 0%)" });
      gsap.set(q("mainimg"), { filter: "brightness(2.6) contrast(.3) saturate(0)" });
      gsap.set(q("title"), { opacity: 0, "--p": -10 });
      gsap.set(pins, { opacity: 0, scale: 1.35 });
      gsap.set(q("dots"), { opacity: 0 });
      gsap.set(chars, { opacity: 0 });
      gsap.set(q("back"), { opacity: 0 });
      gsap.set(q("next"), { opacity: 0 });

      const tl = gsap.timeline({ paused: true });
      tl.to(q("tag"), { opacity: 1, y: 0, duration: 0.6, ease: "steps(5)" }, 0.9)
        .to(q("main"), { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "steps(12)" }, 1.4)
        .to(q("mainimg"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 2.4, ease: "steps(10)" }, 1.4)
        .set(q("title"), { opacity: 1 }, 3.0)
        .to(q("title"), { "--p": 110, duration: 1.8, ease: "steps(18)" }, 3.0);
      pins.forEach((p, i) => tl.set(p, { opacity: 1 }, 3.4 + i * 0.5).to(p, { scale: 1, duration: 0.35, ease: "steps(3)" }, 3.4 + i * 0.5));
      tl.to(q("dots"), { opacity: 1, duration: 0.5, ease: "steps(3)" }, 4.2)
        .to(chars, { opacity: 1, duration: 0.001, stagger: 0.02 }, 5.8)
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
      <article className={`${styles.sheet} ${mono.className}`}>
        <p data-part="tag" className={styles.tag}>{TAG}</p>

        <div className={styles.stage}>
          <div data-part="main" className={styles.main}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-part="mainimg" src="/assets/p6-main.jpg" alt="A girl in a plaid headscarf resting her head, eyes closed, in a dark forest" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-part="title" className={styles.title} src="/assets/title-lung-cung.png" alt="Lùng Cúng 11/26" />
          {PINS.map((p) => (
            <figure key={p.k} data-pin className={styles.pin} style={{ left: `${p.l}%`, top: `${p.t}%`, width: `${p.w}%`, rotate: `${p.r}deg` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/assets/p6-${p.k}.jpg`} alt="" />
              <i data-part="dots" className={styles.dot} />
            </figure>
          ))}
        </div>

        <p className={styles.body} aria-label={BODY}>
          {[...BODY].map((c, i) => <span key={i} data-char aria-hidden="true">{c}</span>)}
        </p>
      </article>
      <button data-part="back" className={styles.back} type="button" onClick={onBack}>◂ back</button>
      <button data-part="next" className={styles.next} type="button" onClick={onNext}>next ▸</button>
    </div>
  );
}
