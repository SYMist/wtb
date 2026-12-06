/**
 * 한국은행 기준금리 및 금융감독원 주담대 금리 fetch 스크립트
 * 빌드 타임에 실행하여 lib/data/interest-rates.json에 저장
 *
 * 현재 baseRate는 한국은행 공식 결정일 snapshot에서 파생한다.
 * ECOS 월별 시계열은 미완결월 미발행으로 최신 결정일보다 늦게 갱신될 수 있다.
 * bankRates.updatedAt은 은행 금리 자료 확인일이며 기준금리 갱신과 분리한다.
 *
 * 실행: npx tsx scripts/fetch-interest-rates.ts
 */

import { writeFileSync, readFileSync, existsSync } from "fs";
import { join } from "path";

const OUTPUT_PATH = join(__dirname, "../lib/data/interest-rates.json");
const BASE_RATE_DECISIONS_PATH = join(
  __dirname,
  "../lib/data/base-rate-decisions.json",
);

interface InterestRateData {
  baseRate: number;
  baseRateDate: string;
  bankRates: { bank: string; minRate: number; maxRate: number }[];
  updatedAt: string;
}

const FALLBACK: InterestRateData = {
  baseRate: 2.75,
  baseRateDate: "2026-07-16",
  bankRates: [
    { bank: "KB국민은행", minRate: 3.41, maxRate: 5.09 },
    { bank: "신한은행", minRate: 3.38, maxRate: 5.15 },
    { bank: "하나은행", minRate: 3.35, maxRate: 5.02 },
    { bank: "우리은행", minRate: 3.42, maxRate: 5.11 },
    { bank: "NH농협은행", minRate: 3.39, maxRate: 5.08 },
  ],
  updatedAt: "2026-04-01",
};

function loadPreviousData(): InterestRateData | null {
  if (!existsSync(OUTPUT_PATH)) return null;
  try {
    return JSON.parse(readFileSync(OUTPUT_PATH, "utf-8"));
  } catch {
    return null;
  }
}

/** 한국은행 공식 변경일 snapshot의 마지막 결정에서 파생한다. */
function readBaseRate(): { rate: number; date: string } | null {
  if (!existsSync(BASE_RATE_DECISIONS_PATH)) {
    console.warn("base-rate-decisions.json이 없어 이전 값 유지");
    return null;
  }
  const snapshot = JSON.parse(readFileSync(BASE_RATE_DECISIONS_PATH, "utf-8"));
  const latest = snapshot.series?.at(-1) as { date?: string; rate?: number } | undefined;
  if (!latest?.date || typeof latest.rate !== "number") {
    console.warn("공식 변경일 snapshot이 비어 있어 이전 값 유지");
    return null;
  }
  console.log(
    `baseRate from official decision: ${latest.date} ${latest.rate}%`,
  );
  return { rate: latest.rate, date: latest.date };
}

function main() {
  const previous = loadPreviousData();
  const baseRate = readBaseRate();

  const nextBaseRate = baseRate?.rate ?? previous?.baseRate ?? FALLBACK.baseRate;
  const nextBaseRateDate = baseRate?.date ?? previous?.baseRateDate ?? FALLBACK.baseRateDate;
  const nextBankRates = previous?.bankRates ?? FALLBACK.bankRates;

  const dataChanged =
    !previous ||
    previous.baseRate !== nextBaseRate ||
    previous.baseRateDate !== nextBaseRateDate ||
    JSON.stringify(previous.bankRates) !== JSON.stringify(nextBankRates);

  const result: InterestRateData = {
    baseRate: nextBaseRate,
    baseRateDate: nextBaseRateDate,
    bankRates: nextBankRates,
    // This date belongs to the bank quotes shown by LoanCalculatorClient.
    // A newly announced policy rate does not refresh those quotes.
    updatedAt: previous?.updatedAt ?? FALLBACK.updatedAt,
  };

  writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2) + "\n", "utf-8");
  console.log(
    `Interest rates saved (baseRate=${nextBaseRate} on ${nextBaseRateDate}, dataChanged=${dataChanged}):`,
    OUTPUT_PATH,
  );
}

try {
  main();
} catch (e) {
  console.error(e);
  process.exit(1);
}
