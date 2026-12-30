// 중등 수학 3종 통합 온톨로지(수력충전 + 바이블 중학교 도형 + 과학고 수학불패 필수 유형)를
//   1) Markdown + LaTeX → MathJaxWrapper 호환 HTML + MathJax LaTeX 변환 & 실제 @mathjax/src 0-오류 검증
//      - 과학고 수학불패 필수 유형: 문제항 = 문제만, 해답(풀이)항 = [출제의도] ${키포인트}<br />${풀이}
//   2) 원본 MariaDB (math_concepts 259건, question_units 1,368건)에 멱등 저장(written_by = 'seed:middle-kg-v1:<id>')
//   3) PostgreSQL Knowledge Graph DB (kg.math_concepts.source_id = MariaDB math_concepts.id,
//      kg.problems.legacy_question_unit_id = MariaDB question_units.id)에 1:1 연결 + 계층구조 1·2 적재
//      (방안 A: 최상위 단원 L1-* primary + 중학 학년과목 cur:중학 수학 1~3 + 중학 대단원 L3-MID1~3-*)
//
// 기본은 DRY RUN(MariaDB·PostgreSQL 양쪽 트랜잭션 내 전체 반영·검증 후 ROLLBACK). --write 를 주어야 커밋한다.
// --restore: seed:middle-kg-v1:* 데이터를 양쪽 DB에서 원복한다(역시 --write 가 있어야 커밋).
// 사용: npm run db:import-middle-kg -- [--write] | [--restore [--write]]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";
import { handEditedProblems } from "./lib/handEditedProblems.ts";
import { refreshKgCache } from "./lib/refreshKgCache.mjs";
import mysql, { type ResultSetHeader, type RowDataPacket } from "mysql2/promise";
import {
  convertAndValidateMathJaxHtml,
  preprocessMarkdownForMathJax,
  validateMathJaxHtml,
} from "../src/lib/mathjaxHtml.ts";
import { stripHtml } from "../src/lib/server/legacyDb.ts";

const WRITER_PREFIX = "seed:middle-kg-v1";
const LEGACY_WRITER_FLAT = "seed:middle-kg-v1"; // 이전 버전 PG 적재 호환용
const SOURCE_TAG = "middle-kg";
const OLD_FIRST_SOURCE_ID = -300001;
const OLD_LAST_SOURCE_ID = -300999;

const DOMAIN_TO_L1: Record<string, string> = {
  I: "L1-NUM",
  II: "L1-EXPR",
  III: "L1-EQ",
  IV: "L1-FUNC",
  V: "L1-GEO",
  VI: "L1-PROB",
};

// MariaDB math_concepts.math_field ENUM 매핑
const DOMAIN_TO_MARIA_FIELD: Record<string, string> = {
  I: "NUMBERS",
  II: "ALGEBRA",
  III: "ALGEBRA",
  IV: "ALGEBRA",
  V: "GEOMETRY",
  VI: "COMBINATORICS",
};

const STATS_UNITS = new Set(["V-01", "V-02", "V-03", "V-07", "V-08"]);

// 중등 학년별 대단원(L3-MID1/2/3-*) 매핑
const UNIT_KEY_TO_L3: Record<string, string> = {
  "I-01": "L3-MID1-01",
  "I-02": "L3-MID1-01",
  "I-03": "L3-MID1-01",
  "I-04": "L3-MID1-01",
  "I-05": "L3-MID1-02",
  "I-06": "L3-MID1-02",
  "I-07": "L3-MID2-01",
  "I-08": "L3-MID2-01",
  "I-09": "L3-MID3-01",
  "I-10": "L3-MID3-01",
  "I-11": "L3-MID3-02",
  "I-12": "L3-MID3-02",
  "II-01": "L3-MID1-03",
  "II-02": "L3-MID1-03",
  "II-06": "L3-MID2-02",
  "II-07": "L3-MID2-02",
  "II-14": "L3-MID3-03",
  "II-15": "L3-MID3-03",
  "II-16": "L3-MID3-03",
  "II-03": "L3-MID1-04",
  "II-04": "L3-MID1-04",
  "II-05": "L3-MID1-04",
  "II-08": "L3-MID2-03",
  "II-09": "L3-MID2-03",
  "II-10": "L3-MID2-03",
  "II-11": "L3-MID2-04",
  "II-12": "L3-MID2-04",
  "II-13": "L3-MID2-04",
  "II-17": "L3-MID3-04",
  "II-18": "L3-MID3-04",
  "II-19": "L3-MID3-04",
  "III-01": "L3-MID1-05",
  "III-02": "L3-MID1-05",
  "III-03": "L3-MID1-05",
  "III-04": "L3-MID2-05",
  "III-05": "L3-MID2-05",
  "III-06": "L3-MID2-05",
  "III-07": "L3-MID2-05",
  "III-08": "L3-MID2-06",
  "III-09": "L3-MID2-06",
  "III-10": "L3-MID3-05",
  "III-11": "L3-MID3-05",
  "III-12": "L3-MID3-06",
  "III-13": "L3-MID3-06",
  "IV-01": "L3-MID1-06",
  "IV-02": "L3-MID1-06",
  "IV-03": "L3-MID1-06",
  "IV-04": "L3-MID1-06",
  "IV-05": "L3-MID1-07",
  "IV-06": "L3-MID1-07",
  "IV-07": "L3-MID1-08",
  "IV-08": "L3-MID1-08",
  "IV-09": "L3-MID1-09",
  "IV-10": "L3-MID1-09",
  "IV-11": "L3-MID1-09",
  "IV-12": "L3-MID2-07",
  "IV-13": "L3-MID2-07",
  "IV-14": "L3-MID2-08",
  "IV-15": "L3-MID2-08",
  "IV-16": "L3-MID2-08",
  "IV-17": "L3-MID2-09",
  "IV-18": "L3-MID2-09",
  "IV-19": "L3-MID2-09",
  "IV-20": "L3-MID2-09",
  "IV-21": "L3-MID2-10",
  "IV-22": "L3-MID2-10",
  "IV-23": "L3-MID3-07",
  "IV-24": "L3-MID3-08",
  "IV-25": "L3-MID3-09",
  "IV-26": "L3-MID3-09",
  "IV-27": "L3-MID3-09",
  "IV-28": "L3-MID3-09",
  "V-01": "L3-MID1-10",
  "V-02": "L3-MID1-10",
  "V-03": "L3-MID1-10",
  "V-04": "L3-MID2-11",
  "V-05": "L3-MID2-12",
  "V-06": "L3-MID2-12",
  "V-07": "L3-MID3-10",
  "V-08": "L3-MID3-11",
};

