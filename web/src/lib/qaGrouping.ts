// Q&A 단원별 문서 파싱 및 밀접 질문 묶음(그룹핑) 순수 로직

export type QaDocItem = {
  id: string; // 예: "Q1" 또는 "공통수학1:1"
  seq: number;
  section: string;
  question: string;
  answer: string;
  hasImages: boolean;
};

export type QaGroupStatus = "draft" | "confirmed";

export type QaGroup = {
  id: string;
  section: string;
  title: string;
  rationale: string;
  itemIds: string[];
  status: QaGroupStatus;
  source?: "ai" | "heuristic" | "concepts" | "manual";
};

export type QaDocument = {
  docId: string;
  title: string;
  sections: string[];
  items: QaDocItem[];
};

const SECTION_RE = /^##\s+(.+?)\s*$/;
const HEADING_Q_RE = /^###\s+Q(\d*)\.\s*(.+?)\s*$/;
const BOLD_Q_RE = /^\*\*Q(\d*)\.\s*(.+?)\*\*\s*$/;
const IMG_RE = /!\[[^\]]*\]\([^)]+\)|<img\b/i;

/**
 * 단원(`## ...`)과 질문(`### Q1. ...`, `### Q. ...`, `**Q1. ...**`)으로 구성된
 * 교과서 Q&A 마크다운을 파싱한다.
 */
export function parseQaDocument(md: string, docId: string, title?: string): QaDocument {
  const rawItems: { section: string; numLabel: string; question: string; lines: string[] }[] = [];
  const sections: string[] = [];
  let currentSection = "미분류";
  let open = false;
  let detectedTitle = title?.trim() || "";

  for (const line of md.replace(/\r\n/g, "\n").split("\n")) {
    if (!detectedTitle && line.startsWith("# ")) {
      detectedTitle = line.slice(2).trim();
      continue;
    }
    const sec = SECTION_RE.exec(line);
    if (sec) {
      currentSection = sec[1].trim();
      if (!sections.includes(currentSection)) sections.push(currentSection);
      open = false;
      continue;
    }
    const q = HEADING_Q_RE.exec(line) ?? BOLD_Q_RE.exec(line);
    if (q) {
      if (!sections.includes(currentSection)) sections.push(currentSection);
      rawItems.push({ section: currentSection, numLabel: q[1], question: q[2].trim(), lines: [] });
      open = true;
      continue;
    }
    if (open) {
      rawItems[rawItems.length - 1].lines.push(line);
    }
  }

  const items: QaDocItem[] = rawItems.map((it, idx) => {
    const seq = idx + 1;
    const raw = it.lines.join("\n").replace(/\n---\s*$/, "").trim();
    const answer = /^\* \*\*A\.\*\*/.test(raw)
      ? raw.replace(/^\* \*\*A\.\*\*\s*/, "").replace(/^ {2}/gm, "")
      : raw;
    return {
      id: `${docId}:${seq}`,
      seq,
      section: it.section,
      question: it.question,
      answer,
      hasImages: IMG_RE.test(answer),
    };
  });

  return {
    docId,
    title: detectedTitle || docId,
    sections,
    items,
  };
}

/**
 * 그룹 내 문항들을 만화 생성(`/api/md2cartoon/script`)에 바로 넣을 수 있는
 * 마크다운 문자열로 조합한다.
 */
export function buildGroupMarkdown(group: QaGroup, itemsById: Map<string, QaDocItem>): string {
  const header = [`# ${group.title}`, `> 단원: ${group.section}`, ""];
  if (group.rationale.trim()) {
    header.push(`> 묶음 의도: ${group.rationale.trim()}`, "");
  }
  const body = group.itemIds
    .map((id) => itemsById.get(id))
    .filter((x): x is QaDocItem => Boolean(x))
    .map((it) => `### Q${it.seq}. ${it.question}\n\n${it.answer}`)
    .join("\n\n---\n\n");
  return [...header, body].join("\n").trim();
}

export type SectionValidation = {
  unassignedIds: string[];
  duplicateIds: string[];
  emptyGroupIds: string[];
  totalItems: number;
  assignedCount: number;
  confirmedGroupCount: number;
  totalGroupCount: number;
};

