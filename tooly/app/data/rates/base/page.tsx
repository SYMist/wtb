import type { Metadata } from "next";
import Link from "next/link";
import GNB from "@/components/common/GNB";
import Footer from "@/components/common/Footer";
import AdSlot from "@/components/common/AdSlot";
import baseRateData from "@/lib/data/base-rate-series.json";
import { buildYearlyRateProse } from "@/lib/data/yearly-rate-prose";
import BaseRateMonthLookup from "./BaseRateMonthLookup";
import BaseRateDateLookup from "./BaseRateDateLookup";
import decisionData from "@/lib/data/base-rate-decisions.json";
import { firstParam, resolveBaseRateDate, type BaseRateDecisionSnapshot } from "@/lib/data/base-rate-decisions";
import RateChart from "../../_components/RateChart";
import RateTable from "../../_components/RateTable";
import TrackedCtaLink from "../../_components/TrackedCtaLink";
import YearlyAverageTable from "../../_components/YearlyAverageTable";

type Point = { date: string; rate: number };
type SeriesData = {
  series: Point[];
  latest: Point;
  stats: {
    max: { date: string; rate: number };
    min: { date: string; rate: number };
    average: number;
  };
  /** 데이터가 마지막으로 바뀐 날 — schema.org dateModified. */
  updatedAt: string;
  /** 원천(ECOS)을 마지막으로 확인한 날. 수집 스크립트가 매 run 기록한다. */
  checkedAt?: string;
};

const data = baseRateData as SeriesData;
const decisions = decisionData as BaseRateDecisionSnapshot;
const currentDecision = decisions.series.at(-1)!;
const MAY_2020_RATE = data.series.find((point) => point.date === "2020-05");

const PAGE_URL = "https://tooly.deluxo.co.kr/data/rates/base";

type SearchParams = Promise<{ date?: string | string[] }>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const requested = firstParam((await searchParams).date);
  const result = resolveBaseRateDate(decisions, requested);
  const title = result.kind === "found"
    ? `${result.requested} 유효 ${result.system} ${result.point.rate.toFixed(2)}%`
    : "한국은행 기준금리 과거 월 조회·추이 (2000~현재)";
  return {
    title,
    description: result.kind === "found"
      ? `${result.requested} 기준 유효한 ${result.system}는 ${result.point.rate.toFixed(2)}%입니다. 한국은행 공식 변경일 이력으로 조회했습니다.`
      : MAY_2020_RATE
        ? `현재 한국은행 기준금리는 ${currentDecision.rate.toFixed(2)}% (${currentDecision.date} 결정)입니다. 2020년 5월 말 ${MAY_2020_RATE.rate.toFixed(2)}% 등 2000년 이후 월말 시계열과 비교하세요.`
        : `현재 한국은행 기준금리는 ${currentDecision.rate.toFixed(2)}% (${currentDecision.date} 결정)입니다. 월말 시계열은 ${data.latest.date}까지 수록되어 있습니다.`,
    alternates: { canonical: PAGE_URL },
    openGraph: { title, description: "한국은행 공식 변경일과 과거 월별 시계열 데이터.", url: PAGE_URL, type: "article" },
  };
}

function formatYM(ym: string) {
  const [y, m] = ym.split("-");
  return `${y}년 ${parseInt(m, 10)}월`;
}

function computeChange(series: Point[]) {
  if (series.length < 2) return 0;
  return series[series.length - 1].rate - series[series.length - 2].rate;
}

function findPeak(series: Point[]) {
  const lastFive = series.slice(-60);
  return lastFive.reduce((m, p) => (p.rate > m.rate ? p : m), lastFive[0]);
}

