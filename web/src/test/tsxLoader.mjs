// 컴포넌트 테스트용 Node 로더: TS/TSX를 typescript로 변환하고 `@/` 별칭과 확장자 없는 import를 푼다.
// MathView·UnitChanger·lucide-react는 가벼운 스텁으로 대체한다.
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import ts from "typescript";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STUBS = path.join(SRC, "test", "stubs");
const STUB_MAP = {
  "@/components/MathView": "MathView.tsx",
  "@/components/graph/UnitChanger": "UnitChanger.tsx",
  "lucide-react": "lucide.tsx",
  "next/navigation": "nextNavigation.ts",
  "next/link": "nextLink.tsx",
  "@/lib/server/auth": "routeAuth.ts",
  "@/lib/server/workLog": "routeWorkLog.ts",
  "@/lib/server/kgCacheWarm": "routeCacheWarm.ts",
};

function withExt(base) {
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const p = base + ext;
    if (existsSync(p) && /\.(tsx?|mjs)$/.test(p)) return p;
  }
  return null;
}

export async function resolve(specifier, context, next) {
  if (STUB_MAP[specifier]) {
    return { url: pathToFileURL(path.join(STUBS, STUB_MAP[specifier])).href, shortCircuit: true };
  }
  let base = null;
  if (specifier.startsWith("@/")) base = path.join(SRC, specifier.slice(2));
  else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  }
  if (base) {
    const p = withExt(base);
    if (p) return { url: pathToFileURL(p).href, shortCircuit: true };
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (/\.tsx?$/.test(url) && url.startsWith("file:")) {
    const source = await readFile(fileURLToPath(url), "utf8");
    const out = ts.transpileModule(source, {
      fileName: fileURLToPath(url),
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    });
    return { format: "module", source: out.outputText, shortCircuit: true };
  }
  return next(url, context);
}