const CONCEPT_ID_TO_L3_OVERRIDE: Record<string, string> = {
  "V-C13": "L3-MID1-11",
  "V-C14": "L3-MID3-10",
  "G-C01": "L3-MID1-06",
  "G-C02": "L3-MID2-09",
  "G-C03": "L3-MID1-07",
  "G-C04": "L3-MID2-07",
  "G-C05": "L3-MID1-08",
  "G-C06": "L3-MID1-09",
  "G-C07": "L3-MID2-07",
  "G-C08": "L3-MID2-07",
  "G-C09": "L3-MID2-09",
  "G-C10": "L3-MID2-09",
  "G-C11": "L3-MID2-09",
  "G-C12": "L3-MID2-07",
  "G-C13": "L3-MID2-09",
  "G-C14": "L3-MID2-09",
  "G-C15": "L3-MID2-09",
  "G-C16": "L3-MID2-09",
  "G-C17": "L3-MID2-07",
  "G-C18": "L3-MID2-07",
  "G-C19": "L3-MID2-08",
  "G-C20": "L3-MID2-08",
  "G-C21": "L3-MID2-10",
  "G-C22": "L3-MID2-10",
  "G-C23": "L3-MID2-10",
  "G-C24": "L3-MID2-10",
  "G-C25": "L3-MID3-07",
  "G-C26": "L3-MID3-09",
  "G-C27": "L3-MID3-09",
  "G-C28": "L3-MID3-09",
  "G-C29": "L3-MID3-09",
  "G-C30": "L3-MID3-09",
};

const SECTION_TO_UNIT_RELATION: Record<string, string> = {
  advanced_essential: "essential_type",
  review: "domain_review",
  bridge: "high_bridge",
  appendix_example: "appendix_example",
  test: "unit_test",
};

function middleSubjectIdOf(l3UnitId: string | null): string | null {
  if (!l3UnitId) return null;
  const m = /^L3-MID([1-3])-/.exec(l3UnitId);
  return m ? `cur:중학 수학 ${m[1]}` : null;
}

function mariaCurriculumTypeOf(l3UnitId: string | null): string {
  if (l3UnitId?.startsWith("L3-MID1-")) return "MIDDLESCHOOL_1";
  if (l3UnitId?.startsWith("L3-MID2-")) return "MIDDLESCHOOL_2";
  return "MIDDLESCHOOL_3";
}

// MariaDB utf8(3-byte BMP) 안전 처리: 4바이트 이모지/보충문자 제거
function toMariaUtf8(s: string): string {
  let out = "";
  for (const ch of s) {
    if ((ch.codePointAt(0) ?? 0) <= 0xffff) out += ch;
  }
  return out;
}

// question_units.answer(varchar(127)) 안전 축약
function shortAnswerForMaria(answerHtml: string): string {
  const plain = toMariaUtf8(stripHtml(answerHtml)).replace(/\s+/g, " ").trim();
  if (plain.length <= 127) return plain;
  return `${plain.slice(0, 124)}...`;
}

interface RawConcept {
  id: string;
  conceptNum: number;
  title: string;
  grade?: string;
  highSchoolLink?: string;
  content?: string;
  property?: string;
  proof?: string;
  relatedProblemId?: string;
}

interface RawUnit {
  unitKey: string;
  originalDomain?: string;
  unitNum?: number;
  unitTitle: string;
  grade?: string;
  highSchoolLink?: string;
  concepts: RawConcept[];
}

interface RawProblem {
  id: string;
  topLevelId: string;
  originalDomain?: string;
  sectionType: string;
  sectionLabel?: string;
  unitRange?: string;
  unitNum?: number | null;
  unitTitle?: string;
  grade?: string;
  conceptId?: string;
  conceptNum?: number | null;
  conceptTitle?: string;
  highSchoolLink?: string;
  problemNum?: number | null;
  examTag?: string;
  linkedFrom?: unknown;
  flags?: unknown[];
  keyPoint?: string;
  hint?: string;
  problem: string;
  answer: string;
  solution?: string;
  questionFormat?: string;
  conceptNotes?: unknown[];
}

interface RawDomain {
  id: string;
  title: string;
  units: RawUnit[];
  problems: RawProblem[];
}

interface RawDataset {
  domains: RawDomain[];
}

const write = process.argv.includes("--write");
const restore = process.argv.includes("--restore");

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const datasetPath = path.resolve(scriptDir, "../../docs/ontology/수력충전_중등수학_개념총정리-paired.json");

const pgConnStr = process.env.DATABASE_URL || process.env.KG_DATABASE_URL_DEV;
const mariaDsn = process.env.MARIADB_DSN;
if (!mariaDsn) throw new Error("MARIADB_DSN 환경변수가 설정되지 않았습니다.");

function classifyConcept(
  c: RawConcept,
  unitKey: string
): {
  bucket: "suryuk" | "bible" | "bulpae";
  conceptType: string;
  schoolType: string;
} {
  if (c.id.startsWith("G-C") || unitKey.startsWith("G-")) {
    return { bucket: "bible", conceptType: "THEOREM", schoolType: "MIDDLESCHOOL" };
  }
  if (c.id.startsWith("SB-C") || unitKey.startsWith("SB-")) {
    return { bucket: "bulpae", conceptType: "DETAIL", schoolType: "MIDDLESCHOOL" };
  }
  return { bucket: "suryuk", conceptType: "DEFINITION", schoolType: "MIDDLESCHOOL" };
}

function buildRawStatementMd(c: RawConcept, bucket: "suryuk" | "bible" | "bulpae"): string {
  if (bucket === "bible" && (c.property || c.proof)) {
    const parts: string[] = [];
    if (c.property?.trim()) parts.push(`##### 도형의 성질\n\n${c.property.trim()}`);
    if (c.proof?.trim()) parts.push(`##### 증명\n\n${c.proof.trim()}`);
    if (parts.length) return parts.join("\n\n");
  }
  return (c.content ?? "").trim();
}

function sourceBookOf(sectionType: string): string {
  if (sectionType === "advanced_essential") return "과학고_수학불패_PART1";
  if (sectionType === "appendix_example") return "바이블_중학교_도형_총정리";
  return "수력충전_중등수학_개념총정리";
}

// 키포인트 HTML 을 [출제의도] 인라인 본문으로 정리 (내부 줄바꿈은 <br />)
function keyPointToIntentInnerHtml(kpHtml: string): string {
  const inner = /^<div>([\s\S]*)<\/div>$/.test(kpHtml) && !kpHtml.slice(5, -6).includes("<div>")
    ? kpHtml.slice(5, -6)
    : kpHtml.replace(/^<div>/g, "").replace(/<\/div>$/g, "").replace(/<\/div>\s*<div>/g, "<br />");
  return inner.replace(/\n+/g, "<br />").trim();
}

