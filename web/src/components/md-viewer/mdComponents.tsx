import { ExternalLink } from "lucide-react";
import type { Components } from "react-markdown";

// MdViewerPage 와 MDFileGenModal 이 공유하는 마크다운 요소 스타일 (라인넘버 div 제외)
export const baseMdComponents: Components = {
    // 헤딩 스타일 커스텀
    h1: ({ children }) => (
      <h1 className="text-xl md:text-2xl font-extrabold text-white border-b border-white/10 pb-2 mb-4 mt-2 tracking-tight">
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2 className="text-lg md:text-xl font-bold text-orange-400 border-b border-white/5 pb-1.5 mb-3 mt-6">
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3 className="text-base font-bold text-amber-300 mb-2 mt-4">{children}</h3>
    ),
    h4: ({ children }) => (
      <h4 className="text-sm font-bold text-gray-200 mb-1.5 mt-3">{children}</h4>
    ),
    // 단락
    p: ({ children }) => <p className="mb-3 text-gray-300 leading-relaxed">{children}</p>,
    // 블록 인용구
    blockquote: ({ children }) => (
      <blockquote className="border-l-4 border-orange-500/80 bg-orange-500/5 px-4 py-2 rounded-r-xl my-3 text-gray-300 italic">
        {children}
      </blockquote>
    ),
    // 링크
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-400 hover:text-blue-300 underline underline-offset-4 inline-flex items-center gap-0.5"
      >
        {children}
        <ExternalLink className="w-3 h-3 inline" />
      </a>
    ),
    // 표 스타일링
    table: ({ children }) => (
      <div className="overflow-x-auto my-4 rounded-xl border border-white/10 shadow-lg">
        <table className="w-full text-left text-xs border-collapse">{children}</table>
      </div>
    ),
    thead: ({ children }) => <thead className="bg-white/5 text-gray-200">{children}</thead>,
    th: ({ children }) => (
      <th className="p-3 border-b border-white/10 font-bold text-orange-400 uppercase tracking-wider">
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td className="p-3 border-b border-white/5 text-gray-300">{children}</td>
    ),
    // 코드 블록 & 인라인 코드
    code: ({ className, children, ...props }) => {
      const match = /language-(\w+)/.exec(className || "");
      const isInline = !match && !String(children).includes("\n");
      return isInline ? (
        <code className="bg-white/10 text-amber-300 px-1.5 py-0.5 rounded text-[11px] font-mono border border-white/10" {...props}>
          {children}
        </code>
      ) : (
        <div className="relative my-3 rounded-xl overflow-hidden border border-white/10 bg-[#0d1117] shadow-lg">
          {match && (
            <div className="px-3 py-1 bg-white/5 border-b border-white/5 text-[10px] font-mono text-gray-400 uppercase">
              {match[1]}
            </div>
          )}
          <pre className="p-3.5 overflow-x-auto font-mono text-xs text-gray-200 leading-relaxed">
            <code>{children}</code>
          </pre>
        </div>
      );
    },
    // 구분선
    hr: () => <hr className="border-white/10 my-6" />,
    // 목록
    ul: ({ children }) => <ul className="list-disc list-inside space-y-1 my-2 text-gray-300">{children}</ul>,
    ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 my-2 text-gray-300">{children}</ol>,
};
