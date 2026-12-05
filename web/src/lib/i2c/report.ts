// §15 리포트(마크다운). 숫자만 받고 그리는 순수 함수.
export type ReportData = {
  job: { id: string; kind: string; env: string; dryRun: boolean; scope: unknown; promptVersions: unknown; modelVersions: unknown; status: string; costUsd: number };
  statuses: Record<string, number>;
  reasons: Record<string, number>;
  unbound: number; // auto_confirmed 중 바인딩 없음
  groups: { book: string; domain: string; total: number; agreed: number }[]; // 도서·내적/외적 범주별 일치율
  jevChoice: { gemini: number; claude: number; confidence: number[] };
  models: { model: string; calls: number; failed: number; avgLatencyMs: number; inputTokens: number; outputTokens: number; costUsd: number }[];
  pilot?: { byPath: Record<string, { n: number; correct: number }>; secondary: { tp: number; fp: number; fn: number } } | null;
  orderMissingConcepts?: string[];
};

const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(1)}%` : "-");
const usd = (n: number) => `$${n.toFixed(4)}`;

export function confidenceBuckets(xs: number[]): string {
  const b = [0, 0, 0, 0, 0];
  for (const x of xs) b[Math.min(4, Math.floor(x * 5))]++;
  return ["0~0.2", "0.2~0.4", "0.4~0.6", "0.6~0.8", "0.8~1"].map((l, i) => `${l}: ${b[i]}`).join(", ");
}

export function renderReport(d: ReportData, date = new Date().toISOString().slice(0, 10)): string {
  const s = d.statuses;
  const processed = Object.values(s).reduce((a, b) => a + b, 0);
  const skipped = s.skipped_no_term ?? 0;
  const decided = processed - skipped;
  const reviewed = s.reviewed ?? 0;
  const jevCalls = d.jevChoice.gemini + d.jevChoice.claude;
  const lines = [
    `# i2c 리포트 — ${d.job.kind} (${date})`,
    "",
    `- 실행 id: ${d.job.id} / env: ${d.job.env} / dry-run: ${d.job.dryRun} / 상태: ${d.job.status}`,
    `- 범위: ${JSON.stringify(d.job.scope)}`,
    `- 프롬프트: ${JSON.stringify(d.job.promptVersions)} / 모델: ${JSON.stringify(d.job.modelVersions)}`,
    "",
    "## 처리 결과",
    "",
    `- 처리 ${processed} / auto_confirmed ${s.auto_confirmed ?? 0} (일치율 ${pct(s.auto_confirmed ?? 0, decided)}, 그중 unbound ${d.unbound}) / reviewed ${reviewed} (JEV 호출률 ${pct(jevCalls, decided)})`,
    `- human_review ${s.human_review ?? 0} / needs_review ${s.needs_review ?? 0} / pending ${s.pending ?? 0} / skipped ${skipped}`,
    `- human_review 사유별: ${Object.entries(d.reasons).map(([k, v]) => `${k} ${v}`).join(", ") || "없음"}`,
    "",
    "## 도서·내적/외적 범주별 일치율",
    "",
    "| 도서 | 범주 | 처리 | 일치 | 일치율 |",
    "|---|---|---|---|---|",
    ...d.groups.map((g) => `| ${g.book} | ${g.domain} | ${g.total} | ${g.agreed} | ${pct(g.agreed, g.total)} |`),
    "",
    "## JEV 선택 분포",
    "",
    `- Gemini 제안 ${d.jevChoice.gemini} / Claude 제안 ${d.jevChoice.claude}`,
    `- confidence 분포: ${confidenceBuckets(d.jevChoice.confidence)}`,
    "",
    "## 모델별",
    "",
    "| 모델 | 호출 | 실패율 | 평균 지연 | 입력 토큰 | 출력 토큰 | 비용 |",
    "|---|---|---|---|---|---|---|",
    ...d.models.map((m) => `| ${m.model} | ${m.calls} | ${pct(m.failed, m.calls)} | ${Math.round(m.avgLatencyMs)}ms | ${m.inputTokens} | ${m.outputTokens} | ${usd(m.costUsd)} |`),
    "",
    `합계 비용 ${usd(d.models.reduce((a, m) => a + m.costUsd, 0))}`,
  ];
  if (d.pilot) {
    const all = Object.values(d.pilot.byPath).reduce((a, x) => ({ n: a.n + x.n, correct: a.correct + x.correct }), { n: 0, correct: 0 });
    const { tp, fp, fn } = d.pilot.secondary;
    const label: Record<string, string> = { agreement: "일치", jev: "JEV", manual: "수동" };
    lines.push(
      "",
      "## 파일럿 정확도(사람 라벨 대비)",
      "",
      ...Object.entries(d.pilot.byPath).map(([k, v]) => `- ${label[k] ?? k} 경로 주 개념 정확도: ${pct(v.correct, v.n)} (${v.correct}/${v.n})`),
      `- 전체: ${pct(all.correct, all.n)} (${all.correct}/${all.n})`,
      `- 관련 개념 정밀도 ${pct(tp, tp + fp)}, 재현율 ${pct(tp, tp + fn)}`
    );
  }
  if (d.orderMissingConcepts?.length) lines.push("", "## 순서 필드 누락 개념", "", d.orderMissingConcepts.join(", "));
  return lines.join("\n") + "\n";
}

