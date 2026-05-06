"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { forceCollide, forceX } from "d3-force";
import ForceGraph2D, {
  type LinkObject,
  type NodeObject,
} from "react-force-graph-2d";

type Tier = 0 | 1 | 2;

type GraphNode = NodeObject<{
  id: string;
  tier: Tier;
  side: number;
}>;
type GraphLink = LinkObject<GraphNode, Record<string, unknown>>;

type ForceLike = {
  strength?: (s: number) => unknown;
  distance?: (d: number) => unknown;
};

type GraphMethods = {
  d3Force: (name: string, force?: unknown) => ForceLike | undefined;
  d3ReheatSimulation: () => void;
};

type GraphData = {
  nodes: GraphNode[];
  links: GraphLink[];
};

type Positioned = GraphNode & {
  x?: number;
  y?: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
};

const TIER0 = 3;
const TIER1 = 6;
const TIER2 = 16;

const TIER_SIZE: Record<Tier, number> = { 0: 44, 1: 28, 2: 20 };

const TIER_FILL: Record<Tier, string> = {
  0: "rgba(56, 132, 132, 0.55)",
  1: "rgba(91, 110, 225, 0.55)",
  2: "rgba(168, 117, 197, 0.55)",
};

const TIER_STROKE: Record<Tier, string> = {
  0: "rgba(56, 132, 132, 0.9)",
  1: "rgba(91, 110, 225, 0.9)",
  2: "rgba(168, 117, 197, 0.9)",
};

// Text column we keep clear (max-w-3xl = 768px) plus a buffer.
const TEXT_COLUMN_WIDTH = 768;
const TEXT_COLUMN_BUFFER = 60;
// Visual padding from the viewport edges so big nodes never clip.
const EDGE_PADDING = 24;

