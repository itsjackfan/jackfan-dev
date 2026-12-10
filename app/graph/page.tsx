'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Map } from 'lucide-react';
import { BackLink } from '@/components/ui/BackLink';
import { ManifoldGraph } from '@/components/graph/ManifoldGraph';
import {
  NoteReaderPanel,
  type ReaderGraphLink,
  type ReaderGraphNode,
} from '@/components/graph/NoteReaderPanel';

export default function GraphPage() {
  const [isVisible, setIsVisible] = useState(false);
  const [legendData, setLegendData] = useState<
    Array<{ tag: string; color: string }>
  >([]);
  const [graphData, setGraphData] = useState<{
    nodes: ReaderGraphNode[];
    links: ReaderGraphLink[];
  } | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [transitioned, setTransitioned] = useState(false);

  // Smooth surface-to-scene transition
  useEffect(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTransitioned(true);
      });
    });
  }, []);

  // Delay UI chrome until scene has settled
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const handleGraphData = useCallback(
    (data: { nodes: ReaderGraphNode[]; links: ReaderGraphLink[] }) => {
      setGraphData(data);
    },
    []
  );

  const handleSelectNode = useCallback((node: ReaderGraphNode) => {
    setSelectedNodeId(node.id);
  }, []);

  const selectedNode = useMemo(() => {
    if (!selectedNodeId || !graphData) return null;
    return graphData.nodes.find((n) => n.id === selectedNodeId) ?? null;
  }, [selectedNodeId, graphData]);

  return (
    <div className="relative h-screen w-full bg-surface">
      {/* Transition overlay — fades from the site surface to transparent */}
      <div
        className="pointer-events-none fixed inset-0 z-[100] bg-surface transition-opacity duration-[1200ms] ease-in-out"
        style={{ opacity: transitioned ? 0 : 1 }}
      />

      <ManifoldGraph
        selectedNodeId={selectedNodeId}
        onSelectNode={handleSelectNode}
        onGraphData={handleGraphData}
        onLegendData={setLegendData}
      />

      {/* Back to home */}
      <div
        className={`transition-opacity duration-500 ${
          isVisible ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <BackLink />
      </div>

      {/* Legend — bottom-left so it never collides with the right-side reader */}
      {legendData.length > 0 && (
        <div
          className={`fixed bottom-4 left-4 z-30 rounded-xl border border-line bg-surface-raised/80 p-4 backdrop-blur-md transition-all duration-500 sm:left-6 ${
            isVisible
              ? 'translate-y-0 opacity-100'
              : 'pointer-events-none translate-y-2 opacity-0'
          }`}
          style={{ maxWidth: '220px' }}
        >
          <div className="mb-3 flex items-center gap-2">
            <Map className="h-3.5 w-3.5 text-ink-muted" />
            <h3 className="text-label text-[10px]">Legend</h3>
          </div>
          <div className="space-y-2">
            {legendData.map((item) => (
              <div
                key={item.tag}
                className="flex items-center gap-3 text-[11px] font-light text-ink-body"
              >
                <div
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: item.color,
                    boxShadow: `0 0 6px ${item.color}60`,
                  }}
                />
                <span className="lowercase tracking-wide">{item.tag}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Side Reader Panel */}
      {selectedNode && graphData && (
        <NoteReaderPanel
          node={selectedNode}
          allNodes={graphData.nodes}
          allLinks={graphData.links}
          onClose={() => setSelectedNodeId(null)}
          onSelectNode={(id) => setSelectedNodeId(id)}
        />
      )}
    </div>
  );
}