// 파일럿 채점: 결정 경로별 주 개념 정확도(바인딩 없음 = null 도 정답이 될 수 있다), 관련 개념 정밀도·재현율
export function scorePilot(rows: { decisionSource: string | null; primary: string | null; secondary: string[]; labelPrimary: string | null; labelSecondary: string[] }[]): NonNullable<ReportData["pilot"]> {
  const byPath: Record<string, { n: number; correct: number }> = {};
  let tp = 0, fp = 0, fn = 0;
  for (const r of rows) {
    const path = r.decisionSource ?? "undecided";
    const b = (byPath[path] ??= { n: 0, correct: 0 });
    b.n++;
    if ((r.primary ?? null) === (r.labelPrimary ?? null)) b.correct++;
    const want = new Set(r.labelSecondary);
    for (const s of r.secondary) {
      if (want.has(s)) tp++;
      else fp++;
    }
    for (const s of r.labelSecondary) if (!r.secondary.includes(s)) fn++;
  }
  return { byPath, secondary: { tp, fp, fn } };
}

// §16.1 p2c 결과로 보는 모델 채택 성향. 기출문제 정확도를 색인 정확도로 읽지 않는다(참고치).
export type BiasData = {
  total: number; agree: number; disagree: number;
  reviewed: { gemini: number; claude: number; meanConfidence: number };
  lowConf: { gemini: number; claude: number; meanConfidence: number };
  overridden: { kept: number; changed: number };
};
export function renderBias(d: BiasData, date = new Date().toISOString().slice(0, 10)): string {
  const rv = d.reviewed.gemini + d.reviewed.claude;
  const lc = d.lowConf.gemini + d.lowConf.claude;
  return [
    `# i2c p2c-bias — p2c 불일치 건에서 본 모델 채택 성향 (${date})`,
    "",
    "> 기출문제(p2c) 결과를 색인 정확도로 바꾸어 읽지 않는다. 같은 어댑터·모델 버전의 치우침을 보는 참고치다. p2c 테이블은 읽기만 했다.",
    "",
    `- p2c 처리 ${d.total} / 주 개념 일치 ${d.agree} (${pct(d.agree, d.total)}) / 불일치 ${d.disagree} (${pct(d.disagree, d.total)})`,
    `- 은 라벨(reviewed, JEV 확신도 ≥ 임계): ${rv}건, 평균 confidence ${d.reviewed.meanConfidence.toFixed(2)} — Gemini 제안 ${d.reviewed.gemini} (${pct(d.reviewed.gemini, rv)}), Claude 제안 ${d.reviewed.claude} (${pct(d.reviewed.claude, rv)})`,
    `- 저확신 human_review(라벨로 쓰지 않음): ${lc}건, 평균 confidence ${d.lowConf.meanConfidence.toFixed(2)} — Gemini ${d.lowConf.gemini}, Claude ${d.lowConf.claude}`,
    `- 수동 수정(JEV 이후): JEV 선택 유지 ${d.overridden.kept}, 변경 ${d.overridden.changed}`,
    "",
    "모델별 채택률 = 은 라벨 중 그 모델의 주 개념이 채택된 비율이다. 한 모델이 높다고 항상 맞다는 뜻은 아니다.",
  ].join("\n") + "\n";
}
