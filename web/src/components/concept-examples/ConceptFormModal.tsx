"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import MathView from "@/components/MathView";
import { api } from "@/lib/api";
import type { OntologyConceptDTO } from "@/lib/mathOntology";
import type { ConceptSourceSaveResponse } from "@/lib/server/conceptSourceEdit";

interface Props {
  concept?: OntologyConceptDTO;
  legacyId?: number;
  onClose: () => void;
  onSaved: (result: ConceptSourceSaveResponse) => void;
}

const HTML_CLASS = "text-xs text-gray-100 break-words";
const AREA = "w-full rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-gray-100 font-mono disabled:opacity-60";

// 개념 원본(MariaDB math_concepts)의 제목·본문·HTML 본문 편집. 저장하면 KG DB와 캐시까지 전파된다.
export default function ConceptFormModal({ concept, legacyId, onClose, onSaved }: Props) {
  const isLegacy = legacyId != null;
  const targetId = isLegacy ? legacyId : (concept?.id as number);
  const idParam = isLegacy ? "legacyId" : "conceptId";
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [statement, setStatement] = useState("");
  const [htmlStatement, setHtmlStatement] = useState("");

  useEffect(() => {
    const ctrl = new AbortController();
    api(`/api/math-ontology/concept-source?${idParam}=${targetId}`, { signal: ctrl.signal })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          rawTitle?: string;
          rawStatement?: string;
          htmlStatement?: string;
        };
        if (ctrl.signal.aborted) return;
        if (!res.ok) {
          setError(data.error || "원본을 불러오지 못했습니다.");
        } else {
          setTitle(data.rawTitle ?? "");
          setStatement(data.rawStatement ?? "");
          setHtmlStatement(data.htmlStatement ?? "");
          setLoaded(true);
        }
        setLoading(false);
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setError("원본을 불러오지 못했습니다.");
        setLoading(false);
      });
    return () => ctrl.abort();
  }, [idParam, targetId]);

  const close = () => {
    if (!saving) onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [saving, onClose]);

  const canSubmit = loaded && title.trim().length > 0 && !saving;

  const submit = async () => {
    if (!canSubmit) return;
    setSaving(true);
    setError(null);
    try {
      const res = await api("/api/math-ontology/concept-source", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          [idParam]: targetId,
          rawTitle: title,
          rawStatement: statement,
          htmlStatement,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || `개념 저장 실패 (HTTP ${res.status})`);
        setSaving(false);
        return;
      }
      setSaving(false);
      onSaved(data as unknown as ConceptSourceSaveResponse);
    } catch {
      setError("개념 저장 실패 (네트워크 오류)");
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        data-testid="concept-form-modal"
        className="flex h-[80vh] w-[80vw] flex-col rounded-2xl border border-white/10 bg-gray-900 shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="text-sm font-bold text-white">{isLegacy ? `개념 편집 원본 #${legacyId}` : `개념 편집 #${targetId}`}</h2>
          <button
            type="button"
            data-testid="concept-form-close"
            aria-label="닫기"
            disabled={saving}
            onClick={close}
            className="text-gray-400 hover:text-white disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 px-4 py-3">
          {loading ? (
            <div className="text-xs text-gray-400">원본을 불러오는 중입니다…</div>
          ) : (
            loaded && (
              <>
                <label className="block text-[11px] font-semibold text-gray-300">제목</label>
                <input
                  data-testid="concept-form-title"
                  type="text"
                  value={title}
                  disabled={saving}
                  onChange={(e) => setTitle(e.target.value)}
                  className={AREA}
                />
                <label className="block text-[11px] font-semibold text-gray-300">본문</label>
                <div data-testid="concept-form-statement-preview" className="rounded-lg border border-white/10 p-2">
                  <MathView text={statement} html className={HTML_CLASS} />
                </div>
                <textarea
                  data-testid="concept-form-statement"
                  rows={6}
                  value={statement}
                  disabled={saving}
                  onChange={(e) => setStatement(e.target.value)}
                  className={AREA}
                />
                <label className="block text-[11px] font-semibold text-gray-300">HTML 본문</label>
                <div data-testid="concept-form-html-statement-preview" className="rounded-lg border border-white/10 p-2">
                  <MathView text={htmlStatement} html className={HTML_CLASS} />
                </div>
                <textarea
                  data-testid="concept-form-html-statement"
                  rows={6}
                  value={htmlStatement}
                  disabled={saving}
                  onChange={(e) => setHtmlStatement(e.target.value)}
                  className={AREA}
                />
              </>
            )
          )}
          {error && (
            <div data-testid="concept-form-error" className="text-xs text-red-300">
              {error}
            </div>
          )}
        </div>
        <div className="flex shrink-0 justify-end gap-2 border-t border-white/10 px-4 py-3 text-xs">
          <button
            type="button"
            data-testid="concept-form-cancel"
            disabled={saving}
            onClick={close}
            className="px-3 py-1 rounded-lg border border-white/10 text-gray-300 hover:text-white disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="button"
            data-testid="concept-form-submit"
            disabled={!canSubmit}
            onClick={submit}
            className="px-3 py-1 rounded-lg border border-sky-500/40 text-sky-200 hover:bg-sky-500/10 disabled:opacity-50"
          >
            {saving ? "저장 중…" : "확인"}
          </button>
        </div>
      </div>
    </div>
  );
}