/** 단원 내 문항 배정 무결성(누락·중복·빈 그룹)을 검사한다. */
export function validateSectionGroups(sectionItems: QaDocItem[], sectionGroups: QaGroup[]): SectionValidation {
  const validSet = new Set(sectionItems.map((it) => it.id));
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  const emptyGroupIds: string[] = [];

  for (const g of sectionGroups) {
    if (g.itemIds.length === 0) emptyGroupIds.push(g.id);
    for (const id of g.itemIds) {
      if (!validSet.has(id)) continue;
      if (seen.has(id)) duplicates.add(id);
      else seen.add(id);
    }
  }

  const unassignedIds = sectionItems.filter((it) => !seen.has(it.id)).map((it) => it.id);
  return {
    unassignedIds,
    duplicateIds: [...duplicates],
    emptyGroupIds,
    totalItems: sectionItems.length,
    assignedCount: seen.size,
    confirmedGroupCount: sectionGroups.filter((g) => g.status === "confirmed").length,
    totalGroupCount: sectionGroups.length,
  };
}

/**
 * AI가 제안한 그룹 목록을 단원 문항 기준으로 정제한다.
 * - 존재하지 않는 ID, 중복 ID 제거
 * - 빈 그룹 제거
 * - 누락된 문항은 그대로 미배정으로 남기지 않고 마지막에 검토용 그룹으로 묶거나 호출자가 확인 가능하게 반환
 */
export function sanitizeProposedGroups(
  section: string,
  sectionItems: QaDocItem[],
  proposed: { title: string; rationale?: string; itemIds: string[] }[],
  source: QaGroup["source"],
  idPrefix = "grp",
): QaGroup[] {
  const validSet = new Set(sectionItems.map((it) => it.id));
  const used = new Set<string>();
  const groups: QaGroup[] = [];

  for (const p of proposed) {
    const cleanIds: string[] = [];
    for (const id of p.itemIds) {
      if (validSet.has(id) && !used.has(id)) {
        used.add(id);
        cleanIds.push(id);
      }
    }
    if (cleanIds.length === 0) continue;
    groups.push({
      id: `${idPrefix}-${groups.length + 1}`,
      section,
      title: (p.title || "").trim() || `${section} 묶음 ${groups.length + 1}`,
      rationale: (p.rationale || "").trim(),
      itemIds: cleanIds,
      status: "draft",
      source,
    });
  }

  const leftover = sectionItems.filter((it) => !used.has(it.id)).map((it) => it.id);
  if (leftover.length > 0) {
    groups.push({
      id: `${idPrefix}-${groups.length + 1}`,
      section,
      title: `${section} 추가 검토 묶음`,
      rationale: "자동 분류에서 누락된 문항을 모아 두었습니다.",
      itemIds: leftover,
      status: "draft",
      source,
    });
  }

  return groups;
}

const STOPWORDS = new Set([
  "무엇일까", "어떻게", "할까", "있을까", "것일까", "경우", "이용하여", "대하여",
  "어떤", "두", "가지", "방법은", "차이는", "관계는", "성질은", "의미할까", "나타낼까",
  "구할까", "때", "수", "및", "그", "이", "저", "의", "을", "를", "은", "는", "이", "가",
]);

function extractTokens(text: string): Set<string> {
  const cleaned = text.replace(/\$[^$]+\$/g, " ").replace(/[^\p{L}\p{N}\s]/gu, " ");
  const out = new Set<string>();
  for (const raw of cleaned.split(/\s+/)) {
    const t = raw.trim();
    if (t.length >= 2 && !STOPWORDS.has(t)) out.add(t);
  }
  return out;
}

/**
 * AI 키가 없거나 오프라인일 때 사용하는 휴리스틱 단원 내 묶음 생성기.
 * 인접한 질문 간의 키워드 유사도와 목표 크기(2~4문항)를 기준으로 묶는다.
 */
export function heuristicGroupSection(
  section: string,
  sectionItems: QaDocItem[],
  targetSize = 3,
  idPrefix = "hgrp",
): QaGroup[] {
  if (sectionItems.length === 0) return [];
  const maxSize = Math.max(2, Math.min(5, targetSize + 1));
  const groups: QaDocItem[][] = [];
  let cur: QaDocItem[] = [sectionItems[0]];
  let curTokens = extractTokens(sectionItems[0].question);

  for (let i = 1; i < sectionItems.length; i++) {
    const item = sectionItems[i];
    const tokens = extractTokens(item.question);
    let overlap = 0;
    for (const t of tokens) if (curTokens.has(t)) overlap++;
    const shouldJoin =
      cur.length < maxSize && (cur.length < 2 || overlap > 0) && !(cur.length >= targetSize && overlap === 0);

    if (shouldJoin) {
      cur.push(item);
      for (const t of tokens) curTokens.add(t);
    } else {
      groups.push(cur);
      cur = [item];
      curTokens = tokens;
    }
  }
  if (cur.length > 0) groups.push(cur);

  // 마지막 그룹이 1문항이고 앞 그룹에 여유가 있으면 합친다
  if (groups.length >= 2 && groups[groups.length - 1].length === 1 && groups[groups.length - 2].length < maxSize) {
    groups[groups.length - 2].push(groups.pop()![0]);
  }

  return groups.map((gItems, idx) => {
    const firstQ = gItems[0].question.replace(/[?？]$/, "");
    const title = firstQ.length > 26 ? `${firstQ.slice(0, 26)}…` : firstQ;
    return {
      id: `${idPrefix}-${idx + 1}`,
      section,
      title,
      rationale: `단원 내 인접·유사 키워드 기준 자동 초안 (${gItems.length}문항)`,
      itemIds: gItems.map((it) => it.id),
      status: "draft",
      source: "heuristic",
    };
  });
}

