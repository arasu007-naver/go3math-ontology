(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/web/src/app/md-viewer/page.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MdViewerPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$styled$2d$jsx$2f$style$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/styled-jsx/style.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$AppHeader$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/components/AppHeader.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/folder-open.mjs [app-client] (ecmascript) <export default as FolderOpen>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/download.mjs [app-client] (ecmascript) <export default as Download>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/copy.mjs [app-client] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/trash.mjs [app-client] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$code$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileCode$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/file-code.mjs [app-client] (ecmascript) <export default as FileCode>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/file-text.mjs [app-client] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/sparkles.mjs [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/check.mjs [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/circle-alert.mjs [app-client] (ecmascript) <export default as AlertCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/loader-circle.mjs [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs [app-client] (ecmascript) <export default as ChevronLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs [app-client] (ecmascript) <export default as ChevronRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__HelpCircle$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/circle-question-mark.mjs [app-client] (ecmascript) <export default as HelpCircle>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/image.mjs [app-client] (ecmascript) <export default as Image>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$react$2d$markdown$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Markdown__as__default$3e$__ = __turbopack_context__.i("[project]/web/node_modules/react-markdown/lib/index.js [app-client] (ecmascript) <export Markdown as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$math$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/remark-math/lib/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$gfm$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/remark-gfm/lib/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$rehype$2d$katex$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/rehype-katex/lib/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$TocBuilder$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/components/md-viewer/TocBuilder.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$MDFileGenModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/components/md-viewer/MDFileGenModal.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$ImageSourceModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/components/md-viewer/ImageSourceModal.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$mdComponents$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/components/md-viewer/mdComponents.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/comicPrompts.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$toc$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/toc.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdViewer$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/mdViewer.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
;
// root 의 최상위 element 를 원문 라인 범위가 담긴 div 로 감싼다 (position 없는 노드는 직전 블록에 붙인다)
function rehypeLineBlocks(options) {
    const offset = options?.offset ?? 0;
    return (tree)=>{
        const out = [];
        let last = null;
        for (const child of tree.children ?? []){
            if (child.type !== "element") {
                out.push(child);
                continue;
            }
            if (!child.position) {
                if (last) {
                    last.children.push(child);
                } else {
                    out.push(child);
                }
                continue;
            }
            last = {
                type: "element",
                tagName: "div",
                properties: {
                    className: [
                        "md-line-block"
                    ],
                    dataLineStart: child.position.start.line + offset,
                    dataLineEnd: child.position.end.line + offset
                },
                children: [
                    child
                ]
            };
            out.push(last);
        }
        tree.children = out;
    };
}
function LineDiv(props) {
    const { children, ...restProps } = props;
    const rest = restProps;
    delete rest.node;
    const startAttr = rest["data-line-start"];
    if (startAttr === undefined) return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        ...restProps,
        children: children
    }, void 0, false, {
        fileName: "[project]/web/src/app/md-viewer/page.tsx",
        lineNumber: 83,
        columnNumber: 39
    }, this);
    const start = Number(startAttr);
    const end = Number(rest["data-line-end"]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "md-line-block flex gap-3 items-start",
        "data-line-start": start,
        "data-line-end": end,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                "data-testid": "md-line-number",
                "data-line-start": start,
                "data-line-end": end,
                title: `${start}–${end}행`,
                className: "shrink-0 w-10 text-right font-mono text-[10px] pt-1 select-none cursor-pointer transition-colors text-gray-500 hover:text-orange-400 data-[anchor=true]:text-emerald-300 data-[anchor=true]:bg-emerald-500/20 data-[anchor=true]:rounded",
                children: start
            }, void 0, false, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 88,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 min-w-0",
                children: children
            }, void 0, false, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 98,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/web/src/app/md-viewer/page.tsx",
        lineNumber: 87,
        columnNumber: 5
    }, this);
}
_c = LineDiv;
const mdComponents = {
    div: LineDiv,
    ...__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$mdComponents$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["baseMdComponents"]
};
const remarkPlugins = [
    __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$math$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$gfm$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
];
const MD_INITIAL_RENDER_LINES = 400;
const MD_MOUNT_BATCH = 3;
function initialMountCount(chunks) {
    if (chunks.length === 0) return 0;
    for(let i = 0; i < chunks.length; i++){
        if (chunks[i].endLine >= MD_INITIAL_RENDER_LINES) return i + 1;
    }
    return chunks.length;
}
const MdChunkView = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["memo"])(_s(function MdChunkView({ text, startLine }) {
    _s();
    const rehypePlugins = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "MdChunkView.MdChunkView.useMemo[rehypePlugins]": ()=>[
                __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$rehype$2d$katex$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
                [
                    rehypeLineBlocks,
                    {
                        offset: startLine - 1
                    }
                ]
            ]
    }["MdChunkView.MdChunkView.useMemo[rehypePlugins]"], [
        startLine
    ]);
    const lineCount = text.split("\n").length;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-testid": "md-chunk",
        "data-chunk-start": startLine,
        "data-chunk-end": startLine + lineCount - 1,
        style: {
            contentVisibility: "auto",
            containIntrinsicSize: `auto ${lineCount * 24}px`
        },
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$react$2d$markdown$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Markdown__as__default$3e$__["default"], {
            remarkPlugins: remarkPlugins,
            rehypePlugins: rehypePlugins,
            components: mdComponents,
            children: text
        }, void 0, false, {
            fileName: "[project]/web/src/app/md-viewer/page.tsx",
            lineNumber: 134,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/web/src/app/md-viewer/page.tsx",
        lineNumber: 128,
        columnNumber: 5
    }, this);
}, "IDtw6HIEUca/t7pmvVKiFMxjCZI="));
_c1 = MdChunkView;
const MdRenderedView = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["memo"])(function MdRenderedView({ chunks, mountedCount, totalLines }) {
    const mountedLines = mountedCount > 0 ? chunks[mountedCount - 1].endLine : 0;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            chunks.slice(0, mountedCount).map((c, i)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MdChunkView, {
                    text: c.text,
                    startLine: c.startLine
                }, i, false, {
                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                    lineNumber: 154,
                    columnNumber: 9
                }, this)),
            mountedCount < chunks.length && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                "data-testid": "md-render-progress",
                className: "flex items-center gap-2 text-xs text-gray-400 py-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                        className: "w-3.5 h-3.5 animate-spin"
                    }, void 0, false, {
                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                        lineNumber: 158,
                        columnNumber: 11
                    }, this),
                    "렌더링 중… ",
                    mountedLines,
                    "/",
                    totalLines,
                    "행"
                ]
            }, void 0, true, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 157,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/web/src/app/md-viewer/page.tsx",
        lineNumber: 152,
        columnNumber: 5
    }, this);
});
_c2 = MdRenderedView;
const DOC_PAGE_SIZE = 10;
const EMPTY_TOC = {
    bookTitle: "",
    chapters: []
};
// 라인 TOC 가 아직 없으면 페이지 TOC 의 단원 구조를 가져와 라인만 비운 채 시작한다
function seedLineToc(pageToc, bookTitle, mdKey) {
    return {
        bookTitle,
        mdKey,
        chapters: (pageToc?.chapters ?? []).map((ch)=>({
                chapterId: ch.chapterId ?? "",
                chapterTitle: ch.chapterTitle ?? "",
                startLine: 0,
                endLine: 0,
                sections: (ch.sections ?? []).map((sec)=>({
                        sectionId: sec.sectionId ?? "",
                        sectionTitle: sec.sectionTitle ?? "",
                        startLine: 0,
                        endLine: 0,
                        items: (sec.items ?? []).map((it)=>({
                                name: it.name ?? "",
                                startLine: 0,
                                endLine: 0
                            }))
                    }))
            }))
    };
}
// 로컬 파일/URL/샘플: 파일 stem 제목의 대단원 하나(1 ~ 총 줄 수)로 시작
function localLineToc(fileName, content) {
    const stem = fileName.replace(/\.[^.]+$/, "") || fileName;
    return {
        bookTitle: stem,
        mdKey: undefined,
        chapters: [
            {
                chapterId: "1",
                chapterTitle: stem,
                startLine: 1,
                endLine: content ? content.split("\n").length : 0,
                sections: []
            }
        ]
    };
}
const SAMPLE_MD_MATH = `# 고등수학 & LaTeX 수식 뷰어 샘플

이 페이지는 **Markdown** 문서와 **LaTeX 수식**을 실시간으로 렌더링하는 뷰어입니다.

---

## 1. 기본 대수 및 이차방정식
근의 공식(Quadratic Formula)은 다음과 같습니다:
$$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$$

인라인 수식 예시: 판별식 $D = b^2 - 4ac > 0$ 이면 서로 다른 두 실근을 갖습니다.

---

## 2. 미적분학 (Calculus)
함수 $f(x)$에 대한 정적분과 미적분학의 기본정리:
$$\\int_{a}^{b} f(x) \\, dx = F(b) - F(a) = \\left[ F(x) \\right]_{a}^{b}$$

극한과 도함수의 정의:
$$f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}$$

다변수 함수의 편미분 및 가우스 적분:
$$\\int_{-\\infty}^{\\infty} e^{-x^2} \\, dx = \\sqrt{\\pi}$$

---

## 3. 행렬과 선형대수학 (Linear Algebra)
$2 \\times 2$ 행렬의 역행렬:
$$A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}, \\quad A^{-1} = \\frac{1}{ad - bc} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$$

고유값 방정식:
$$\\det(A - \\lambda I) = 0$$

---

## 4. 시그마 수열과 무한급수
$$\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}, \\quad \\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$$

오일러 공식 (Euler's Identity):
$$e^{i\\pi} + 1 = 0$$

---

## 5. 표(Table) 및 체크리스트 예시

| 수식 종류 | LaTeX 표현 | 설명 |
| :--- | :--- | :--- |
| 분수 | \`\\frac{a}{b}\` | 분자와 분모 표현 |
| 제곱근 | \`\\sqrt[n]{x}\` | n제곱근 표현 |
| 적분 | \`\\int_{a}^{b} f(x) dx\` | 정적분 기호 |
| 시그마 | \`\\sum_{i=1}^{n} x_i\` | 수열의 합 기호 |

- [x] '파일 선택'으로 로컬 .md 파일 불러오기
- [x] 'Load'로 원격 URL .md 파일 다운로드
- [x] 24줄 편집기에서 실시간 수정 및 동기화
- [x] LaTeX inline ($...$) 및 block ($$...$$) 수식 렌더링
`;
function MdViewerPage() {
    _s1();
    const [mdContent, setMdContent] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(SAMPLE_MD_MATH);
    const [urlInput, setUrlInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [isLoading, setIsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [loadedFileName, setLoadedFileName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("sample-math.md");
    const [copied, setCopied] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isImageModalOpen, setIsImageModalOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [toast, setToast] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [entries, setEntries] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [docsLoading, setDocsLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [currentPage, setCurrentPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(1);
    const [totalPages, setTotalPages] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [totalItems, setTotalItems] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [chipLoadingId, setChipLoadingId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [selectedEntry, setSelectedEntry] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [docKind, setDocKind] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("main");
    const [kindLoading, setKindLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [activeMdKey, setActiveMdKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [lineToc, setLineToc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(EMPTY_TOC);
    const [savingLineToc, setSavingLineToc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [pickTarget, setPickTarget] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [jumpLine, setJumpLine] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const searchCursorRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const [rangeMode, setRangeMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [mdGen, setMdGen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [anchorState, setAnchorState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [docVersion, setDocVersion] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const docView = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "MdViewerPage.useMemo[docView]": ()=>({
                text: mdContent,
                version: docVersion
            })
    }["MdViewerPage.useMemo[docView]"], [
        mdContent,
        docVersion
    ]);
    const deferredDoc = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeferredValue"])(docView);
    const viewerText = deferredDoc.text;
    const viewerVersion = deferredDoc.version;
    const chunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "MdViewerPage.useMemo[chunks]": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdViewer$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["splitMdChunks"])(viewerText)
    }["MdViewerPage.useMemo[chunks]"], [
        viewerText
    ]);
    const totalLines = chunks.length ? chunks[chunks.length - 1].endLine : 0;
    const [mountState, setMountState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        version: -1,
        count: 0
    });
    if (mountState.version !== viewerVersion) {
        setMountState({
            version: viewerVersion,
            count: initialMountCount(chunks)
        });
    }
    const mountedCount = mountState.version === viewerVersion ? Math.min(mountState.count, chunks.length) : 0;
    const anchor = anchorState && anchorState.content === viewerText ? anchorState : null;
    const viewerRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    // 나머지 청크를 idle 시간에 이어서 마운트
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MdViewerPage.useEffect": ()=>{
            if (mountedCount >= chunks.length) return;
            const step = {
                "MdViewerPage.useEffect.step": ()=>setMountState({
                        "MdViewerPage.useEffect.step": (st)=>({
                                ...st,
                                count: Math.min(st.count + MD_MOUNT_BATCH, chunks.length)
                            })
                    }["MdViewerPage.useEffect.step"])
            }["MdViewerPage.useEffect.step"];
            if (typeof window.requestIdleCallback === "function") {
                const id = window.requestIdleCallback(step, {
                    timeout: 200
                });
                return ({
                    "MdViewerPage.useEffect": ()=>window.cancelIdleCallback(id)
                })["MdViewerPage.useEffect"];
            }
            const id = setTimeout(step, 16);
            return ({
                "MdViewerPage.useEffect": ()=>clearTimeout(id)
            })["MdViewerPage.useEffect"];
        }
    }["MdViewerPage.useEffect"], [
        mountedCount,
        chunks.length
    ]);
    // anchor 강조: 마크다운 트리를 다시 렌더링하지 않고 DOM 속성으로 표시
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MdViewerPage.useEffect": ()=>{
            const root = viewerRef.current;
            if (!root) return;
            root.querySelectorAll('[data-testid="md-line-number"][data-anchor]').forEach({
                "MdViewerPage.useEffect": (el)=>el.removeAttribute("data-anchor")
            }["MdViewerPage.useEffect"]);
            if (!anchor) return;
            root.querySelectorAll(`[data-testid="md-line-number"][data-line-start="${anchor.start}"][data-line-end="${anchor.end}"]`).forEach({
                "MdViewerPage.useEffect": (el)=>el.setAttribute("data-anchor", "true")
            }["MdViewerPage.useEffect"]);
        }
    }["MdViewerPage.useEffect"], [
        anchor,
        mountedCount
    ]);
    const replaceDoc = (content)=>{
        setMdContent(content);
        setDocVersion((v)=>v + 1);
    };
    const fileInputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const textareaRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const showToast = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "MdViewerPage.useCallback[showToast]": (message, type = "info")=>{
            setToast({
                message,
                type
            });
            setTimeout({
                "MdViewerPage.useCallback[showToast]": ()=>{
                    setToast({
                        "MdViewerPage.useCallback[showToast]": (prev)=>prev?.message === message ? null : prev
                    }["MdViewerPage.useCallback[showToast]"]);
                }
            }["MdViewerPage.useCallback[showToast]"], 3500);
        }
    }["MdViewerPage.useCallback[showToast]"], []);
    // 문서 목록(kind='main') 페이지 조회
    const loadDocPage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "MdViewerPage.useCallback[loadDocPage]": async (page)=>{
            setDocsLoading(true);
            try {
                const res = await fetch(`/api/docs?page=${page}&page_size=${DOC_PAGE_SIZE}`);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                setEntries(data.entries ?? []);
                setCurrentPage(data.page ?? page);
                setTotalItems(data.total ?? 0);
                setTotalPages(data.total_pages ?? 0);
            } catch  {
                showToast("문서 목록을 가져오는데 실패했습니다.", "error");
            } finally{
                setDocsLoading(false);
            }
        }
    }["MdViewerPage.useCallback[loadDocPage]"], [
        showToast
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MdViewerPage.useEffect": ()=>{
            // 마운트 직후 첫 페이지: 동기 setState 를 피하려고 한 틱 미룬다
            const t = setTimeout({
                "MdViewerPage.useEffect.t": ()=>void loadDocPage(1)
            }["MdViewerPage.useEffect.t"], 0);
            return ({
                "MdViewerPage.useEffect": ()=>clearTimeout(t)
            })["MdViewerPage.useEffect"];
        }
    }["MdViewerPage.useEffect"], [
        loadDocPage
    ]);
    // 문서 목록이 아닌 경로(파일/URL/샘플/초기화)로 문서를 바꾸면 선택을 푼다
    const clearSelection = ()=>{
        setSelectedEntry(null);
        setActiveMdKey(null);
        setDocKind("main");
    };
    const loadLocalToc = (fileName, content)=>{
        setLineToc(localLineToc(fileName, content));
        setPickTarget(null);
        setAnchorState(null);
    };
    const fetchMdText = async (mdKey)=>{
        const res = await fetch(`/api/md-viewer/file?key=${encodeURIComponent(mdKey)}`);
        if (!res.ok) {
            const errJson = await res.json().catch(()=>({}));
            throw new Error(errJson.error || `HTTP ${res.status}`);
        }
        return res.text();
    };
    // 라인 TOC: 저장본 → 없으면 페이지 TOC 구조로 시작
    const loadLineTocFor = async (entry, mdKey, stem, knownPageToc)=>{
        let toc = null;
        try {
            const tr = await fetch(`/api/md-viewer/toc?key=${encodeURIComponent(mdKey)}`);
            if (tr.ok) toc = (await tr.json()).toc;
        } catch  {
            toc = null;
        }
        if (!toc) {
            let pageToc = knownPageToc ?? null;
            if (!pageToc) {
                try {
                    const pr = await fetch(`/api/docs?id=${encodeURIComponent(entry.id)}`);
                    if (pr.ok) pageToc = await pr.json();
                } catch  {
                    pageToc = null;
                }
            }
            toc = seedLineToc(pageToc, stem, mdKey);
        }
        setLineToc(toc);
    };
    // 본문(main) / 해설(commentary) MD 를 불러온다. 성공하면 true
    const loadEntryDoc = async (entry, kind)=>{
        const mainStem = entry.main_stem || entry.name;
        let stem = mainStem;
        let pageToc = null;
        if (kind === "commentary") {
            const pr = await fetch(`/api/docs?id=${encodeURIComponent(entry.id)}`);
            if (!pr.ok) throw new Error(`HTTP ${pr.status}`);
            pageToc = await pr.json();
            stem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$toc$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["stripExt"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$toc$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["commentaryList"])(pageToc)[0] || "");
            if (!stem) {
                showToast(`해설 문서가 없습니다. (${mainStem})`, "error");
                return false;
            }
        }
        const label = kind === "commentary" ? "해설 " : "";
        const logRes = await fetch(`/api/dictionary/mathpix?bookStem=${encodeURIComponent(stem)}`);
        if (!logRes.ok) throw new Error(`HTTP ${logRes.status}`);
        const { log } = await logRes.json();
        if (!log || log.status !== "saved" || !log.md_key) {
            showToast(`저장된 ${label}MD 가 없습니다. (${stem})`, "error");
            return false;
        }
        const mdKey = log.md_key;
        const content = await fetchMdText(mdKey);
        const fileName = mdKey.split("/").pop() || mdKey;
        replaceDoc(content);
        setLoadedFileName(fileName);
        setSelectedEntry(entry);
        setActiveMdKey(mdKey);
        setDocKind(kind);
        setPickTarget(null);
        setAnchorState(null);
        if (kind === "commentary") setRangeMode(false);
        showToast(kind === "commentary" ? `'${fileName}' 해설 문서 로드 완료! (${content.length.toLocaleString()} 자)` : `'${fileName}' 저장소에서 로드 완료! (${content.length.toLocaleString()} 자)`, "success");
        await loadLineTocFor(entry, mdKey, stem, pageToc);
        return true;
    };
    const handleSelectEntry = async (entry)=>{
        if (selectedEntry?.id === entry.id) {
            clearSelection();
            return;
        }
        setChipLoadingId(entry.id);
        try {
            await loadEntryDoc(entry, "main");
        } catch (err) {
            const msg = err instanceof Error ? err.message : "파일 조회 실패";
            showToast(`저장소 로드 오류: ${msg}`, "error");
        } finally{
            setChipLoadingId(null);
        }
    };
    const handleSelectKind = async (kind)=>{
        if (!selectedEntry || kind === docKind || chipLoadingId || kindLoading) return;
        setKindLoading(kind);
        try {
            await loadEntryDoc(selectedEntry, kind);
        } catch (err) {
            const msg = err instanceof Error ? err.message : "파일 조회 실패";
            showToast(kind === "commentary" ? `해설 문서 로드 오류: ${msg}` : `저장소 로드 오류: ${msg}`, "error");
        } finally{
            setKindLoading(null);
        }
    };
    const saveLineToc = async ()=>{
        if (!activeMdKey) return;
        setSavingLineToc(true);
        try {
            const res = await fetch("/api/md-viewer/toc", {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    key: activeMdKey,
                    toc: lineToc
                })
            });
            const data = await res.json().catch(()=>({}));
            if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
            showToast(`라인 TOC 저장 완료: ${data.tocKey}`, "success");
        } catch (err) {
            showToast(`라인 TOC 저장 실패: ${err instanceof Error ? err.message : String(err)}`, "error");
        } finally{
            setSavingLineToc(false);
        }
    };
    const handlePickTarget = (target)=>{
        setPickTarget(target);
        if (target) {
            setRangeMode(false);
            setAnchorState(null);
        }
    };
    const patchTargetLines = (target, startLine, endLine)=>setLineToc((t)=>({
                ...t,
                chapters: t.chapters.map((ch, ci)=>{
                    if (ci !== target.ci) return ch;
                    if (target.si === undefined) return {
                        ...ch,
                        startLine,
                        endLine
                    };
                    return {
                        ...ch,
                        sections: ch.sections.map((sec, si)=>si === target.si ? {
                                ...sec,
                                startLine,
                                endLine
                            } : sec)
                    };
                })
            }));
    // 그 라인을 담은 블록(없으면 뒤 첫 블록)을 가운데로 스크롤. 아직 마운트되지 않은 청크는 먼저 마운트
    const scrollToLine = (line)=>{
        if (chunks.length === 0) return;
        let idx = chunks.findIndex((c)=>c.startLine <= line && line <= c.endLine);
        if (idx < 0) idx = chunks.findIndex((c)=>c.startLine >= line);
        if (idx < 0) idx = chunks.length - 1;
        if (idx >= mountedCount) setMountState((st)=>({
                ...st,
                count: Math.max(st.count, idx + 1)
            }));
        setJumpLine({
            line,
            content: viewerText
        });
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "MdViewerPage.useEffect": ()=>{
            if (!jumpLine || jumpLine.content !== viewerText) return;
            const root = viewerRef.current;
            if (!root) return;
            const blocks = Array.from(root.querySelectorAll(".md-line-block[data-line-start]"));
            const at = {
                "MdViewerPage.useEffect.at": (b)=>[
                        Number(b.dataset.lineStart),
                        Number(b.dataset.lineEnd)
                    ]
            }["MdViewerPage.useEffect.at"];
            let el = blocks.find({
                "MdViewerPage.useEffect.el": (b)=>at(b)[0] <= jumpLine.line && jumpLine.line <= at(b)[1]
            }["MdViewerPage.useEffect.el"]);
            if (!el) el = blocks.find({
                "MdViewerPage.useEffect": (b)=>at(b)[0] >= jumpLine.line
            }["MdViewerPage.useEffect"]);
            // 해당 청크가 아직 마운트 전이면 다음 마운트 후 다시 시도
            if (!el) return;
            setJumpLine(null);
            el.scrollIntoView({
                block: "center"
            });
        }
    }["MdViewerPage.useEffect"], [
        jumpLine,
        viewerText,
        mountedCount
    ]);
    // 대단원 번호 라벨 클릭: 편집기 내용에서 제목이 든 줄을 찾아 스크롤 (같은 제목이면 다음 일치로)
    const searchTitle = (title)=>{
        const needle = title.normalize("NFC").toLowerCase();
        if (!needle) return;
        const lines = mdContent.split("\n").map((l)=>l.normalize("NFC").toLowerCase());
        const prev = searchCursorRef.current;
        const from = prev && prev.title === title ? prev.line : 0;
        let found = -1;
        for(let i = from; i < lines.length; i++)if (lines[i].includes(needle)) {
            found = i;
            break;
        }
        if (found < 0 && from > 0) {
            for(let i = 0; i < from; i++)if (lines[i].includes(needle)) {
                found = i;
                break;
            }
        }
        if (found < 0) {
            searchCursorRef.current = null;
            showToast(`'${title}' 를 찾을 수 없습니다.`, "error");
            return;
        }
        searchCursorRef.current = {
            title,
            line: found + 1
        };
        scrollToLine(found + 1);
    };
    // 뷰어 라인넘버 클릭: 범위 선택 모드면 복사, 아니면 편집기 커서 이동
    const handleLineClick = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "MdViewerPage.useCallback[handleLineClick]": (start, end)=>{
            if (pickTarget) {
                if (!anchor) {
                    setAnchorState({
                        start,
                        end,
                        content: viewerText
                    });
                    patchTargetLines(pickTarget, start, end);
                    return;
                }
                const from = Math.min(anchor.start, start);
                const to = Math.max(anchor.end, end);
                patchTargetLines(pickTarget, from, to);
                setAnchorState(null);
                setPickTarget(null);
                showToast(`라인 지정: L${from} ~ L${to}`, "success");
                return;
            }
            if (rangeMode) {
                if (!anchor) {
                    setAnchorState({
                        start,
                        end,
                        content: viewerText
                    });
                    showToast(`시작 ${start}행 선택 — 끝 라인을 클릭하세요`, "info");
                    return;
                }
                const l1 = Math.min(anchor.start, start);
                const l2 = Math.max(anchor.end, end);
                setAnchorState(null);
                setMdGen({
                    markdown: (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdViewer$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sliceLines"])(viewerText, l1, l2),
                    from: l1,
                    to: l2
                });
                return;
            }
            const ta = textareaRef.current;
            if (!ta) return;
            const o = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdViewer$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["lineStartOffset"])(viewerText, start);
            ta.focus();
            ta.setSelectionRange(o, o);
            const lh = parseFloat(getComputedStyle(ta).lineHeight) || 20;
            ta.scrollTop = Math.max(0, (start - 1) * lh - ta.clientHeight / 3);
        }
    }["MdViewerPage.useCallback[handleLineClick]"], [
        pickTarget,
        rangeMode,
        anchor,
        viewerText,
        showToast
    ]);
    const handleViewerClick = (e)=>{
        const btn = e.target.closest('[data-testid="md-line-number"]');
        if (!btn) return;
        handleLineClick(Number(btn.dataset.lineStart), Number(btn.dataset.lineEnd));
    };
    // 1. 파일 선택 핸들러
    const handleFileChange = (e)=>{
        const file = e.target.files?.[0];
        if (!file) return;
        const fileName = file.name;
        const reader = new FileReader();
        reader.onload = (event)=>{
            const content = event.target?.result;
            if (typeof content === "string") {
                replaceDoc(content);
                setLoadedFileName(fileName);
                clearSelection();
                loadLocalToc(fileName, content);
                showToast(`'${fileName}' 파일을 불러왔습니다. (${content.length.toLocaleString()} 자)`, "success");
            }
        };
        reader.onerror = ()=>{
            showToast("파일을 읽는 중 오류가 발생했습니다.", "error");
        };
        reader.readAsText(file);
        // 동일 파일 재선택 가능하도록 초기화
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };
    const triggerFileSelect = ()=>{
        fileInputRef.current?.click();
    };
    // 2. URL Load 핸들러
    const handleLoadUrl = async ()=>{
        const trimmed = urlInput.trim();
        if (!trimmed) {
            showToast("MD 파일 주소(URL)를 입력해주세요.", "error");
            return;
        }
        setIsLoading(true);
        try {
            let content = "";
            let sourceName = "";
            try {
                const parsedUrl = new URL(trimmed);
                sourceName = parsedUrl.pathname.split("/").pop() || "downloaded.md";
            } catch  {
                sourceName = "downloaded.md";
            }
            // 1단계: 직접 fetch 시도
            let success = false;
            try {
                const directResp = await fetch(trimmed, {
                    method: "GET"
                });
                if (directResp.ok) {
                    content = await directResp.text();
                    success = true;
                }
            } catch  {
                // CORS 또는 직접 호출 차단 시 프록시 fallback
                success = false;
            }
            // 2단계: 프록시 API fallback (/api/proxy-md?url=...)
            if (!success) {
                const proxyResp = await fetch(`/api/proxy-md?url=${encodeURIComponent(trimmed)}`);
                if (!proxyResp.ok) {
                    const errJson = await proxyResp.json().catch(()=>({}));
                    throw new Error(errJson.error || `HTTP ${proxyResp.status} 다운로드 실패`);
                }
                content = await proxyResp.text();
            }
            replaceDoc(content);
            setLoadedFileName(sourceName);
            clearSelection();
            loadLocalToc(sourceName, content);
            showToast(`'${sourceName}' URL로부터 로드 완료! (${content.length.toLocaleString()} 자)`, "success");
        } catch (err) {
            const errMsg = err instanceof Error ? err.message : "파일 다운로드 실패";
            showToast(`다운로드 오류: ${errMsg}`, "error");
        } finally{
            setIsLoading(false);
        }
    };
    // 클립보드 복사
    const handleCopy = async ()=>{
        try {
            await navigator.clipboard.writeText(mdContent);
            setCopied(true);
            showToast("Markdown 내용이 클립보드에 복사되었습니다.", "success");
            setTimeout(()=>setCopied(false), 2000);
        } catch  {
            showToast("클립보드 복사 실패", "error");
        }
    };
    // 로컬 파일 다운로드
    const handleDownload = ()=>{
        const blob = new Blob([
            mdContent
        ], {
            type: "text/markdown;charset=utf-8"
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = loadedFileName || "document.md";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`'${a.download}' 파일로 다운로드되었습니다.`, "success");
    };
    // 내용 초기화
    const handleClear = ()=>{
        if (window.confirm("편집기 내용을 모두 비우시겠습니까?")) {
            replaceDoc("");
            setLoadedFileName("");
            clearSelection();
            loadLocalToc("", "");
            showToast("내용이 초기화되었습니다.", "info");
        }
    };
    // 샘플 수식 로드
    const handleLoadSample = ()=>{
        replaceDoc(SAMPLE_MD_MATH);
        setLoadedFileName("sample-math.md");
        clearSelection();
        loadLocalToc("sample-math.md", SAMPLE_MD_MATH);
        showToast("샘플 수식 Markdown을 불러왔습니다.", "success");
    };
    // 수식 템플릿 삽입 도우미
    const insertSnippet = (snippet)=>{
        const textarea = textareaRef.current;
        if (!textarea) {
            setMdContent((prev)=>prev + "\n" + snippet);
            return;
        }
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const current = mdContent;
        const next = current.substring(0, start) + snippet + current.substring(end);
        setMdContent(next);
        setTimeout(()=>{
            textarea.focus();
            textarea.setSelectionRange(start + snippet.length, start + snippet.length);
        }, 0);
    };
    // 통계 계산 (줄 수, 단어 수, 글자 수)
    const stats = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "MdViewerPage.useMemo[stats]": ()=>{
            const lines = viewerText ? viewerText.split("\n").length : 0;
            const chars = viewerText.length;
            const mathBlocks = (viewerText.match(/\$\$[\s\S]*?\$\$/g) || []).length;
            const inlineMath = (viewerText.match(/(?<!\$)\$(?!\$)[\s\S]*?(?<!\$)\$(?!\$)/g) || []).length;
            return {
                lines,
                chars,
                mathBlocks,
                inlineMath
            };
        }
    }["MdViewerPage.useMemo[stats]"], [
        viewerText
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "jsx-59cfd8518a5d3838" + " " + "flex flex-col h-screen bg-[#0b0f19] text-[#f3f4f6] font-sans antialiased overflow-hidden",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$AppHeader$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                subtitle: "Markdown & LaTeX 수식 뷰어"
            }, void 0, false, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 794,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$ImageSourceModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                isOpen: isImageModalOpen,
                onClose: ()=>setIsImageModalOpen(false),
                onNotify: showToast
            }, void 0, false, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 797,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$MDFileGenModal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                isOpen: !!mdGen,
                markdown: mdGen?.markdown ?? "",
                defaultFileName: (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["defaultMdFileName"])(loadedFileName, mdGen?.from ?? 0, mdGen?.to ?? 0),
                rangeLabel: `L${mdGen?.from ?? 0} ~ L${mdGen?.to ?? 0}`,
                onClose: ()=>setMdGen(null),
                onDone: ({ fileName, kind, copied })=>copied ? showToast(`'${fileName}' 다운로드, '${__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["COMIC_KIND_LABELS"][kind]}' 콘티 프롬프트를 클립보드에 복사했습니다.`, "success") : showToast(`'${fileName}' 다운로드 완료, 프롬프트 클립보드 복사 실패`, "error")
            }, void 0, false, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 798,
                columnNumber: 7
            }, this),
            toast && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "jsx-59cfd8518a5d3838" + " " + "fixed top-16 right-6 z-50 animate-in fade-in slide-in-from-top-3 duration-200",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "jsx-59cfd8518a5d3838" + " " + `flex items-center gap-2.5 px-4 py-2.5 rounded-xl shadow-2xl border text-xs font-medium backdrop-blur-md ${toast.type === "success" ? "bg-emerald-950/80 border-emerald-500/40 text-emerald-200" : toast.type === "error" ? "bg-red-950/80 border-red-500/40 text-red-200" : "bg-blue-950/80 border-blue-500/40 text-blue-200"}`,
                    children: [
                        toast.type === "success" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                            className: "w-4 h-4 text-emerald-400 shrink-0"
                        }, void 0, false, {
                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                            lineNumber: 822,
                            columnNumber: 15
                        }, this) : toast.type === "error" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__AlertCircle$3e$__["AlertCircle"], {
                            className: "w-4 h-4 text-red-400 shrink-0"
                        }, void 0, false, {
                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                            lineNumber: 824,
                            columnNumber: 15
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$circle$2d$question$2d$mark$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__HelpCircle$3e$__["HelpCircle"], {
                            className: "w-4 h-4 text-blue-400 shrink-0"
                        }, void 0, false, {
                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                            lineNumber: 826,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "jsx-59cfd8518a5d3838",
                            children: toast.message
                        }, void 0, false, {
                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                            lineNumber: 828,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                    lineNumber: 812,
                    columnNumber: 11
                }, this)
            }, void 0, false, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 811,
                columnNumber: 9
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
                className: "jsx-59cfd8518a5d3838" + " " + "flex-1 flex flex-col p-4 md:p-6 gap-4 overflow-hidden",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                        className: "jsx-59cfd8518a5d3838" + " " + "glass px-4 py-3 rounded-2xl border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shrink-0 shadow-lg",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "jsx-59cfd8518a5d3838" + " " + "flex flex-col gap-2 max-w-[70%]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "flex flex-wrap items-center gap-2",
                                        children: docsLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-2 text-gray-400 text-xs py-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                    size: 14,
                                                    className: "animate-spin"
                                                }, void 0, false, {
                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                    lineNumber: 840,
                                                    columnNumber: 17
                                                }, this),
                                                "로딩 중..."
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                            lineNumber: 839,
                                            columnNumber: 15
                                        }, this) : entries.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "jsx-59cfd8518a5d3838" + " " + "text-gray-400 text-xs py-1",
                                            children: "등록된 문서가 없습니다."
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                            lineNumber: 844,
                                            columnNumber: 15
                                        }, this) : entries.map((entry)=>{
                                            const active = selectedEntry?.id === entry.id;
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "aria-pressed": active,
                                                onClick: ()=>handleSelectEntry(entry),
                                                title: entry.name,
                                                className: "jsx-59cfd8518a5d3838" + " " + `flex items-center gap-1 text-xs font-semibold border rounded-full px-3 py-1 shadow-sm transition-colors ${active ? "border-orange-500 bg-orange-500/20 text-orange-300 font-bold" : "border-white/10 bg-white/5 text-gray-300 hover:border-white/30 hover:text-orange-400"}`,
                                                children: [
                                                    chipLoadingId === entry.id && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        size: 12,
                                                        className: "animate-spin shrink-0"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 861,
                                                        columnNumber: 52
                                                    }, this),
                                                    entry.main_stem || entry.name
                                                ]
                                            }, entry.id, true, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 849,
                                                columnNumber: 19
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 837,
                                        columnNumber: 11
                                    }, this),
                                    selectedEntry && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "flex flex-wrap items-center gap-2",
                                        children: [
                                            [
                                                "main",
                                                "본문 문서"
                                            ],
                                            [
                                                "commentary",
                                                "해설 문서"
                                            ]
                                        ].map(([kind, label])=>{
                                            const active = docKind === kind;
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "data-testid": `md-doc-kind-${kind}`,
                                                "aria-pressed": active,
                                                disabled: !!chipLoadingId || !!kindLoading,
                                                onClick: ()=>handleSelectKind(kind),
                                                className: "jsx-59cfd8518a5d3838" + " " + `flex items-center gap-1 text-xs font-semibold border rounded-full px-3 py-1 shadow-sm transition-colors disabled:opacity-60 ${active ? "border-orange-500 bg-orange-500/20 text-orange-300 font-bold" : "border-white/10 bg-white/5 text-gray-300 hover:border-white/30 hover:text-orange-400"}`,
                                                children: [
                                                    kindLoading === kind && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                                        size: 12,
                                                        className: "animate-spin shrink-0"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 891,
                                                        columnNumber: 46
                                                    }, this),
                                                    label
                                                ]
                                            }, kind, true, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 878,
                                                columnNumber: 19
                                            }, this);
                                        })
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 869,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 836,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-4 self-end sm:self-auto shrink-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "text-xs text-gray-400 font-medium",
                                        children: [
                                            "전체 ",
                                            totalItems,
                                            "개 (",
                                            currentPage,
                                            "/",
                                            totalPages || 1,
                                            " 페이지)"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 901,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "flex items-center border-2 border-white/30 rounded-lg overflow-hidden",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>currentPage > 1 && loadDocPage(currentPage - 1),
                                                disabled: currentPage <= 1 || docsLoading,
                                                title: "이전 페이지",
                                                className: "jsx-59cfd8518a5d3838" + " " + "p-1.5 hover:bg-white/10 transition-colors disabled:opacity-40 border-r border-white/30 text-blue-400",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                                    size: 16
                                                }, void 0, false, {
                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                    lineNumber: 912,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 905,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>currentPage < totalPages && loadDocPage(currentPage + 1),
                                                disabled: currentPage >= totalPages || docsLoading,
                                                title: "다음 페이지",
                                                className: "jsx-59cfd8518a5d3838" + " " + "p-1.5 hover:bg-white/10 transition-colors disabled:opacity-40 text-blue-400",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__["ChevronRight"], {
                                                    size: 16
                                                }, void 0, false, {
                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                    lineNumber: 921,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 914,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 904,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 900,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                        lineNumber: 835,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                        className: "jsx-59cfd8518a5d3838" + " " + "glass p-3 rounded-2xl border border-white/10 flex flex-wrap items-center gap-2.5 shrink-0 shadow-lg",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                ref: fileInputRef,
                                type: "file",
                                accept: ".md,.markdown,.txt,text/markdown,text/plain",
                                onChange: handleFileChange,
                                className: "jsx-59cfd8518a5d3838" + " " + "hidden"
                            }, void 0, false, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 932,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: triggerFileSelect,
                                title: "로컬 컴퓨터에서 .md 또는 .txt 파일을 선택하여 로드합니다.",
                                className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-orange-500/20 transition-all cursor-pointer select-none",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FolderOpen$3e$__["FolderOpen"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 945,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "jsx-59cfd8518a5d3838",
                                        children: "파일 선택"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 946,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 939,
                                columnNumber: 11
                            }, this),
                            loadedFileName && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-gray-300 max-w-[220px] truncate",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$code$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileCode$3e$__["FileCode"], {
                                        className: "w-3.5 h-3.5 text-orange-400 shrink-0"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 952,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        title: loadedFileName,
                                        className: "jsx-59cfd8518a5d3838" + " " + "truncate",
                                        children: loadedFileName
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 953,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 951,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "jsx-59cfd8518a5d3838" + " " + "hidden sm:block h-6 w-px bg-white/10 mx-1"
                            }, void 0, false, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 960,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "jsx-59cfd8518a5d3838" + " " + "flex-1 min-w-[240px] flex items-center relative",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                        type: "text",
                                        value: urlInput,
                                        onChange: (e)=>setUrlInput(e.target.value),
                                        onKeyDown: (e)=>e.key === "Enter" && handleLoadUrl(),
                                        placeholder: "MD 파일 URL 입력 (예: https://raw.githubusercontent.com/... 또는 S3/API 주소)",
                                        className: "jsx-59cfd8518a5d3838" + " " + "w-full bg-[#121824] border border-white/10 focus:border-orange-500/80 focus:ring-1 focus:ring-orange-500/40 rounded-xl px-3.5 py-2 text-xs font-mono text-gray-200 placeholder:text-gray-500 outline-none transition-all"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 964,
                                        columnNumber: 13
                                    }, this),
                                    urlInput && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setUrlInput(""),
                                        title: "입력 지우기",
                                        className: "jsx-59cfd8518a5d3838" + " " + "absolute right-2.5 text-gray-400 hover:text-white text-xs p-1",
                                        children: "✕"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 973,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 963,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handleLoadUrl,
                                disabled: isLoading,
                                title: "입력된 URL의 마크다운 파일을 다운로드하여 편집기에 불러옵니다.",
                                className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900/60 disabled:cursor-not-allowed active:scale-95 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/20 transition-all cursor-pointer select-none",
                                children: [
                                    isLoading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                        className: "w-4 h-4 animate-spin"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 992,
                                        columnNumber: 26
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__["Download"], {
                                        className: "w-4 h-4"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 992,
                                        columnNumber: 73
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "jsx-59cfd8518a5d3838",
                                        children: isLoading ? "로드 중..." : "Load"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 993,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 985,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-1.5 ml-auto",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: handleLoadSample,
                                        title: "수식 예제가 포함된 샘플 마크다운을 불러옵니다.",
                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-amber-500/40 hover:bg-amber-500/10 text-amber-300 text-xs font-medium flex items-center gap-1.5 transition-all",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1004,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "jsx-59cfd8518a5d3838" + " " + "hidden md:inline",
                                                children: "샘플 수식"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1005,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 998,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: handleCopy,
                                        title: "마크다운 텍스트 복사",
                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2.5 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-all",
                                        children: [
                                            copied ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                className: "w-3.5 h-3.5 text-emerald-400"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1013,
                                                columnNumber: 25
                                            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1013,
                                                columnNumber: 78
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "jsx-59cfd8518a5d3838" + " " + "hidden md:inline",
                                                children: copied ? "복사됨" : "복사"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1014,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1007,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: ()=>setIsImageModalOpen(true),
                                        "data-testid": "md-image-source-open",
                                        title: "문서용 이미지 업로드/목록",
                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2.5 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-all",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$image$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Image$3e$__["Image"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1023,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "jsx-59cfd8518a5d3838" + " " + "hidden md:inline",
                                                children: "이미지"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1024,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1016,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: handleDownload,
                                        title: ".md 파일로 저장",
                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2.5 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-gray-300 text-xs font-medium flex items-center gap-1.5 transition-all",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$download$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Download$3e$__["Download"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1032,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "jsx-59cfd8518a5d3838" + " " + "hidden md:inline",
                                                children: "저장"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1033,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1026,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        type: "button",
                                        onClick: handleClear,
                                        title: "편집기 내용 초기화",
                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2.5 py-1.5 rounded-lg border border-white/10 hover:border-red-500/40 hover:bg-red-500/10 text-red-300 text-xs font-medium flex items-center gap-1.5 transition-all",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                            className: "w-3.5 h-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                            lineNumber: 1041,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1035,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 997,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                        lineNumber: 930,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "jsx-59cfd8518a5d3838" + " " + "flex-1 flex flex-col gap-4 min-h-0 overflow-hidden",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                className: "jsx-59cfd8518a5d3838" + " " + "glass rounded-2xl border border-white/10 flex flex-col overflow-hidden shadow-xl shrink-0 max-h-[44vh] md:max-h-[48vh]",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "px-4 py-2 bg-white/5 border-b border-white/5 flex items-center justify-between shrink-0 flex-wrap gap-2",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-2",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"], {
                                                        className: "w-4 h-4 text-orange-400"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1057,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "jsx-59cfd8518a5d3838" + " " + "text-xs font-bold text-gray-200",
                                                        children: "Markdown 원문 편집기 (24줄)"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1058,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "jsx-59cfd8518a5d3838" + " " + "text-[10px] text-gray-500 font-mono",
                                                        children: [
                                                            stats.lines,
                                                            "줄 · ",
                                                            stats.chars.toLocaleString(),
                                                            "자 · 수식 ",
                                                            stats.mathBlocks + stats.inlineMath,
                                                            "개"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1059,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1056,
                                                columnNumber: 15
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-1 overflow-x-auto py-0.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "jsx-59cfd8518a5d3838" + " " + "text-[10px] text-gray-500 font-medium mr-1 hidden sm:inline",
                                                        children: "빠른 삽입:"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1066,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>insertSnippet("$\\frac{a}{b}$"),
                                                        title: "분수 삽입",
                                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all",
                                                        children: "\\frac"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1067,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>insertSnippet("$\\sqrt{x}$"),
                                                        title: "제곱근 삽입",
                                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all",
                                                        children: "\\sqrt"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1075,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>insertSnippet("$$\\int_{a}^{b} f(x) \\, dx$$"),
                                                        title: "정적분 블록 삽입",
                                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all",
                                                        children: "\\int"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1083,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>insertSnippet("$$\\sum_{k=1}^{n} a_k$$"),
                                                        title: "시그마 합 블록 삽입",
                                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all",
                                                        children: "\\sum"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1091,
                                                        columnNumber: 17
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                        type: "button",
                                                        onClick: ()=>insertSnippet("$$A = \\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$$"),
                                                        title: "행렬 블록 삽입",
                                                        className: "jsx-59cfd8518a5d3838" + " " + "px-2 py-0.5 text-[10px] font-mono rounded bg-white/5 hover:bg-orange-500/20 text-orange-300 border border-white/10 transition-all",
                                                        children: "\\matrix"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1099,
                                                        columnNumber: 17
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1065,
                                                columnNumber: 15
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1055,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "flex-1 p-3 bg-[#0d1117]/90 overflow-hidden flex flex-col",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("textarea", {
                                            ref: textareaRef,
                                            rows: 24,
                                            value: mdContent,
                                            onChange: (e)=>setMdContent(e.target.value),
                                            placeholder: "여기에 Markdown 내용을 입력하거나, 상단 '파일 선택' 또는 'Load' 버튼으로 문서를 불러오세요...",
                                            spellCheck: false,
                                            className: "jsx-59cfd8518a5d3838" + " " + "w-full flex-1 bg-transparent text-gray-200 font-mono text-xs leading-relaxed p-2.5 outline-none resize-none border border-white/5 rounded-xl focus:border-orange-500/40 focus:ring-1 focus:ring-orange-500/20 selection:bg-orange-500/30 overflow-y-auto"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                            lineNumber: 1112,
                                            columnNumber: 15
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1111,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 1053,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "jsx-59cfd8518a5d3838" + " " + "flex-1 grid grid-cols-[minmax(0,1fr)_minmax(0,3fr)] gap-4 min-h-0",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "min-h-0 overflow-y-auto",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$TocBuilder$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                            toc: lineToc,
                                            onChange: setLineToc,
                                            enabled: mdContent.trim() !== "",
                                            saving: savingLineToc,
                                            onSave: saveLineToc,
                                            pickTarget: pickTarget,
                                            onPickTarget: handlePickTarget,
                                            onSearchTitle: searchTitle,
                                            onJumpToLine: scrollToLine,
                                            canSave: !!activeMdKey,
                                            localFileName: activeMdKey ? undefined : loadedFileName || undefined
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                            lineNumber: 1126,
                                            columnNumber: 13
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1125,
                                        columnNumber: 11
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                                        className: "jsx-59cfd8518a5d3838" + " " + "glass rounded-2xl border border-white/10 flex flex-col overflow-hidden shadow-xl min-h-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "jsx-59cfd8518a5d3838" + " " + "px-4 py-2 bg-white/5 border-b border-white/5 flex items-center justify-between shrink-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "jsx-59cfd8518a5d3838" + " " + "flex items-center gap-2",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                "aria-pressed": rangeMode,
                                                                onClick: ()=>{
                                                                    setRangeMode((v)=>!v);
                                                                    setAnchorState(null);
                                                                    setPickTarget(null);
                                                                },
                                                                title: "라인넘버를 두 번 클릭해 범위를 MD 파일로 만듭니다.",
                                                                className: "jsx-59cfd8518a5d3838" + " " + `px-2.5 py-1 rounded-lg border text-xs font-medium transition-all ${rangeMode ? "bg-emerald-500/30 border-emerald-500/60 text-emerald-100" : "border-white/10 hover:bg-white/10 text-gray-300"}`,
                                                                children: "범위 선택"
                                                            }, void 0, false, {
                                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                lineNumber: 1148,
                                                                columnNumber: 17
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                                className: "w-4 h-4 text-emerald-400"
                                                            }, void 0, false, {
                                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                lineNumber: 1165,
                                                                columnNumber: 17
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "jsx-59cfd8518a5d3838" + " " + "text-xs font-bold text-gray-200",
                                                                children: "Markdown & LaTeX 수식 렌더링 뷰어"
                                                            }, void 0, false, {
                                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                lineNumber: 1166,
                                                                columnNumber: 17
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "jsx-59cfd8518a5d3838" + " " + "px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-semibold text-emerald-400",
                                                                children: "KaTeX Active"
                                                            }, void 0, false, {
                                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                lineNumber: 1167,
                                                                columnNumber: 17
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1147,
                                                        columnNumber: 15
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "jsx-59cfd8518a5d3838" + " " + "text-[10px] text-gray-400 font-mono",
                                                        children: "실시간 자동 렌더링 중"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1171,
                                                        columnNumber: 15
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1146,
                                                columnNumber: 13
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                ref: viewerRef,
                                                onClick: handleViewerClick,
                                                className: "jsx-59cfd8518a5d3838" + " " + "flex-1 overflow-y-auto p-6 md:p-8 bg-[#090d16]/80 selection:bg-blue-500/30",
                                                children: viewerText.trim() ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "jsx-59cfd8518a5d3838" + " " + "max-w-4xl mx-auto prose prose-invert prose-orange text-gray-200 text-sm leading-relaxed space-y-4",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MdRenderedView, {
                                                        chunks: chunks,
                                                        mountedCount: mountedCount,
                                                        totalLines: totalLines
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                        lineNumber: 1182,
                                                        columnNumber: 19
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                    lineNumber: 1181,
                                                    columnNumber: 17
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "jsx-59cfd8518a5d3838" + " " + "h-full flex flex-col items-center justify-center text-center p-8 text-gray-500",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "jsx-59cfd8518a5d3838" + " " + "w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-3",
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"], {
                                                                className: "w-7 h-7 text-gray-500"
                                                            }, void 0, false, {
                                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                lineNumber: 1187,
                                                                columnNumber: 21
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                            lineNumber: 1186,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "jsx-59cfd8518a5d3838" + " " + "text-sm font-semibold text-gray-400 mb-1",
                                                            children: "표시할 Markdown 내용이 없습니다"
                                                        }, void 0, false, {
                                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                            lineNumber: 1189,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "jsx-59cfd8518a5d3838" + " " + "text-xs text-gray-500 max-w-sm mb-4",
                                                            children: [
                                                                "상단의 ",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                    className: "jsx-59cfd8518a5d3838",
                                                                    children: "'파일 선택'"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                    lineNumber: 1191,
                                                                    columnNumber: 25
                                                                }, this),
                                                                "으로 로컬 문서를 열거나, ",
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                                                    className: "jsx-59cfd8518a5d3838",
                                                                    children: "URL"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                    lineNumber: 1191,
                                                                    columnNumber: 64
                                                                }, this),
                                                                "을 입력하여 로드하거나, 아래 버튼을 눌러 샘플 수식을 확인해보세요."
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                            lineNumber: 1190,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: handleLoadSample,
                                                            className: "jsx-59cfd8518a5d3838" + " " + "px-4 py-2 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-300 text-xs font-bold hover:bg-orange-500/30 transition-all flex items-center gap-1.5",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                                                    className: "w-4 h-4"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                                    lineNumber: 1198,
                                                                    columnNumber: 21
                                                                }, this),
                                                                "샘플 수식 Markdown 불러오기"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                            lineNumber: 1193,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                    lineNumber: 1185,
                                                    columnNumber: 17
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                                lineNumber: 1175,
                                                columnNumber: 13
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                        lineNumber: 1144,
                                        columnNumber: 11
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                                lineNumber: 1124,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/web/src/app/md-viewer/page.tsx",
                        lineNumber: 1049,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/web/src/app/md-viewer/page.tsx",
                lineNumber: 833,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$styled$2d$jsx$2f$style$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                id: "59cfd8518a5d3838",
                children: ".katex-display{background:#ffffff05!important;border:1px solid #ffffff0d!important;border-radius:.75rem!important;margin:1.2rem 0!important;padding:.8rem 1rem!important;overflow:auto hidden!important}.katex{color:#f8fafc!important;font-size:1.08em!important}.katex .mord.mathnormal{color:#fbbf24!important}"
            }, void 0, false, void 0, this)
        ]
    }, void 0, true, {
        fileName: "[project]/web/src/app/md-viewer/page.tsx",
        lineNumber: 793,
        columnNumber: 5
    }, this);
}
_s1(MdViewerPage, "J2OKs+WErKIslH9wf7/0/Gq2N0Y=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDeferredValue"]
    ];
});
_c3 = MdViewerPage;
var _c, _c1, _c2, _c3;
__turbopack_context__.k.register(_c, "LineDiv");
__turbopack_context__.k.register(_c1, "MdChunkView");
__turbopack_context__.k.register(_c2, "MdRenderedView");
__turbopack_context__.k.register(_c3, "MdViewerPage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/components/AppHeader.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AppHeader
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/api.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const NAV = [
    {
        href: "/graph",
        label: "KG 그래프"
    },
    {
        href: "/md-viewer",
        label: "MD 뷰어"
    },
    {
        href: "/legacy2ontology",
        label: "Legacy→KG"
    },
    {
        href: "/problem2concepts",
        label: "Problem→Concepts"
    },
    {
        href: "/index2concepts",
        label: "색인→Concepts"
    },
    {
        href: "/concept2webtoon",
        label: "개념 웹툰"
    },
    {
        href: "/work-log",
        label: "작업 이력"
    }
];
function AppHeader({ subtitle }) {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const [user, setUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AppHeader.useEffect": ()=>{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["api"])("/api/auth/me").then({
                "AppHeader.useEffect": (r)=>r.json()
            }["AppHeader.useEffect"]).then({
                "AppHeader.useEffect": (d)=>setUser(d.user ?? null)
            }["AppHeader.useEffect"]).catch({
                "AppHeader.useEffect": ()=>{}
            }["AppHeader.useEffect"]);
        }
    }["AppHeader.useEffect"], []);
    const logout = async ()=>{
        await fetch("/api/auth/logout", {
            method: "POST"
        });
        window.location.href = "/login";
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "border-b border-white/5 py-3 px-6 flex items-center justify-between shrink-0 glass sticky top-0 z-50",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-3",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center shadow-lg shadow-orange-500/20",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "text-white font-extrabold text-lg",
                            children: "Q"
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/AppHeader.tsx",
                            lineNumber: 38,
                            columnNumber: 11
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/AppHeader.tsx",
                        lineNumber: 37,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                className: "text-base font-bold tracking-tight bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent",
                                children: "Go3 Math Ontology"
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/AppHeader.tsx",
                                lineNumber: 41,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-[9px] text-gray-500 font-medium",
                                children: subtitle
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/AppHeader.tsx",
                                lineNumber: 42,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/web/src/components/AppHeader.tsx",
                        lineNumber: 40,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                        className: "flex items-center gap-1 ml-6",
                        children: NAV.map((n)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: n.href,
                                className: `px-3 py-1 rounded-full text-xs font-semibold border transition-all ${pathname === n.href ? "border-orange-500 bg-orange-500/20 text-orange-400" : "border-white/10 text-gray-400 hover:text-white"}`,
                                children: n.label
                            }, n.href, false, {
                                fileName: "[project]/web/src/components/AppHeader.tsx",
                                lineNumber: 46,
                                columnNumber: 13
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/AppHeader.tsx",
                        lineNumber: 44,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/web/src/components/AppHeader.tsx",
                lineNumber: 36,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex items-center gap-3 text-xs",
                children: [
                    user && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "text-gray-400",
                        children: user.name
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/AppHeader.tsx",
                        lineNumber: 59,
                        columnNumber: 18
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        onClick: logout,
                        className: "px-3 py-1 rounded-full border border-white/10 text-gray-300 hover:bg-white/10 font-semibold",
                        children: "로그아웃"
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/AppHeader.tsx",
                        lineNumber: 60,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/web/src/components/AppHeader.tsx",
                lineNumber: 58,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/web/src/components/AppHeader.tsx",
        lineNumber: 35,
        columnNumber: 5
    }, this);
}
_s(AppHeader, "su+tc99SzXl63zg8KhtwBelu+44=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"]
    ];
});
_c = AppHeader;
var _c;
__turbopack_context__.k.register(_c, "AppHeader");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/components/md-viewer/ImageSourceModal.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ImageSourceModal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/check.mjs [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/chevron-left.mjs [app-client] (ecmascript) <export default as ChevronLeft>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs [app-client] (ecmascript) <export default as ChevronRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/loader-circle.mjs [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$upload$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Upload$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/upload.mjs [app-client] (ecmascript) <export default as Upload>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$imageSource$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/imageSource.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
const PAGE_SIZE = 12;
function ImageSourceModal(props) {
    if (!props.isOpen) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ModalBody, {
        ...props
    }, void 0, false, {
        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
        lineNumber: 29,
        columnNumber: 10
    }, this);
}
_c = ImageSourceModal;
function ModalBody({ onClose, onNotify }) {
    _s();
    const [entries, setEntries] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(1);
    const [total, setTotal] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [totalPages, setTotalPages] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    const [uploading, setUploading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [copiedKey, setCopiedKey] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const inputRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const load = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "ModalBody.useCallback[load]": async (p)=>{
            setLoading(true);
            try {
                const res = await fetch(`/api/md-viewer/images?page=${p}&page_size=${PAGE_SIZE}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
                setEntries(data.entries ?? []);
                setPage(data.page ?? p);
                setTotal(data.total ?? 0);
                setTotalPages(data.total_pages ?? 0);
            } catch (e) {
                onNotify?.(`이미지 목록 조회 실패: ${e instanceof Error ? e.message : String(e)}`, "error");
            } finally{
                setLoading(false);
            }
        }
    }["ModalBody.useCallback[load]"], [
        onNotify
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ModalBody.useEffect": ()=>{
            void load(1); // eslint-disable-line react-hooks/set-state-in-effect -- 열릴 때 한 번만 조회
        // eslint-disable-next-line react-hooks/exhaustive-deps
        }
    }["ModalBody.useEffect"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ModalBody.useEffect": ()=>{
            const onKey = {
                "ModalBody.useEffect.onKey": (e)=>{
                    if (e.key === "Escape") onClose();
                }
            }["ModalBody.useEffect.onKey"];
            window.addEventListener("keydown", onKey);
            return ({
                "ModalBody.useEffect": ()=>window.removeEventListener("keydown", onKey)
            })["ModalBody.useEffect"];
        }
    }["ModalBody.useEffect"], [
        onClose
    ]);
    const handleFiles = async (files)=>{
        if (!files.length) return;
        setUploading(true);
        let ok = 0;
        for (const file of files){
            try {
                const fd = new FormData();
                fd.append("file", file);
                const res = await fetch("/api/md-viewer/images", {
                    method: "POST",
                    body: fd
                });
                const data = await res.json().catch(()=>({}));
                if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
                ok += 1;
            } catch (e) {
                onNotify?.(`${file.name} 업로드 실패: ${e instanceof Error ? e.message : String(e)}`, "error");
            }
        }
        if (ok > 0) onNotify?.(`${ok}개 이미지 업로드 완료`, "success");
        setUploading(false);
        await load(1);
    };
    const copy = async (item, kind)=>{
        try {
            await navigator.clipboard.writeText(kind === "html" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$imageSource$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toHtmlImgTag"])(item) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$imageSource$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toMdImageLink"])(item));
            onNotify?.(kind === "html" ? "HTML img 태그를 클립보드에 복사했습니다." : "MD 이미지 링크를 클립보드에 복사했습니다.", "success");
            const mark = `${item.id}:${kind}`;
            setCopiedKey(mark);
            setTimeout(()=>setCopiedKey((k)=>k === mark ? null : k), 2000);
        } catch  {
            onNotify?.("클립보드 복사 실패", "error");
        }
    };
    const btn = "px-2 py-1 rounded-md border border-white/10 hover:bg-white/10 text-gray-300 text-xs flex items-center justify-center gap-1 transition-all";
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4",
        "data-testid": "image-source-modal",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex flex-col w-full max-w-4xl max-h-[90vh] rounded-xl border border-white/10 bg-[#111827] text-[#f3f4f6] shadow-2xl",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
                    className: "flex items-center justify-between px-4 py-3 border-b border-white/10",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                            className: "text-sm font-semibold",
                            children: "이미지 소스"
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                            lineNumber: 114,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: onClose,
                            className: "p-1 rounded hover:bg-white/10",
                            title: "닫기",
                            "aria-label": "닫기",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                className: "w-4 h-4"
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                lineNumber: 116,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                            lineNumber: 115,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                    lineNumber: 113,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "px-4 pt-3",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                            ref: inputRef,
                            type: "file",
                            accept: "image/png,image/jpeg,image/gif,image/webp",
                            multiple: true,
                            hidden: true,
                            onChange: (e)=>{
                                const files = Array.from(e.target.files ?? []);
                                e.target.value = "";
                                void handleFiles(files);
                            }
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                            lineNumber: 121,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            "data-testid": "image-source-pick",
                            disabled: uploading,
                            onClick: ()=>inputRef.current?.click(),
                            className: "px-3 py-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 text-blue-300 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50",
                            children: [
                                uploading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                    className: "w-3.5 h-3.5 animate-spin"
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                    lineNumber: 140,
                                    columnNumber: 26
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$upload$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Upload$3e$__["Upload"], {
                                    className: "w-3.5 h-3.5"
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                    lineNumber: 140,
                                    columnNumber: 77
                                }, this),
                                uploading ? "업로드 중…" : "이미지 파일 선택"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                            lineNumber: 133,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                    lineNumber: 120,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-center justify-end gap-4 px-4 py-2",
                    "data-testid": "image-source-pagination",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "text-xs text-gray-400 font-medium",
                            children: [
                                "전체 ",
                                total,
                                "개 (",
                                page,
                                "/",
                                totalPages || 1,
                                " 페이지)"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                            lineNumber: 146,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center border-2 border-white/30 rounded-lg overflow-hidden",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>load(page - 1),
                                    disabled: page <= 1 || loading,
                                    className: "p-1.5 hover:bg-white/10 disabled:opacity-40 border-r border-white/30 text-blue-400",
                                    title: "이전 페이지",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$left$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronLeft$3e$__["ChevronLeft"], {
                                        size: 16
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                        lineNumber: 157,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                    lineNumber: 150,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>load(page + 1),
                                    disabled: page >= totalPages || loading,
                                    className: "p-1.5 hover:bg-white/10 disabled:opacity-40 text-blue-400",
                                    title: "다음 페이지",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronRight$3e$__["ChevronRight"], {
                                        size: 16
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                        lineNumber: 166,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                    lineNumber: 159,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                            lineNumber: 149,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                    lineNumber: 145,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex-1 overflow-y-auto px-4 pb-4 min-h-[12rem]",
                    children: loading ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex justify-center py-10",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                            className: "w-5 h-5 animate-spin text-gray-400"
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                            lineNumber: 174,
                            columnNumber: 15
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                        lineNumber: 173,
                        columnNumber: 13
                    }, this) : entries.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-center text-xs text-gray-500 py-10",
                        children: "등록된 이미지가 없습니다."
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                        lineNumber: 177,
                        columnNumber: 13
                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3",
                        "data-testid": "image-source-list",
                        children: entries.map((it)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                "data-testid": "image-source-item",
                                className: "flex flex-col gap-1.5 rounded-lg border border-white/10 p-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "h-28 flex items-center justify-center bg-black/30 rounded",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                            src: it.url,
                                            alt: it.file_name,
                                            loading: "lazy",
                                            className: "max-h-full max-w-full object-contain"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                            lineNumber: 184,
                                            columnNumber: 21
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                        lineNumber: 182,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-[11px] text-gray-400 truncate",
                                        title: it.file_name,
                                        children: it.file_name
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                        lineNumber: 186,
                                        columnNumber: 19
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex gap-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "data-testid": "image-source-copy-html",
                                                onClick: ()=>copy(it, "html"),
                                                className: `${btn} flex-1`,
                                                children: [
                                                    copiedKey === `${it.id}:html` && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                        className: "w-3 h-3 text-emerald-400"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                                        lineNumber: 191,
                                                        columnNumber: 57
                                                    }, this),
                                                    "html tag"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                                lineNumber: 190,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                "data-testid": "image-source-copy-md",
                                                onClick: ()=>copy(it, "md"),
                                                className: `${btn} flex-1`,
                                                children: [
                                                    copiedKey === `${it.id}:md` && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                        className: "w-3 h-3 text-emerald-400"
                                                    }, void 0, false, {
                                                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                                        lineNumber: 195,
                                                        columnNumber: 55
                                                    }, this),
                                                    "md link"
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                                lineNumber: 194,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                        lineNumber: 189,
                                        columnNumber: 19
                                    }, this)
                                ]
                            }, it.id, true, {
                                fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                                lineNumber: 181,
                                columnNumber: 17
                            }, this))
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                        lineNumber: 179,
                        columnNumber: 13
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
                    lineNumber: 171,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
            lineNumber: 112,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/web/src/components/md-viewer/ImageSourceModal.tsx",
        lineNumber: 111,
        columnNumber: 5
    }, this);
}
_s(ModalBody, "V3yVaDKzWZkGFC4NbWxTaaF2LY4=");
_c1 = ModalBody;
var _c, _c1;
__turbopack_context__.k.register(_c, "ImageSourceModal");
__turbopack_context__.k.register(_c1, "ModalBody");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/components/md-viewer/MDFileGenModal.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>MDFileGenModal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react-dom/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$react$2d$markdown$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Markdown__as__default$3e$__ = __turbopack_context__.i("[project]/web/node_modules/react-markdown/lib/index.js [app-client] (ecmascript) <export Markdown as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$math$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/remark-math/lib/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$gfm$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/remark-gfm/lib/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$rehype$2d$katex$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/rehype-katex/lib/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/file-text.mjs [app-client] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/sparkles.mjs [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdf$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/mdPdf.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/mdPdfOptions.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$mdComponents$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/components/md-viewer/mdComponents.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/comicPrompts.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
const remarkPlugins = [
    __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$math$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"],
    __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$remark$2d$gfm$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
];
const rehypePlugins = [
    __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$rehype$2d$katex$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"]
];
const KINDS = [
    "story",
    "concept"
];
function MDFileGenModal(props) {
    if (!props.isOpen) return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(ModalBody, {
        ...props
    }, void 0, false, {
        fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
        lineNumber: 43,
        columnNumber: 10
    }, this);
}
_c = MDFileGenModal;
function ModalBody({ markdown, defaultFileName, rangeLabel, onClose, onDone }) {
    _s();
    const [fileName, setFileName] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        "ModalBody.useState": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizePdfFileName"])(defaultFileName) || defaultFileName
    }["ModalBody.useState"]);
    const [kind, setKind] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("story");
    const [error, setError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [busy, setBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const pdfRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ModalBody.useMemo[normalized]": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizePdfFileName"])(fileName)
    }["ModalBody.useMemo[normalized]"], [
        fileName
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ModalBody.useEffect": ()=>{
            const onKey = {
                "ModalBody.useEffect.onKey": (e)=>{
                    if (e.key === "Escape") onClose();
                }
            }["ModalBody.useEffect.onKey"];
            window.addEventListener("keydown", onKey);
            return ({
                "ModalBody.useEffect": ()=>window.removeEventListener("keydown", onKey)
            })["ModalBody.useEffect"];
        }
    }["ModalBody.useEffect"], [
        onClose
    ]);
    const handleConfirm = async ()=>{
        if (!normalized) {
            setError("파일명을 입력하세요.");
            return;
        }
        setBusy(true);
        setError(null);
        try {
            if (!pdfRef.current) throw new Error("no pdf source");
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdf$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["renderElementToPdf"])(pdfRef.current, normalized);
        } catch  {
            setError("PDF 생성에 실패했습니다.");
            setBusy(false);
            return;
        }
        let copied = false;
        try {
            const stem = (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["fileStem"])(normalized);
            const prompt = kind === "story" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["episodePrompt"])(stem, "pdf") : (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["conceptPrompt"])(stem, "pdf");
            await navigator.clipboard.writeText(prompt);
            copied = true;
        } catch  {
            copied = false;
        }
        setBusy(false);
        onDone?.({
            fileName: normalized,
            kind,
            copied
        });
        onClose();
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        "data-testid": "mdgen-backdrop",
        className: "fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4",
        onClick: onClose,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            role: "dialog",
            "aria-modal": "true",
            "aria-label": "PDF 파일 생성",
            className: "glass rounded-2xl border border-white/10 shadow-2xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden",
            onClick: (e)=>e.stopPropagation(),
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "px-4 py-3 bg-white/5 border-b border-white/10 flex items-center justify-between shrink-0",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-center gap-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"], {
                                    className: "w-4 h-4 text-emerald-400"
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 117,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                    className: "text-sm font-bold text-white",
                                    children: "PDF 파일 생성"
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 118,
                                    columnNumber: 13
                                }, this),
                                rangeLabel && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[10px] font-semibold text-emerald-400 font-mono",
                                    children: rangeLabel
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 120,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 116,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            "aria-label": "닫기",
                            onClick: onClose,
                            className: "p-1 rounded hover:bg-white/10 text-gray-300",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                className: "w-4 h-4"
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                lineNumber: 131,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 125,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                    lineNumber: 115,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex-1 min-h-0 flex flex-col",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "px-4 py-1.5 flex items-center gap-2 border-b border-white/5 shrink-0",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                    className: "w-3.5 h-3.5 text-emerald-400"
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 137,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "text-xs font-bold text-gray-200",
                                    children: "Markdown & LaTeX 수식 렌더링 뷰어"
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 138,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 136,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            "data-testid": "mdgen-viewer",
                            className: "flex-1 min-h-0 overflow-y-auto px-5 py-4 text-sm",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$react$2d$markdown$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Markdown__as__default$3e$__["default"], {
                                remarkPlugins: remarkPlugins,
                                rehypePlugins: rehypePlugins,
                                components: __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$components$2f$md$2d$viewer$2f$mdComponents$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["baseMdComponents"],
                                children: markdown
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                lineNumber: 146,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 142,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "px-4 py-3 border-t border-white/10 space-y-2 shrink-0",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            htmlFor: "mdgen-filename",
                                            className: "text-xs text-gray-300 w-12 shrink-0",
                                            children: "파일명"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                            lineNumber: 156,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            id: "mdgen-filename",
                                            "data-testid": "mdgen-filename",
                                            value: fileName,
                                            onChange: (e)=>{
                                                setFileName(e.target.value);
                                                setError(null);
                                            },
                                            className: "flex-1 bg-black/30 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-gray-100 outline-none focus:border-emerald-500/60"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                            lineNumber: 162,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-[10px] text-gray-500 shrink-0",
                                            children: ".pdf 가 자동으로 붙습니다"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                            lineNumber: 172,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 155,
                                    columnNumber: 13
                                }, this),
                                error && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    className: "text-[11px] text-red-400 pl-14",
                                    children: error
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 176,
                                    columnNumber: 23
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    role: "radiogroup",
                                    "aria-label": "콘티 종류",
                                    className: "flex items-center gap-4 pl-14",
                                    children: KINDS.map((k)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                            className: "flex items-center gap-1.5 text-xs text-gray-200 cursor-pointer",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                    type: "radio",
                                                    name: "comicKind",
                                                    value: k,
                                                    checked: kind === k,
                                                    onChange: ()=>setKind(k)
                                                }, void 0, false, {
                                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                                    lineNumber: 187,
                                                    columnNumber: 19
                                                }, this),
                                                __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$comicPrompts$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["COMIC_KIND_LABELS"][k]
                                            ]
                                        }, k, true, {
                                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                            lineNumber: 183,
                                            columnNumber: 17
                                        }, this))
                                }, void 0, false, {
                                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                    lineNumber: 177,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 154,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                    lineNumber: 135,
                    columnNumber: 9
                }, this),
                typeof document !== "undefined" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2d$dom$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createPortal"])(/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    ref: pdfRef,
                    "data-testid": "mdgen-pdf-source",
                    className: __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PDF_SOURCE_CLASS"],
                    style: {
                        position: "fixed",
                        left: -10000,
                        top: 0,
                        width: 794,
                        background: "#fff",
                        color: "#111",
                        padding: 32,
                        fontSize: 14
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("style", {
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["pdfKatexCss"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PDF_SOURCE_CLASS"])
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 218,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$react$2d$markdown$2f$lib$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Markdown__as__default$3e$__["default"], {
                            remarkPlugins: remarkPlugins,
                            rehypePlugins: rehypePlugins,
                            components: {
                                img: ({ src, alt })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                        src: typeof src === "string" ? src : undefined,
                                        alt: alt ?? "",
                                        crossOrigin: "anonymous",
                                        style: {
                                            maxWidth: "100%"
                                        }
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                                        lineNumber: 224,
                                        columnNumber: 21
                                    }, this)
                            },
                            children: markdown
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 219,
                            columnNumber: 15
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                    lineNumber: 203,
                    columnNumber: 13
                }, this), document.body),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "px-4 py-3 bg-white/5 border-t border-white/10 flex justify-end gap-2 shrink-0",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            onClick: onClose,
                            className: "px-3 py-1.5 rounded-lg border border-white/10 hover:bg-white/10 text-xs text-gray-300",
                            children: "취소"
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 240,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            "data-testid": "mdgen-confirm",
                            disabled: busy || fileName.trim() === "",
                            onClick: handleConfirm,
                            className: "px-3 py-1.5 rounded-lg bg-emerald-500/30 border border-emerald-500/60 text-xs text-emerald-100 disabled:opacity-40 disabled:cursor-not-allowed",
                            children: busy ? "PDF 생성 중…" : "확인"
                        }, void 0, false, {
                            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                            lineNumber: 247,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
                    lineNumber: 239,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
            lineNumber: 108,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/web/src/components/md-viewer/MDFileGenModal.tsx",
        lineNumber: 103,
        columnNumber: 5
    }, this);
}
_s(ModalBody, "/RurEErlpnle9ry4qJmi6pHDQxU=");
_c1 = ModalBody;
var _c, _c1;
__turbopack_context__.k.register(_c, "MDFileGenModal");
__turbopack_context__.k.register(_c1, "ModalBody");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/components/md-viewer/TocBuilder.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>TocBuilder
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$crosshair$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Crosshair$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/crosshair.mjs [app-client] (ecmascript) <export default as Crosshair>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/loader-circle.mjs [app-client] (ecmascript) <export default as Loader2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/plus.mjs [app-client] (ecmascript) <export default as Plus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/trash.mjs [app-client] (ecmascript) <export default as Trash2>");
"use client";
;
;
const INPUT = "min-w-0 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-200";
const LINE_INPUT = `${INPUT} w-14 text-center font-mono`;
const ICON_BTN = "p-1 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0";
const ADD_BTN = "flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-md border border-dashed border-slate-300 text-slate-500 hover:border-orange-500 hover:text-orange-600 transition-colors";
function TocBuilder({ toc, onChange, enabled, saving, onSave, pickTarget, onPickTarget, onSearchTitle, onJumpToLine, canSave = enabled, localFileName }) {
    const setChapters = (fn)=>{
        onPickTarget(null);
        onChange({
            ...toc,
            chapters: fn(toc.chapters)
        });
    };
    const patchChapter = (ci, patch)=>onChange({
            ...toc,
            chapters: toc.chapters.map((c, i)=>i === ci ? {
                    ...c,
                    ...patch
                } : c)
        });
    const patchSection = (ci, si, patch)=>patchChapter(ci, {
            sections: toc.chapters[ci].sections.map((s, i)=>i === si ? {
                    ...s,
                    ...patch
                } : s)
        });
    const handleExport = ()=>{
        const blob = new Blob([
            JSON.stringify(toc, null, 2)
        ], {
            type: "application/json"
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${(toc.bookTitle || "toc").replace(/\.(pdf|md)$/i, "")}.toc.json`;
        a.click();
        URL.revokeObjectURL(a.href);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex flex-col h-full bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "px-4 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "min-w-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                className: "text-sm font-bold text-slate-800",
                                children: [
                                    "TOC 작성기 ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-[10px] font-semibold text-slate-400",
                                        children: "(대단원·소단원)"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                        lineNumber: 89,
                                        columnNumber: 68
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                lineNumber: 89,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                className: "text-[10px] font-mono text-slate-400 truncate",
                                title: toc.mdKey,
                                children: localFileName ? `로컬 파일: ${localFileName}` : toc.mdKey || "MD 를 로드하면 그 MD 의 라인 TOC 를 편집합니다"
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                lineNumber: 90,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                        lineNumber: 88,
                        columnNumber: 9
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex items-center gap-1.5 shrink-0",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: handleExport,
                                disabled: !enabled,
                                className: "px-2.5 py-1 text-[10px] font-bold rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 transition-all shadow-sm disabled:opacity-40",
                                children: "Export"
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                lineNumber: 93,
                                columnNumber: 11
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: onSave,
                                disabled: !canSave || saving,
                                className: "px-2.5 py-1 text-[10px] font-bold rounded-lg bg-orange-500 text-white hover:bg-orange-600 disabled:opacity-40 transition-all shadow-sm flex items-center gap-1",
                                children: [
                                    saving && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                                        size: 10,
                                        className: "animate-spin"
                                    }, void 0, false, {
                                        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                        lineNumber: 107,
                                        columnNumber: 24
                                    }, this),
                                    "저장"
                                ]
                            }, void 0, true, {
                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                lineNumber: 101,
                                columnNumber: 11
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                        lineNumber: 92,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                lineNumber: 87,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "flex-1 overflow-y-auto p-3 space-y-2",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                        value: toc.bookTitle,
                        onChange: (e)=>onChange({
                                ...toc,
                                bookTitle: e.target.value
                            }),
                        placeholder: "도서명 (bookTitle)",
                        className: `${INPUT} w-full font-semibold`
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                        lineNumber: 114,
                        columnNumber: 9
                    }, this),
                    toc.chapters.map((ch, ci)=>{
                        const active = pickTarget?.ci === ci && pickTarget.si == null;
                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: `rounded-xl border p-2 space-y-1.5 ${active ? "border-orange-400 bg-orange-50/40" : "border-slate-200"}`,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-1.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            disabled: !enabled || !ch.chapterTitle.trim(),
                                            onClick: ()=>onSearchTitle(ch.chapterTitle),
                                            className: "w-12 shrink-0 py-1 rounded-md border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-700 disabled:hover:bg-slate-50",
                                            title: "단원 제목을 MD 에서 찾기",
                                            children: ch.chapterId || ci + 1
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 130,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            value: ch.chapterTitle,
                                            onChange: (e)=>patchChapter(ci, {
                                                    chapterTitle: e.target.value
                                                }),
                                            placeholder: "대단원명",
                                            className: `${INPUT} flex-1 font-bold`
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 139,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            onClick: ()=>setChapters((chs)=>chs.filter((_, i)=>i !== ci)),
                                            className: ICON_BTN,
                                            title: "대단원 삭제",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                size: 13
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 151,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 145,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                    lineNumber: 128,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center gap-1 pl-14",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            disabled: !enabled || !(ch.startLine && ch.startLine > 0),
                                            onClick: ()=>ch.startLine && onJumpToLine(ch.startLine),
                                            className: "text-[10px] font-mono text-slate-400 px-1 rounded hover:text-orange-600 hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:hover:text-slate-400 disabled:hover:bg-transparent",
                                            title: "시작 라인으로 이동 (MD·PDF)",
                                            children: "L"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 155,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            value: ch.startLine || "",
                                            onChange: (e)=>patchChapter(ci, {
                                                    startLine: Number(e.target.value) || 0
                                                }),
                                            placeholder: "시작",
                                            className: LINE_INPUT,
                                            title: "시작 라인"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 164,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-slate-300 text-[10px]",
                                            children: "~"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 172,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                            type: "number",
                                            value: ch.endLine || "",
                                            onChange: (e)=>patchChapter(ci, {
                                                    endLine: Number(e.target.value) || 0
                                                }),
                                            placeholder: "끝",
                                            className: LINE_INPUT,
                                            title: "끝 라인"
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 173,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            disabled: !enabled,
                                            onClick: ()=>onPickTarget(active ? null : {
                                                    ci
                                                }),
                                            className: `p-1 rounded-md shrink-0 transition-colors disabled:opacity-30 ${active ? "bg-orange-500 text-white" : "text-slate-400 hover:text-orange-600 hover:bg-orange-50"}`,
                                            title: active ? "지정 취소" : "MD 뷰어 왼쪽의 시작·끝 라인 번호를 클릭해 라인 지정",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$crosshair$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Crosshair$3e$__["Crosshair"], {
                                                size: 12
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 190,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 181,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                    lineNumber: 154,
                                    columnNumber: 15
                                }, this),
                                ch.sections.map((sec, si)=>{
                                    const secActive = pickTarget?.ci === ci && pickTarget.si === si;
                                    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: `ml-6 flex items-center gap-1 rounded-lg border p-1 ${secActive ? "border-orange-400 bg-orange-50/40" : "border-slate-100"}`,
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                disabled: !enabled || !sec.sectionTitle.trim(),
                                                onClick: ()=>onSearchTitle(sec.sectionTitle),
                                                className: "w-10 shrink-0 py-0.5 rounded-md border border-slate-200 bg-slate-50 text-[10px] font-bold text-slate-600 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50 transition-colors disabled:opacity-40 disabled:hover:border-slate-200 disabled:hover:text-slate-600 disabled:hover:bg-slate-50 truncate",
                                                title: "소단원 제목을 MD 에서 찾기",
                                                children: sec.sectionId || `${ci + 1}-${si + 1}`
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 200,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                value: sec.sectionTitle,
                                                onChange: (e)=>patchSection(ci, si, {
                                                        sectionTitle: e.target.value
                                                    }),
                                                placeholder: "소단원명",
                                                className: `${INPUT} flex-1`
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 209,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "number",
                                                value: sec.startLine || "",
                                                onChange: (e)=>patchSection(ci, si, {
                                                        startLine: Number(e.target.value) || 0
                                                    }),
                                                placeholder: "시작",
                                                className: LINE_INPUT,
                                                title: "시작 라인"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 215,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                className: "text-slate-300 text-[10px]",
                                                children: "~"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 223,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                type: "number",
                                                value: sec.endLine || "",
                                                onChange: (e)=>patchSection(ci, si, {
                                                        endLine: Number(e.target.value) || 0
                                                    }),
                                                placeholder: "끝",
                                                className: LINE_INPUT,
                                                title: "끝 라인"
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 224,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                disabled: !enabled,
                                                onClick: ()=>onPickTarget(secActive ? null : {
                                                        ci,
                                                        si
                                                    }),
                                                className: `p-1 rounded-md shrink-0 transition-colors disabled:opacity-30 ${secActive ? "bg-orange-500 text-white" : "text-slate-400 hover:text-orange-600 hover:bg-orange-50"}`,
                                                title: secActive ? "지정 취소" : "MD 뷰어 왼쪽의 시작·끝 라인 번호를 클릭해 라인 지정",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$crosshair$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Crosshair$3e$__["Crosshair"], {
                                                    size: 12
                                                }, void 0, false, {
                                                    fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                    lineNumber: 241,
                                                    columnNumber: 23
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 232,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                type: "button",
                                                onClick: ()=>{
                                                    onPickTarget(null);
                                                    patchChapter(ci, {
                                                        sections: ch.sections.filter((_, i)=>i !== si)
                                                    });
                                                },
                                                className: ICON_BTN,
                                                title: "소단원 삭제",
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                    size: 12
                                                }, void 0, false, {
                                                    fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                    lineNumber: 252,
                                                    columnNumber: 23
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                                lineNumber: 243,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, si, true, {
                                        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                        lineNumber: 196,
                                        columnNumber: 19
                                    }, this);
                                }),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    onClick: ()=>{
                                        onPickTarget(null);
                                        patchChapter(ci, {
                                            sections: [
                                                ...ch.sections,
                                                {
                                                    sectionId: `${ch.chapterId || ci + 1}-${ch.sections.length + 1}`,
                                                    sectionTitle: "",
                                                    startLine: 0,
                                                    endLine: 0,
                                                    items: []
                                                }
                                            ]
                                        });
                                    },
                                    className: `${ADD_BTN} ml-6`,
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                            size: 12
                                        }, void 0, false, {
                                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                            lineNumber: 270,
                                            columnNumber: 17
                                        }, this),
                                        " 소단원 추가"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                    lineNumber: 257,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, ci, true, {
                            fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                            lineNumber: 124,
                            columnNumber: 13
                        }, this);
                    }),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                        type: "button",
                        onClick: ()=>setChapters((chs)=>[
                                    ...chs,
                                    {
                                        chapterId: String(chs.length + 1),
                                        chapterTitle: "",
                                        startLine: 0,
                                        endLine: 0,
                                        sections: []
                                    }
                                ]),
                        className: `${ADD_BTN} w-full justify-center py-1.5`,
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$plus$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Plus$3e$__["Plus"], {
                                size: 12
                            }, void 0, false, {
                                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                                lineNumber: 283,
                                columnNumber: 11
                            }, this),
                            " 대단원 추가"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                        lineNumber: 276,
                        columnNumber: 9
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
                lineNumber: 113,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/web/src/components/md-viewer/TocBuilder.tsx",
        lineNumber: 86,
        columnNumber: 5
    }, this);
}
_c = TocBuilder;
var _c;
__turbopack_context__.k.register(_c, "TocBuilder");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/components/md-viewer/mdComponents.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "baseMdComponents",
    ()=>baseMdComponents
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$external$2d$link$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ExternalLink$3e$__ = __turbopack_context__.i("[project]/web/node_modules/lucide-react/dist/esm/icons/external-link.mjs [app-client] (ecmascript) <export default as ExternalLink>");
;
;
const baseMdComponents = {
    // 헤딩 스타일 커스텀
    h1: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
            className: "text-xl md:text-2xl font-extrabold text-white border-b border-white/10 pb-2 mb-4 mt-2 tracking-tight",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 8,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    h2: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
            className: "text-lg md:text-xl font-bold text-orange-400 border-b border-white/5 pb-1.5 mb-3 mt-6",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 13,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    h3: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
            className: "text-base font-bold text-amber-300 mb-2 mt-4",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 18,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    h4: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
            className: "text-sm font-bold text-gray-200 mb-1.5 mt-3",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 21,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    // 단락
    p: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
            className: "mb-3 text-gray-300 leading-relaxed",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 24,
            columnNumber: 26
        }, ("TURBOPACK compile-time value", void 0)),
    // 블록 인용구
    blockquote: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("blockquote", {
            className: "border-l-4 border-orange-500/80 bg-orange-500/5 px-4 py-2 rounded-r-xl my-3 text-gray-300 italic",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 27,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    // 링크
    a: ({ href, children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
            href: href,
            target: "_blank",
            rel: "noopener noreferrer",
            className: "text-blue-400 hover:text-blue-300 underline underline-offset-4 inline-flex items-center gap-0.5",
            children: [
                children,
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$external$2d$link$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ExternalLink$3e$__["ExternalLink"], {
                    className: "w-3 h-3 inline"
                }, void 0, false, {
                    fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
                    lineNumber: 40,
                    columnNumber: 9
                }, ("TURBOPACK compile-time value", void 0))
            ]
        }, void 0, true, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 33,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    // 표 스타일링
    table: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "overflow-x-auto my-4 rounded-xl border border-white/10 shadow-lg",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                className: "w-full text-left text-xs border-collapse",
                children: children
            }, void 0, false, {
                fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
                lineNumber: 46,
                columnNumber: 9
            }, ("TURBOPACK compile-time value", void 0))
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 45,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    thead: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
            className: "bg-white/5 text-gray-200",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 49,
            columnNumber: 30
        }, ("TURBOPACK compile-time value", void 0)),
    th: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
            className: "p-3 border-b border-white/10 font-bold text-orange-400 uppercase tracking-wider",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 51,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    td: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
            className: "p-3 border-b border-white/5 text-gray-300",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 56,
            columnNumber: 7
        }, ("TURBOPACK compile-time value", void 0)),
    // 코드 블록 & 인라인 코드
    code: ({ className, children, ...props })=>{
        const match = /language-(\w+)/.exec(className || "");
        const isInline = !match && !String(children).includes("\n");
        return isInline ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
            className: "bg-white/10 text-amber-300 px-1.5 py-0.5 rounded text-[11px] font-mono border border-white/10",
            ...props,
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 63,
            columnNumber: 9
        }, ("TURBOPACK compile-time value", void 0)) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "relative my-3 rounded-xl overflow-hidden border border-white/10 bg-[#0d1117] shadow-lg",
            children: [
                match && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "px-3 py-1 bg-white/5 border-b border-white/5 text-[10px] font-mono text-gray-400 uppercase",
                    children: match[1]
                }, void 0, false, {
                    fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
                    lineNumber: 69,
                    columnNumber: 13
                }, ("TURBOPACK compile-time value", void 0)),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("pre", {
                    className: "p-3.5 overflow-x-auto font-mono text-xs text-gray-200 leading-relaxed",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("code", {
                        children: children
                    }, void 0, false, {
                        fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
                        lineNumber: 74,
                        columnNumber: 13
                    }, ("TURBOPACK compile-time value", void 0))
                }, void 0, false, {
                    fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
                    lineNumber: 73,
                    columnNumber: 11
                }, ("TURBOPACK compile-time value", void 0))
            ]
        }, void 0, true, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 67,
            columnNumber: 9
        }, ("TURBOPACK compile-time value", void 0));
    },
    // 구분선
    hr: ()=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("hr", {
            className: "border-white/10 my-6"
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 80,
            columnNumber: 15
        }, ("TURBOPACK compile-time value", void 0)),
    // 목록
    ul: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ul", {
            className: "list-disc list-inside space-y-1 my-2 text-gray-300",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 82,
            columnNumber: 27
        }, ("TURBOPACK compile-time value", void 0)),
    ol: ({ children })=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("ol", {
            className: "list-decimal list-inside space-y-1 my-2 text-gray-300",
            children: children
        }, void 0, false, {
            fileName: "[project]/web/src/components/md-viewer/mdComponents.tsx",
            lineNumber: 83,
            columnNumber: 27
        }, ("TURBOPACK compile-time value", void 0))
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/lib/api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// 이 앱의 API 호출. 세션이 없거나 만료(401)되면 로그인 페이지로 보낸다.
__turbopack_context__.s([
    "api",
    ()=>api
]);
async function api(input, init) {
    const res = await fetch(input, init);
    if (res.status === 401 && ("TURBOPACK compile-time value", "object") !== "undefined") {
        const next = window.location.pathname + window.location.search;
        window.location.href = `/login?next=${encodeURIComponent(next)}`;
        // 이동하는 동안 호출자가 진행하지 않도록 끝나지 않는 promise
        return new Promise(()=>{});
    }
    return res;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/lib/comicPrompts.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "COMIC_KIND_LABELS",
    ()=>COMIC_KIND_LABELS,
    "buildComicPrompt",
    ()=>buildComicPrompt,
    "conceptPrompt",
    ()=>conceptPrompt,
    "defaultMdFileName",
    ()=>defaultMdFileName,
    "episodePrompt",
    ()=>episodePrompt,
    "fileStem",
    ()=>fileStem,
    "normalizeHtmlFileName",
    ()=>normalizeHtmlFileName,
    "normalizeMdFileName",
    ()=>normalizeMdFileName,
    "normalizePdfFileName",
    ()=>normalizePdfFileName
]);
const COMIC_KIND_LABELS = {
    story: "Story/Episode",
    concept: "개념"
};
const imageScan = (ext)=>ext === "pdf" ? `   - 먼저 PDF에 포함된 모든 이미지(그림·도형·그래프·사진)를 쪽 순서대로 전수 파악하라.
   - 각 이미지마다 반드시 독립된 1개 패널(\`유형: 이미지 전용\`)을 할당하라.
   - 모든 \`이미지 전용\` 패널의 \`Image Source\`에는 원본 위치를 \`PDF p.<쪽번호> 그림 <순번>\` 형태로 적고, 캡션이 있으면 캡션도 함께 적어라.
   - 콘티 맨 마지막에 \`[원문 이미지 ↔ 패널 대조표]\`를 출력하여 누락된 이미지가 0개임을 검증하라. 대조표의 "원본 이미지 소스" 열에도 같은 표기(\`PDF p.<쪽번호> 그림 <순번>\`)를 사용하라.` : `   - 먼저 원문에 포함된 모든 이미지 태그(\`![...](...)\` 또는 \`<img ...>\`)와 \`[DEDICATED_IMAGE_PANEL]\` 블록을 등장 순서대로 전수 파악하라.
   - 각 이미지마다 반드시 독립된 1개 패널(\`유형: 이미지 전용\`)을 할당하라.
   - 모든 \`이미지 전용\` 패널에는 **원본의 이미지 소스를 변형 없이 그대로** 표시하라:
     - Markdown 이미지(\`![alt](경로/URL)\`)는 원문 마크다운 문법 그대로 삽입
     - HTML 이미지(\`<img src="...">\`)는 \`![alt](src경로)\` 형태와 원본 \`src\` 경로를 그대로 명시
   - 콘티 맨 마지막에 \`[원문 이미지 ↔ 패널 대조표]\`를 출력하여 누락된 이미지가 0개임을 검증하라.`;
