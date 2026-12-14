import { test } from "node:test";
import assert from "node:assert/strict";
import { beatSpec, countUnits, detectTemplate } from "./beats.ts";
import { buildManuscript } from "./manuscript.ts";
import { BEATS } from "./types.ts";

const cs = [{ title: "A", statement: "a" }, { title: "B", statement: "b" }, { title: "C", statement: "c" }];
const STEPS_MS = buildManuscript("steps", cs);
const LIST_MS = buildManuscript("list", cs.slice(0, 2));
const USER_STEPS = `[템플릿] 순서
[칠판 내용]
1단계: 제시문이나 문제 내용 내의 키워드 및 핵심 개념 파악
2단계: 아이디어 구상 및 전략 수립 (풀이의 방향 설계)
3단계: 풀이 전개 및 논리 서술 (점수를 얻는 핵심 과정)
4단계: 검토 및 확인`;

test("템플릿 판별: 첫 비어 있지 않은 줄의 [템플릿] 머리줄", () => {
  assert.equal(detectTemplate("\n  [템플릿] 순서\n본문"), "steps");
  assert.equal(detectTemplate("[템플릿] 열거"), "list");
  assert.equal(detectTemplate(undefined), "default");
  assert.equal(detectTemplate(null), "default");
  assert.equal(detectTemplate("원고X"), "default");
  assert.equal(detectTemplate("본문\n[템플릿] 순서"), "default");
});

test("단계·항목 수 세기", () => {
  assert.equal(countUnits(STEPS_MS, "steps"), 3); // [진행] 의 "서연: 1단계 …" 는 세지 않는다
  assert.equal(countUnits(LIST_MS, "list"), 2);
  assert.equal(countUnits(USER_STEPS, "steps"), 4);
  assert.equal(countUnits("[템플릿] 순서\n아무 단계 줄 없음", "steps"), 0);
  assert.equal(countUnits("원고", "default"), 0);
});

test("beatSpec: 템플릿별 beat 목록", () => {
  assert.deepEqual(beatSpec(STEPS_MS), { template: "steps", beats: ["overview", "step", "recap"], count: 3 });
  assert.deepEqual(beatSpec(LIST_MS), { template: "list", beats: ["overview", "item", "recap"], count: 2 });
  assert.deepEqual(beatSpec(undefined).beats, BEATS);
  assert.equal(beatSpec("원고X").template, "default");
});
