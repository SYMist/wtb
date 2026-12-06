import assert from "node:assert/strict";
import {
  assertNoOfficialHistoryLoss,
  parseBaseRateDecisionRows,
  resolveBaseRateDate,
  validateBaseRateDecisions,
} from "./base-rate-decisions";
import realSnapshot from "./base-rate-decisions.json";

const rows = [
  { date: "2007-08-09", rate: 5 },
  { date: "2008-08-07", rate: 5.25 },
  { date: "2008-10-09", rate: 5 },
  { date: "2008-10-27", rate: 4.25 },
  { date: "2020-03-17", rate: 0.75 },
  { date: "2020-05-28", rate: 0.5 },
];
const snapshot = {
  sourceUrl: "https://www.bok.or.kr/portal/singl/baseRate/list.do?menuNo=200677",
  series: rows,
  checkedAt: "2026-12-06",
  firstChangeDate: rows[0].date,
  lastChangeDate: rows[rows.length - 1].date,
};
assert.equal(resolveBaseRateDate(snapshot, "2008-10-08").kind, "found");
assert.deepEqual(resolveBaseRateDate(snapshot, "2008-10-09"), {
  kind: "found",
  requested: "2008-10-09",
  point: rows[2],
  system: "한국은행 기준금리",
});
assert.deepEqual(resolveBaseRateDate(snapshot, "2008-10-08"), {
  kind: "found",
  requested: "2008-10-08",
  point: rows[1],
  system: "한국은행 기준금리",
});
const beforePolicySwitch = resolveBaseRateDate(snapshot, "2008-02-29");
assert.equal(beforePolicySwitch.kind, "found");
if (beforePolicySwitch.kind === "found") assert.equal(beforePolicySwitch.system, "콜금리 목표");
assert.equal(resolveBaseRateDate(snapshot, "2008-10-26").kind, "found");
const afterPolicySwitch = resolveBaseRateDate(snapshot, "2008-04-01");
assert.equal(afterPolicySwitch.kind, "found");
if (afterPolicySwitch.kind === "found") assert.equal(afterPolicySwitch.system, "한국은행 기준금리");
const may27 = resolveBaseRateDate(snapshot, "2020-05-27");
assert.equal(may27.kind, "found");
if (may27.kind === "found") assert.equal(may27.point.rate, 0.75);
const may28 = resolveBaseRateDate(snapshot, "2020-05-28");
assert.equal(may28.kind, "found");
if (may28.kind === "found") assert.equal(may28.point.rate, 0.5);
const fixtureDayAfterCheckedAt = new Date(`${snapshot.checkedAt}T00:00:00Z`);
fixtureDayAfterCheckedAt.setUTCDate(fixtureDayAfterCheckedAt.getUTCDate() + 1);
assert.equal(
  resolveBaseRateDate(snapshot, fixtureDayAfterCheckedAt.toISOString().slice(0, 10)).kind,
  "after-range",
);
assert.equal(resolveBaseRateDate(snapshot, "2026-02-30").kind, "invalid");
assert.throws(() => validateBaseRateDecisions([rows[0], rows[0]]), /중복/);
assert.throws(() => validateBaseRateDecisions([rows[1], { date: "2008-08-08", rate: 5.25 }]), /바뀌지 않은/);
const html = `<table><caption>한국은행 기준금리 추이</caption><tbody><tr><td>2020</td><td>05월 28일</td><td>0.50</td></tr><tr><td>2020</td><td>03월 17일</td><td>0.75</td></tr><tr><td>2008</td><td>10월 27일</td><td>4.25</td></tr><tr><td>2008</td><td>10월 09일</td><td>5.00</td></tr><tr><td>2008</td><td>08월 07일</td><td>5.25</td></tr><tr><td>2007</td><td>08월 09일</td><td>5.00</td></tr></tbody></table>`;
assert.deepEqual(parseBaseRateDecisionRows(html), [
  rows[0], rows[1], rows[2], rows[3], rows[4], rows[5],
]);
assertNoOfficialHistoryLoss(realSnapshot, realSnapshot);
assert.ok(realSnapshot.series.length >= 62);
assert.equal(realSnapshot.firstChangeDate, realSnapshot.series[0].date);
assert.equal(realSnapshot.lastChangeDate, realSnapshot.series.at(-1)?.date);
assert.ok(realSnapshot.checkedAt >= realSnapshot.lastChangeDate);
validateBaseRateDecisions(realSnapshot.series);
for (const [date, rate] of [
  ["2008-10-09", 5],
  ["2008-10-27", 4.25],
  ["2020-05-28", 0.5],
  ["2026-11-26", 3.25],
] as const) {
  assert.ok(realSnapshot.series.some((point) => point.date === date && point.rate === rate));
}
const beforeLatestDecision = resolveBaseRateDate(realSnapshot, "2026-11-25");
assert.equal(beforeLatestDecision.kind, "found");
if (beforeLatestDecision.kind === "found") assert.equal(beforeLatestDecision.point.rate, 3);
const latestDecision = resolveBaseRateDate(realSnapshot, "2026-11-26");
assert.equal(latestDecision.kind, "found");
if (latestDecision.kind === "found") assert.equal(latestDecision.point.rate, 3.25);
const realTargetDate = resolveBaseRateDate(realSnapshot, realSnapshot.checkedAt);
assert.equal(realTargetDate.kind, "found");
if (realTargetDate.kind === "found") {
  assert.deepEqual(realTargetDate.point, realSnapshot.series.at(-1));
}
const dayAfterCheckedAt = new Date(`${realSnapshot.checkedAt}T00:00:00Z`);
dayAfterCheckedAt.setUTCDate(dayAfterCheckedAt.getUTCDate() + 1);
assert.equal(
  resolveBaseRateDate(realSnapshot, dayAfterCheckedAt.toISOString().slice(0, 10)).kind,
  "after-range",
);
assert.throws(() => assertNoOfficialHistoryLoss(realSnapshot, {
  ...realSnapshot,
  series: realSnapshot.series.slice(1),
}), /기존 공식 행 누락/);
assert.throws(() => assertNoOfficialHistoryLoss(realSnapshot, {
  ...realSnapshot,
  lastChangeDate: "2026-08-26",
}), /최신 변경일 후퇴/);
console.log("base-rate-decisions tests passed");