const imageSourceLine = (ext)=>ext === "pdf" ? "PDF p.<쪽번호> 그림 <순번> (캡션이 있으면 함께)" : "![원본 alt 또는 캡션](원본_이미지_경로_또는_URL)";
const tableHeader = (ext)=>ext === "pdf" ? "| 순번 | 원본 이미지 소스 (PDF p.쪽번호 그림 순번) | 배정 위치 | 비고 |\n|---|---|---|---|" : "| 순번 | 원본 이미지 소스 (경로/URL) | 배정 위치 | 비고 |\n|---|---|---|---|";
const episodePrompt = (mdfile, ext = "md")=>`너는 역사·과학 교양 만화 스토리보드 작가다. 대상 소스(예: \`${mdfile}.${ext}\`)의 내용을 요약하거나 생략하지 말고, 전체 서사와 일화, 그리고 원문에 포함된 모든 이미지를 충실히 반영한 만화 콘티를 작성하라.

[필수 규칙]
1. 누락 금지: 원문의 모든 소제목(단락), 등장인물, 시대·지역 배경, 핵심 일화, 주요 인용구/명언, 수학적 발견과 그 역사적 의의를 빠짐없이 순서대로 반영하라.
2. 서사 분량 확보: 사건을 급하게 건너뛰지 말고, 각 인물이나 에피소드마다 [배경 → 사건/질문 → 발견·해결 → 의의]가 드러나도록 최소 3~4개 이상의 패널을 배정하라.
3. 원문 이미지 1:1 전용 패널 (원본 이미지 소스 필수 표시):
${imageScan(ext)}
4. 수식·기호 표기 (Comic 깨짐 방지):
   - LaTeX 문법(\`\\(...\\)\`, \`\\overline\`, \`\\mathrm\`, \`\\frac\` 등)은 절대 사용하지 마라.
   - \`선분 AD\`, \`각 XOY\`, \`x³ = 2a³\`, \`πr\`, \`1/2\`처럼 이미지 생성 모델이 그대로 그릴 수 있는 일반 텍스트와 유니코드 기호로만 표기하라.
5. 시대 고증 및 인물 일관성:
   - 원문의 시대적 배경(복장, 건축, 파피루스·모래판 작도 등)을 살리고, 동일 인물의 외형(수염, 머리, 복장)을 전 패널에서 일관되게 유지하라.
   - 불필요한 현대 선생님/학생 캐릭터를 넣지 말고, 역사적 인물들의 대사와 간결한 나레이션 박스로 전개하라.

[출력 형식]
# ${mdfile}-콘티

## Page N (에피소드/소제목명)
- **Panel 1 (유형: 서사)**
  - **Visual:** (시대 배경, 구도, 인물 표정/동작)
  - **Narration:** (연도·장소·역사적 맥락 박스, 필요 시)
  - **Dialogue:** (인물 대사, 없으면 생략)

- **Panel 2 (유형: 이미지 전용)**
  - **Image Source:** ${imageSourceLine(ext)}
  - **Visual:** (원본 이미지를 기반으로 단독 클로즈업 컷에 그려야 할 도형·지도·유물과 정확한 라벨 묘사)
  - **Narration:** (이미지 설명 캡션)

---
## 원문 이미지 ↔ 패널 대조표
${tableHeader(ext)}

[저장 지시]
- 콘티 작성을 완료한 뒤, 결과 전체를 \`${mdfile}-콘티.md\` 파일로 저장하라. (예: \`${mdfile}.${ext}\` → \`${mdfile}-콘티.md\`)
- 만약 현재 환경에서 직접 파일 저장이 불가능하다면, 바로 저장할 수 있도록 파일명(\`${mdfile}-콘티.md\`)을 상단에 명시하고 전체 내용을 단일 Markdown 코드 블록으로 출력하라.`;
const conceptPrompt = (mdfile, ext = "md")=>`너는 수학 교육용 만화 스토리보드 작가다. 대상 소스(예: \`${mdfile}.${ext}\`)의 내용을 요약하거나 생략하지 말고, 모든 개념·수식·예제·이미지를 충실히 반영한 만화 콘티를 작성하라.

[필수 규칙]
1. 누락 금지: 원문의 모든 소제목(H2/H3), 핵심 정의, 정리, 공식, 성질, 조건, 유도 과정, 예제와 풀이, 주의사항(오개념)을 빠짐없이 순서대로 반영하라.
2. 분량 확보: 내용을 억지로 압축하지 말고, 개념 하나당 최소 2~3개 이상의 패널을 배정해 단계적으로 충분히 설명하라.
3. 수식 100% 보존 (생략·변형 금지 + 깨짐 방지):
   - 원문에 등장하는 모든 수식, 변수, 범위 조건(예: a > 0, n ≥ 2), 중간 풀이 단계를 단 하나도 생략하거나 임의로 바꾸지 말고 그대로 보존하라.
   - 단, Comic 이미지 생성 시 글자가 깨지지 않도록 LaTeX 백슬래시 문법(\`\\(...\\)\`, \`\\overline\`, \`\\mathrm\`, \`\\frac\` 등)은 사용하지 말고, 수학적 의미가 완전히 동일한 일반 표기·유니코드 기호(\`x²\`, \`f'(a)\`, \`√2\`, \`πr\`, \`a/b\`, \`≤\`, \`≠\`, \`선분 AB\`, \`각 XOY\`)로 정확히 표기하라.
4. 원문 이미지 1:1 전용 패널 (원본 이미지 소스 필수 표시):
${imageScan(ext)}
5. 캐릭터 고정: [선생님: 안경 쓴 친절한 수학 강사, 남색 가디건 / 학생: 호기심 많은 고등학생, 노란 후드티] 외형을 전 패널에서 일관되게 유지하라.

[출력 형식]
# ${mdfile}-콘티

## Page N (개념/소제목명)
- **Panel 1 (유형: 설명)**
  - **Visual:** (구도, 인물 표정/동작, 칠판·노트에 적힐 정확한 수식과 도형 묘사)
  - **Formula:** (이 패널에 반드시 정확히 표시되어야 할 핵심 수식·조건, 없으면 생략)
  - **Dialogue / Caption:** (말풍선 대사 및 나레이션)

- **Panel 2 (유형: 이미지 전용)**
  - **Image Source:** ${imageSourceLine(ext)}
  - **Visual:** (인물 비중을 줄이고, 원본 그래프·도형·다이어그램을 단독 클로즈업으로 선명하게 배치한 구도와 축·점·라벨·수식 묘사)
  - **Formula:** (도형/그래프 위에 표기할 수식·좌표·라벨, 없으면 생략)
  - **Caption:** (이미지 핵심 수학 포인트 설명)

---
## 원문 이미지 ↔ 패널 대조표
${tableHeader(ext)}

[저장 지시]
- 콘티 작성을 완료한 뒤, 결과 전체를 \`${mdfile}-콘티.md\` 파일로 저장하라. (예: \`${mdfile}.${ext}\` → \`${mdfile}-콘티.md\`)
- 만약 현재 환경에서 직접 파일 저장이 불가능하다면, 바로 저장할 수 있도록 파일명(\`${mdfile}-콘티.md\`)을 상단에 명시하고 전체 내용을 단일 Markdown 코드 블록으로 출력하라.`;
function normalizeMdFileName(input) {
    let name = input.trim().replace(/[/\\:*?"<>|]/g, "_");
    if (!/\.md$/i.test(name)) name += ".md";
    const stem = name.replace(/\.md$/i, "");
    return stem.trim() === "" ? "" : name;
}
function fileStem(fileName) {
    const i = fileName.lastIndexOf(".");
    return i > 0 ? fileName.slice(0, i) : fileName;
}
function buildComicPrompt(kind, fileName) {
    const stem = fileStem(normalizeMdFileName(fileName));
    return kind === "story" ? episodePrompt(stem) : conceptPrompt(stem);
}
function defaultMdFileName(sourceFileName, from, to) {
    return `${fileStem(sourceFileName) || "document"}_L${from}-L${to}.md`;
}
function normalizePdfFileName(input) {
    let name = input.trim().replace(/[/\\:*?"<>|]/g, "_");
    name = name.replace(/\.md$/i, "");
    if (!/\.pdf$/i.test(name)) name += ".pdf";
    const stem = name.replace(/\.pdf$/i, "");
    return stem.trim() === "" ? "" : name;
}
function normalizeHtmlFileName(input) {
    let name = input.trim().replace(/[/\\:*?"<>|]/g, "_");
    if (!/\.html$/i.test(name)) name += ".html";
    const stem = name.replace(/\.html$/i, "");
    return stem.trim() === "" ? "" : name;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/lib/imageSource.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// 이미지 소스(md/html 문서에 붙여 넣을 이미지) 복사 문자열. 서버·클라이언트 공용 순수 함수.
__turbopack_context__.s([
    "IMAGE_PUBLIC_BASE",
    ()=>IMAGE_PUBLIC_BASE,
    "altOf",
    ()=>altOf,
    "publicUrlOf",
    ()=>publicUrlOf,
    "toHtmlImgTag",
    ()=>toHtmlImgTag,
    "toMdImageLink",
    ()=>toMdImageLink
]);
const IMAGE_PUBLIC_BASE = "https://s3.qoolla.com/qoollastorage";
function altOf(fileName) {
    return fileName.replace(/\.[^./\\]*$/, "").replace(/[[\]"<>\r\n]/g, "").trim();
}
const escapeHtml = (s)=>s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function toHtmlImgTag({ url, file_name }) {
    return `<img src="${escapeHtml(url)}" alt="${escapeHtml(altOf(file_name))}" width="960" />`;
}
function toMdImageLink({ url, file_name }) {
    return `![${altOf(file_name)}](${url})`;
}
function publicUrlOf(key, base = IMAGE_PUBLIC_BASE) {
    return `${base.replace(/\/+$/, "")}/${key.split("/").map(encodeURIComponent).join("/")}`;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/lib/mdPdf.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "renderElementToPdf",
    ()=>renderElementToPdf
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$html$2d$to$2d$image$2f$es$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/html-to-image/es/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$jspdf$2f$dist$2f$jspdf$2e$es$2e$min$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/node_modules/jspdf/dist/jspdf.es.min.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/web/src/lib/mdPdfOptions.ts [app-client] (ecmascript)");
;
;
;
function waitForImages(el) {
    const imgs = Array.from(el.querySelectorAll("img"));
    return Promise.all(imgs.map((img)=>new Promise((resolve)=>{
            if (img.complete) return resolve();
            img.addEventListener("load", ()=>resolve(), {
                once: true
            });
            img.addEventListener("error", ()=>resolve(), {
                once: true
            });
        }))).then(()=>undefined);
}
async function renderElementToPdf(el, fileName) {
    await waitForImages(el);
    if (el.querySelector(".katex") && document.fonts?.load) {
        try {
            await Promise.allSettled(__TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["KATEX_FONT_SPECS"].map((spec)=>document.fonts.load(spec, "x")));
        } catch  {
        // 폰트 로드 실패는 PDF 생성을 막지 않는다.
        }
    }
    await document.fonts?.ready;
    const w = el.scrollWidth;
    const h = el.scrollHeight;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["assertCaptureSize"])(w, h);
    const canvas = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$html$2d$to$2d$image$2f$es$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toCanvas"])(el, {
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$src$2f$lib$2f$mdPdfOptions$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["pdfCaptureOptions"])(w, h),
        onImageErrorHandler: ()=>undefined
    });
    if (!canvas.width || !canvas.height) throw new Error("empty pdf source");
    const pdf = new __TURBOPACK__imported__module__$5b$project$5d2f$web$2f$node_modules$2f$jspdf$2f$dist$2f$jspdf$2e$es$2e$min$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsPDF"]({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
    });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const pagePx = Math.max(1, Math.floor(canvas.width * pageH / pageW));
    let y = 0;
    let first = true;
    while(y < canvas.height){
        const h = Math.min(pagePx, canvas.height - y);
        const slice = document.createElement("canvas");
        slice.width = canvas.width;
        slice.height = h;
        const ctx = slice.getContext("2d");
        if (!ctx) throw new Error("canvas 2d context unavailable");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, slice.width, h);
        ctx.drawImage(canvas, 0, y, canvas.width, h, 0, 0, canvas.width, h);
        if (!first) pdf.addPage();
        pdf.addImage(slice.toDataURL("image/png"), "PNG", 0, 0, pageW, h * pageW / canvas.width);
        first = false;
        y += h;
    }
    pdf.save(fileName);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/lib/mdPdfOptions.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "KATEX_FONT_SPECS",
    ()=>KATEX_FONT_SPECS,
    "PDF_SOURCE_CLASS",
    ()=>PDF_SOURCE_CLASS,
    "TRANSPARENT_PX",
    ()=>TRANSPARENT_PX,
    "assertCaptureSize",
    ()=>assertCaptureSize,
    "pdfCaptureOptions",
    ()=>pdfCaptureOptions,
    "pdfKatexCss",
    ()=>pdfKatexCss
]);
const TRANSPARENT_PX = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
function pdfCaptureOptions(width, height) {
    return {
        width: Math.ceil(width),
        height: Math.ceil(height),
        backgroundColor: "#ffffff",
        pixelRatio: 2,
        style: {
            position: "static",
            left: "0",
            top: "0",
            margin: "0",
            transform: "none"
        },
        imagePlaceholder: TRANSPARENT_PX
    };
}
function assertCaptureSize(width, height) {
    if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
        throw new Error("empty pdf source");
    }
}
const PDF_SOURCE_CLASS = "mdgen-pdf-source";
function pdfKatexCss(scope) {
    return [
        `.${scope} .katex { color: #111 !important; font-size: 1.1em !important; }`,
        `.${scope} .katex .mord.mathnormal { color: inherit !important; }`,
        `.${scope} .katex-display { background: transparent !important; border: none !important; padding: 0 !important; margin: 1em 0 !important; overflow: visible !important; }`,
        `.${scope} .katex-display > .katex { white-space: normal; }`
    ].join("\n");
}
const KATEX_FONT_SPECS = [
    "16px KaTeX_Main",
    "bold 16px KaTeX_Main",
    "italic 16px KaTeX_Main",
    "italic 16px KaTeX_Math",
    "16px KaTeX_AMS",
    "16px KaTeX_Size1",
    "16px KaTeX_Size2",
    "16px KaTeX_Size3",
    "16px KaTeX_Size4"
];
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/lib/mdViewer.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MD_CHUNK_TARGET_LINES",
    ()=>MD_CHUNK_TARGET_LINES,
    "MD_VIEWER_PAGE_SIZE",
    ()=>MD_VIEWER_PAGE_SIZE,
    "isAllowedMdKey",
    ()=>isAllowedMdKey,
    "lineStartOffset",
    ()=>lineStartOffset,
    "paginateMdKeys",
    ()=>paginateMdKeys,
    "sliceLines",
    ()=>sliceLines,
    "splitMdChunks",
    ()=>splitMdChunks,
    "tocKeyOf",
    ()=>tocKeyOf
]);
const MD_VIEWER_PAGE_SIZE = 24;
function isAllowedMdKey(key, prefix) {
    return key.startsWith(prefix) && key.toLowerCase().endsWith(".md") && !key.includes("\\") && !key.split("/").includes("..");
}
function paginateMdKeys(keys, prefix, page, pageSize = MD_VIEWER_PAGE_SIZE) {
    const nfcPrefix = prefix.normalize("NFC");
    const set = new Set();
    for (const k of keys){
        if (!(k.startsWith(prefix) && k.toLowerCase().endsWith(".md"))) continue;
        set.add(k.normalize("NFC"));
    }
    const sorted = [
        ...set
    ].filter((k)=>k.startsWith(nfcPrefix)).sort((a, b)=>a.localeCompare(b, "ko"));
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    let p = Number.isInteger(page) && page >= 1 ? page : 1;
    if (p > totalPages) p = totalPages;
    const items = sorted.slice((p - 1) * pageSize, p * pageSize).map((key)=>({
            key,
            name: key.slice(nfcPrefix.length)
        }));
    return {
        page: p,
        pageSize,
        total,
        totalPages,
        items
    };
}
function sliceLines(text, a, b) {
    const lines = text.split("\n");
    const lo = Math.max(1, Math.min(a, b));
    const hi = Math.min(lines.length, Math.max(a, b));
    return lines.slice(lo - 1, hi).join("\n");
}
function lineStartOffset(text, line) {
    let offset = 0;
    const lines = text.split("\n");
    const target = Math.min(Math.max(1, line), lines.length);
    for(let i = 0; i < target - 1; i++)offset += lines[i].length + 1;
    return offset;
}
const MD_CHUNK_TARGET_LINES = 80;
function splitMdChunks(text, targetLines = MD_CHUNK_TARGET_LINES) {
    if (text.trim() === "") return [];
    const lines = text.split("\n");
    const chunks = [];
    let chunkStart = 0; // 0-기반 인덱스
    let fenceChar = "";
    let fenceLen = 0;
    let math = false;
    const push = (from, to)=>{
        chunks.push({
            startLine: from + 1,
            endLine: to,
            text: lines.slice(from, to).join("\n")
        });
    };
    for(let i = 0; i < lines.length; i++){
        const line = lines[i];
        // 들어설 때 상태가 닫혀 있는지 검사
        if (i > chunkStart && !fenceChar && !math && line.trim() !== "" && lines[i - 1].trim() === "" && line[0] !== " " && line[0] !== "\t" && i - chunkStart >= targetLines) {
            push(chunkStart, i);
            chunkStart = i;
        }
        // 상태 갱신
        const m = /^ {0,3}(`{3,}|~{3,})/.exec(line);
        if (fenceChar) {
            if (m && m[1][0] === fenceChar && m[1].length >= fenceLen) {
                fenceChar = "";
                fenceLen = 0;
            }
        } else if (m) {
            fenceChar = m[1][0];
            fenceLen = m[1].length;
        } else {
            const count = line.split("$$").length - 1;
            if (count % 2 === 1) math = !math;
        }
    }
    push(chunkStart, lines.length);
    return chunks;
}
function tocKeyOf(mdKey) {
    return mdKey.replace(/\.md$/i, ".toc.json");
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/web/src/lib/toc.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "commentaryList",
    ()=>commentaryList,
    "extractTocUnitsWithLineRanges",
    ()=>extractTocUnitsWithLineRanges,
    "extractTocUnitsWithPageRanges",
    ()=>extractTocUnitsWithPageRanges,
    "flattenToc",
    ()=>flattenToc,
    "hasLineRange",
    ()=>hasLineRange,
    "kindForCategory",
    ()=>kindForCategory,
    "stripExt",
    ()=>stripExt,
    "tocKeyForPage",
    ()=>tocKeyForPage,
    "unitRangeLabel",
    ()=>unitRangeLabel,
    "unitRangeText",
    ()=>unitRangeText
]);
const toPage = (v)=>{
    const n = parseInt(String(v), 10);
    return isNaN(n) ? null : n;
};
function flattenToc(toc) {
    const out = [];
    let order = 0;
    (toc?.chapters || []).forEach((ch, ci)=>{
        const chKey = String(ch.chapterId ?? ci);
        out.push({
            key: chKey,
            parentKey: null,
            level: "chapter",
            label: `${ch.chapterId ?? ""} ${ch.chapterTitle ?? ""}`.trim(),
            page: toPage(ch.sections?.[0]?.page),
            order: order++
        });
        (ch.sections || []).forEach((sec, si)=>{
            const secKey = `${chKey}/${sec.sectionId ?? si}`;
            out.push({
                key: secKey,
                parentKey: chKey,
                level: "section",
                label: `${sec.sectionId ?? ""} ${sec.sectionTitle ?? ""}`.trim(),
                page: toPage(sec.page),
                order: order++
            });
            (sec.items || []).forEach((it, ii)=>{
                out.push({
                    key: `${secKey}/${ii}`,
                    parentKey: secKey,
                    level: "item",
                    label: it.name,
                    page: toPage(it.page),
                    order: order++
                });
            });
        });
    });
    return out;
}
function tocKeyForPage(nodes, page) {
    let found = null;
    for (const n of nodes){
        if (n.page != null && n.page <= page) found = n.key;
    }
    return found;
}
// OCR JSON 카테고리(13종) → 그래프 문단 종류(5종). null 이면 기본 제외.
const CATEGORY_TO_KIND = {
    개념: "정의",
    정의: "정의",
    공식: "공식",
    정리: "성질",
    성질: "성질",
    예제: "문제",
    유제: "문제",
    문제: "문제",
    해답: "해답",
    "다른 풀이": "해답"
};
function kindForCategory(category) {
    return CATEGORY_TO_KIND[(category || "").trim()] ?? null;
}
function commentaryList(toc) {
    const v = toc?.commentaryFile ?? toc?.commentary;
    if (Array.isArray(v)) return v.filter(Boolean);
    if (typeof v === "string") return v.split(",").map((s)=>s.trim()).filter(Boolean);
    return [];
}
const stripExt = (s)=>String(s || "").replace(/\.json$/i, "").replace(/\.pdf$/i, "").replace(/\.md$/i, "");
function extractTocUnitsWithPageRanges(toc, maxPage = 300) {
    if (!toc?.chapters || toc.chapters.length === 0) {
        return [
            {
                id: "all",
                title: "전체 도서",
                chapterTitle: "전체 도서",
                startPage: 1,
                endPage: maxPage,
                level: "chapter",
                order: 0
            }
        ];
    }
    const rawUnits = [];
    toc.chapters.forEach((ch, ci)=>{
        const chTitle = `${ch.chapterId ?? ""} ${ch.chapterTitle ?? ""}`.trim() || `제${ci + 1}장`;
        const chSections = ch.sections || [];
        const chPage = parseInt(String(chSections[0]?.page || 1), 10) || 1;
        if (chSections.length === 0) {
            rawUnits.push({
                id: `ch_${ci}`,
                title: chTitle,
                chapterTitle: chTitle,
                page: chPage,
                level: "chapter"
            });
        } else {
            chSections.forEach((sec, si)=>{
                const secTitle = `${sec.sectionId ?? ""} ${sec.sectionTitle ?? ""}`.trim() || `제${si + 1}절`;
                const secPage = parseInt(String(sec.page || chPage), 10) || chPage;
                rawUnits.push({
                    id: `ch_${ci}_sec_${si}`,
                    title: `${chTitle} > ${secTitle}`,
                    chapterTitle: chTitle,
                    sectionTitle: secTitle,
                    page: secPage,
                    level: "section"
                });
            });
        }
    });
    // 시작 페이지 순 정렬
    rawUnits.sort((a, b)=>a.page - b.page);
    // 다음 단원의 시작 페이지 - 1을 현재 단원의 endPage로 설정
    const result = [];
    for(let i = 0; i < rawUnits.length; i++){
        const current = rawUnits[i];
        const next = rawUnits[i + 1];
        let endPage;
        if (next && next.page > current.page) {
            endPage = next.page - 1;
        } else if (next && next.page === current.page) {
            endPage = current.page;
        } else {
            endPage = Math.max(current.page + 15, maxPage);
        }
        result.push({
            id: current.id,
            title: current.title,
            chapterTitle: current.chapterTitle,
            sectionTitle: current.sectionTitle,
            startPage: current.page,
            endPage: Math.max(current.page, endPage),
            level: current.level,
            order: i
        });
    }
    return result;
}
function extractTocUnitsWithLineRanges(lineToc, pageToc, maxPage = 300) {
    const pageUnits = extractTocUnitsWithPageRanges(pageToc, maxPage);
    return (lineToc.chapters ?? []).map((ch, ci)=>{
        const title = `${ch.chapterId ?? ""} ${ch.chapterTitle ?? ""}`.trim() || `제${ci + 1}장`;
        const pages = pageUnits.filter((u)=>u.chapterTitle === title);
        return {
            id: `line_ch_${ci}`,
            title,
            chapterTitle: title,
            startPage: pages.length ? Math.min(...pages.map((u)=>u.startPage)) : 1,
            endPage: pages.length ? Math.max(...pages.map((u)=>u.endPage)) : maxPage,
            startLine: ch.startLine || 0,
            endLine: ch.endLine || 0,
            level: "chapter",
            order: ci
        };
    });
}
const hasLineRange = (u)=>!!u.startLine && u.startLine > 0;
function unitRangeLabel(u) {
    return hasLineRange(u) ? `L${u.startLine} ~ L${u.endLine}` : `p.${u.startPage} ~ p.${u.endPage}`;
}
function unitRangeText(u) {
    return hasLineRange(u) ? `MD 라인 범위: L${u.startLine} ~ L${u.endLine}` : `페이지 범위: p.${u.startPage} ~ p.${u.endPage}`;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=web_src_0k3d9ms._.js.map