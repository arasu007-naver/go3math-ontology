"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { ClipboardButtons } from "@/components/ClipboardButtons";
import MathView from "@/components/MathView";
import { ModalImageUploader } from "@/components/ModalImageUploader";
import UnitPickerSelects from "@/components/UnitPickerSelects";
import { api } from "@/lib/api";
import { insertTextAtSelection } from "@/lib/modalImageInsert";
import type { OntologyProblemDTO, OntologyTreeResponse } from "@/lib/mathOntology";
import type { QuestionUnitCreateResponse, QuestionUnitSaveResponse } from "@/lib/server/questionUnitEdit";

interface Props {
  problem?: OntologyProblemDTO;
  legacyQuestionUnitId?: number;
  conceptId: number | null;
  onClose: () => void;
  onSaved: (result: QuestionUnitSaveResponse) => void;
  /** '새로 등록'으로 새 문제를 만든 뒤 (모달은 열려 있다) */
  onRegistered?: (result: QuestionUnitCreateResponse) => void;
  local?: { onApply: (values: { problemHtml: string; solutionHtml: string; answerHtml: string }) => void };
}

const HTML_CLASS = "text-xs text-gray-100 break-words";
const AREA = "w-full rounded-lg border border-white/10 bg-black/30 p-2 text-xs text-gray-100 font-mono disabled:opacity-60";

