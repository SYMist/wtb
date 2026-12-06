# Tooly — 현재 작업

갱신: 2026-12-06
정본 범위: 현재 실행과 완료 기준·대기 조건. 상세 증거는 관련 작업 문서와 코드에 둔다.

## 현재 상태 — 완료·남은 일·다음 행동

### 완료 — 현재 기준금리 원천 정합성·Search Console 확인 (2026-12-06)

- 한국은행 공식 결정은 2026-11-26 3.00%→3.25%이며, ECOS 월말 최신 공개값은 2026-10 3.00%다. 12/1 ECOS workflow의 전 단계는 성공했다. 수집 실패가 아니라 현재값 소비자가 월말 시계열을 공식 결정값처럼 사용한 원천 선택 오류를 확인했다.
- 현재금리 데이터·금리 허브·기준금리 페이지·전월세 법정전환율의 원천과 날짜를 분리해 수정했다. 은행 금리 배열과 은행 자료일, ECOS 월별 시계열·과거값 및 계산기 예시 입력은 유지한다. 상세 근거·테스트는 [현재 금리 원천 정합성](research/2026-12-06-base-rate-current-source.md)에 둔다.
- 기준금리 결정일·월말 값 경계, 과거 회귀, 시계열 merge guard, lint, TypeScript와 Cloudflare 빌드가 통과했다. 기능 commit `26f3ea19508721ee86cadf6b3b2c9e9ac6b6ae20`을 원격 main에 push했고 기존 Workers Builds가 성공했다. Worker version `9136d923-4796-4c69-99e5-fb8f35dd7e50` 생성과 수정 코드의 운영 제공을 확인했다. 운영 기본 URL과 독립 쿼리 URL, 허브·전월세 계산기 SSR, 결정 경계값 및 390×844 화면을 검수했다. 문서·회귀 테스트 checkpoint `7b156e396d61ad4d35d14a885e5316b68958e4e7`와 독립 clone 매니페스트 복원도 확인했다. 세부 근거는 [현재 금리 원천 정합성](research/2026-12-06-base-rate-current-source.md)에 둔다.
- Google Search Console 메일은 2026-12-04 데이터 수집 시작 알림이며 오류 통보가 아니다. 속성 보고서·색인·사이트맵·대표 URL 검사 결과의 상세는 비공개 [관찰 기록](/Users/suyeon/Workspace/ProjectOutputs/Tooly/private/research/2026-12-06-base-rate-gsc/gsc-observation.md)에 둔다. 낮은 초기 노출만으로 SEO 전면 변경을 하지 않았다.

### 완료 — 선납이연 6기능 (2026-10-23)

- `/finance/prepayment-deferral`에 12개월 정액적립식 납입일 계산·정기/6-1-5/1-11 비교·날짜별 예산 역산·동일 기간 대기자금 이자·일정 수정/누락·CSV/ICS 저장을 구현했다. 메인·금융 목록·예적금 관련 도구에서 들어간다. 상품 추천·은행 공통 규칙 판정·외부 계정 연결은 하지 않는다.
- 공식 근거·계산 가정·독립 경계 검산·한계는 [선납이연 구현·검증](research/2026-10-23-prepayment-deferral.md)에 둔다. 현재 공식 IBK 상품설명서를 한 상품의 근거로만 썼으며, 순이연/미납에 따른 실제 지연이자와 만기 조건은 미확인으로 표시한다.
- 로컬 preview `http://127.0.0.1:3000/finance/prepayment-deferral`의 390×844 화면에서 입력·6기능·일정 수정·누락·CSV/ICS 저장을 검수했다(`scrollWidth=390`). 최종 CSV/ICS 실물 검수본은 [CSV](</Users/suyeon/Workspace/ProjectOutputs/Tooly/exports/2026-10-23-prepayment/tooly-prepayment-deferral (3).csv>)와 [ICS](</Users/suyeon/Workspace/ProjectOutputs/Tooly/exports/2026-10-23-prepayment/tooly-prepayment-deferral (3).ics>)다. 계산·계측 회귀, 전체 lint, `tsc --noEmit`, Next production build, OpenNext Cloudflare build를 통과했다. 기능 코드 커밋 `4c3196413f4cfb062ddc95e818d65977629fe7d0`을 최신 원격 `main`에 fast-forward로 반영했다. 기능 커밋과 최종 CURRENT·매니페스트 checkpoint의 원격 SHA를 각각 일치시켰고, 최종 SHA를 고정한 캐시 없는 새 clone에서 363개 파일 매니페스트·clean tree를 검증했다. preview를 같은 주소에서 계속 실행하며 운영 배포·라이브 GA 수신은 범위 밖이다.