// --- 순수 그룹 편집 연산 ---

export function moveItemToGroup(
  groups: QaGroup[],
  itemId: string,
  targetGroupId: string | null,
  targetIndex?: number,
): QaGroup[] {
  const stripped = groups.map((g) => ({
    ...g,
    itemIds: g.itemIds.filter((id) => id !== itemId),
  }));
  if (!targetGroupId) return stripped;
  return stripped.map((g) => {
    if (g.id !== targetGroupId) return g;
    const next = [...g.itemIds];
    const idx =
      targetIndex === undefined ? next.length : Math.max(0, Math.min(next.length, targetIndex));
    next.splice(idx, 0, itemId);
    return { ...g, itemIds: next, status: "draft" as const };
  });
}

export function reorderItemInGroup(
  groups: QaGroup[],
  groupId: string,
  itemId: string,
  direction: "up" | "down",
): QaGroup[] {
  return groups.map((g) => {
    if (g.id !== groupId) return g;
    const idx = g.itemIds.indexOf(itemId);
    if (idx === -1) return g;
    const nextIdx = direction === "up" ? idx - 1 : idx + 1;
    if (nextIdx < 0 || nextIdx >= g.itemIds.length) return g;
    const next = [...g.itemIds];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    return { ...g, itemIds: next };
  });
}

export function createGroup(
  groups: QaGroup[],
  section: string,
  title: string,
  itemIds: string[] = [],
  newId?: string,
): QaGroup[] {
  const idSet = new Set(itemIds);
  const cleaned = groups.map((g) =>
    idSet.size > 0 ? { ...g, itemIds: g.itemIds.filter((id) => !idSet.has(id)) } : g,
  );
  const id = newId ?? `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  return [
    ...cleaned,
    {
      id,
      section,
      title: title.trim() || `${section} 새 묶음`,
      rationale: "",
      itemIds: [...itemIds],
      status: "draft",
      source: "manual",
    },
  ];
}

export function mergeGroups(groups: QaGroup[], sourceGroupId: string, targetGroupId: string): QaGroup[] {
  if (sourceGroupId === targetGroupId) return groups;
  const src = groups.find((g) => g.id === sourceGroupId);
  if (!src) return groups;
  return groups
    .filter((g) => g.id !== sourceGroupId)
    .map((g) =>
      g.id === targetGroupId
        ? {
            ...g,
            itemIds: [...g.itemIds, ...src.itemIds.filter((id) => !g.itemIds.includes(id))],
            status: "draft" as const,
          }
        : g,
    );
}

export function splitGroupAt(groups: QaGroup[], groupId: string, splitIndex: number, newId?: string): QaGroup[] {
  const idx = groups.findIndex((g) => g.id === groupId);
  if (idx === -1) return groups;
  const g = groups[idx];
  if (splitIndex <= 0 || splitIndex >= g.itemIds.length) return groups;
  const left: QaGroup = { ...g, itemIds: g.itemIds.slice(0, splitIndex), status: "draft" };
  const right: QaGroup = {
    id: newId ?? `${g.id}-split-${Date.now().toString(36)}`,
    section: g.section,
    title: `${g.title} (2)`,
    rationale: g.rationale,
    itemIds: g.itemIds.slice(splitIndex),
    status: "draft",
    source: "manual",
  };
  return [...groups.slice(0, idx), left, right, ...groups.slice(idx + 1)];
}

export function deleteGroup(groups: QaGroup[], groupId: string): QaGroup[] {
  return groups.filter((g) => g.id !== groupId);
}

export function updateGroupMeta(
  groups: QaGroup[],
  groupId: string,
  patch: Partial<Pick<QaGroup, "title" | "rationale" | "status">>,
): QaGroup[] {
  return groups.map((g) => (g.id === groupId ? { ...g, ...patch } : g));
}

export function qaGroupStorageSlug(docId: string): string {
  const clean = docId
    .normalize("NFC")
    .replace(/^direct-md-files\//i, "")
    .replace(/\.md$/i, "")
    .replace(/[^0-9A-Za-z가-힣._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return clean || "untitled";
}
