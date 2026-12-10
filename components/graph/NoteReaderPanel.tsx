'use client';

import { Fragment, useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { LocalGraph2D } from './LocalGraph2D';

export interface ReaderGraphNode {
  id: string;
  label: string;
  tags: string[];
  color: string;
  path: string;
}

export interface ReaderGraphLink {
  source: string;
  target: string;
}

interface NotePayload {
  title: string;
  tags: string[];
  content: string;
  path: string;
}

interface NoteReaderPanelProps {
  node: ReaderGraphNode;
  allNodes: ReaderGraphNode[];
  allLinks: ReaderGraphLink[];
  onClose: () => void;
  onSelectNode: (id: string) => void;
}

function resolveWikilink(target: string, allNodes: ReaderGraphNode[]): ReaderGraphNode | undefined {
  const clean = target.split('|')[0].split('#')[0].trim().toLowerCase();
  if (!clean) return undefined;
  return (
    allNodes.find((n) => n.path.toLowerCase() === clean) ||
    allNodes.find((n) => n.label.toLowerCase() === clean)
  );
}

function renderInline(
  text: string,
  allNodes: ReaderGraphNode[],
  onSelectNode: (id: string) => void
): ReactNode[] {
  const pattern = /(\[\[[^\]]+\]\]|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];

    if (token.startsWith('[[')) {
      const inner = token.slice(2, -2);
      const [rawTarget, alias] = inner.split('|');
      const display = (alias || rawTarget).trim();
      const targetNode = resolveWikilink(rawTarget, allNodes);

      if (targetNode) {
        parts.push(
          <button
            key={key++}
            type="button"
            onClick={() => onSelectNode(targetNode.id)}
            className="text-accent underline decoration-accent/40 underline-offset-2 transition-colors hover:text-accent-strong"
          >
            {display}
          </button>
        );
      } else {
        parts.push(
          <span key={key++} className="text-ink-muted">
            {display}
          </span>
        );
      }
    } else if (token.startsWith('[')) {
      const m = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        parts.push(
          <a
            key={key++}
            href={m[2]}
            target="_blank"
            rel="noreferrer"
            className="link text-ink"
          >
            {m[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith('**')) {
      parts.push(
        <strong key={key++} className="font-medium text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*')) {
      parts.push(
        <em key={key++} className="italic text-ink-body">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`')) {
      parts.push(
        <code
          key={key++}
          className="rounded bg-surface-raised px-1.5 py-0.5 font-mono text-xs text-ink"
        >
          {token.slice(1, -1)}
        </code>
      );
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function ObsidianMarkdown({
  content,
  allNodes,
  onSelectNode,
}: {
  content: string;
  allNodes: ReaderGraphNode[];
  onSelectNode: (id: string) => void;
}) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip standalone Obsidian block IDs like ^78101b
    if (/^\^[a-zA-Z0-9-]+$/.test(trimmed)) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={key++}
          className="my-4 overflow-x-auto rounded-lg border border-line bg-surface-raised p-3 font-mono text-xs leading-relaxed text-ink-body"
        >
          <code>{codeLines.join('\n')}</code>
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push(<hr key={key++} className="my-5 border-line" />);
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const cls =
        level === 1
          ? 'mt-6 mb-3 text-lg font-medium text-ink'
          : level === 2
            ? 'mt-5 mb-2.5 text-base font-medium text-ink'
            : 'mt-4 mb-2 text-sm font-medium text-ink';
      blocks.push(
        <h3 key={key++} className={cls}>
          {renderInline(text, allNodes, onSelectNode)}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push(
        <blockquote
          key={key++}
          className="my-4 border-l-2 border-ink-faint pl-4 text-sm leading-relaxed text-ink-muted"
        >
          {quoteLines.map((ql, idx) => (
            <Fragment key={idx}>
              {idx > 0 && <br />}
              {renderInline(ql, allNodes, onSelectNode)}
            </Fragment>
          ))}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: Array<{ indent: number; text: string }> = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)[-*]\s+(.*)$/);
        if (m) {
          items.push({ indent: Math.min(2, Math.floor(m[1].length / 2)), text: m[2] });
        }
        i++;
      }
      blocks.push(
        <ul key={key++} className="my-3 space-y-1.5 text-sm leading-relaxed text-ink-body">
          {items.map((item, idx) => (
            <li
              key={idx}
              className="flex gap-2"
              style={{ paddingLeft: `${item.indent * 14}px` }}
            >
              <span className="text-ink-faint">•</span>
              <span className="min-w-0 flex-1">
                {renderInline(item.text, allNodes, onSelectNode)}
              </span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol
          key={key++}
          className="my-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-ink-body"
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, allNodes, onSelectNode)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Blank line
    if (!trimmed) {
      i++;
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('```') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^(-{3,}|\*{3,}|_{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].replace(/\s+\^[a-zA-Z0-9-]+$/, ''));
      i++;
    }
    blocks.push(
      <p key={key++} className="my-3 text-sm leading-relaxed text-ink-body">
        {renderInline(paraLines.join(' '), allNodes, onSelectNode)}
      </p>
    );
  }

  return <div>{blocks}</div>;
}

export function NoteReaderPanel({
  node,
  allNodes,
  allLinks,
  onClose,
  onSelectNode,
}: NoteReaderPanelProps) {
  const [note, setNote] = useState<NotePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/graph-note?path=${encodeURIComponent(node.path)}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Could not load note from local vault');
        return (await res.json()) as NotePayload;
      })
      .then((payload) => {
        if (!cancelled) setNote(payload);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load note');
          setNote(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [node.path]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const displayTags = (note?.tags?.length ? note.tags : node.tags).map((t) =>
    t.toLowerCase()
  );

  return (
    <aside
      aria-label="Note reader"
      className="fixed bottom-6 right-4 top-6 z-40 flex w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-line bg-surface/95 shadow-2xl shadow-black/60 backdrop-blur-md sm:right-6 sm:w-[440px] lg:w-[480px]"
    >
      {/* Header */}
      <div className="shrink-0 border-b border-line px-6 py-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{
                backgroundColor: node.color,
                boxShadow: `0 0 8px ${node.color}80`,
              }}
            />
            <h2 className="truncate text-lg font-normal tracking-tight text-ink">
              {note?.title ?? node.label}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reader"
            className="shrink-0 rounded-md p-1 text-ink-muted transition-colors hover:bg-surface-raised hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {displayTags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {displayTags.map((tag) => (
              <span key={tag} className="tag lowercase">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Upper two-thirds: read-only note content */}
      <div className="min-h-0 flex-[2] overflow-y-auto px-6 py-4 scrollbar-hide">
        {loading ? (
          <p className="py-8 text-sm text-ink-muted">Loading note…</p>
        ) : error ? (
          <p className="py-8 text-sm text-ink-muted">{error}</p>
        ) : note && note.content.trim().length > 0 ? (
          <ObsidianMarkdown
            content={note.content}
            allNodes={allNodes}
            onSelectNode={onSelectNode}
          />
        ) : (
          <p className="py-8 text-sm italic text-ink-muted">This note is empty.</p>
        )}
      </div>

      {/* Bottom third: draggable 2D local graph */}
      <div className="relative h-1/3 min-h-[180px] shrink-0 border-t border-line bg-surface-raised/40">
        <LocalGraph2D
          centerNodeId={node.id}
          nodes={allNodes}
          links={allLinks}
          onSelectNode={onSelectNode}
        />
      </div>
    </aside>
  );
}
