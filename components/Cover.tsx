"use client";

import { useEffect, useRef, useState } from "react";
import { Cormorant_Garamond } from "next/font/google";
import gsap from "gsap";
import styles from "./Cover.module.css";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500"] });

// The handwritten note (public/assets/note.png, 1184x1075) is revealed one line at a time.
// Boundaries between the 7 handwritten lines, as fractions of the image height.
const NOTE_ALT = "Hi em bé! Vì em cứ bảo anh chả viết thiệp cho em bao giờ. Nên hôm nay anh bù lại hết nhé. Mong em sẽ vui hơn một xíu với cái này... Yêu em.";
const BANDS = [0, 0.1302, 0.293, 0.4419, 0.5907, 0.7442, 0.8512, 1];

type Props = { open: boolean; onOpenStory: () => void };

export default function Cover({ open, onOpenStory }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const separateFn = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<"merged" | "ready" | "separated" | "written">("merged");

  useEffect(() => {
    const ctx = gsap.context(() => {
      const q = (n: string) => root.current!.querySelector<HTMLElement>(`[data-part=${n}]`)!;
      const wide = () => window.matchMedia("(min-aspect-ratio: 1/1)").matches;

      gsap.set(q("bg"), { opacity: 0 });
      gsap.set(q("veil"), { opacity: 1 });
      gsap.set(q("wrap"), { opacity: 0, scale: wide() ? 1.5 : 1.12 });
      gsap.set(q("paint"), { opacity: 0, clipPath: "inset(0% 0% 100% 0%)", filter: "brightness(2.8) contrast(0.3) saturate(0)" });
      gsap.set(q("card"), { opacity: 0 });
      gsap.set(q("pframe"), { opacity: 0, scale: 1.3 });
      gsap.set(q("pphoto"), { filter: "brightness(2.8) contrast(0.3) saturate(0)" });
      const band = (el: HTMLElement, open: boolean) =>
        `inset(${+el.dataset.top! * 100}% ${open ? 0 : 100}% ${(1 - +el.dataset.bottom!) * 100}% 0%)`;
      gsap.utils.toArray<HTMLElement>("[data-line]").forEach((el) => gsap.set(el, { clipPath: band(el, false) }));

      // Stepped, stop-motion timing like the rest of the site.
      const intro = gsap
        .timeline({ onComplete: () => setPhase("ready") })
        // the blurred café fades up behind everything, in 10 flickers
        .to(q("bg"), { opacity: 1, duration: 2, ease: "steps(10)" }, 0)
        .to(q("veil"), { opacity: 0, duration: 1.6, ease: "steps(8)" }, 0.1)
        // the postcard and the print lie down together as ONE object (big, then thumped to size)
        .set(q("wrap"), { opacity: 1 }, 1.2)
        .to(q("wrap"), { scale: 1.3 * (wide() ? 1 : 0) + (wide() ? 0 : 1), duration: 0.5, ease: "steps(4)" }, 1.2)
        // the photo is wiped onto the card from the top in chunks, then "develops" like a print in a tray
        .set(q("paint"), { opacity: 1 }, 2.2)
        .to(q("paint"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "steps(14)" }, 2.2)
        .to(q("paint"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 3, ease: "steps(12)" }, 2.2);

      // an invitation: the merged card twitches now and then until it is clicked
      const nudge = gsap
        .timeline({ repeat: -1, repeatDelay: 2.4, paused: true })
        .to(q("print"), { rotation: -1.4, x: -4, duration: 0.3, ease: "steps(3)" })
        .to(q("print"), { rotation: 1.2, x: 4, duration: 0.3, ease: "steps(3)" })
        .to(q("print"), { rotation: 0, x: 0, duration: 0.3, ease: "steps(3)" });
      intro.eventCallback("onComplete", () => {
        setPhase("ready");
        nudge.play();
      });

      separateFn.current = () => {
        nudge.pause(0);
        gsap.set(q("print"), { rotation: 0, x: 0 });
        const isWide = wide();
        const tl = gsap.timeline({ onComplete: () => setPhase("written") });
        setPhase("separated");

        tl.set(q("card"), { opacity: 1 }, 0);
        // the print peels off the postcard, in stop-motion jumps; the wrap shrinks so both fit on screen
        if (isWide) {
          tl.to(q("wrap"), { scale: 1, duration: 1.2, ease: "steps(10)" }, 0)
            .to(q("print"), { xPercent: -56, rotation: -3.5, duration: 1.2, ease: "steps(10)" }, 0)
            .to(q("card"), { xPercent: 56, rotation: 2, duration: 1.2, ease: "steps(10)" }, 0);
        } else {
          tl.to(q("print"), { yPercent: -62, rotation: -3, duration: 1.2, ease: "steps(10)" }, 0)
            .to(q("card"), { yPercent: 62, rotation: 1.5, duration: 1.2, ease: "steps(10)" }, 0);
        }
        // the handwriting is typed onto the postcard
        // the taped photo is thumped onto the card, then develops like a print in a tray
        tl.set(q("pframe"), { opacity: 1 }, 1.3)
          .to(q("pframe"), { scale: 1, duration: 0.5, ease: "steps(4)" }, 1.3)
          .to(q("pphoto"), { filter: "brightness(1) contrast(1) saturate(1)", duration: 2.4, ease: "steps(10)" }, 1.3);
        // each handwritten line is wiped in left to right in short strokes, one after another
        gsap.utils.toArray<HTMLElement>("[data-line]").forEach((el, n) => {
          tl.to(el, { clipPath: band(el, true), duration: 0.9, ease: "steps(14)" }, 1.6 + n * 0.75);
        });
      };
    }, root);
    return () => ctx.revert();
  }, []);

  const label = phase === "written" ? "open the story" : "tap the card to open it";
  const showAction = phase === "ready" || phase === "written";

  return (
    <div ref={root} className={`${styles.cover} ${open ? styles.gone : ""}`} inert={open} aria-hidden={open}>
      <div data-part="bg" className={styles.bg} />

      <div className={styles.table}>
        <div data-part="wrap" className={styles.wrap}>
          {/* postcard (message side), waits underneath the print */}
          <div data-part="card" className={styles.card}>
            <p className={`${serif.className} ${styles.title}`}>
              Post<span>Card</span>
            </p>
            <p className={styles.sub}>This space for writing messages.</p>
            <div className={styles.note} role="img" aria-label={NOTE_ALT}>
              {BANDS.slice(0, -1).map((top, n) => (
                <span key={n} data-line data-top={top} data-bottom={BANDS[n + 1]} className={styles.band}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/note.png" alt="" />
                </span>
              ))}
            </div>

            {/* a polaroid-style photo taped onto the postcard */}
            <div data-part="pframe" className={styles.pframe}>
              <i className={styles.tape} aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-part="pphoto" src="/assets/flowers.jpg" alt="A smiling girl in a pale yellow áo dài holding a bouquet in a Hanoi alley" />
            </div>
          </div>

          {/* the print (front): the photo, merged with the card until clicked */}
          <button
            data-part="print"
            className={styles.print}
            type="button"
            onClick={() => phase === "ready" && separateFn.current()}
            aria-label="Open the postcard"
          >
            <span className={styles.art}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-part="paint" className={styles.paint} src="/assets/couple.jpg" alt="Two people leaning on a table, smiling at the camera" />
            </span>
          </button>
        </div>
      </div>

      <div data-part="veil" className={styles.veil} aria-hidden="true" />

      <button
        key={phase /* re-key so the button flickers on again when its label changes */}
        className={`${styles.action} ${showAction ? styles.on : ""}`}
        type="button"
        tabIndex={showAction ? 0 : -1}
        onClick={() => (phase === "written" ? onOpenStory() : phase === "ready" && separateFn.current())}
      >
        {label} <span aria-hidden="true">▸</span>
      </button>
    </div>
  );
}