export default function UnitFormModal({ problem, legacyQuestionUnitId, conceptId, onClose, onSaved, onRegistered, local }: Props) {
  const isLocal = !!local;
  const isLegacy = legacyQuestionUnitId != null;
  const idParam = isLegacy ? "legacyQuestionUnitId" : "problemId";
  const targetId = isLegacy ? legacyQuestionUnitId : (problem?.id as number);
  const [loaded, setLoaded] = useState(isLocal);
  const [loading, setLoading] = useState(!isLocal);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statement, setStatement] = useState(isLocal ? problem?.problemHtml ?? "" : "");
  const [note, setNote] = useState(isLocal ? problem?.solutionHtml ?? "" : "");
  const [choice, setChoice] = useState("");
  const [answer, setAnswer] = useState(isLocal ? problem?.answerHtml ?? "" : "");
  const [registering, setRegistering] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [tree, setTree] = useState<OntologyTreeResponse | null>(null);
  const treeRequested = useRef(false);
  const [trackId, setTrackId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [unitId, setUnitId] = useState("");
  const origRef = useRef({ statement: "", note: "", choice: "", answer: "" });
  const [origLegacyId, setOrigLegacyId] = useState<number | null>(null);
  const [activeField, setActiveField] = useState<"statement" | "note" | "choice">("statement");
  const statementRef = useRef<HTMLTextAreaElement | null>(null);
  const noteRef = useRef<HTMLTextAreaElement | null>(null);
  const choiceRef = useRef<HTMLTextAreaElement | null>(null);
  const selMapRef = useRef<Record<"statement" | "note" | "choice", { start: number; end: number } | null>>({
    statement: null,
    note: null,
    choice: null,
  });

  const recordSel = (field: "statement" | "note" | "choice", el: HTMLTextAreaElement) => {
    setActiveField(field);
    selMapRef.current[field] = { start: el.selectionStart, end: el.selectionEnd };
  };

  const handleInsertImageTag = (tag: string) => {
    const field = activeField === "choice" && isLocal ? "statement" : activeField;
    const current = field === "note" ? note : field === "choice" ? choice : statement;
    const refEl = field === "note" ? noteRef.current : field === "choice" ? choiceRef.current : statementRef.current;
    const sel = selMapRef.current[field];
    const start = sel?.start ?? null;
    const end = sel?.end ?? null;
    const { value, cursor } = insertTextAtSelection(current, tag, start, end);
    if (field === "note") setNote(value);
    else if (field === "choice") setChoice(value);
    else setStatement(value);
    selMapRef.current[field] = { start: cursor, end: cursor };
    if (refEl && typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => {
        refEl.focus();
        refEl.setSelectionRange?.(cursor, cursor);
      });
    }
  };

  const activeFieldLabel =
    activeField === "note" ? "해답/풀이" : activeField === "choice" && !isLocal ? "선택문" : "문제본문";

  useEffect(() => {
    if (isLocal) return;
    const ctrl = new AbortController();
    api(`/api/math-ontology/question-unit?${idParam}=${targetId}`, { signal: ctrl.signal })
      .then(async (res) => {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          rawStatement?: string;
          rawNoteStatement?: string;
          rawChoiceStatement?: string;
          answer?: string;
          legacyQuestionUnitId?: number;
        };
        if (ctrl.signal.aborted) return;
        if (!res.ok) {
          setError(data.error || "원본을 불러오지 못했습니다.");
        } else {
          setStatement(data.rawStatement ?? "");
          setNote(data.rawNoteStatement ?? "");
          setChoice(data.rawChoiceStatement ?? "");
          setAnswer(data.answer ?? "");
          origRef.current = {
            statement: data.rawStatement ?? "",
            note: data.rawNoteStatement ?? "",
            choice: data.rawChoiceStatement ?? "",
            answer: data.answer ?? "",
          };
          setOrigLegacyId(data.legacyQuestionUnitId ?? null);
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
  }, [idParam, targetId, isLocal]);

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

  const canSubmit = loaded && statement.trim().length > 0 && !saving && (!registering || !!unitId);

  const toggleRegistering = () => {
    const next = !registering;
    setRegistering(next);
    setError(null);
    setNotice(null);
    if (next && !treeRequested.current) {
      treeRequested.current = true;
      api("/api/math-ontology/tree")
        .then(async (res) => {
          const data = (await res.json().catch(() => ({}))) as OntologyTreeResponse;
          if (!res.ok || !data.tracks) throw new Error("tree");
          setTree(data);
        })
        .catch(() => {
          treeRequested.current = false;
          setError("단원 목록을 불러오지 못했습니다.");
        });
    }
  };

  const unitName = () => {
    for (const t of tree?.tracks ?? [])
      for (const sub of t.subjects) {
        const c = sub.chapters.find((ch) => ch.unitId === unitId);
        if (c) return c.name;
      }
    return unitId;
  };

  const register = async () => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api("/api/math-ontology/question-unit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId,
          rawStatement: statement,
          rawNoteStatement: note,
          rawChoiceStatement: choice,
          answer,
          ...((isLegacy ? legacyQuestionUnitId : origLegacyId) != null
            ? { fromLegacyQuestionUnitId: isLegacy ? legacyQuestionUnitId : origLegacyId }
            : {}),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || `문제 등록 실패 (HTTP ${res.status})`);
        setSaving(false);
        return;
      }
      const result = data as unknown as QuestionUnitCreateResponse;
      setNotice(
        `새 문제 #${result.problemId}를 ${unitName()}에 등록했습니다.` +
          (result.kgSync?.error ? ` KG 반영 오류: ${result.kgSync.error}` : "")
      );
      setRegistering(false);
      setStatement(origRef.current.statement);
      setNote(origRef.current.note);
      setChoice(origRef.current.choice);
      setAnswer(origRef.current.answer);
      setSaving(false);
      onRegistered?.(result);
    } catch {
      setError("문제 등록 실패 (네트워크 오류)");
      setSaving(false);
    }
  };

  const submit = async () => {
    if (!canSubmit) return;
    if (registering) {
      await register();
      return;
    }
    if (local) {
      local.onApply({ problemHtml: statement, solutionHtml: note, answerHtml: answer });
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {
        [idParam]: targetId,
        ...(conceptId != null ? { conceptId } : {}),
        rawStatement: statement,
        rawNoteStatement: note,
        rawChoiceStatement: choice,
        answer,
      };
      const res = await api("/api/math-ontology/question-unit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || `문제 저장 실패 (HTTP ${res.status})`);
        setSaving(false);
        return;
      }
      setSaving(false);
      onSaved(data as unknown as QuestionUnitSaveResponse);
    } catch {
      setError("문제 저장 실패 (네트워크 오류)");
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
        data-testid="unit-form-modal"
        className="flex h-[80vh] w-[80vw] flex-col rounded-2xl border border-white/10 bg-gray-900 shadow-2xl"
      >
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="text-sm font-bold text-white">{registering ? `새 문제 등록 (원본 #${isLegacy ? legacyQuestionUnitId : problem?.externalId ?? origLegacyId}` + " 내용에서)" : isLegacy ? `문제 편집 원본 #${legacyQuestionUnitId}` : `문제 편집 #${problem?.externalId}`}</h2>
          <button
            type="button"
            data-testid="unit-form-close"
            aria-label="닫기"
            disabled={saving}
            onClick={close}
            className="text-gray-400 hover:text-white disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div data-testid="unit-form-body" className="flex-1 min-h-0 overflow-y-auto space-y-2 px-4 py-3">
          {loading ? (
            <div className="text-xs text-gray-400">원본을 불러오는 중입니다…</div>
          ) : (
            loaded && (
              <>
                {registering && (
                  <UnitPickerSelects
                    tracks={tree?.tracks ?? []}
                    trackId={trackId}
                    subjectId={subjectId}
                    unitId={unitId}
                    disabled={saving || !tree}
                    testIdPrefix="unit-form"
                    onTrack={(id) => {
                      setTrackId(id);
                      setSubjectId("");
                      setUnitId("");
                    }}
                    onSubject={(id) => {
                      setSubjectId(id);
                      setUnitId("");
                    }}
                    onUnit={setUnitId}
                  />
                )}
                <label className="block text-[11px] font-semibold text-gray-300">문제본문</label>
                <div data-testid="unit-form-statement-preview" className="rounded-lg border border-white/10 p-2">
                  <MathView text={statement} html className={HTML_CLASS} />
                </div>
                <textarea
                  ref={statementRef}
                  data-testid="unit-form-statement"
                  rows={6}
                  value={statement}
                  disabled={saving}
                  onFocus={(e) => recordSel("statement", e.currentTarget)}
                  onSelect={(e) => recordSel("statement", e.currentTarget)}
                  onBlur={(e) => {
                    selMapRef.current.statement = {
                      start: e.currentTarget.selectionStart,
                      end: e.currentTarget.selectionEnd,
                    };
                  }}
                  onChange={(e) => {
                    setStatement(e.target.value);
                    recordSel("statement", e.currentTarget);
                  }}
                  className={AREA}
                />
                <label className="block text-[11px] font-semibold text-gray-300">해답/풀이</label>
                <div data-testid="unit-form-note-preview" className="rounded-lg border border-white/10 p-2">
                  <MathView text={note} html className={HTML_CLASS} />
                </div>
                <textarea
                  ref={noteRef}
                  data-testid="unit-form-note"
                  rows={6}
                  value={note}
                  disabled={saving}
                  onFocus={(e) => recordSel("note", e.currentTarget)}
                  onSelect={(e) => recordSel("note", e.currentTarget)}
                  onBlur={(e) => {
                    selMapRef.current.note = {
                      start: e.currentTarget.selectionStart,
                      end: e.currentTarget.selectionEnd,
                    };
                  }}
                  onChange={(e) => {
                    setNote(e.target.value);
                    recordSel("note", e.currentTarget);
                  }}
                  className={AREA}
                />
                {!isLocal && (
                  <>
                    <label className="block text-[11px] font-semibold text-gray-300">선택문</label>
                    <textarea
                      ref={choiceRef}
                      data-testid="unit-form-choice"
                      rows={3}
                      value={choice}
                      disabled={saving}
                      onFocus={(e) => recordSel("choice", e.currentTarget)}
                      onSelect={(e) => recordSel("choice", e.currentTarget)}
                      onBlur={(e) => {
                        selMapRef.current.choice = {
                          start: e.currentTarget.selectionStart,
                          end: e.currentTarget.selectionEnd,
                        };
                      }}
                      onChange={(e) => {
                        setChoice(e.target.value);
                        recordSel("choice", e.currentTarget);
                      }}
                      className={AREA}
                    />
                  </>
                )}
                <label className="block text-[11px] font-semibold text-gray-300">답</label>
                <input
                  data-testid="unit-form-answer"
                  type="text"
                  value={answer}
                  disabled={saving}
                  onChange={(e) => setAnswer(e.target.value)}
                  className={AREA}
                />
              </>
            )
          )}
          {notice && (
            <div data-testid="unit-form-notice" className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-xs text-emerald-200">
              {notice}
            </div>
          )}
          {error && (
            <div data-testid="unit-form-error" className="text-xs text-red-300">
              {error}
            </div>
          )}
        </div>
        <ModalImageUploader
          testIdPrefix="unit-form"
          disabled={!loaded || saving}
          targetLabel={activeFieldLabel}
          onInsertTag={handleInsertImageTag}
        />
        <ClipboardButtons disabled={!loaded || saving} />
        <div className="flex shrink-0 justify-end gap-2 border-t border-white/10 px-4 py-3 text-xs">
          {!isLocal && (
            <button
              type="button"
              data-testid="unit-form-register-toggle"
              disabled={!loaded || saving}
              onClick={toggleRegistering}
              className="mr-auto px-3 py-1 rounded-lg border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/10 disabled:opacity-50"
            >
              {registering ? "수정으로 돌아가기" : "새로 등록"}
            </button>
          )}
          <button
            type="button"
            data-testid="unit-form-cancel"
            disabled={saving}
            onClick={close}
            className="px-3 py-1 rounded-lg border border-white/10 text-gray-300 hover:text-white disabled:opacity-50"
          >
            취소
          </button>
          <button
            type="button"
            data-testid="unit-form-submit"
            disabled={!canSubmit}
            onClick={submit}
            className="px-3 py-1 rounded-lg border border-sky-500/40 text-sky-200 hover:bg-sky-500/10 disabled:opacity-50"
          >
            {saving ? "저장 중…" : registering ? "등록" : "확인"}
          </button>
        </div>
      </div>
    </div>
  );
}