function makeId() {
  return Math.random().toString(36).slice(2, 10);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function seedGraph(): GraphData {
  const tier0: GraphNode[] = [
    { id: makeId(), tier: 0, side: -1 },
    { id: makeId(), tier: 0, side: 1 },
    { id: makeId(), tier: 0, side: -1 },
  ];
  const tier1: GraphNode[] = Array.from({ length: TIER1 }, (_, i) => ({
    id: makeId(),
    tier: 1,
    side: i < TIER1 / 2 ? -1 : 1,
  }));
  const tier2: GraphNode[] = Array.from({ length: TIER2 }, (_, i) => ({
    id: makeId(),
    tier: 2,
    side: i < TIER2 / 2 ? -1 : 1,
  }));

  const links: GraphLink[] = [];
  for (const n of tier1) {
    const same = tier0.filter((p) => p.side === n.side);
    const other = tier0.filter((p) => p.side !== n.side);
    if (same.length > 0) {
      links.push({ source: n.id, target: pick(same).id });
    }
    if (other.length > 0 && Math.random() < 0.45) {
      links.push({ source: n.id, target: pick(other).id });
    }
  }
  for (const n of tier2) {
    const same = tier1.filter((p) => p.side === n.side);
    const other = tier1.filter((p) => p.side !== n.side);
    if (same.length > 0) {
      links.push({ source: n.id, target: pick(same).id });
    }
    if (other.length > 0 && Math.random() < 0.3) {
      links.push({ source: n.id, target: pick(other).id });
    }
  }

  return { nodes: [...tier0, ...tier1, ...tier2], links };
}

// Hard constraint: push every node out of the central text column. Mutates
// position directly so it can't be overridden by other forces.
function carveCenterForce(getHalfWidth: () => number) {
  let nodes: Positioned[] = [];
  function force() {
    const half = getHalfWidth();
    if (half <= 0) return;
    for (const n of nodes) {
      if (n.x == null) continue;
      if (n.fx != null) continue; // pinned strivings stay put
      if (Math.abs(n.x) < half) {
        n.x = n.x >= 0 ? half : -half;
        n.vx = 0;
      }
    }
  }
  force.initialize = (n: Positioned[]) => {
    nodes = n;
  };
  return force;
}

// Hard constraint: keep every node inside the viewport bounds, accounting for
// node radius so the visible circle never clips off-screen.
function viewportWallsForce(
  getBounds: () => { halfW: number; halfH: number }
) {
  let nodes: Positioned[] = [];
  function force() {
    const { halfW, halfH } = getBounds();
    if (halfW <= 0 || halfH <= 0) return;
    for (const n of nodes) {
      if (n.x == null || n.y == null) continue;
      if (n.fx != null && n.fy != null) continue;
      const r = TIER_SIZE[n.tier] + EDGE_PADDING;
      const minX = -halfW + r;
      const maxX = halfW - r;
      const minY = -halfH + r;
      const maxY = halfH - r;
      if (n.x < minX) {
        n.x = minX;
        n.vx = 0;
      } else if (n.x > maxX) {
        n.x = maxX;
        n.vx = 0;
      }
      if (n.y < minY) {
        n.y = minY;
        n.vy = 0;
      } else if (n.y > maxY) {
        n.y = maxY;
        n.vy = 0;
      }
    }
  }
  force.initialize = (n: Positioned[]) => {
    nodes = n;
  };
  return force;
}

export default function KnowledgeGraph() {
  const fgRef = useRef<GraphMethods | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [data] = useState<GraphData>(() => seedGraph());
  const sizeRef = useRef(size);
  sizeRef.current = size;

  useEffect(() => {
    function update() {
      setSize({ w: window.innerWidth, h: window.innerHeight });
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Configure forces and pin strivings whenever the viewport size is known.
  // Merged into a single effect because the first render returns null until
  // size is populated, which means an empty-deps effect would never see the
  // mounted ForceGraph2D ref.
  useEffect(() => {
    const fg = fgRef.current;
    if (!fg || size.w === 0) return;

    const halfW = size.w / 2;
    const halfText = Math.min(
      TEXT_COLUMN_WIDTH / 2 + TEXT_COLUMN_BUFFER,
      halfW * 0.36
    );
    const stripCenter = (halfText + halfW) / 2;

    fg.d3Force("charge")?.strength?.(-900);
    fg.d3Force("link")?.distance?.(160);
    fg.d3Force("link")?.strength?.(0.05);
    fg.d3Force(
      "collide",
      forceCollide<GraphNode>()
        .radius((n) => TIER_SIZE[n.tier] + 12)
        .strength(0.95)
    );
    fg.d3Force("center", null);
    fg.d3Force(
      "carve",
      carveCenterForce(() => {
        const w = sizeRef.current.w;
        return Math.min(TEXT_COLUMN_WIDTH / 2 + TEXT_COLUMN_BUFFER, (w / 2) * 0.36);
      })
    );
    fg.d3Force(
      "walls",
      viewportWallsForce(() => ({
        halfW: sizeRef.current.w / 2,
        halfH: sizeRef.current.h / 2,
      }))
    );

    const tier0Nodes = data.nodes.filter((n) => n.tier === 0) as Positioned[];
    const slots = [
      { x: -stripCenter, y: -size.h * 0.22 },
      { x: stripCenter, y: -size.h * 0.05 },
      { x: -stripCenter, y: size.h * 0.28 },
    ];
    tier0Nodes.forEach((n, i) => {
      const slot = slots[i] ?? slots[0];
      n.fx = slot.x;
      n.fy = slot.y;
    });

    fg.d3Force(
      "x",
      forceX<GraphNode>((n) =>
        n.side === -1 ? -stripCenter : stripCenter
      ).strength((n) => (n.tier === 0 ? 0 : n.tier === 1 ? 0.6 : 0.4))
    );

    fg.d3ReheatSimulation();
  }, [size.w, size.h, data.nodes]);

  const drawNode = useMemo(
    () =>
      (node: NodeObject<unknown>, ctx: CanvasRenderingContext2D) => {
        const n = node as Positioned;
        if (n.x == null || n.y == null) return;
        const r = TIER_SIZE[n.tier];
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, 2 * Math.PI, false);
        ctx.fillStyle = TIER_FILL[n.tier];
        ctx.fill();
        ctx.lineWidth = 1.25;
        ctx.strokeStyle = TIER_STROKE[n.tier];
        ctx.stroke();
      },
    []
  );

  const linkColor = useMemo(() => () => "rgba(15, 23, 42, 0.18)", []);

  if (size.w === 0) return null;

  return (
    <ForceGraph2D
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={fgRef as any}
      graphData={data}
      width={size.w}
      height={size.h}
      backgroundColor="rgba(0,0,0,0)"
      nodeCanvasObject={drawNode}
      linkColor={linkColor}
      linkWidth={1.1}
      enableNodeDrag={false}
      enableZoomInteraction={false}
      enablePanInteraction={false}
      enablePointerInteraction={false}
      d3AlphaDecay={0.025}
      d3VelocityDecay={0.55}
      cooldownTicks={500}
    />
  );
}
