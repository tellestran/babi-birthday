"use client";

import { useState } from "react";
import Cover from "./Cover";
import Music from "./Music";
import Story from "./Story";
import Page2 from "./Page2";
import Page3 from "./Page3";
import Page5 from "./Page5";
import Page6 from "./Page6";
import Page7 from "./Page7";
import Page9 from "./Page9";

export default function Site() {
  const [page, setPage] = useState(0);
  const [coverOpen, setCoverOpen] = useState(false); // the cover slides away
  const [started, setStarted] = useState(false); // page 1 starts its intro

  const openStory = () => {
    setCoverOpen(true);
    setTimeout(() => setStarted(true), 500);
  };

  return (
    <>
      <div inert={page !== 0 || !coverOpen} aria-hidden={page !== 0}>
        <Story onNext={() => setPage(1)} started={started} />
      </div>
      <Page2 shown={page >= 1} active={page === 1} onBack={() => setPage(0)} onNext={() => setPage(2)} />
      <Page5 shown={page >= 2} active={page === 2} onBack={() => setPage(1)} onNext={() => setPage(3)} />
      <Page6 shown={page >= 3} active={page === 3} onBack={() => setPage(2)} onNext={() => setPage(4)} />
      <Page3 shown={page >= 4} active={page === 4} onBack={() => setPage(3)} onNext={() => setPage(5)} />
      <Page9 shown={page >= 5} active={page === 5} onBack={() => setPage(4)} onNext={() => setPage(6)} />
      <Page7 shown={page >= 6} active={page === 6} onBack={() => setPage(5)} />
      <Cover open={coverOpen} onOpenStory={openStory} />
      <Music />
    </>
  );
}