### 사용자 폐기 — EUR/KRW 외부게시·유입 실험 중단 (2026-10-22)

- 사용자가 카드 배포 실험을 폐기하고 새 키워드 방향으로 전환했다. `marketing/distribution/eur-2023/`의 카드·표·문안은 이력 보존만 하며 외부 게시·재사용·유입 실험을 중단한다. 세부 표식: [패키지 README](marketing/distribution/eur-2023/README.md).
- 외부 게시·유입은 실행하지 않았다. Cloudflare Workers Build 시작은 관측했으나 최종 배포 상태는 미확인이다. 선납이연 기능 배포는 별도 운영 승인 범위로 확장하지 않는다.

### 완료 — 연도별 유로 환율·결정일 기준금리

- `/data/exchange/eur-krw?year=YYYY`에 SSR 연도 표·월평균 산술평균·극값·전년 동기간 비교를, `/data/rates/base?date=YYYY-MM-DD`에 한국은행 공식 변경일 기준 유효 금리·월 타임라인을 추가했다. 기존 10/15 환율 견적·전체 이력·월말 조회·월간 ECOS 갱신을 보존했다. 공식 변경 이력 62행(1999-05-06~2026-08-27)은 2026-10-18 확인한 snapshot이며 세부 원천·검산은 [연도 환율·결정일 금리 구현 검증](research/2026-10-18-year-fx-rate-calendar.md)에 둔다.
- 승인된 코드 브랜치를 최신 `origin/main`에 정상 병합해 main commit `9fd3556ec44b82be95028c17dc0d67f5108c2d75`를 push했다. 기존 Cloudflare Workers Builds가 성공했고, Worker `wtb` version `197b6ae4-e2e9-4062-bfd1-705c1bb915c9`가 2026-10-18 14:59:12 KST에 100% 배포됐다.
- 운영 SSR에서 EUR 2023년 12행·평균 1,412.32원·최고 1,446.41원·최저 1,342.37원·전년 동기간 대비 +54.6원을 확인했다. 2008-10-27은 4.25%와 10월 두 변경일, 2020-05-27/28은 0.75%/0.50%, 기존 `?month=2020-05`는 0.50%·+2.50%p를 반환한다. 기본·잘못된 연도/날짜·원천 확인일 뒤 날짜의 안내와 canonical 유지도 확인했다. 실제 운영 390×844 viewport에서 document `scrollWidth=390`이다.
- 세 명시 동작의 고정 event payload를 코드로 확인하고 기존 수연 Chrome의 GA4 Realtime에서 모두 수신됨을 확인했다. CUA 읽기 문맥의 `gtag`/`dataLayer` 값은 전송 판단 근거로 쓰지 않았다. 해당 운영 동작은 QA이며 사업성과에서 제외한다. 회귀 테스트·lint·TypeScript·최종 Cloudflare build 통과, main 원격 SHA 일치 및 캐시 없는 clone 매니페스트 검증을 완료했다.

### 완료

