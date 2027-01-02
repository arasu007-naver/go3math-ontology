"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { ClipboardButtons } from "@/components/ClipboardButtons";
import { MathJaxWrapper } from "@/components/MathView";
import { ModalImageUploader } from "@/components/ModalImageUploader";
import UnitPickerSelects from "@/components/UnitPickerSelects";
import { api } from "@/lib/api";
import { convertImportedMarkdownToMathJaxHtml } from "@/lib/importedMarkdownHtml";
import { insertTextAtSelection } from "@/lib/modalImageInsert";
import type { OntologyTrackId, OntologyTreeResponse } from "@/lib/mathOntology";
import type { ConceptSaveResponse, ConceptSource } from "@/lib/server/conceptEdit";

interface Props {
  /** 있으면 수정, 없으면 등록 */
  conceptId?: number;
  initialTitle?: string;
  initialStatement?: string;
  onClose: () => void;
  onSaved: (result: ConceptSaveResponse, title: string) => void;
  /** 수정 모드에서 '새로 등록'으로 새 개념을 만든 뒤 (모달은 열려 있다) */
  onRegistered?: (result: ConceptSaveResponse, title: string) => void;
}

/** 저장은 됐지만 Redis 캐시에 반영되지 않았을 때 덧붙일 안내. 정상이면 빈 문자열. */
export function cacheNotice({ cacheStatus }: Pick<ConceptSaveResponse, "cacheStatus">): string {
  if (cacheStatus === "memory") return " Redis에 연결되지 않아 이 서버의 메모리에만 캐시했습니다. Redis 연결 뒤 Cache KG를 눌러 주세요.";
  if (cacheStatus === "failed") return " 캐시에는 저장하지 못했습니다. Cache KG를 눌러 주세요.";
  return "";
}

const LABEL = "block text-[11px] font-semibold text-gray-300";
const FIELD = "w-full rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-gray-100 disabled:opacity-60";
const PREVIEW = "min-h-[34px] rounded-lg border border-white/10 p-2 text-gray-100 break-words";

const readJson = async <T,>(res: Response) => (await res.json().catch(() => ({}))) as T & { error?: string };

