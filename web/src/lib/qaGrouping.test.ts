import test from "node:test";
import assert from "node:assert/strict";
import {
  parseQaDocument,
  buildGroupMarkdown,
  validateSectionGroups,
  sanitizeProposedGroups,
  heuristicGroupSection,
  moveItemToGroup,
  reorderItemInGroup,
  createGroup,
  mergeGroups,
  splitGroupAt,
  deleteGroup,
  updateGroupMeta,
  qaGroupStorageSlug,
  type QaGroup,
} from "./qaGrouping.ts";

const SAMPLE_MD = `# 공통수학1 개념 Q&A

## 01~03 다항식의 연산

### Q1. 다항식에서 특정한 문자란 무엇일까?
기준이 되는 한 문자이다.

### Q2. 다항식을 정리하는 두 가지 방법은?
내림차순과 오름차순이 있다.

### Q3. 다항식의 덧셈과 뺄셈은 어떻게 할까?
동류항끼리 정리한다.
![그림](https://example.com/a.png)

---

## 04~05 항등식과 나머지정리

### Q4. 항등식이란?
항상 성립하는 등식이다.
`;

test("parseQaDocument: 단원, 질문, 답, 이미지 여부 파싱", () => {
  const doc = parseQaDocument(SAMPLE_MD, "공통수학1");
  assert.equal(doc.title, "공통수학1 개념 Q&A");
  assert.deepEqual(doc.sections, ["01~03 다항식의 연산", "04~05 항등식과 나머지정리"]);
  assert.equal(doc.items.length, 4);
  assert.equal(doc.items[0].id, "공통수학1:1");
  assert.equal(doc.items[0].section, "01~03 다항식의 연산");
  assert.equal(doc.items[2].hasImages, true);
  assert.equal(doc.items[3].section, "04~05 항등식과 나머지정리");
  assert.equal(doc.items[3].hasImages, false);
});

test("sanitizeProposedGroups: 중복·잘못된 ID 제거 및 누락 문항 보정", () => {
  const doc = parseQaDocument(SAMPLE_MD, "공통수학1");
  const secItems = doc.items.filter((i) => i.section === "01~03 다항식의 연산");
  const groups = sanitizeProposedGroups(
    "01~03 다항식의 연산",
    secItems,
    [
      { title: "다항식 정리", rationale: "기초", itemIds: ["공통수학1:1", "공통수학1:1", "없는ID"] },
      { title: "빈 그룹", itemIds: ["없는ID2"] },
    ],
    "ai",
    "g",
  );
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].itemIds, ["공통수학1:1"]);
  assert.deepEqual(groups[1].itemIds, ["공통수학1:2", "공통수학1:3"]);
});

test("heuristicGroupSection: 단원 내 모든 문항을 빠짐없이 묶는다", () => {
  const doc = parseQaDocument(SAMPLE_MD, "공통수학1");
  const secItems = doc.items.filter((i) => i.section === "01~03 다항식의 연산");
  const groups = heuristicGroupSection("01~03 다항식의 연산", secItems, 2, "h");
  const v = validateSectionGroups(secItems, groups);
  assert.equal(v.unassignedIds.length, 0);
  assert.equal(v.duplicateIds.length, 0);
  assert.equal(v.assignedCount, 3);
});

test("그룹 편집 연산: 이동, 순서변경, 병합, 분할, 삭제, 메타 수정", () => {
  let groups: QaGroup[] = [
    { id: "g1", section: "s1", title: "묶음 1", rationale: "", itemIds: ["q1", "q2", "q3"], status: "confirmed" },
    { id: "g2", section: "s1", title: "묶음 2", rationale: "", itemIds: ["q4"], status: "draft" },
  ];

  // 이동 (g1 -> g2)
  groups = moveItemToGroup(groups, "q2", "g2", 0);
  assert.deepEqual(groups[0].itemIds, ["q1", "q3"]);
  assert.deepEqual(groups[1].itemIds, ["q2", "q4"]);

  // 순서 변경
  groups = reorderItemInGroup(groups, "g2", "q4", "up");
  assert.deepEqual(groups[1].itemIds, ["q4", "q2"]);

  // 병합 (g2 -> g1)
  groups = mergeGroups(groups, "g2", "g1");
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].itemIds, ["q1", "q3", "q4", "q2"]);
  assert.equal(groups[0].status, "draft");

  // 분할
  groups = splitGroupAt(groups, "g1", 2, "g1b");
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].itemIds, ["q1", "q3"]);
  assert.deepEqual(groups[1].itemIds, ["q4", "q2"]);

  // 새 그룹 생성
  groups = createGroup(groups, "s1", "새 묶음", ["q2"], "g3");
  assert.equal(groups.length, 3);
  assert.deepEqual(groups[1].itemIds, ["q4"]);
  assert.deepEqual(groups[2].itemIds, ["q2"]);

  // 메타 수정 & 삭제
  groups = updateGroupMeta(groups, "g3", { status: "confirmed", title: "확정 묶음" });
  assert.equal(groups[2].status, "confirmed");
  assert.equal(groups[2].title, "확정 묶음");
  groups = deleteGroup(groups, "g3");
  assert.equal(groups.length, 2);
});

test("buildGroupMarkdown & qaGroupStorageSlug", () => {
  const doc = parseQaDocument(SAMPLE_MD, "공통수학1");
  const byId = new Map(doc.items.map((it) => [it.id, it]));
  const md = buildGroupMarkdown(
    { id: "g1", section: "01~03 다항식의 연산", title: "다항식 정리", rationale: "개념 연결", itemIds: ["공통수학1:1", "공통수학1:2"], status: "draft" },
    byId,
  );
  assert.ok(md.includes("# 다항식 정리"));
  assert.ok(md.includes("### Q1. 다항식에서 특정한 문자란 무엇일까?"));
  assert.ok(md.includes("### Q2. 다항식을 정리하는 두 가지 방법은?"));
  assert.equal(qaGroupStorageSlug("direct-md-files/공통수학1.md"), "공통수학1");
});