- 10/15 기존 `/data/exchange/compare`에 내 금액의 역사 환산과 직접 입력한 A/B 환율·수수료 총비용 비교를 구현·검증했다. 계산·이벤트 테스트, lint·타입, Next·Cloudflare build와 390×844 UI·SSR·개인정보 경로 확인을 통과했다. 후속 사용자 승인 뒤 기능 커밋 `db9fddb`를 원격 `main`에 반영하고 Cloudflare 자동 배포 성공을 확인했다. 운영 화면의 새 응답·직접 조작은 현재 접근 제약으로 미확인이며, 상세 변경·초기화 동작·한계는 [구현·검증 기록](research/2026-10-15-exchange-spending-implementation.md)에 둔다. 10/05 사업 성과와 분리하고 10/19 재관찰 일정은 유지한다.
- 10/07 로컬↔클라우드 이동 보존 절차를 추가했다. Git 추적 소스·`CURRENT.md`·Git에 보관된 필수 자산은 원격 `main` checkpoint와 [소스 SHA-256 매니페스트](docs/checkpoint-move.md)로 보존하고, 캐시 없는 독립 clone에서 복원 검수한다. 현재 Git 제외 필수 미디어는 없다. 다음 환경 이동은 [작업물 이동 체크포인트](docs/checkpoint-move.md)의 이동 전·독립 복원·새 런타임 게이트를 모두 통과해야 한다.
- 10/05 데이터 페이지의 첫 답·결과 이해 보정을 배포하고 Avatar 독립 검수를 마쳤다. 적용 내용·관찰 근거·이벤트 한계는 [데이터 진입·결과 이해 보정](research/2026-10-05-data-entry-and-result-clarity.md)에 둔다. 이 배포의 사업 효과는 아직 판정하지 않았다.
- 미국채 데이터의 평일 자동 갱신은 유지한다. 10/08 11:05~11:07 KST GitHub Actions [최신 실행](https://github.com/SYMist/wtb/actions/runs/37716115611)이 원천 수집·검증·비교 테스트·Cloudflare 빌드·데이터 push를 모두 통과했다. `main`은 `b701937`, 확인 시점 최신 관측은 H.15 10/06·H.10 10/02이며 양 원천 확인일은 10/08이다. 뒤따른 기존 Cloudflare Builds Worker는 `a370b70a-60e8-497d-8ffd-1044e278b0c1`로 11:08 KST에 배포됐다. 오늘 수동 갱신 사유는 없다.
- 클라우드 개발 환경에서 `npm ci`, 기존 테스트 파일 7개, lint, TypeScript, Next production build와 `/`, `/data/us-treasury-10y`, `/data/rates/base?month=2020-05`의 로컬 HTTP 200·기대 본문을 확인했다. 이 검증은 배포나 사업 성과 검증이 아니다.
- 새 계산·비교 과업 12개를 6개 이상 영역에서 대조했다. 이 중 4개는 9/28 광역 22개 스캔 주제의 재검토, 1개는 별도 부동산 조사 재검토이며, 전체 기록 기준 순신규 질문은 7개다. 12개는 채택 후보 수가 아니다. 입력형 클라우드 용량 경로, 항공권 위탁수하물 총액 비교를 낮은 유지비의 소형 검증 후보로 남겼지만 검색 수요는 미측정이고 구현·URL·배포를 승인하지 않았다. 질의·공식/경쟁 자료와 반증 기준은 [생활 과업 교차검토](research/2026-10-08-new-task-topic-scan.md)에 둔다.

### 남은 일

- 2026-10-19 KST 이후 같은 Search Advisor 검색어·정확 URL의 2주 창을 다시 비교한다. 기술 검증과 사용자 결과 이해·사업 효과를 같은 지표로 합치지 않는다.
- 클라우드의 공유 이미지용 Google 폰트(`fonts.googleapis.com`, `fonts.gstatic.com`) 다운로드는 네트워크 정책 적용 뒤 재검증이 필요하다. 현재 실패는 앱 코드 문제가 아니라 해당 환경의 도메인 접근 미적용 상태이며, 데이터 갱신·배포를 다시 시작할 근거는 아니다.
- 10/08 소형 실험 후보와 12개 생활 과업 교차검토를 완료했다. 첫 조사 기록은 [소형 실험 후보 조사](research/2026-10-08-small-experiment-candidate-scan.md), 광역 22개 스캔 재검토 4개·별도 부동산 조사 재검토 1개·순신규 질문 7개와 상위 두 저비용 검증 가설은 [생활 과업 교차검토](research/2026-10-08-new-task-topic-scan.md)에 둔다. Search Advisor 쿼리별 원행은 미측정이며 이 결측은 수요 0이 아니다. 10/19 검색 성과 비교, 코드·URL·배포 상태는 바뀌지 않았다.
- 10/08 지시된 `/finance/revolving-calculator`를 추가했다. 이미 이월된 원금과 신규 대상 일시불을 분리하고, 원금 결제비율·월 수수료 근사·수수료 별도 청구를 계산해 월별 그래프와 1·3·5년 비교를 제공한다. 신한·하나카드 공식 근거와 재현 가능한 예시 표, 카드별 최소청구·실제 일수 산식의 적용 한계는 [리볼빙 계산기 모델·검증](research/2026-10-08-revolving-calculator.md)에 둔다. 월별 기준값 테스트, analytics 테스트, lint, TypeScript, Next·Cloudflare 빌드와 390×844 UI·1개월 그래프·100% 결제·canonical·출처/FAQ SSR을 확인했다. `main` push 뒤 자동 Worker 배포가 생기지 않아 기존 Wrangler 흐름으로 `wtb` 버전 `9c3317db-3453-4b26-b171-21eff31f3323`를 배포했고, 공개 URL HTTP 200과 출처·FAQ SSR을 확인했다.

### 다음 행동

- 접근 가능한 운영 브라우저에서 해외 지출 비교의 새 입력·대표 계산을 확인한다. 배포된 기능의 실사용·사업 성과는 별도 관찰한다.
- 평일 미국채 자동 갱신을 관찰하고, 10/19 이후 재관찰한다. 클라우드 네트워크 변경이 적용되면 Google 폰트 다운로드와 공유 이미지 생성만 다시 확인한다.
- 현재 승인 작업은 main 반영·Cloudflare 운영 배포·실제 운영 검수·GA4 QA 수신·독립 clone 복원까지 완료했다. QA 이벤트는 성과에서 제외한다.

아래는 보존된 작업 이력과 상세 근거다. 현재 우선순위나 미완료 상태는 위 섹션을 따른다.

## 방향

Tooly는 한국 금융 의사결정에 도움이 되는 도구와 데이터 페이지다. 현재 유입의 중심은 네이버이며, 특히 `/data` 시계열 페이지가 가장 강하다. 새 범용 계산기나 Google 노출만을 위한 확장은 우선순위가 아니다.

## 10/05 데이터 페이지 첫 답·결과 이해 보정

- CPI 카드의 `+%p`는 전년동월비 지표가 직전월보다 바뀐 값이며 실제 전월 물가상승률이 아님을 명시한다. `/data`에서는 ECOS 월별 자료와 Fed Board 미국채 일별 관측·평일 점검을 구분한다.
- 기준금리 과거월은 2020년 5월 말 0.50%의 SSR 답과 기존 연월 조회를, 원/유로는 1유로당 원화 월평균·실제 두 월 비교를 첫 화면에 둔다. 환율 비교는 입력 뒤 실제 두 월·환산 차이·월평균/수수료 제약을 순서대로 표시하고 기존 직접 제출 이벤트만 재사용한다. 상단에 데이터 진입을 추가한다.
- 관찰 근거·이벤트 한계·2026-10-19 이후 같은 검색어의 2주 비교 기준은 [데이터 진입·결과 이해 보정](research/2026-10-05-data-entry-and-result-clarity.md)에 둔다. lint, 기준금리·환율 비교·분석 이벤트 테스트, Cloudflare 빌드, 390×844 모바일 화면과 SSR 본문을 확인했다. 배포 시작일은 2026-10-05 KST다.

## 9/29 다음 기능 P0 — 미국채 10년 금리 해석 카드

- 사용자 배정으로 다음 기능 P0는 **미국채 10년 금리 해석 카드**다. 범위와 데이터·권리 판정은 [미국채 P0 기획](research/2026-09-29-us-treasury-10y-interpretation-plan.md)에 둔다.
- 최소 화면은 Federal Reserve Board H.15의 10년 Treasury constant maturity 역사 그래프의 A/B 선택, 실제 관측일·bp 변화와 Board H.10의 고정 달러 지출 원화 환산 차이다. 같은 기간 관측값과 가능한 영향 경로를 분리하고, 미국채가 환율을 움직였거나 한국 대출·물가·주가를 단독으로 바꿨다고 계산하지 않는다. 기존 `/data/rates/treasury-10y`의 **한국 국고채 10년 월평균**과 원천·단위·갱신·화면을 섞지 않는다.
- `/data/us-treasury-10y`에 실제 Board 관측값을 넣은 첫 구현을 완료했다. H.15 1962년·H.10 1981년부터의 일별 자료를 릴리스 XML 고정 경로에서 추려, 최근 5년 기본/전체 이력 전환, A/B 실제 관측일 스냅·bp 계산·같은 날짜 H.10의 1,000달러 원화 환산·결측 시 카드 숨김을 구현했다. 전체 그래프는 시작·끝·최고·최저·A/B 관측점을 보존해 약 600점으로만 표시하며 계산은 전체 원 관측값을 쓴다. 2026-09-29 확인분의 최신 관측일은 2026-09-25(H.15 5.17%, H.10 1,356.51원/USD)다. Board는 별도 표시가 없는 웹 자료의 복제·배포를 허용하고 출처 인용을 요청한다. Build Your Package는 사용하지 않는다. `0f8a8d8`까지 GitHub `main`에 반영하고 Worker `wtb` version `d28c0b24-8081-414d-a9ea-03b689bd8251`를 1회 배포했다. `40378d5`는 기존 Cloudflare GitHub Builds 연동으로 Worker `wtb` version `e6a77c79-5f08-4e38-881e-5148de94a257`에 자동 배포됐다. 2026-09-01 Actions 봇의 `GITHUB_TOKEN` 데이터 커밋 `7c9aeffffbc9e20777c44fc3970d5062554945fa`도 Cloudflare build `339a23cf-f4aa-4b3f-abaa-b33d90d8e7c0`에 성공해 같은 연동을 확인했다. 공개 `/data/us-treasury-10y`와 `/data` 내부 링크는 HTTP 200, 기본 A/B 2025-09-25→2026-09-25(+99bp)·환산 −52,160원을 확인했다. 다음 Board 자동 점검은 평일 22:23 UTC이며, 관측값 배열이 실제로 바뀐 경우에만 테스트·Cloudflare build·데이터 커밋·push를 순서대로 실행한다. 기존 Cloudflare GitHub Builds가 그 `main` push를 배포하며, 수동 dispatch의 무변경 조회는 정상 no-op다. workflow 동시 실행은 직렬화한다.
- 주유비 우회 순절감, 휴대폰 교체 총비용, 재산세와 다른 신규 후보는 이 P0 판정 뒤로 미룬다. 완료된 기준금리 과거 월 조회는 운영 관찰을 계속한다.

## 9/09 신규 기능 수요조사

- 온디맨드 1회 조사를 완료했다. 근거 있는 후보 4개를 게이트로 검토했으나 필수 게이트를 모두 통과한 후보가 없어 **신규 페이지 추천 없음·추가 입력 대기**다. 환율 비교·기준금리·CPI는 우선 기존 URL 확장 사안이며, 국고채 만기 비교는 최신 쿼리 원행·현재 모바일 SERP·공식 복수 만기 데이터 확인 전 보류한다.
- 일별 자동화는 A1부터 미충족이므로 보류한다. 기존 월 1회 ECOS 수집은 유지하고, 검색 수집 자동화는 온디맨드 조사를 2회 이상 반복해 실제 우선순위를 바꾼 사례와 안정적 export/API가 생긴 뒤 재검토한다. 상세 증거와 미해결 입력 3개는 [수요조사](research/2026-09-09-feature-demand-scan.md)에 둔다. 기존 청약·CPI 관찰 일정은 변경하지 않는다.
- 후속 조사에서 국고채 3안은 **추가 입력 대기**로 좁혔고, 증거 충족 시 기존 10년 페이지 확장을 조건부 우선안으로 두었다. 신혼부부·청년 주거금융 후보 4개도 외부 수요·현재 SERP·공식 규칙 결측으로 추천 0개다. [국고채 후속](research/2026-09-09-treasury-comparison-followup.md), [주거금융 조사](research/2026-09-09-newlywed-youth-housing-finance-demand.md). 기존 청약 10/03·CPI 9/28 관찰은 그대로 유지한다.
- 9/28 재조사도 **지금 구현할 후보 0개**다. 최근 30일의 `/data/rates/base` 정확 URL은 199클릭·6,341노출로 가장 강하지만, 과거 단일값 수요를 두 시점 비교 행동으로 바꿔 해석할 근거는 없다. 주담대 확장은 개인 대출 의도와 섞이고, 국고채 복수 만기는 3년 원천·완결월 정책이 미확인이다. 현재 Search Advisor·390×844 모바일 SERP·원천·기존 URL 대조는 [추가 소재 조사](research/2026-09-28-feature-candidate-refresh.md)에 둔다.
- 별도의 최근 4~8주 국내 이슈 조사도 **구현 확정 0개**다. 청년도약계좌→청년미래적금은 주제 단일어 관심이 갈아타기·계산 검색의도로 이어진 근거가 없으므로, 최우선은 기능 검증이 아닌 갈아타기 검색의도 재확인이다. 청년월세 지원은 2026 전국 신청이 종료됐고 2027 확대의 지급 규칙·접수 일정은 미확정이므로 조건부 관찰에 둔다. 주담대 고정·변동/대환은 신규 후보가 아니라 기존 대출 경로의 보강 여부만 관찰한다. 후보 10개, 상태, 공식 날짜, DataLab·SERP 한계와 반증 조건은 [넓은 소재 수요조사](research/2026-09-28-broad-life-finance-demand-scan.md)에 둔다.
- 금융 정책 밖의 최근 생활 이슈 22개도 교통·여행·교육·취업·건강·기후·에너지·디지털·주거·생활비·스포츠·행사로 넓혀 스캔했으나 **새 기능 가설은 0개**다. DataLab 1개월 정확어와 Google Trends 급상승어는 사건성 신호로만 다뤘다. 오피넷이 끝내지 않는 최저가 주유소 우회 순절감, 아이폰 교체 총비용과 재산세는 미국채 P0 판정 뒤에 재검토한다. 상세 후보·SERP·반증 조건은 [교차 영역 생활 수요 스캔](research/2026-09-28-cross-domain-life-demand-scan.md)에 둔다.
- 부동산 계산기 소재는 **정식 출시 확정과 즉시 소형 실험 추천 모두 0개**다. 24개월 동의어 재조사에서 일반 `전세 대출 이자`·`월세 인상`을 뺀 갱신·재계약 니치 묶음은 지속선이 없었다. `전세 갱신안: 보증금 증액 vs 월세 전환`과 `전세 갱신 vs 이사` 계약기간 추가비용 비교는 실제 사례·사용자 과업 테스트로만 다시 검토할 순위 없는 탐색 가설이다. 첫 가설은 범용 총비용 비교기와도 기능이 겹쳐 갱신안 순증 입력 UX만으로는 차별점이 확인되지 않았다. 두 가설 모두 법률·세금·대출·보증의 개인 판정이나 선택 권고를 하지 않는다. 공공임대 보증금 증액과 분양 중도금·입주 자금은 장기 신호·질문이 있어도 전용 도구가 핵심 입력·출력을 이미 제공해 후보에서 제외한다. 상세 범위·관찰·정식 출시 기준은 [부동산 계산기 수요조사](research/2026-09-28-real-estate-calculator-demand-scan.md)에 둔다.

## 9/29 기준금리 과거 월 조회 배포

- `e31a66d`와 수화 보정 `2ec9d6c`을 force 없이 GitHub `main`에 push하고 Worker `wtb` version `bd78c21d-3de7-4c16-96d6-4860f043979c`를 배포했다. 운영 기본·`?month=2020-05`는 HTTP 200이며, 후자는 0.50%·현재 3.00%·+2.50%p, 월말 기준과 ECOS 원천 확인일을 표시했다. 기본 렌더·딥링크는 제출 핸들러를 거치지 않아 `base_month_lookup_submit`을 만들지 않는다.
- 첫 운영 명시 제출은 GET 네비게이션이 전송을 앞질러 Realtime 0건이었다. `3fc32b5`에서 공용 GET 폼이 GA `event_callback` 뒤 이동하고 1초 fallback으로 결과 URL을 보존하게 고쳐 Worker `wtb` version `04c65cfb-9201-48bc-9947-24ea5dd6f2a1`를 배포했다. 이후 운영에서 `2020-05`를 한 번 제출해 `?month=2020-05#month-lookup` 결과와 GA4 Realtime `base_month_lookup_submit=1`을 확인했다. 이 1건은 QA이므로 성과·수요·전환 분석에서 제외한다.
- 전송 계약은 `page=rates_base`, `action_origin=month_lookup`이며 월 입력 원문은 보내지 않는다. Realtime은 eventName·eventCount만 확인했고 pagePath 차원은 지원하지 않았으며, GA4 맞춤 측정기준이 0개라 `action_origin`은 서버 보고값으로 분리 확인하지 못한다. 이후 완료된 일자 분석은 `pagePath=/data/rates/base`와 eventName을 함께 쓴다.

## 9/08 스니펫 레버 관찰

- 네이버 Search Advisor 최근 30일(PC+Mobile, 9/7 갱신)에서 `2020년 5월 기준금리`은 50 클릭·1,438 노출·CTR 3.5%다. 4.0%보다 낮지만 UI에 8/08~8/26 사전 판정 창이 없어 최종 기각이 아니다.
- Search Advisor Top 30 합계 768 클릭 중 `/data` 700, `/blog` 53. 요약 `7.7백`은 반올림 표시라 전체 실제 클릭으로 단정하지 않는다. GA4 8/11~9/07은 base page_view 353·CTA 1·scroll 5, mortgage 76·CTA 표 미기록·scroll 1로 확인했지만 position·scroll 임계값과 사전 CTR 창은 미확인이다.
- 상태: 목표 미달 관측·최종 판정 연기·시계열 유입 전략 유지. 원본 포인터와 모바일 390×844 캡처는 [스니펫 증거](research/2026-09-08-snippet-lever-evidence.md)에 둔다.

## 9/27 예적금 과세 안내 정합성

- 2026-09-27 KST 법령·금융회사 안내 기준으로 예적금 계산기의 조합 예탁금 과세를 0%·1.4%·5.9%와 기존 세금우대종합저축 9.5%로 분리했다. 2025년까지 가입분, 2026년 신규 가입분, 농어촌특별세 면제 예외와 기존 공유 URL `tax=preferential`을 구분했다.
- 일반과세 1억원·연 3.5%·12개월은 세전 350만원, 세금 53만9천원, 세후 296만1천원이다. 계산은 원천징수 추정이며 자격·한도·재예치·중도해지와 금융소득 종합과세 확정세액은 금융회사·신고 기준으로 남는다. 상세 근거·검증은 [예적금 과세 안내](research/2026-09-27-deposit-tax-guidance.md)에 둔다.

## 9/28 CPI 세트 정식 판독

- 상태는 **기존 CPI 경로 유지·확장 보류**다. Search Advisor 최근 30일(PC+Mobile, 9/27 갱신)의 정확 URL 행은 `/data/prices/cpi` 7클릭·860노출·CTR 0.8%, `/blog/cpi-money-value-history` 92클릭·1,946노출·CTR 4.7%다. CPI의 860노출은 운영선 300을 넘으므로 색인·발견 실패로 기각하지 않는다.
- GA4의 완료 29일 창(8/30~9/27) raw 값은 CPI 26 page_view·26 `cpi_convert_run`, 블로그 109 page_view·2 `cta_click`이다. 그러나 9/27 CPI의 page_view·자동 실행 각 3건과 새 직접 행동 각 1건은 확인된 QA다. 새 이벤트로 사용자 수요·성공 결과·수익을 판단하지 않으며, 배포 후 사용자 관측 창은 아직 27분뿐이다.
- 모바일 네이버의 `소비자물가지수`는 KOSIS 통계 위젯, `화폐가치 계산`은 AI 브리핑과 공공·상업 계산기가 상단을 차지했다. Search Advisor 키워드 Top 30 세 페이지에 두 직접 쿼리는 없고 상세/export도 제공되지 않아, 직접 쿼리의 0·순위는 원천 미제공이다. 원자료와 다음 재조회 조건은 [정식 원자료](research/raw/2026-09-28-cpi-formal-observation.md), 판단은 [정식 판독](research/2026-09-28-cpi-formal-verdict.md)에 둔다.

## 9/27 비교·CPI 직접 행동 계측 보완

- 과거 GA4 8/12~9/08의 `compare_run` 394 eventCount·189 activeUsers는 `/data/exchange/compare`에 전부 귀속된다. 그러나 자동 결과 렌더를 포함하므로 실제 비교 완료 수로 해석하지 않는다. CPI `cpi_convert_run`도 같은 혼합이다.
- 배포 후에는 두 페이지에 유효 폼 제출과 프리셋 선택만 각각 별도 이벤트명으로 기록한다. 기본 렌더·딥링크·새로고침은 직접 행동 이벤트를 보내지 않고, 금융 입력 원문도 추가 수집하지 않는다. 새 이벤트는 사용자의 명시 행동이며 서버 결과 표시 성공의 증거는 아니다.
- 격리 Webpack localhost에서 `G-LOCALTEST`로 폼·프리셋 payload, 무효 입력, 기본·딥링크·reload와 재선택을 검증했고 Next·Cloudflare build도 통과했다. 9/27 23:02 KST에 앱 변경 커밋 `da1e189`까지 GitHub `main`으로 force 없이 push했다.
- 첫 deploy는 인증 오류 10000으로 멈췄지만 대상 계정 OAuth를 다시 승인한 뒤 9/27 23:33 KST에 `wtb` version `49794e99-87f8-4ce8-82c6-9daa3bd785f3`를 100% 배포했다. 배포 앱 코드는 `da1e189`과 같고, `/`, 두 데이터 페이지, 예적금 계산기는 모두 HTTP 200과 운영 GA ID `G-3FEVQE9CED`을 확인했다.
- 운영 UI QA와 GA4 Realtime(23:35~23:39 KST)은 `compare_form_submit` 1, `compare_preset_select` 2, `cpi_convert_form_submit` 1, `cpi_convert_preset_select` 1을 서버 수신으로 보였다. 총 5건은 전부 QA로 성과·전환 분석에서 제외한다. Realtime은 GA4 수신 증거지만 독립 네트워크 캡처는 하지 않았다. 예적금 대표값(일반과세·5.9%·기존 `tax=preferential`)도 운영 화면에서 확인했다. 자세한 행동·결과·한계는 [직접 행동 측정](research/2026-09-27-comparison-action-measurement.md)에 둔다.


## 청약 경로 정확성·계측 및 실행 규칙 마감

- 상태: 원본 소스 반영·실제 설정 Cloudflare 어댑터 build·프로덕션 배포·라이브 계측 확인 완료. 9/08 `wtb` Worker 버전 `e6975048-3c2f-4aaf-9ab8-6a113e223f7c`를 배포했고, 실제 서비스 페이지에서 계산과 CTA 수신을 확인했다.
- 변경: 청년 우대이율 원금 5천만원 한도·초과분 기본이율·첫 10년 기간 분할, 기존 CTA 3개 `cta_click`, 현재 계약과 충돌하는 블로그 규칙/스킬 정리.
- 검증: 계산 19/19, 타입·대상 lint, Next 및 Cloudflare production build, 실제 페이지의 경계 계산값과 CTA 3개 목적지 확인. GA4 Realtime에서 `cta_click` 3건과 `page=housing_subscription_cancel`, `position=bottom`, `target` 매개변수 수신을 확인했다. 상세·제약: [검증 보고](research/2026-09-08-subscription-readiness.md).
- 시작값/판정: 로컬 CTA 계측 0/3→3/3. 실제 사용자 행동·현 수익 baseline은 확인 불가(0 아님). 계측 준비는 수익 가설 성공이 아니다.

- 운영 계약은 `CLAUDE.md`, 환경별 setup은 `AGENTS.md`와 `docs/cloud-work.md`에 둔다.

## 배포·발행 상태와 다음 조치

- 초기 deploy 시도는 실행 전 자동 검토와 Wrangler 인증 오류로 중단됐으나, 사용자의 직접 재승인과 Wrangler 재로그인 뒤 같은 명령을 한 번 실행해 완료했다. Worker endpoint는 `https://wtb.mmist0226.workers.dev`, 실제 확인 페이지는 `https://tooly.deluxo.co.kr/finance/housing-subscription-cancel`이다. 상세 명령·버전·라이브 결과는 [검증 보고](research/2026-09-08-subscription-readiness.md)에 둔다.
- QA가 만든 이벤트 수신은 수집 경로가 동작한다는 증거이며 실제 사용자 전환·수익 성과로 해석하지 않는다.
- 한도 외 기존 모델 제한(월 단위 근사·무주택/전환원금·비과세 요건)은 검증 보고에 명시했다. 금융 결과를 은행 확정액으로 표현하지 않는다.
- 블로그 원고는 사용자 작성 완료 상태다. 발행 여부와 URL은 아직 확인하지 않았으며, 이번 작업에서 새 원고 제작·발행은 하지 않는다.
- 청약 검색 관찰 2026-10-03 유지. 블로그 T0=실제 승인 발행일, T0+14 중간 판독, 검색·수익은 유효 계측 이후 동일 28~30일 창의 충분한 표본으로 판단한다. CPI 2026-09-28 관찰은 유지한다.