async function buildPreparedData() {
  const t0 = Date.now();
  const raw: RawDataset = JSON.parse(fs.readFileSync(datasetPath, "utf8"));
  let seqSuryuk = 0;
  let seqBible = 0;
  let seqBulpae = 0;
  let totalValidatedFields = 0;
  let totalValidatedEquations = 0;

  const concepts: Array<{
    externalConceptId: string;
    writerKey: string;
    oldTempSourceId: number;
    title: string;
    htmlTitle: string;
    statementHtml: string;
    conceptType: string;
    mathField: string;
    mariaMathField: string;
    mariaCurriculumType: string;
    schoolType: string;
    l1UnitId: string;
    l3UnitId: string | null;
    middleSubjectId: string | null;
    relatedProblemId: string | null;
    unitKey: string;
    unitTitle: string;
  }> = [];

  const problems: Array<{
    externalId: string;
    writerKey: string;
    schoolLevel: string;
    sourceBook: string;
    sectionType: string;
    sectionLabel: string;
    questionFormat: string;
    grade: string | null;
    highSchoolLink: string | null;
    examTag: string | null;
    problemNum: number | null;
    problemMd: string;
    keyPoint: string | null;
    hint: string | null;
    answerMd: string;
    solutionMd: string;
    problemHtml: string;
    keyPointHtml: string | null;
    hintHtml: string | null;
    answerHtml: string;
    solutionHtml: string;
    mariaNoteHtml: string;
    mariaShortAnswer: string;
    mariaCurriculumType: string;
    meta: Record<string, unknown>;
    l1UnitId: string;
    l3UnitId: string | null;
    middleSubjectId: string | null;
    primaryConceptExternalId: string | null;
    unitRelationKind: string;
    displayOrder: number;
  }> = [];

  const seenConceptIds = new Set<string>();
  const conceptL3ByExternal = new Map<string, string | null>();
  const seenProblemIds = new Set<string>();

  for (const dom of raw.domains) {
    const l1 = DOMAIN_TO_L1[dom.id];
    if (!l1) throw new Error(`알 수 없는 최상위 단원 id: ${dom.id}`);

    for (const u of dom.units) {
      for (const c of u.concepts) {
        if (seenConceptIds.has(c.id)) throw new Error(`중복 개념 ID: ${c.id}`);
        seenConceptIds.add(c.id);

        const { bucket, conceptType, schoolType } = classifyConcept(c, u.unitKey);
        let oldTempSourceId: number;
        if (bucket === "suryuk") {
          seqSuryuk++;
          oldTempSourceId = -300000 - seqSuryuk;
        } else if (bucket === "bible") {
          seqBible++;
          oldTempSourceId = -300300 - seqBible;
        } else {
          seqBulpae++;
          oldTempSourceId = -300400 - seqBulpae;
        }

        const rawTitle = toMariaUtf8(c.title.trim());
        const rawStatement = toMariaUtf8(buildRawStatementMd(c, bucket));
        if (!rawStatement) throw new Error(`빈 개념 본문: ${c.id}`);

        const titleCheck = await convertAndValidateMathJaxHtml(rawTitle, `${c.id}.title`, true, { imageRole: "body" });
        const stmtCheck = await convertAndValidateMathJaxHtml(rawStatement, `${c.id}.statement`, false, { imageRole: "body" });
        totalValidatedFields += 2;
        totalValidatedEquations += titleCheck.mathCount + stmtCheck.mathCount;

        const l3 = CONCEPT_ID_TO_L3_OVERRIDE[c.id] ?? UNIT_KEY_TO_L3[u.unitKey] ?? null;
        conceptL3ByExternal.set(c.id, l3);

        const mariaMathField = STATS_UNITS.has(u.unitKey)
          ? "STATISTICS"
          : DOMAIN_TO_MARIA_FIELD[dom.id] ?? "ALGEBRA";

        concepts.push({
          externalConceptId: c.id,
          writerKey: `${WRITER_PREFIX}:${c.id}`,
          oldTempSourceId,
          title: rawTitle,
          htmlTitle: toMariaUtf8(titleCheck.html),
          statementHtml: toMariaUtf8(stmtCheck.html),
          conceptType,
          mathField: dom.title,
          mariaMathField,
          mariaCurriculumType: mariaCurriculumTypeOf(l3),
          schoolType,
          l1UnitId: l1,
          l3UnitId: l3,
          middleSubjectId: middleSubjectIdOf(l3),
          relatedProblemId: c.relatedProblemId?.trim() || null,
          unitKey: u.unitKey,
          unitTitle: u.unitTitle,
        });
      }
    }

    let orderInDomain = 0;
    for (const p of dom.problems) {
      if (seenProblemIds.has(p.id)) throw new Error(`중복 문제 ID: ${p.id}`);
      seenProblemIds.add(p.id);
      orderInDomain++;

      const unitRelationKind = SECTION_TO_UNIT_RELATION[p.sectionType];
      if (!unitRelationKind) throw new Error(`알 수 없는 sectionType: ${p.sectionType} (${p.id})`);

      const primaryConceptExternalId = p.conceptId?.trim() || null;
      if (primaryConceptExternalId && !seenConceptIds.has(primaryConceptExternalId)) {
        throw new Error(`존재하지 않는 conceptId 참조: ${p.id} -> ${primaryConceptExternalId}`);
      }

      const l3 = primaryConceptExternalId ? conceptL3ByExternal.get(primaryConceptExternalId) ?? null : null;
      const middleSubj = middleSubjectIdOf(l3);

      const probMd = toMariaUtf8(preprocessMarkdownForMathJax(p.problem));
      const ansMd = toMariaUtf8(preprocessMarkdownForMathJax(p.answer));
      const solMd = toMariaUtf8(preprocessMarkdownForMathJax(p.solution ?? ""));
      const kpMd = p.keyPoint?.trim() ? toMariaUtf8(preprocessMarkdownForMathJax(p.keyPoint)) : null;
      const hintMd = p.hint?.trim() ? toMariaUtf8(preprocessMarkdownForMathJax(p.hint)) : null;

      const probCheck = await convertAndValidateMathJaxHtml(probMd, `${p.id}.problem`, false, { imageRole: "body" });
      const ansCheck = await convertAndValidateMathJaxHtml(ansMd, `${p.id}.answer`, true, { imageRole: "solution" });
      totalValidatedFields += 2;
      totalValidatedEquations += probCheck.mathCount + ansCheck.mathCount;

      let baseSolHtml = "";
      if (solMd) {
        const solCheck = await convertAndValidateMathJaxHtml(solMd, `${p.id}.solution`, false, { imageRole: "solution" });
        baseSolHtml = toMariaUtf8(solCheck.html);
        totalValidatedFields++;
        totalValidatedEquations += solCheck.mathCount;
      }

      let kpHtml: string | null = null;
      if (kpMd) {
        const kpCheck = await convertAndValidateMathJaxHtml(kpMd, `${p.id}.keyPoint`, false, { imageRole: "solution" });
        kpHtml = toMariaUtf8(kpCheck.html);
        totalValidatedFields++;
        totalValidatedEquations += kpCheck.mathCount;
      }

      let hintHtml: string | null = null;
      if (hintMd) {
        const hintCheck = await convertAndValidateMathJaxHtml(hintMd, `${p.id}.hint`, false, { imageRole: "solution" });
        hintHtml = toMariaUtf8(hintCheck.html);
        totalValidatedFields++;
        totalValidatedEquations += hintCheck.mathCount;
      }

      // 과학고 수학불패 필수 유형: 문제만 문제항으로, 키포인트는 [출제의도] ${키포인트 내용}<br />${풀이} 로 합본하여 해답/풀이항으로 저장
      let finalSolHtml = baseSolHtml;
      let finalKpHtml = kpHtml;
      if (p.sectionType === "advanced_essential" && kpHtml) {
        const intentInner = keyPointToIntentInnerHtml(kpHtml);
        finalSolHtml = toMariaUtf8(`<div>[출제의도] ${intentInner}<br /></div>\n${baseSolHtml}`);
        const mergedCheck = await validateMathJaxHtml(finalSolHtml);
        if (!mergedCheck.ok) {
          throw new Error(`합본 출제의도+풀이 MathJax 검증 실패 (${p.id}): ${JSON.stringify(mergedCheck.errors)}`);
        }
        // 풀이(해답)에 [출제의도]로 통합되었으므로 별도 key_point_html 중복 노출 방지
        finalKpHtml = null;
      }

      const mariaNoteHtml = hintHtml
        ? toMariaUtf8(`<div>[힌트] ${keyPointToIntentInnerHtml(hintHtml)}<br /></div>\n${finalSolHtml}`)
        : finalSolHtml;

      const problemHtml = toMariaUtf8(probCheck.html);
      const answerHtml = toMariaUtf8(ansCheck.html);

      problems.push({
        externalId: p.id,
        writerKey: `${WRITER_PREFIX}:${p.id}`,
        schoolLevel: "middle",
        sourceBook: sourceBookOf(p.sectionType),
        sectionType: p.sectionType,
        sectionLabel: p.sectionLabel ?? "",
        questionFormat: p.questionFormat || "서술형/단답형",
        grade: p.grade?.trim() || null,
        highSchoolLink: p.highSchoolLink?.trim() || null,
        examTag: p.examTag?.trim() || null,
        problemNum: typeof p.problemNum === "number" ? p.problemNum : null,
        problemMd: probMd,
        keyPoint: kpMd,
        hint: hintMd,
        answerMd: ansMd,
        solutionMd: solMd,
        problemHtml,
        keyPointHtml: finalKpHtml,
        hintHtml,
        answerHtml,
        solutionHtml: finalSolHtml,
        mariaNoteHtml,
        mariaShortAnswer: shortAnswerForMaria(answerHtml),
        mariaCurriculumType: mariaCurriculumTypeOf(l3),
        meta: {
          topLevelId: p.topLevelId,
          originalDomain: p.originalDomain ?? null,
          unitRange: p.unitRange ?? null,
          unitTitle: p.unitTitle ?? null,
          conceptExternalId: primaryConceptExternalId,
          l3UnitId: l3,
          middleSubjectId: middleSubj,
          linkedFrom: p.linkedFrom ?? null,
          flags: p.flags ?? [],
          mathjaxValidated: true,
        },
        l1UnitId: l1,
        l3UnitId: l3,
        middleSubjectId: middleSubj,
        primaryConceptExternalId,
        unitRelationKind,
        displayOrder: orderInDomain,
      });
    }
  }

  for (const c of concepts) {
    if (c.relatedProblemId && !seenProblemIds.has(c.relatedProblemId)) {
      throw new Error(`존재하지 않는 relatedProblemId 참조: ${c.externalConceptId} -> ${c.relatedProblemId}`);
    }
  }

  if (concepts.length !== 259) throw new Error(`예상 개념 수(259) 불일치: ${concepts.length}`);
  if (problems.length !== 1368) throw new Error(`예상 문제 수(1368) 불일치: ${problems.length}`);

  const mathjaxStats = {
    validatedFields: totalValidatedFields,
    validatedEquations: totalValidatedEquations,
    validationErrors: 0,
    elapsedMs: Date.now() - t0,
  };
  console.log(
    `[MathJaxWrapper 사전 검증 통과] ${mathjaxStats.validatedFields}개 HTML 필드 / ${mathjaxStats.validatedEquations}개 수식 오류 0건 (${mathjaxStats.elapsedMs}ms)`
  );

  return { concepts, problems, counts: { seqSuryuk, seqBible, seqBulpae }, mathjaxStats };
}

