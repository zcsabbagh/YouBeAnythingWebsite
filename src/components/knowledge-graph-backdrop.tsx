"use client";

import dynamic from "next/dynamic";

const KnowledgeGraph = dynamic(() => import("./knowledge-graph"), {
  ssr: false,
});

export function KnowledgeGraphBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden animate-in fade-in-0 duration-1000 delay-[2200ms] fill-mode-both"
    >
      <KnowledgeGraph />
    </div>
  );
}
