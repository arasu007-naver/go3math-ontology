// 실행: npm run test:concept-cross
import { test } from "node:test";
import assert from "node:assert/strict";
import { groupRows, groupUnits, mergeReviews, pairKey, pickUnits, setRowState, shortPath, voteLabel, type CrossRow } from "./conceptCrossReview.ts";
import type { CrossReview } from "./server/conceptCross.ts";

const review = (src: number, dst: number, extra: Partial<CrossReview> = {}): CrossReview => ({
  src, dst, srcTitle: `개념${src}`, dstTitle: `개념${dst}`, srcUnit: "L4-HCM2-01", dstUnit: "L4-HCAL1-01",
  srcPath: "고등 > 공통 수학2 > 직선의 방정식", dstPath: "고등 > 미적분Ⅰ > 함수의 극한", gemini: true, claude: true, ...extra,
});
const shown = (rows: CrossRow[]) => rows.map((r) => `${pairKey(r)} ${r.state}`);

const UNITS = [
  { unitId: "L4-HCM2-01", path: "고등 > 공통 수학2 > 직선의 방정식", concepts: 3 },
  { unitId: "L4-HCAL1-01", path: "고등 > 미적분Ⅰ > 함수의 극한", concepts: 5 },
  { unitId: "L4-HCAL1-02", path: "고등 > 미적분Ⅰ > 함수의 연속", concepts: 4 },
];

test("shortPath: 앞의 '고등' 을 뺀다", () => {
  assert.equal(shortPath("고등 > 미적분Ⅰ > 함수의 연속"), "미적분Ⅰ > 함수의 연속");
  assert.equal(shortPath("중2 > 도형 > 삼각형"), "중2 > 도형 > 삼각형");
  assert.equal(shortPath(""), "단원 없음");
});

test("groupUnits: 과목별로 묶고 순서를 지킨다. 경로를 모르는 단원은 id 로 묶는다", () => {
  assert.deepEqual(groupUnits(UNITS).map((g) => [g.id, g.name, g.units.map((u) => u.name)]), [
    ["L4-HCM2", "공통 수학2", ["직선의 방정식"]],
    ["L4-HCAL1", "미적분Ⅰ", ["함수의 극한", "함수의 연속"]],
  ]);
  assert.deepEqual(groupUnits([{ unitId: "L4-HPS-01", path: "L4-HPS-01", concepts: 1 }]).map((g) => [g.name, g.units[0].name]), [["L4-HPS", "L4-HPS-01"]]);
});

test("pickUnits: 과목 전체나 단원 하나", () => {
  const ids = (value: string) => pickUnits(UNITS, value).map((u) => u.unitId);
  assert.deepEqual(ids("L4-HCAL1"), ["L4-HCAL1-01", "L4-HCAL1-02"]);
  assert.deepEqual(ids("L4-HCAL1-02"), ["L4-HCAL1-02"]);
  assert.deepEqual(ids(""), []);
  assert.deepEqual(ids("L4-HCAL"), []);
});

test("voteLabel", () => {
  assert.equal(voteLabel(review(1, 9)), "두 모델 합의");
  assert.equal(voteLabel(review(1, 9, { claude: false })), "Gemini 선수 · Claude 아님");
  assert.equal(voteLabel(review(1, 9, { gemini: false })), "Gemini 아님 · Claude 선수");
});

test("groupRows: 나중 개념별로 묶는다", () => {
  const groups = groupRows(mergeReviews([], [review(1, 8), review(2, 8), review(1, 9)]));
  assert.deepEqual(groups.map((g) => [g.dst, g.dstTitle, g.rows.map((r) => r.src)]), [[8, "개념8", [1, 2]], [9, "개념9", [1]]]);
});

test("mergeReviews: 처음에는 서버 순서 그대로 대기", () => {
  assert.deepEqual(shown(mergeReviews([], [review(2, 9), review(1, 8)])), ["2>9 pending", "1>8 pending"]);
});

test("mergeReviews: 정한 줄은 서버 목록에 없어도 제자리에 남고, 사라진 대기 줄은 빠짐으로 남는다", () => {
  const rows = setRowState(mergeReviews([], [review(1, 8), review(2, 8), review(3, 9)]), "1>8", "approved");
  const merged = mergeReviews(rows, [review(3, 9)]);
  assert.deepEqual(shown(merged), ["1>8 approved", "2>8 gone", "3>9 pending"]);
  assert.deepEqual(shown(mergeReviews(merged, [review(2, 8), review(3, 9)])), ["1>8 approved", "2>8 pending", "3>9 pending"], "다시 나타나면 대기");
});

test("mergeReviews: 새로 받은 목록에서 대기면 정한 줄도 대기로 바꾼다", () => {
  const rows = setRowState(mergeReviews([], [review(1, 8), review(2, 8)]), "1>8", "approved");
  assert.deepEqual(shown(mergeReviews(rows, [review(1, 8), review(2, 8)])), ["1>8 pending", "2>8 pending"]);
});

test("mergeReviews: 새로 보이는 줄은 같은 묶음 끝에, 새 묶음은 서버에서 앞선 묶음 뒤에 넣는다", () => {
  const rows = setRowState(mergeReviews([], [review(1, 7), review(2, 8), review(3, 9)]), "2>8", "rejected");
  // 서버 순서로는 1>8 이 2>8 앞이고, 10 은 8 과 9 사이다
  const merged = mergeReviews(rows, [review(5, 6), review(1, 7), review(1, 8), review(4, 10), review(3, 9)]);
  assert.deepEqual(shown(merged), ["5>6 pending", "1>7 pending", "2>8 rejected", "1>8 pending", "4>10 pending", "3>9 pending"]);
});

test("mergeReviews: 판정과 제목은 서버 값으로 바꾼다", () => {
  const [row] = mergeReviews(mergeReviews([], [review(1, 8)]), [review(1, 8, { claude: false, srcTitle: "새 제목" })]);
  assert.deepEqual([row.claude, row.srcTitle], [false, "새 제목"]);
});
