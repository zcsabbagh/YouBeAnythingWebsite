"use client";

import dynamic from "next/dynamic";

const KnowledgeGraph = dynamic(() => import("./knowledge-graph"), {
  ssr: false,
});

export function KnowledgeGraphBackdrop() {
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <KnowledgeGraph />
    </div>
  );
}
