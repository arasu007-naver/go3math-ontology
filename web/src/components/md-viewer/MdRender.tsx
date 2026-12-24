"use client";

import { memo, useMemo } from "react";
import { Loader2 } from "lucide-react";
import ReactMarkdown, { type Components } from "react-markdown";
import type { PluggableList } from "unified";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import { baseMdComponents } from "@/components/md-viewer/mdComponents";
import { normalizeMathForRender, type MdChunk } from "@/lib/mdViewer";

// md-viewer·md2cartoon 공용: 라인넘버가 붙은 Markdown+KaTeX 청크 렌더러

type HastNode = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
  position?: { start: { line: number }; end: { line: number } };
};

// root 의 최상위 element 를 원문 라인 범위가 담긴 div 로 감싼다 (position 없는 노드는 직전 블록에 붙인다)
function rehypeLineBlocks(options?: { offset?: number; lineMap?: number[] }) {
  const offset = options?.offset ?? 0;
  const lineMap = options?.lineMap;
  const mapLine = (line: number) => (lineMap ? (lineMap[line] ?? line) : line) + offset;
  return (tree: HastNode) => {
    const out: HastNode[] = [];
    let last: HastNode | null = null;
    for (const child of tree.children ?? []) {
      if (child.type !== "element") {
        out.push(child);
        continue;
      }
      if (!child.position) {
        if (last) {
          last.children!.push(child);
        } else {
          out.push(child);
        }
        continue;
      }
      last = {
        type: "element",
        tagName: "div",
        properties: {
          className: ["md-line-block"],
          dataLineStart: mapLine(child.position.start.line),
          dataLineEnd: mapLine(child.position.end.line),
        },
        children: [child],
      };
      out.push(last);
    }
    tree.children = out;
  };
}

function LineDiv(props: React.HTMLAttributes<HTMLDivElement>) {
  const { children, ...restProps } = props;
  const rest = restProps as Record<string, unknown>;
  delete rest.node;
  const startAttr = rest["data-line-start"];
  if (startAttr === undefined) return <div {...restProps}>{children}</div>;
  const start = Number(startAttr);
  const end = Number(rest["data-line-end"]);
  return (
    <div className="md-line-block flex gap-3 items-start" data-line-start={start} data-line-end={end}>
      <button
        type="button"
        data-testid="md-line-number"
        data-line-start={start}
        data-line-end={end}
        title={`${start}–${end}행`}
        className="shrink-0 w-10 text-right font-mono text-[10px] pt-1 select-none cursor-pointer transition-colors text-gray-500 hover:text-orange-400 data-[anchor=true]:text-emerald-300 data-[anchor=true]:bg-emerald-500/20 data-[anchor=true]:rounded"
      >
        {start}
      </button>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

const mdComponents: Components = {
  div: LineDiv,
  ...baseMdComponents,
};

const remarkPlugins: PluggableList = [remarkMath, remarkGfm];

export const MD_INITIAL_RENDER_LINES = 400;
export const MD_MOUNT_BATCH = 3;

export function initialMountCount(chunks: MdChunk[]): number {
  if (chunks.length === 0) return 0;
  for (let i = 0; i < chunks.length; i++) {
    if (chunks[i].endLine >= MD_INITIAL_RENDER_LINES) return i + 1;
  }
  return chunks.length;
}

const MdChunkView = memo(function MdChunkView({ text, startLine }: { text: string; startLine: number }) {
  const normalized = useMemo(() => normalizeMathForRender(text), [text]);
  const rehypePlugins = useMemo<PluggableList>(
    () => [rehypeKatex, [rehypeLineBlocks, { offset: startLine - 1, lineMap: normalized.lineMap }]],
    [startLine, normalized.lineMap],
  );
  const lineCount = text.split("\n").length;
  return (
    <div
      data-testid="md-chunk"
      data-chunk-start={startLine}
      data-chunk-end={startLine + lineCount - 1}
      style={{ contentVisibility: "auto", containIntrinsicSize: `auto ${lineCount * 24}px` }}
    >
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={mdComponents}>
        {normalized.text}
      </ReactMarkdown>
    </div>
  );
});

export const MdRenderedView = memo(function MdRenderedView({
  chunks,
  mountedCount,
  totalLines,
}: {
  chunks: MdChunk[];
  mountedCount: number;
  totalLines: number;
}) {
  const mountedLines = mountedCount > 0 ? chunks[mountedCount - 1].endLine : 0;
  return (
    <>
      {chunks.slice(0, mountedCount).map((c, i) => (
        <MdChunkView key={i} text={c.text} startLine={c.startLine} />
      ))}
      {mountedCount < chunks.length && (
        <div data-testid="md-render-progress" className="flex items-center gap-2 text-xs text-gray-400 py-3">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          렌더링 중… {mountedLines}/{totalLines}행
        </div>
      )}
    </>
  );
});
