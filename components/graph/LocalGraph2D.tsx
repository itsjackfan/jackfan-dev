'use client';

import { useEffect, useRef } from 'react';

interface SimpleNode {
  id: string;
  label: string;
  color: string;
}

interface SimpleLink {
  source: string;
  target: string;
}

interface SimNode extends SimpleNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  isCenter: boolean;
}

interface LocalGraph2DProps {
  centerNodeId: string;
  nodes: SimpleNode[];
  links: SimpleLink[];
  onSelectNode: (id: string) => void;
}

export function LocalGraph2D({
  centerNodeId,
  nodes,
  links,
  onSelectNode,
}: LocalGraph2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onSelectRef = useRef(onSelectNode);
  onSelectRef.current = onSelectNode;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Build 1-hop neighborhood
    const neighborIds = new Set<string>([centerNodeId]);
    for (const link of links) {
      if (link.source === centerNodeId) neighborIds.add(link.target);
      else if (link.target === centerNodeId) neighborIds.add(link.source);
    }

    const nodeMap = new Map<string, SimpleNode>();
    for (const n of nodes) {
      if (neighborIds.has(n.id)) nodeMap.set(n.id, n);
    }

    const localNodes: SimNode[] = [];
    const indexMap = new Map<string, number>();
    const neighbors = Array.from(nodeMap.values()).filter((n) => n.id !== centerNodeId);

    const center = nodeMap.get(centerNodeId);
    if (center) {
      indexMap.set(center.id, 0);
      localNodes.push({ ...center, x: 0, y: 0, vx: 0, vy: 0, isCenter: true });
    }

    neighbors.forEach((n, i) => {
      const angle = (i / Math.max(1, neighbors.length)) * Math.PI * 2;
      const r = 70 + (i % 2) * 20;
      indexMap.set(n.id, localNodes.length);
      localNodes.push({
        ...n,
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        vx: 0,
        vy: 0,
        isCenter: false,
      });
    });

    const localEdges: Array<[number, number]> = [];
    for (const link of links) {
      const si = indexMap.get(link.source);
      const ti = indexMap.get(link.target);
      if (si !== undefined && ti !== undefined) {
        localEdges.push([si, ti]);
      }
    }

    let panX = 0;
    let panY = 0;
    let zoom = 1;
    let hoveredIdx: number | null = null;
    let draggedIdx: number | null = null;
    let isPanning = false;
    let downPos = { x: 0, y: 0 };
    let lastPos = { x: 0, y: 0 };

    const getCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      return { w: rect.width, h: rect.height };
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const { w, h } = getCanvasSize();
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const screenToWorld = (sx: number, sy: number) => {
      const { w, h } = getCanvasSize();
      return {
        x: (sx - w / 2 - panX) / zoom,
        y: (sy - h / 2 - panY) / zoom,
      };
    };

    const findHit = (sx: number, sy: number): number | null => {
      const world = screenToWorld(sx, sy);
      for (let i = localNodes.length - 1; i >= 0; i--) {
        const n = localNodes[i];
        const hitR = (n.isCenter ? 10 : 8) / zoom;
        if (Math.hypot(n.x - world.x, n.y - world.y) <= hitR) {
          return i;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      downPos = { x: sx, y: sy };
      lastPos = { x: sx, y: sy };

      const hit = findHit(sx, sy);
      if (hit !== null) {
        draggedIdx = hit;
      } else {
        isPanning = true;
      }
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;

      if (draggedIdx !== null) {
        const world = screenToWorld(sx, sy);
        localNodes[draggedIdx].x = world.x;
        localNodes[draggedIdx].y = world.y;
        localNodes[draggedIdx].vx = 0;
        localNodes[draggedIdx].vy = 0;
        canvas.style.cursor = 'grabbing';
      } else if (isPanning) {
        panX += sx - lastPos.x;
        panY += sy - lastPos.y;
        canvas.style.cursor = 'grabbing';
      } else {
        hoveredIdx = findHit(sx, sy);
        canvas.style.cursor = hoveredIdx !== null ? 'pointer' : 'grab';
      }
      lastPos = { x: sx, y: sy };
    };

    const onPointerUp = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      const moved = Math.hypot(sx - downPos.x, sy - downPos.y);

      if (draggedIdx !== null && moved < 5) {
        const clicked = localNodes[draggedIdx];
        if (!clicked.isCenter) {
          onSelectRef.current(clicked.id);
        }
      }

      draggedIdx = null;
      isPanning = false;
      canvas.style.cursor = findHit(sx, sy) !== null ? 'pointer' : 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.92 : 1.08;
      zoom = Math.min(2.5, Math.max(0.45, zoom * factor));
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    let raf = 0;
    const step = () => {
      raf = requestAnimationFrame(step);

      // Force simulation
      const n = localNodes.length;
      for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
          const dx = localNodes[j].x - localNodes[i].x;
          const dy = localNodes[j].y - localNodes[i].y;
          const distSq = dx * dx + dy * dy + 25;
          const dist = Math.sqrt(distSq);
          const force = 650 / distSq;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          if (draggedIdx !== i) {
            localNodes[i].vx -= fx;
            localNodes[i].vy -= fy;
          }
          if (draggedIdx !== j) {
            localNodes[j].vx += fx;
            localNodes[j].vy += fy;
          }
        }
      }

      for (const [si, ti] of localEdges) {
        const a = localNodes[si];
        const b = localNodes[ti];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.sqrt(dx * dx + dy * dy) + 0.1;
        const targetDist = 78;
        const force = (dist - targetDist) * 0.035;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        if (draggedIdx !== si) {
          a.vx += fx;
          a.vy += fy;
        }
        if (draggedIdx !== ti) {
          b.vx -= fx;
          b.vy -= fy;
        }
      }

      for (let i = 0; i < n; i++) {
        const node = localNodes[i];
        if (draggedIdx === i) continue;
        const pull = node.isCenter ? 0.06 : 0.008;
        node.vx -= node.x * pull;
        node.vy -= node.y * pull;
        node.x += node.vx;
        node.y += node.vy;
        node.vx *= 0.78;
        node.vy *= 0.78;
      }

      // Draw
      const { w, h } = getCanvasSize();
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2 + panX, h / 2 + panY);
      ctx.scale(zoom, zoom);

      // Edges
      for (const [si, ti] of localEdges) {
        const a = localNodes[si];
        const b = localNodes[ti];
        const highlighted = hoveredIdx === si || hoveredIdx === ti;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = highlighted ? 'rgba(147, 197, 253, 0.55)' : 'rgba(134, 140, 151, 0.25)';
        ctx.lineWidth = highlighted ? 1.3 / zoom : 1 / zoom;
        ctx.stroke();
      }

      // Nodes
      ctx.font = `${10 / zoom}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      localNodes.forEach((node, idx) => {
        const isHovered = hoveredIdx === idx;
        const r = node.isCenter ? 5.5 : isHovered ? 5 : 3.8;

        if (node.isCenter || isHovered) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 3.5, 0, Math.PI * 2);
          ctx.fillStyle = `${node.color}28`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
        ctx.fillStyle = node.color;
        ctx.fill();

        const label = node.label.length > 24 ? `${node.label.slice(0, 22)}…` : node.label;
        ctx.fillStyle = node.isCenter || isHovered ? 'rgba(232, 234, 238, 0.92)' : 'rgba(134, 140, 151, 0.78)';
        ctx.fillText(label, node.x, node.y + r + 4);
      });

      ctx.restore();
    };

    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [centerNodeId, nodes, links]);

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full touch-none select-none"
      aria-label="Local 2D note graph"
    />
  );
}