export default async function BaseRatePage({ searchParams }: { searchParams: SearchParams }) {
  const requestedDate = firstParam((await searchParams).date);
  const dateResult = resolveBaseRateDate(decisions, requestedDate);
  const dateIsEmpty = dateResult.kind === "empty";
  const defaultDate = decisions.checkedAt;
  const effectiveDateResult = dateIsEmpty ? resolveBaseRateDate(decisions, defaultDate) : dateResult;
  const selectedDate = requestedDate ?? defaultDate;
  const timelineMonth = effectiveDateResult.kind === "found"
    ? effectiveDateResult.requested.slice(0, 7)
    : null;
  const { series, latest, stats, updatedAt, checkedAt } = data;
  const change = computeChange(series);
  const previousMonth = series.at(-2)!;
  const recentPeak = findPeak(series);
  const firstRate = series[0];
  // 한 문자열로 만들어 단일 텍스트 노드로 렌더한다. JSX 안에서 값을 조각내면
  // React가 사이에 주석 노드를 넣어 "0.50<!-- -->%"가 되고, 스니펫 스크레이퍼가
  // 붙여 읽는다는 보장이 없다.
  const historyLead =
    `${series[0].date.slice(0, 4)}년 이후 월별 한국은행 기준금리를 연·월 단위로 조회할 수 있습니다. ` +
    `역대 최저 ${formatYM(stats.min.date)} ${stats.min.rate.toFixed(2)}%, ` +
    `역대 최고 ${formatYM(stats.max.date)} ${stats.max.rate.toFixed(2)}% 등 과거 시점 값을 모두 포함합니다.`;
  const yearlyProse = buildYearlyRateProse(series, "기준금리");
  const checkedAtNote = checkedAt ? ` (원천 최종 확인일: ${checkedAt})` : "";

  const datasetSchema = {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: "한국은행 기준금리 월별 시계열",
    description:
      `한국은행 ECOS 기준금리 월말 시계열 ${series[0].date}~${latest.date}. 현재 공식 결정값 ${currentDecision.rate.toFixed(2)}% (${currentDecision.date} 결정).`,
    url: PAGE_URL,
    creator: { "@type": "Organization", name: "한국은행" },
    distributor: { "@type": "Organization", name: "Tooly" },
    license: "https://ecos.bok.or.kr",
    dateModified: updatedAt,
    temporalCoverage: `${series[0].date}/${latest.date}`,
    measurementTechnique: "금융통화위원회 결정 기준금리",
    variableMeasured: "한국은행 기준금리 (%)",
    inLanguage: "ko",
  };

  const faq = [
    {
      q: "한국은행 기준금리는 어떻게 결정되나요?",
      a: "한국은행 금융통화위원회가 연 8회 회의를 통해 결정합니다. 물가, 성장률, 금융안정 등을 종합 고려해 조정합니다.",
    },
    {
      q: "기준금리가 오르면 어떤 영향이 있나요?",
      a: "대출 금리가 상승해 가계·기업의 이자 부담이 커지고, 예금 금리는 올라 저축 유인이 높아집니다. 일반적으로 자산 가격(부동산·주식)은 하방 압력을 받습니다.",
    },
    {
      q: "현재 기준금리와 예·적금 금리의 차이는 왜 있나요?",
      a: "예·적금 금리는 기준금리에 은행의 조달비용·마진·경쟁 상황이 더해져 결정됩니다. 기준금리는 시장금리의 기준점일 뿐 직접 적용되는 금리가 아닙니다.",
    },
    {
      q: "기준금리 데이터는 얼마나 자주 갱신되나요?",
      a: `월말 시계열은 한국은행 ECOS Open API를 통해 월 단위로 수집됩니다. 시계열 최종 변경일: ${updatedAt}${checkedAtNote}. 현재 공식 결정값은 한국은행 변경 이력 기준 ${currentDecision.rate.toFixed(2)}%이며 ${currentDecision.date}에 결정됐습니다 (공식 이력 확인 ${decisions.checkedAt}).`,
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: "https://tooly.deluxo.co.kr" },
      { "@type": "ListItem", position: 2, name: "데이터", item: "https://tooly.deluxo.co.kr/data" },
      { "@type": "ListItem", position: 3, name: "금리", item: "https://tooly.deluxo.co.kr/data/rates" },
      { "@type": "ListItem", position: 4, name: "한국은행 기준금리", item: PAGE_URL },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <GNB />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-4 text-xs text-text-secondary">
          <Link href="/" className="hover:text-primary">홈</Link>
          <span className="mx-1">/</span>
          <span>데이터</span>
          <span className="mx-1">/</span>
          <span>금리</span>
          <span className="mx-1">/</span>
          <span className="text-text-primary">한국은행 기준금리</span>
        </nav>

        {/* Block 1: Hero */}
        <section className="mb-8">
          <h1 className="mb-2 text-2xl font-bold text-text-primary sm:text-3xl">
            한국은행 기준금리
          </h1>
          {/* 네이버 SERP 스니펫은 meta description을 무시하고 본문 최상단 텍스트를
              DOM 순서대로 긁는다. 이 페이지 유입의 다수가 "2020년 5월 기준금리"류
              과거시점 쿼리이므로, 첫 문단이 "과거 시점 값도 여기 있다"를 실제 값과
              함께 말해야 한다. 예시 값은 series에서 파생 — 하드코딩하면 데이터가
              갱신될 때 스니펫만 거짓말을 하게 된다. */}
          <p className="mb-3 text-sm text-text-secondary">{historyLead}</p>
          <p className="mb-3 text-sm text-text-secondary">
            {MAY_2020_RATE ? (
              <>
                <strong className="font-semibold text-text-primary">
                  2020년 5월 말 기준금리는 {MAY_2020_RATE.rate.toFixed(2)}%
                </strong>
                입니다. 아래에서 다른 과거 연·월도 바로 조회할 수 있습니다.
              </>
            ) : (
              "아래에서 원하는 과거 연·월의 기준금리를 바로 조회할 수 있습니다."
            )}
          </p>
          <p className="mb-6 text-sm text-text-secondary">
            금융통화위원회가 결정하는 대한민국 기준금리. 모든 시중 대출·예금
            금리의 출발점.
          </p>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs text-text-secondary">현재</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {currentDecision.rate.toFixed(2)}%
              </p>
              <p className="mt-1 text-[11px] text-text-secondary">
                {currentDecision.date} 결정
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs text-text-secondary">월말 시계열 전월 대비</p>
              <p
                className={`mt-1 text-2xl font-bold ${
                  change > 0
                    ? "text-red-600"
                    : change < 0
                      ? "text-blue-600"
                      : "text-text-primary"
                }`}
              >
                {change === 0
                  ? "동결"
                  : `${change > 0 ? "+" : ""}${change.toFixed(2)}%p`}
              </p>
              <p className="mt-1 text-[11px] text-text-secondary">
                {previousMonth.date} → {latest.date} ECOS
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs text-text-secondary">역대 최고</p>
              <p className="mt-1 text-2xl font-bold text-text-primary">
                {stats.max.rate}%
              </p>
              <p className="mt-1 text-[11px] text-text-secondary">
                {formatYM(stats.max.date)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-background p-4">
              <p className="text-xs text-text-secondary">역대 최저</p>
              <p className="mt-1 text-2xl font-bold text-text-primary">
                {stats.min.rate}%
              </p>
              <p className="mt-1 text-[11px] text-text-secondary">
                {formatYM(stats.min.date)}
              </p>
            </div>
          </div>

          {/* 신선도 — 데이터 기준월과 원천 확인일은 다른 값이다(둘 다 노출).
              통계카드 뒤에 둔다: 스니펫에 "데이터 기준 2026년 7월"이 먼저 잡히면
              과거시점 쿼리에 "최신 달 자료만 있다"는 오답 신호가 된다. */}
          <p className="mt-4 inline-flex flex-wrap items-center gap-x-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs text-text-secondary">
            <span>
              데이터 기준{" "}
              <strong className="font-semibold text-text-primary">
                {formatYM(latest.date)}
              </strong>
            </span>
            <span aria-hidden>·</span>
            {/* checkedAt은 수집 스크립트가 채운다. 아직 없으면 데이터 변경일만 보인다
                — 없는 확인일을 updatedAt으로 대신 쓰면 확인한 적 없는 날을 확인일로 주장하게 된다. */}
            <span>
              {checkedAt
                ? `한국은행 ECOS 확인 ${checkedAt}`
                : `데이터 갱신 ${updatedAt}`}
            </span>
          </p>
          <p className="mt-2 text-xs text-text-secondary">
            현재 공식 결정 이력 확인 {decisions.checkedAt} · 최신 결정 {currentDecision.date}
          </p>
        </section>

        <BaseRateMonthLookup
          series={series}
          latest={latest}
          current={currentDecision}
          checkedAt={decisions.checkedAt}
        />

        <section id="decision-date" className="mb-8 rounded-lg border border-border bg-background p-4 sm:p-6">
          <h2 className="mb-1 text-lg font-semibold text-text-primary">특정 날짜에 유효한 금리와 월중 변경일</h2>
          <p className="mb-4 text-sm text-text-secondary">한국은행 공식 변경일 이력으로 선택일에 유효한 정책금리를 확인하고, 해당 월에 실제로 바뀐 날짜를 모두 봅니다. 월말 조회와 기준일이 다릅니다.</p>
          <BaseRateDateLookup selectedDate={selectedDate} firstDate={decisions.firstChangeDate} checkedAt={decisions.checkedAt} />
          <p className="mt-3 text-[11px] text-text-secondary">유효 조회 범위 {decisions.firstChangeDate}~{decisions.checkedAt} · 공식 변경 이력 {decisions.firstChangeDate}~{decisions.lastChangeDate} · 원천 확인 {decisions.checkedAt}. 원문 최신 변경일 뒤에는 확인일까지만 조회합니다.</p>
          {effectiveDateResult.kind === "found" ? <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-4">
            <p className="text-xs text-text-secondary">{effectiveDateResult.requested}에 유효한 {effectiveDateResult.system}</p>
            <p className="mt-1 text-2xl font-bold text-primary">{effectiveDateResult.point.rate.toFixed(2)}%</p>
            <p className="mt-2 text-xs text-text-secondary">직전 실제 변경일 {effectiveDateResult.point.date} · 월말 ECOS 조회는 월말에 유효했던 값입니다. 이 정책금리는 개인 대출·예금 상품의 적용 금리가 아닙니다.</p>
          </div> : dateResult.kind === "invalid" ? <p className="mt-4 rounded-md border border-amber-400/50 bg-amber-50 p-3 text-xs text-amber-900">날짜 형식 또는 달력 날짜가 올바르지 않습니다. YYYY-MM-DD 형식으로 입력하세요.</p> : dateResult.kind === "before-range" ? <p className="mt-4 rounded-md border border-amber-400/50 bg-amber-50 p-3 text-xs text-amber-900">요청일은 원문 유효 범위 시작({decisions.firstChangeDate}) 이전이라 금리를 표시할 수 없습니다.</p> : dateResult.kind === "after-range" ? <p className="mt-4 rounded-md border border-amber-400/50 bg-amber-50 p-3 text-xs text-amber-900">요청일은 원천 확인일({decisions.checkedAt}) 이후입니다. 미래 날짜에 금리를 적용하지 않았습니다.</p> : null}
          {timelineMonth && <div className="mt-5">
            <h3 className="mb-3 text-sm font-semibold text-text-primary">{timelineMonth} 공식 변경일</h3>
            {(() => {
              const monthly = decisions.series.filter((row) => row.date.startsWith(`${timelineMonth}-`));
              if (!monthly.length) return <p className="rounded-md bg-surface p-3 text-sm text-text-secondary">이 달에는 공식 변경일이 없습니다. 위 조회값은 직전 변경 금리가 해당 월의 확인일까지 유효한 것으로 원문에서 확인했습니다.</p>;
              return <ol className="space-y-2">{monthly.map((row) => {
                const index = decisions.series.findIndex((item) => item.date === row.date);
                const previousRate = index > 0 ? decisions.series[index - 1].rate : null;
                const delta = previousRate === null ? null : row.rate - previousRate;
                return <li key={row.date} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-surface p-3 text-sm"><span className="font-mono font-medium text-text-primary">{row.date}</span><span className="text-right text-text-secondary">{previousRate === null ? "첫 수록 변경" : `${previousRate.toFixed(2)}% → ${row.rate.toFixed(2)}% (${delta! > 0 ? "+" : ""}${delta!.toFixed(2)}%p)`}</span></li>;
              })}</ol>;
            })()}
          </div>}
          <p className="mt-4 text-[11px] text-text-secondary">2008년 2월까지는 콜금리 목표, 2008년 3월부터는 한국은행 기준금리입니다. 제도 이름 변경은 금리 변경 사건으로 계산하지 않았습니다.</p>
          <p className="mt-2 text-[11px] text-text-secondary">원천: <a className="text-primary hover:underline" href={decisions.sourceUrl} target="_blank" rel="noopener noreferrer">한국은행 기준금리 변동 추이 공식 목록</a> · 변경 행 {decisions.series.length}건 · 최초 {decisions.firstChangeDate} · 최종 {decisions.lastChangeDate} · 확인일 {decisions.checkedAt}</p>
        </section>

        {/* Block 2: Chart */}
        <section className="mb-8 rounded-lg border border-border bg-background p-4 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            기준금리 추이
          </h2>
          <RateChart series={series} label="기준금리" />
          <p className="mt-3 text-[11px] text-text-secondary">
            출처: 한국은행 ECOS · 데이터 갱신 {updatedAt}
            {checkedAt && ` · 원천 확인 ${checkedAt}`}
          </p>
        </section>

        {/* Ad slot */}
        <div className="mb-8">
          <AdSlot type="inline" />
        </div>

        {/* Block 3: Narrative */}
        <section className="mb-8 space-y-4 text-sm leading-relaxed text-text-secondary">
          <h2 className="text-lg font-semibold text-text-primary">
            지금 기준금리가 의미하는 것
          </h2>
          <p>
            현재 한국은행 기준금리는 {currentDecision.date} 결정 기준{" "}
            <strong className="text-text-primary">{currentDecision.rate.toFixed(2)}%</strong>
            입니다. 월말 시계열은 {formatYM(latest.date)}까지 수록됐습니다. 2000년 1월의{" "}
            <strong className="text-text-primary">{firstRate.rate}%</strong>
            와 비교하면 {(currentDecision.rate - firstRate.rate).toFixed(2)}%p{" "}
            {currentDecision.rate > firstRate.rate ? "높고" : "낮고"}, 2000년 이후 평균{" "}
            <strong className="text-text-primary">{stats.average}%</strong>
            보다 {(currentDecision.rate - stats.average).toFixed(2)}%p{" "}
            {currentDecision.rate > stats.average ? "높은" : "낮은"} 수준입니다.
          </p>
          <p>
            최근 5년 월말 시계열 고점은 {formatYM(recentPeak.date)}의{" "}
            <strong className="text-text-primary">{recentPeak.rate}%</strong>
            였으며, 현재 대비{" "}
            {(recentPeak.rate - currentDecision.rate).toFixed(2)}%p 차이가 납니다. 기준금리는
            대출 이자, 예금 이자, 채권 수익률, 환율, 부동산·주식 등 자산시장에
            직·간접적인 영향을 주기 때문에 개인 재무 계획에서 반드시 체크해야
            하는 숫자입니다.
          </p>
          <p>
            월말 시계열은 한국은행 ECOS Open API 자료이며, 현재값과 결정일은 한국은행 공식 변경 이력에서 확인합니다. 월별 ECOS 자료가 아직 나오지 않은 최신 결정은 월말 시계열과 별도로 표시합니다.
          </p>
          {/* Block 3.5: 인라인 CTA — 프로즈 안 링크(하단 CTA는 노출률이 낮다) */}
          <p>
            현재 기준금리 {currentDecision.rate.toFixed(2)}%가 내 돈에 얼마로 찍히는지는 예치 기간과 금액에
            따라 달라집니다. 금리 0.5%p 차이가 만기 금액을 얼마나 바꾸는지{" "}
            <TrackedCtaLink
              href="/finance/deposit-calculator"
              className="font-medium text-primary hover:underline"
              eventName="cta_click"
              eventParams={{
                page: "rates_base",
                target: "deposit-calculator",
                position: "inline",
              }}
            >
              예·적금 계산기
            </TrackedCtaLink>
            로 직접 확인해 보세요.
          </p>
        </section>

        {/* Block 3.7: 연도별 평균 요약표 */}
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            연도별 평균 기준금리
          </h2>
          <YearlyAverageTable series={series} label="기준금리" />
        </section>

        {/* Block 4: Table */}
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            월별 기준금리
          </h2>
          <RateTable series={series} label="기준금리" />
        </section>

        {/* Block 4.5: 연도별 프로즈 */}
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            연도별 기준금리 변동
          </h2>
          <div className="space-y-4">
            {yearlyProse.map((y) => (
              <div key={y.year}>
                <h3 className="mb-1 text-sm font-semibold text-text-primary">
                  {y.heading}
                </h3>
                <p className="text-sm leading-relaxed text-text-secondary">
                  {y.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Block 5: FAQ */}
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-text-primary">
            자주 묻는 질문
          </h2>
          <div className="space-y-3">
            {faq.map((item, i) => (
              <details
                key={i}
                className="group rounded-lg border border-border bg-background p-4"
              >
                <summary className="cursor-pointer text-sm font-medium text-text-primary">
                  {item.q}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Block 6: Calculator CTA */}
        <section className="mb-8 rounded-lg border border-primary/30 bg-primary/5 p-5">
          <h2 className="mb-2 text-base font-semibold text-text-primary">
            이 데이터로 내 상황을 계산해보세요
          </h2>
          <p className="mb-4 text-sm text-text-secondary">
            기준금리가 오르내리면 대출 이자와 투자 복리 결과가 달라집니다.
          </p>
          <div className="flex flex-wrap gap-2">
            <TrackedCtaLink
              href="/finance/loan-calculator"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90"
              eventName="cta_click"
              eventParams={{ page: "rates_base", target: "loan-calculator", position: "bottom" }}
            >
              주택대출 시뮬레이터
            </TrackedCtaLink>
            <TrackedCtaLink
              href="/finance/compound-interest"
              className="rounded-md border border-primary bg-background px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/5"
              eventName="cta_click"
              eventParams={{ page: "rates_base", target: "compound-interest", position: "bottom" }}
            >
              복리 계산기
            </TrackedCtaLink>
            <TrackedCtaLink
              href="/finance/deposit-calculator"
              className="rounded-md border border-border bg-background px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-surface"
              eventName="cta_click"
              eventParams={{ page: "rates_base", target: "deposit-calculator", position: "bottom" }}
            >
              예·적금 계산기
            </TrackedCtaLink>
          </div>
        </section>

        {/* Block 7: Sources */}
        <section className="mb-8 rounded-lg border border-border bg-surface p-5 text-xs text-text-secondary">
          <h2 className="mb-2 text-sm font-semibold text-text-primary">
            데이터 출처 및 면책
          </h2>
          <ul className="list-inside list-disc space-y-1">
            <li>
              월말 시계열 원천: 한국은행 경제통계시스템 (ECOS) ·{" "}
              <a
                href="https://ecos.bok.or.kr/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                ecos.bok.or.kr
              </a>
            </li>
            <li>집계 단위: 월말 기준금리. 최신 수록월 {latest.date} · 데이터 최종 변경일 {updatedAt}{checkedAt && ` · ECOS 확인 ${checkedAt}`}</li>
            <li>현재 공식 결정값: {currentDecision.rate.toFixed(2)}% · 적용 결정일 {currentDecision.date} · 한국은행 공식 변경 이력 확인 {decisions.checkedAt}</li>
            <li>현재 결정 이력 원천: <a className="text-primary hover:underline" href={decisions.sourceUrl} target="_blank" rel="noopener noreferrer">한국은행 기준금리 변동 추이 공식 목록</a></li>
            <li>
              본 데이터는 참고용입니다. 투자·대출 등 실제 의사결정 시 금융기관·
              한국은행 공식 자료를 반드시 확인하세요.
            </li>
          </ul>
          <p className="mt-3">
            <Link href="/data-sources" className="text-primary hover:underline">
              Tooly 전체 데이터 출처 →
            </Link>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