// --- 실행 시작 ---
const prepared = restore ? null : await buildPreparedData();

const maria = await mysql.createConnection(mariaDsn);
const pgClient = new pg.Client(pgConnStr ? { connectionString: pgConnStr } : {});
await pgClient.connect();

try {
  await maria.beginTransaction();
  await pgClient.query("BEGIN");

  if (restore) {
    // 원복: 양쪽 DB에서 seed:middle-kg-v1:* 데이터 안전 삭제
    const delPce = await pgClient.query(`DELETE FROM kg.problem_concept_edges WHERE source = $1`, [SOURCE_TAG]);
    const delPue = await pgClient.query(`DELETE FROM kg.problem_unit_edges WHERE source = $1`, [SOURCE_TAG]);
    const delProb = await pgClient.query(
      `DELETE FROM kg.problems
        WHERE school_level = 'middle'
          AND source_book IN ('수력충전_중등수학_개념총정리', '바이블_중학교_도형_총정리', '과학고_수학불패_PART1')`
    );
    const delCue = await pgClient.query(
      `DELETE FROM kg.concept_unit_edges WHERE judged_by = $1 OR judged_by LIKE $2`,
      [LEGACY_WRITER_FLAT, `${WRITER_PREFIX}:%`]
    );
    const delPgConcepts = await pgClient.query(
      `DELETE FROM kg.math_concepts WHERE written_by = $1 OR written_by LIKE $2`,
      [LEGACY_WRITER_FLAT, `${WRITER_PREFIX}:%`]
    );

    const [delMariaUnits] = await maria.query<ResultSetHeader>(
      `DELETE FROM question_units WHERE written_by LIKE ?`,
      [`${WRITER_PREFIX}:%`]
    );
    const [delMariaConcepts] = await maria.query<ResultSetHeader>(
      `DELETE FROM math_concepts WHERE written_by LIKE ?`,
      [`${WRITER_PREFIX}:%`]
    );

    const msg = `양쪽 DB 원복: MariaDB 개념 ${delMariaConcepts.affectedRows}·문제 ${delMariaUnits.affectedRows}, PG 개념 ${delPgConcepts.rowCount}·문제 ${delProb.rowCount}·계층1 ${delPce.rowCount}·계층2 ${delPue.rowCount}·개념단원 ${delCue.rowCount} 삭제`;
    if (write) {
      await maria.commit();
      await pgClient.query("COMMIT");
      await refreshKgCache();
    } else {
      await maria.rollback();
      await pgClient.query("ROLLBACK");
    }
    console.log(`${write ? "[COMMIT 완료]" : "[DRY RUN, ROLLBACK]"} ${msg}`);
  } else {
    const { concepts, problems, counts, mathjaxStats } = prepared!;

    // 1. 기존 PG 개념 연결 수 스냅샷 (seed:middle-kg-v1 외 기존 개념 불변 확인용)
    const beforeExisting = (
      await pgClient.query(
        `WITH old AS (
           SELECT id FROM kg.math_concepts
            WHERE COALESCE(written_by, '') <> $1
              AND COALESCE(written_by, '') NOT LIKE $2
              AND NOT (source_id BETWEEN $3 AND $4)
         )
         SELECT (SELECT count(*) FROM old)::int AS concepts,
                (SELECT count(*) FROM kg.concept_unit_edges WHERE is_active AND concept_id IN (SELECT id FROM old))::int AS units,
                (SELECT count(*) FROM kg.concept_prerequisites WHERE src_concept_id IN (SELECT id FROM old) AND dst_concept_id IN (SELECT id FROM old))::int AS prereqs`,
        [LEGACY_WRITER_FLAT, `${WRITER_PREFIX}:%`, OLD_LAST_SOURCE_ID, OLD_FIRST_SOURCE_ID]
      )
    ).rows[0];

    // 2. MariaDB math_concepts 259건 멱등 UPSERT (written_by = 'seed:middle-kg-v1:<externalConceptId>')
    const [existingMariaConcepts] = await maria.query<RowDataPacket[]>(
      `SELECT id, written_by FROM math_concepts WHERE written_by LIKE ?`,
      [`${WRITER_PREFIX}:%`]
    );
    const mariaConceptIdByWriter = new Map<string, number>(
      existingMariaConcepts.map((r) => [String(r.written_by), Number(r.id)])
    );

    let mariaConceptInserted = 0;
    let mariaConceptUpdated = 0;
    const mariaConceptIdByExternal = new Map<string, number>();

    for (const c of concepts) {
      const existingId = mariaConceptIdByWriter.get(c.writerKey);
      if (existingId) {
        await maria.query(
          `UPDATE math_concepts
              SET math_field = ?, concept_type = ?, curriculum_type = ?, curriculum_year = '2022',
                  raw_title = ?, html_title = ?, raw_statement = ?, html_statement = ?,
                  school_type = ?, is_on = 1, updated_at = NOW()
            WHERE id = ?`,
          [
            c.mariaMathField,
            c.conceptType,
            c.mariaCurriculumType,
            c.title,
            c.htmlTitle,
            c.statementHtml,
            c.statementHtml,
            c.schoolType,
            existingId,
          ]
        );
        mariaConceptIdByExternal.set(c.externalConceptId, existingId);
        mariaConceptUpdated++;
      } else {
        const [ins] = await maria.query<ResultSetHeader>(
          `INSERT INTO math_concepts (
             written_by, math_field, concept_type, curriculum_type, curriculum_year,
             raw_title, html_title, raw_statement, html_statement, school_type, is_on, updated_at
           ) VALUES (?, ?, ?, ?, '2022', ?, ?, ?, ?, ?, 1, NOW())`,
          [
            c.writerKey,
            c.mariaMathField,
            c.conceptType,
            c.mariaCurriculumType,
            c.title,
            c.htmlTitle,
            c.statementHtml,
            c.statementHtml,
            c.schoolType,
          ]
        );
        mariaConceptIdByExternal.set(c.externalConceptId, Number(ins.insertId));
        mariaConceptInserted++;
      }
    }

    // 3. MariaDB question_units 1,368건 멱등 UPSERT (written_by = 'seed:middle-kg-v1:<externalId>')
    const [existingMariaUnits] = await maria.query<RowDataPacket[]>(
      `SELECT id, written_by FROM question_units WHERE written_by LIKE ?`,
      [`${WRITER_PREFIX}:%`]
    );
    const mariaUnitIdByWriter = new Map<string, number>(
      existingMariaUnits.map((r) => [String(r.written_by), Number(r.id)])
    );

    let mariaUnitInserted = 0;
    let mariaUnitUpdated = 0;
    const mariaUnitIdByExternal = new Map<string, number>();

    for (const p of problems) {
      const existingId = mariaUnitIdByWriter.get(p.writerKey);
      if (existingId) {
        await maria.query(
          `UPDATE question_units
              SET curriculum_type = ?, subscriber = ?, raw_statement = ?, raw_choice_statement = '<div style=""></div>',
                  raw_note_statement = ?, subject_type = 'MATH', release_year = 0, release_month = 1,
                  q_point = 4, q_order = ?, apply_type = 'COMMON', answer = ?, answer_html = ?,
                  is_on = 1, updated_at = NOW()
            WHERE id = ?`,
          [
            p.mariaCurriculumType,
            p.sourceBook,
            p.problemHtml,
            p.mariaNoteHtml,
            p.problemNum ?? 0,
            p.mariaShortAnswer,
            p.answerHtml,
            existingId,
          ]
        );
        mariaUnitIdByExternal.set(p.externalId, existingId);
        mariaUnitUpdated++;
      } else {
        const [ins] = await maria.query<ResultSetHeader>(
          `INSERT INTO question_units (
             written_by, curriculum_type, subscriber, raw_statement, raw_choice_statement,
             raw_note_statement, subject_type, release_year, release_month,
             q_point, q_order, apply_type, answer, answer_html, is_on, updated_at
           ) VALUES (?, ?, ?, ?, '<div style=""></div>', ?, 'MATH', 0, 1, 4, ?, 'COMMON', ?, ?, 1, NOW())`,
          [
            p.writerKey,
            p.mariaCurriculumType,
            p.sourceBook,
            p.problemHtml,
            p.mariaNoteHtml,
            p.problemNum ?? 0,
            p.mariaShortAnswer,
            p.answerHtml,
          ]
        );
        mariaUnitIdByExternal.set(p.externalId, Number(ins.insertId));
        mariaUnitInserted++;
      }
    }

    // 4. PostgreSQL kg.nodes 대상 존재 확인
    const neededUnits = [
      ...new Set([
        ...concepts.map((c) => c.l1UnitId),
        ...concepts.map((c) => c.l3UnitId).filter((u): u is string => u !== null),
        ...concepts.map((c) => c.middleSubjectId).filter((u): u is string => u !== null),
      ]),
    ];
    const foundUnits = new Set(
      (await pgClient.query(`SELECT id FROM kg.nodes WHERE id = ANY($1)`, [neededUnits])).rows.map((r) => r.id as string)
    );
    const missingUnits = neededUnits.filter((u) => !foundUnits.has(u));
    if (missingUnits.length) {
      throw new Error(`kg.nodes 에 없는 단원/과목 노드: ${missingUnits.join(", ")}`);
    }

    // 5. 기존 임시 음수 source_id(-300001~-300428) 행이 PG 에 있으면 실제 MariaDB 양수 id 로 인플레이스 승격!
    const pgConceptRows = concepts.map((c) => ({
      externalConceptId: c.externalConceptId,
      oldTempSourceId: c.oldTempSourceId,
      mariaId: mariaConceptIdByExternal.get(c.externalConceptId)!,
      writerKey: c.writerKey,
      title: c.title,
      htmlTitle: c.htmlTitle,
      statementHtml: c.statementHtml,
      conceptType: c.conceptType,
      mathField: c.mathField,
      schoolType: c.schoolType,
    }));

    // 기존 임시 음수 source_id → 실제 양수 MariaDB id 로 먼저 매핑 갱신 (기존 PG concept id 및 FK 보존!)
    await pgClient.query(
      `UPDATE kg.math_concepts mc
          SET source_id = r."mariaId",
              title = r.title,
              statement = r."statementHtml",
              html_title = r."htmlTitle",
              html_statement = r."statementHtml",
              concept_type = r."conceptType",
              math_field = r."mathField",
              curriculum_type = '2022 개정',
              school_type = r."schoolType",
              curriculum_year = '2022',
              written_by = r."writerKey",
              source_updated_at = now(),
              updated_at = now()
         FROM jsonb_to_recordset($1::jsonb) AS r(
           "oldTempSourceId" int, "mariaId" int, "writerKey" text, title text, "htmlTitle" text,
           "statementHtml" text, "conceptType" text, "mathField" text, "schoolType" text
         )
        WHERE mc.source_id = r."oldTempSourceId"
          AND NOT EXISTS (SELECT 1 FROM kg.math_concepts ex WHERE ex.source_id = r."mariaId")`,
      [JSON.stringify(pgConceptRows)]
    );

    // 이제 모든 259건을 실제 양수 source_id(= MariaDB math_concepts.id) 기준으로 UPSERT
    const upsertedConcepts = await pgClient.query(
      `INSERT INTO kg.math_concepts (
         source_id, title, statement, html_title, html_statement,
         concept_type, math_field, curriculum_type, school_type, curriculum_year, written_by, written_at, source_updated_at
       )
       SELECT r."mariaId", r.title, r."statementHtml", r."htmlTitle", r."statementHtml",
              r."conceptType", r."mathField", '2022 개정', r."schoolType", '2022', r."writerKey", now(), now()
         FROM jsonb_to_recordset($1::jsonb) AS r(
           "mariaId" int, "writerKey" text, title text, "htmlTitle" text,
           "statementHtml" text, "conceptType" text, "mathField" text, "schoolType" text
         )
       ON CONFLICT (source_id) DO UPDATE SET
         title = EXCLUDED.title,
         statement = EXCLUDED.statement,
         html_title = EXCLUDED.html_title,
         html_statement = EXCLUDED.html_statement,
         concept_type = EXCLUDED.concept_type,
         math_field = EXCLUDED.math_field,
         curriculum_type = EXCLUDED.curriculum_type,
         school_type = EXCLUDED.school_type,
         curriculum_year = EXCLUDED.curriculum_year,
         written_by = EXCLUDED.written_by,
         source_updated_at = now(),
         updated_at = now()
       RETURNING id::bigint AS id, source_id`,
      [JSON.stringify(pgConceptRows)]
    );

    const conceptDbIdByMariaId = new Map<number, string>(
      upsertedConcepts.rows.map((r) => [Number(r.source_id), String(r.id)])
    );
    const conceptDbIdByExternal = new Map<string, string>();
    for (const c of concepts) {
      const mariaId = mariaConceptIdByExternal.get(c.externalConceptId)!;
      const dbId = conceptDbIdByMariaId.get(mariaId);
      if (!dbId) throw new Error(`PG 개념 ID 매핑 누락: ${c.externalConceptId} (mariaId=${mariaId})`);
      conceptDbIdByExternal.set(c.externalConceptId, dbId);
    }

    // 6. 개념 → 단원/과목 엣지 (방안 A: L1-* primary + L3-MID* + cur:중학 수학 1~3)
    const primaryCueRows = concepts.map((c) => ({
      conceptId: conceptDbIdByExternal.get(c.externalConceptId)!,
      unitId: c.l1UnitId,
      rationale: `방안 A 최상위 단원 직속 (${c.unitKey} ${c.unitTitle})`,
    }));
    await pgClient.query(
      `INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, confidence, judged_by, rationale)
       SELECT r."conceptId"::bigint, r."unitId", true, 1.000, $2, r.rationale
         FROM jsonb_to_recordset($1::jsonb) AS r("conceptId" text, "unitId" text, rationale text)
       ON CONFLICT (concept_id, unit_id) WHERE is_active DO NOTHING`,
      [JSON.stringify(primaryCueRows), LEGACY_WRITER_FLAT]
    );

    const secondaryCueRows = [
      ...concepts
        .filter((c) => c.l3UnitId !== null)
        .map((c) => ({
          conceptId: conceptDbIdByExternal.get(c.externalConceptId)!,
          unitId: c.l3UnitId!,
          rationale: `중학 학년별 대단원 매핑 (${c.unitKey} ${c.unitTitle})`,
        })),
      ...concepts
        .filter((c) => c.middleSubjectId !== null)
        .map((c) => ({
          conceptId: conceptDbIdByExternal.get(c.externalConceptId)!,
          unitId: c.middleSubjectId!,
          rationale: `중학 학년별 과목 매핑 (${c.unitKey} ${c.unitTitle})`,
        })),
    ];
    await pgClient.query(
      `INSERT INTO kg.concept_unit_edges (concept_id, unit_id, is_primary, confidence, judged_by, rationale)
       SELECT r."conceptId"::bigint, r."unitId", false, 0.950, $2, r.rationale
         FROM jsonb_to_recordset($1::jsonb) AS r("conceptId" text, "unitId" text, rationale text)
       ON CONFLICT (concept_id, unit_id) WHERE is_active DO NOTHING`,
      [JSON.stringify(secondaryCueRows), LEGACY_WRITER_FLAT]
    );

    // 7. PostgreSQL kg.problems 1,368건 UPSERT (legacy_question_unit_id = MariaDB question_units.id 연결!)
    const pgProblemRows = problems.map((p) => ({
      ...p,
      legacyQuestionUnitId: mariaUnitIdByExternal.get(p.externalId)!,
    }));

    const upsertedProblems = await pgClient.query(
      `INSERT INTO kg.problems (
         external_id, legacy_question_unit_id, school_level, source_book, section_type, section_label, question_format,
         grade, high_school_link, exam_tag, problem_num,
         problem_md, key_point, hint, answer_md, solution_md,
         problem_html, key_point_html, hint_html, answer_html, solution_html,
         meta, is_active
       )
       SELECT r."externalId", r."legacyQuestionUnitId", r."schoolLevel", r."sourceBook", r."sectionType", r."sectionLabel", r."questionFormat",
              r.grade, r."highSchoolLink", r."examTag", r."problemNum",
              r."problemMd", r."keyPoint", r.hint, r."answerMd", r."solutionMd",
              r."problemHtml", r."keyPointHtml", r."hintHtml", r."answerHtml", r."solutionHtml",
              r.meta, true
         FROM jsonb_to_recordset($1::jsonb) AS r(
           "externalId" text, "legacyQuestionUnitId" bigint, "schoolLevel" text, "sourceBook" text, "sectionType" text, "sectionLabel" text,
           "questionFormat" text, grade text, "highSchoolLink" text, "examTag" text, "problemNum" int,
           "problemMd" text, "keyPoint" text, hint text, "answerMd" text, "solutionMd" text,
           "problemHtml" text, "keyPointHtml" text, "hintHtml" text, "answerHtml" text, "solutionHtml" text,
           meta jsonb
         )
       ON CONFLICT (external_id) DO UPDATE SET
         legacy_question_unit_id = EXCLUDED.legacy_question_unit_id,
         school_level = EXCLUDED.school_level,
         source_book = EXCLUDED.source_book,
         section_type = EXCLUDED.section_type,
         section_label = EXCLUDED.section_label,
         question_format = EXCLUDED.question_format,
         grade = EXCLUDED.grade,
         high_school_link = EXCLUDED.high_school_link,
         exam_tag = EXCLUDED.exam_tag,
         problem_num = EXCLUDED.problem_num,
         problem_md = EXCLUDED.problem_md,
         key_point = EXCLUDED.key_point,
         hint = EXCLUDED.hint,
         answer_md = EXCLUDED.answer_md,
         solution_md = EXCLUDED.solution_md,
         problem_html = EXCLUDED.problem_html,
         key_point_html = EXCLUDED.key_point_html,
         hint_html = EXCLUDED.hint_html,
         answer_html = EXCLUDED.answer_html,
         solution_html = EXCLUDED.solution_html,
         meta = EXCLUDED.meta,
         is_active = true,
         updated_at = now()
       RETURNING id::bigint AS id, external_id`,
      [JSON.stringify(pgProblemRows)]
    );

    const problemDbIdByExternal = new Map<string, string>(
      upsertedProblems.rows.map((r) => [String(r.external_id), String(r.id)])
    );

    // 8. 계층구조 1: 개념 ↔ 개념연관문제
    const pceRows: Array<{
      problemId: string;
      conceptId: string;
      isPrimary: boolean;
      relationKind: string;
      displayOrder: number;
      rationale: string;
    }> = [];
    for (const p of problems) {
      if (!p.primaryConceptExternalId) continue;
      pceRows.push({
        problemId: problemDbIdByExternal.get(p.externalId)!,
        conceptId: conceptDbIdByExternal.get(p.primaryConceptExternalId)!,
        isPrimary: true,
        relationKind: "primary_concept",
        displayOrder: p.displayOrder,
        rationale: `${p.sourceBook} ${p.sectionLabel}`,
      });
    }
    let refOrder = 0;
    for (const c of concepts) {
      if (!c.relatedProblemId) continue;
      refOrder++;
      pceRows.push({
        problemId: problemDbIdByExternal.get(c.relatedProblemId)!,
        conceptId: conceptDbIdByExternal.get(c.externalConceptId)!,
        isPrimary: false,
        relationKind: "reference_note",
        displayOrder: refOrder,
        rationale: `과학고 수학불패 심화 참고 개념 연계 (${c.externalConceptId} ↔ ${c.relatedProblemId})`,
      });
    }
    // 사람이 연결을 고친 문제는 건너뛴다(끊은 연결이 되살아나거나 주 개념 유니크 제약에 걸리지 않게)
    const allProblemIds = [...problemDbIdByExternal.values()];
    const conceptEdited = await handEditedProblems(pgClient, "concept", allProblemIds);
    const pceKept = pceRows.filter((r) => !conceptEdited.has(r.problemId));
    await pgClient.query(
      `INSERT INTO kg.problem_concept_edges (
         problem_id, concept_id, is_primary, relation_kind, display_order, confidence, judged_by, rationale, source
       )
       SELECT r."problemId"::bigint, r."conceptId"::bigint, r."isPrimary", r."relationKind", r."displayOrder", 1.000, $2, r.rationale, $3
         FROM jsonb_to_recordset($1::jsonb) AS r(
           "problemId" text, "conceptId" text, "isPrimary" boolean, "relationKind" text, "displayOrder" int, rationale text
         )
       ON CONFLICT (problem_id, concept_id) WHERE is_active DO UPDATE SET
         display_order = EXCLUDED.display_order,
         rationale = EXCLUDED.rationale,
         updated_at = now()`,
      [JSON.stringify(pceKept), LEGACY_WRITER_FLAT, SOURCE_TAG]
    );

    // 9. 계층구조 2: 최상위 단원(L1-*) + 중학 대단원(L3-MID*) + 중학 학년과목(cur:중학 수학 1~3)
    const pueRows: Array<{
      problemId: string;
      unitId: string;
      relationKind: string;
      displayOrder: number;
      rationale: string;
    }> = [];
    for (const p of problems) {
      const pid = problemDbIdByExternal.get(p.externalId)!;
      pueRows.push({
        problemId: pid,
        unitId: p.l1UnitId,
        relationKind: p.unitRelationKind,
        displayOrder: p.displayOrder,
        rationale: `최상위 단원 직결 (${p.sourceBook} ${p.sectionLabel})`,
      });
      if (p.l3UnitId) {
        pueRows.push({
          problemId: pid,
          unitId: p.l3UnitId,
          relationKind: "chapter_problem",
          displayOrder: p.displayOrder,
          rationale: `중학 학년별 대단원 직결 (${p.sourceBook} ${p.sectionLabel})`,
        });
      }
      if (p.middleSubjectId) {
        pueRows.push({
          problemId: pid,
          unitId: p.middleSubjectId,
          relationKind: "subject_problem",
          displayOrder: p.displayOrder,
          rationale: `중학 학년별 과목 직결 (${p.sourceBook} ${p.sectionLabel})`,
        });
      }
    }
    const unitEdited = await handEditedProblems(pgClient, "unit", allProblemIds);
    const pueKept = pueRows.filter((r) => !unitEdited.has(r.problemId));
    await pgClient.query(
      `INSERT INTO kg.problem_unit_edges (
         problem_id, unit_id, relation_kind, display_order, judged_by, rationale, source
       )
       SELECT r."problemId"::bigint, r."unitId", r."relationKind", r."displayOrder", $2, r.rationale, $3
         FROM jsonb_to_recordset($1::jsonb) AS r(
           "problemId" text, "unitId" text, "relationKind" text, "displayOrder" int, rationale text
         )
       ON CONFLICT (problem_id, unit_id, relation_kind) WHERE is_active DO UPDATE SET
         display_order = EXCLUDED.display_order,
         rationale = EXCLUDED.rationale,
         updated_at = now()`,
      [JSON.stringify(pueKept), LEGACY_WRITER_FLAT, SOURCE_TAG]
    );

    // 10. 양쪽 DB 정합성 검증
    const [mariaVerifyC] = await maria.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS n, MIN(id) AS min_id, MAX(id) AS max_id FROM math_concepts WHERE written_by LIKE ?`,
      [`${WRITER_PREFIX}:%`]
    );
    const [mariaVerifyU] = await maria.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS n, MIN(id) AS min_id, MAX(id) AS max_id,
              SUM(CASE WHEN subscriber = '과학고_수학불패_PART1' AND raw_note_statement LIKE '%[출제의도]%' THEN 1 ELSE 0 END) AS bulpae_intent
         FROM question_units WHERE written_by LIKE ?`,
      [`${WRITER_PREFIX}:%`]
    );
    if (Number(mariaVerifyC[0].n) !== 259) throw new Error(`MariaDB 개념 수 불일치: ${mariaVerifyC[0].n}`);
    if (Number(mariaVerifyU[0].n) !== 1368) throw new Error(`MariaDB 문제 수 불일치: ${mariaVerifyU[0].n}`);
    if (Number(mariaVerifyU[0].bulpae_intent) !== 297) {
      throw new Error(`과학고 수학불패 [출제의도] 합본 수 불일치: ${mariaVerifyU[0].bulpae_intent} != 297`);
    }

    const pgVerify = (
      await pgClient.query(
        `SELECT
           (SELECT count(*)::int FROM kg.math_concepts WHERE written_by LIKE $1 AND source_id > 0) AS pg_concepts_linked,
           (SELECT count(*)::int FROM kg.math_concepts WHERE source_id BETWEEN $2 AND $3) AS pg_old_neg_remaining,
           (SELECT count(*)::int FROM kg.problems WHERE school_level = 'middle' AND is_active AND legacy_question_unit_id > 0) AS pg_problems_linked,
           (SELECT count(*)::int FROM kg.problems WHERE source_book = '과학고_수학불패_PART1' AND is_active AND solution_html LIKE '%[출제의도]%' AND key_point_html IS NULL) AS pg_bulpae_intent,
           (SELECT count(*)::int FROM kg.problem_concept_edges WHERE source = $4 AND is_active AND problem_id <> ALL($5::bigint[])) AS h1_edges,
           (SELECT count(*)::int FROM kg.problem_unit_edges WHERE source = $4 AND is_active AND problem_id <> ALL($6::bigint[])) AS h2_edges`,
        [`${WRITER_PREFIX}:%`, OLD_LAST_SOURCE_ID, OLD_FIRST_SOURCE_ID, SOURCE_TAG, [...conceptEdited], [...unitEdited]]
      )
    ).rows[0];

    if (
      pgVerify.pg_concepts_linked !== 259 ||
      pgVerify.pg_old_neg_remaining !== 0 ||
      pgVerify.pg_problems_linked !== 1368 ||
      pgVerify.pg_bulpae_intent !== 297 ||
      // 계획한 연결 수는 그대로여야 하고, 저장된 수는 사람이 고친 문제를 뺀 계획과 같아야 한다
      pceRows.length !== 1099 ||
      pueRows.length !== 3510 ||
      pgVerify.h1_edges !== pceKept.length ||
      pgVerify.h2_edges !== pueKept.length
    ) {
      throw new Error(`PG 정합성 검증 실패: ${JSON.stringify(pgVerify)}`);
    }

    const afterExisting = (
      await pgClient.query(
        `WITH old AS (
           SELECT id FROM kg.math_concepts
            WHERE COALESCE(written_by, '') <> $1
              AND COALESCE(written_by, '') NOT LIKE $2
              AND NOT (source_id BETWEEN $3 AND $4)
         )
         SELECT (SELECT count(*) FROM old)::int AS concepts,
                (SELECT count(*) FROM kg.concept_unit_edges WHERE is_active AND concept_id IN (SELECT id FROM old))::int AS units,
                (SELECT count(*) FROM kg.concept_prerequisites WHERE src_concept_id IN (SELECT id FROM old) AND dst_concept_id IN (SELECT id FROM old))::int AS prereqs`,
        [LEGACY_WRITER_FLAT, `${WRITER_PREFIX}:%`, OLD_LAST_SOURCE_ID, OLD_FIRST_SOURCE_ID]
      )
    ).rows[0];
    if (JSON.stringify(beforeExisting) !== JSON.stringify(afterExisting)) {
      throw new Error(`기존 개념 연결 불변 위반: ${JSON.stringify(beforeExisting)} -> ${JSON.stringify(afterExisting)}`);
    }

    const summary =
      `중등 통합 온톨로지 MariaDB 원본 저장 + KG 연결 완료: ` +
      `MariaDB math_concepts ${mariaVerifyC[0].n}건(#${mariaVerifyC[0].min_id}~#${mariaVerifyC[0].max_id}, +${mariaConceptInserted}/~${mariaConceptUpdated}), ` +
      `question_units ${mariaVerifyU[0].n}건(#${mariaVerifyU[0].min_id}~#${mariaVerifyU[0].max_id}, +${mariaUnitInserted}/~${mariaUnitUpdated}), ` +
      `과학고 수학불패 [출제의도] 합본 ${mariaVerifyU[0].bulpae_intent}건, ` +
      `PG 연결 개념 ${pgVerify.pg_concepts_linked}건·문제 ${pgVerify.pg_problems_linked}건`;

    if (write) {
      await pgClient.query(
        `INSERT INTO kg.work_log (category, action, summary, item_count, detail, actor)
         VALUES ('concept', 'migrate', $1, $2, $3, 'system')`,
        [
          summary,
          259 + 1368,
          JSON.stringify({
            script: "db-import-middle-kg",
            mariaConcepts: mariaVerifyC[0],
            mariaUnits: mariaVerifyU[0],
            pgVerify,
            counts,
            mathjaxStats,
          }),
        ]
      );
      await maria.commit();
      await pgClient.query("COMMIT");
      await refreshKgCache();
    } else {
      await maria.rollback();
      await pgClient.query("ROLLBACK");
    }

    console.log(`${write ? "[COMMIT 완료]" : "[DRY RUN, ROLLBACK]"} ${summary}`);
    console.log("기존 PG 개념 연결(전후 동일):", JSON.stringify(afterExisting));
  }
} catch (err) {
  await maria.rollback().catch(() => {});
  await pgClient.query("ROLLBACK").catch(() => {});
  console.error("실패:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await maria.end().catch(() => {});
  await pgClient.end().catch(() => {});
}