export default function ConceptFormModal({ conceptId, initialTitle = "", initialStatement = "", onClose, onSaved, onRegistered }: Props) {
  const isEdit = conceptId != null;
  const [tree, setTree] = useState<OntologyTreeResponse | null>(null);
  const [source, setSource] = useState<ConceptSource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(initialTitle);
  const [statement, setStatement] = useState(initialStatement);
  const [trackChoice, setTrackChoice] = useState<OntologyTrackId | "">("");
  const [subjectChoice, setSubjectChoice] = useState("");
  const [unitId, setUnitId] = useState("");
  const [registering, setRegistering] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const statementRef = useRef<HTMLTextAreaElement | null>(null);
  const statementSelRef = useRef<{ start: number; end: number } | null>(null);

  const handleInsertImageTag = (tag: string) => {
    const el = statementRef.current;
    const sel = statementSelRef.current;
    const start = sel?.start ?? null;
    const end = sel?.end ?? null;
    const { value, cursor } = insertTextAtSelection(statement, tag, start, end);
    setStatement(value);
    statementSelRef.current = { start: cursor, end: cursor };
    if (el && typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange?.(cursor, cursor);
      });
    }
  };

  useEffect(() => {
    const ctrl = new AbortController();
    const load = async () => {
      const [treeRes, sourceRes] = await Promise.all([
        api("/api/math-ontology/tree", { signal: ctrl.signal }),
        conceptId == null ? null : api(`/api/math-ontology/concept?conceptId=${conceptId}`, { signal: ctrl.signal }),
      ]);
      const treeData = await readJson<OntologyTreeResponse>(treeRes);
      if (!treeRes.ok || !treeData.tracks) throw new Error(treeData.error || "단원 목록을 불러오지 못했습니다.");
      const src = sourceRes ? await readJson<ConceptSource>(sourceRes) : null;
      if (sourceRes && !sourceRes.ok) throw new Error(src?.error || "개념을 불러오지 못했습니다.");
      if (ctrl.signal.aborted) return;
      setTree(treeData);
      if (src) {
        setSource(src);
        setTitle(src.title);
        setStatement(src.statement);
        setUnitId(src.unitId ?? "");
      }
    };
    load().catch((e: unknown) => {
      if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : "불러오지 못했습니다.");
    });
    return () => ctrl.abort();
  }, [conceptId]);

  const loaded = tree != null && (!isEdit || source != null);
  const tracks = tree?.tracks ?? [];
  const unitTrack = tracks.find((t) => t.subjects.some((s) => s.chapters.some((c) => c.unitId === unitId)));
  const unitSubject = unitTrack?.subjects.find((s) => s.chapters.some((c) => c.unitId === unitId));
  const trackId = trackChoice || unitTrack?.id || "";
  const subjectId = subjectChoice || (unitTrack?.id === trackId ? unitSubject?.id : "") || "";

  const changes = source
    ? {
        ...(title.trim() !== source.title.trim() ? { title } : {}),
        ...(statement.trim() !== source.statement.trim() ? { statement } : {}),
        ...(unitId && unitId !== source.unitId ? { unitId } : {}),
      }
    : null;
  const dirty = changes
    ? Object.keys(changes).length > 0
    : title !== initialTitle || statement !== initialStatement || unitId !== "";
  const canSubmit =
    loaded &&
    !saving &&
    !!title.trim() &&
    !!statement.trim() &&
    (registering ? !!unitId : isEdit ? dirty && !((trackChoice || subjectChoice) && !unitId) : !!unitId);

  // 등록은 Markdown 을 저장할 때와 같은 HTML 로 바꿔 보여 주고, 수정은 저장된 HTML 을 그대로 다룬다
  const shownStatement = useDeferredValue(statement);
  const previewHtml = useMemo(
    () => (isEdit ? shownStatement : convertImportedMarkdownToMathJaxHtml(shownStatement)),
    [isEdit, shownStatement]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving && !dirty) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [saving, dirty, onClose]);

  const submit = async () => {
    if (!canSubmit) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api("/api/math-ontology/concept", {
        method: isEdit && !registering ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isEdit && !registering ? { conceptId, ...changes } : { title, statement, unitId }),
      });
      const data = await readJson<ConceptSaveResponse>(res);
      if (!res.ok) setError(data.error || `저장 실패 (HTTP ${res.status})`);
      else if (data.kgError) {
        setError(`원본(MariaDB)은 저장했지만 KG 반영에 실패했습니다. 다시 저장해 주세요: ${data.kgError}`);
      } else if (registering) {
        const registeredTitle = title.trim();
        setNotice(`새 개념 #${data.conceptId}를 등록했습니다.${cacheNotice(data)}`);
        setRegistering(false);
        if (source) {
          setTitle(source.title);
          setStatement(source.statement);
          setUnitId(source.unitId ?? "");
        }
        setTrackChoice("");
        setSubjectChoice("");
        setSaving(false);
        onRegistered?.(data, registeredTitle);
        return;
      } else {
        onSaved(data, title.trim());
        return;
      }
    } catch {
      setError("저장 실패 (네트워크 오류)");
    }
    setSaving(false);
  };

  const disabled = !loaded || saving;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="concept-form-heading"
        data-testid="concept-form-modal"
        className="flex max-h-[88vh] w-full max-w-4xl flex-col rounded-2xl border border-white/10 bg-gray-900 shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 id="concept-form-heading" className="text-sm font-bold text-white">
            {registering ? `새 개념 등록 (개념 #${conceptId} 내용에서)` : isEdit ? `개념 수정 #${conceptId}` : "개념 등록"}
          </h2>
          <button
            type="button"
            aria-label="닫기"
            disabled={saving}
            onClick={onClose}
            className="text-gray-400 hover:text-white disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 px-4 py-3">
          <div className={LABEL}>제목 미리보기</div>
          <div data-testid="concept-form-title-preview" className={`${PREVIEW} text-sm font-bold`}>
            <MathJaxWrapper text={title} inline />
          </div>
          <label htmlFor="concept-form-title" className={LABEL}>
            제목 편집
          </label>
          <input
            id="concept-form-title"
            data-testid="concept-form-title"
            type="text"
            maxLength={255}
            value={title}
            disabled={disabled}
            onChange={(e) => setTitle(e.target.value)}
            className={FIELD}
          />

          <div className={LABEL}>본문 미리보기</div>
          <div data-testid="concept-form-statement-preview" className={`${PREVIEW} max-h-[34vh] overflow-y-auto`}>
            <MathJaxWrapper
              text={previewHtml}
              html
              className="text-xs leading-relaxed space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
            />
          </div>
          <label htmlFor="concept-form-statement" className={LABEL}>
            본문 편집 {isEdit ? "(HTML + LaTeX)" : "(Markdown 또는 HTML + LaTeX)"}
          </label>
          <textarea
            ref={statementRef}
            id="concept-form-statement"
            data-testid="concept-form-statement"
            rows={10}
            value={statement}
            disabled={disabled}
            onFocus={(e) => {
              const t = e.currentTarget;
              statementSelRef.current = { start: t.selectionStart, end: t.selectionEnd };
            }}
            onChange={(e) => {
              setStatement(e.target.value);
              statementSelRef.current = { start: e.target.selectionStart, end: e.target.selectionEnd };
            }}
            onSelect={(e) => {
              const t = e.currentTarget;
              statementSelRef.current = { start: t.selectionStart, end: t.selectionEnd };
            }}
            onBlur={(e) => {
              const t = e.currentTarget;
              statementSelRef.current = { start: t.selectionStart, end: t.selectionEnd };
            }}
            className={`${FIELD} font-mono`}
          />

          <UnitPickerSelects
            tracks={tracks}
            trackId={trackId}
            subjectId={subjectId}
            unitId={unitId}
            disabled={disabled}
            testIdPrefix="concept-form"
            onTrack={(id) => {
              setTrackChoice(id as OntologyTrackId);
              setSubjectChoice("");
              setUnitId("");
            }}
            onSubject={(id) => {
              setSubjectChoice(id);
              setUnitId("");
            }}
            onUnit={setUnitId}
          />
          {notice && (
            <p data-testid="concept-form-notice" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-200">
              {notice}
            </p>
          )}
          {!loaded && !error && <p className="text-xs text-gray-400">불러오는 중입니다…</p>}
        </div>

        <ModalImageUploader
          testIdPrefix="concept-form"
          disabled={disabled}
          targetLabel="본문 편집"
          onInsertTag={handleInsertImageTag}
        />

        <ClipboardButtons disabled={disabled} />

        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-white/10 px-4 py-3 text-xs">
          {error && (
            <p role="alert" data-testid="concept-form-error" className="mr-auto text-red-300">
              {error}
            </p>
          )}
          {isEdit && (
            <button
              type="button"
              data-testid="concept-form-register-toggle"
              disabled={disabled}
              onClick={() => {
                setRegistering((r) => !r);
                setError(null);
                setNotice(null);
              }}
              className="px-3 py-1 rounded-lg border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/10 disabled:opacity-50"
            >
              {registering ? "수정으로 돌아가기" : "새로 등록"}
            </button>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="px-3 py-1 rounded-lg border border-white/10 text-gray-300 hover:text-white disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="button"
            data-testid="concept-form-submit"
            disabled={!canSubmit}
            onClick={() => void submit()}
            className="px-3 py-1 rounded-lg border border-sky-500/40 text-sky-200 hover:bg-sky-500/10 disabled:opacity-50"
          >
            {saving ? "저장 중…" : isEdit && !registering ? "저장" : "등록"}
          </button>
        </div>
      </div>
    </div>
  );
}
