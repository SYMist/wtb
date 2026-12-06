# 기준금리 현재값 원천 정합성

확인일: 2026-12-06 KST · 대상: 공식 결정일, ECOS 월말 시계열, 화면·법정 전환율·수집 workflow

## 확인된 원천과 원인

- 한국은행은 2026-11-26 기준금리를 3.00%에서 3.25%로 0.25%p 올렸다. [한국은행 발표](https://www.bok.or.kr/eng/bbs/E0000634/view.do?menuNo=400423&nttId=11067086)와 [공식 변경 이력](https://www.bok.or.kr/portal/singl/baseRate/list.do?menuNo=200677)을 대조했다.
- ECOS 월말 시계열의 최신 수록월은 2026-10이고 값은 3.00%다. 11월 월별 관측은 아직 공개되지 않았으므로 만들거나 월 시계열에 계산해 넣지 않는다.
- 2026-12-01 정기 수집 workflow `46734413155`는 모든 단계가 성공했다. 공식 결정 snapshot은 63행, 마지막 결정일 2026-11-26으로 반영되어 있었다. 수집/예약 실패가 아니라, `fetch-interest-rates.ts`와 금리 페이지가 `base-rate-series.json.latest`(월말 2026-10)를 현재 공식값처럼 재사용한 원천 선택 오류였다.

## 반영

- 공식 현재 금리 snapshot을 공식 결정 이력의 마지막 행에서 읽고 `baseRateDate`에 결정일을 보존한다. 스냅샷 적용 결과는 3.25%, 2026-11-26이다.
- `interest-rates.json.updatedAt`은 은행 금리 표시의 자료일로 남겨 둔다. 정책금리가 바뀌어도 은행 금리 배열 5개와 해당 자료일 2026-08-27은 그대로 유지한다. Loan Calculator 예시금리는 수정하지 않았다.
- `/data/rates` 카드와 `/data/rates/base`의 현재값·메타 설명·Dataset 설명·FAQ·원천 안내는 공식 결정값/결정일을 따른다. 월말 차트·통계·역사 표·조회 최대월은 ECOS 2026-10까지 유지하고, 과거월 비교는 ECOS 월말 값 대 공식 현재값임을 나눠 표시한다.
- 전월세 전환 계산기는 기준금리 입력 날짜를 은행 금리 갱신일과 분리한다. 주택임대차보호법 시행령 제9조의 가산 2%를 공식 법령에서 확인해 현재 법정 상한 입력률은 3.25%+2%=5.25%다. [시행령 제9조](https://www.law.go.kr/LSW/lsSideInfoP.do?docCls=jo&joBrNo=00&joNo=0009&lsiSeq=287183&urlMode=lsScJoRltInfoR)
- 공식 변경일 회귀 테스트에서 미래 수집 뒤에도 깨지지 않게 실데이터 행 수/마지막 날짜 상수를 제거했다. 실제 snapshot의 오름차순·중복/변경행 검증, 메타데이터 일치, 고정 공식 경계일, snapshot 확인일 당일과 동적 다음날 경계를 검사한다.

## 검증과 운영 반영

- 통과: `npm run test:base-rate-decisions`, `npm run test:base-rate-month`, `npm run test:series`, `npm run lint`, `npx tsc --noEmit`. 금리 fetch 재실행 결과 3.25%/2026-11-26, `dataChanged=false`, 은행 금리 갱신일 2026-08-27 보존.
- `npm run build:cf` 통과: OpenNext 1.19.1 / Next.js 16.2.3, 129개 페이지 생성, Worker bundle 빌드 성공.
- main 커밋 `26f3ea19508721ee86cadf6b3b2c9e9ac6b6ae20` 원격 SHA와 일치. GitHub check-run 145988889245 `Workers Builds: wtb`는 `success`이며 실행 시각은 2026-12-06 06:52:22 UTC다. Cloudflare Build ID `adb20777-7d9c-4553-9df4-5a029cde36b2`, Worker Version ID `9136d923-4796-4c69-99e5-fb8f35dd7e50`가 결과에 명시됐다.
- 문서·회귀 테스트 checkpoint commit `33eab3beb71d6dd128e101e8c6a581dc8e78608a`도 push했다. 이에 따른 check-run은 `success`이며 Build ID `86001d61-be4e-439f-94af-c379defdd2d0`, Worker Version ID `ce9735e3-4659-4526-bc11-6e8a24862030`를 보고했다. 완료 뒤 새로고침한 canonical 운영 페이지도 3.25%·2026-11-26 결정·ECOS 최신 2026-10을 제공했다. 응답 본문은 수정 코드가 운영에서 제공됨을 확인하지만, 공개 화면에서 Worker version별 트래픽 연결을 식별할 신호는 얻지 못했다.
- 새 브라우저 탭에서 기본 `/data/rates/base` 응답을 열어 3.25%·2026-11-26 결정과 별도 공식 확인일 2026-12-06을 확인했다. 고유 쿼리 URL에서도 같은 현재값, ECOS 최신 2026-10 3.00%, 월별 평균·표 구간 보존을 확인했다. 허브 `/data/rates`는 기준금리 카드 3.25%·2026-11-26 결정, 주담대 카드는 4.98%·2026-10으로 표시한다. 전월세 계산기는 법정 전환율 5.25%와 3.25%+2%, 적용 결정일 2026-11-26을 보인다. 주택대출 계산기의 은행 금리 5개와 표시 기준일 2026-08-27은 유지됐다.
- 결정일 SSR 경계 확인: 2026-11-25는 3.00%, 2026-11-26은 3.25%; 2008-10-27은 4.25%. 테스트에서 2020-05-27/28과 과거 고정 행도 통과했다. `/data/rates/base` 390×844 화면은 카드·선택기·결정일 정보를 세로로 표시했다. 문서 전체 `scrollWidth` 1200은 외부 광고 iframe/위젯의 넓이 때문에 발생해 앱 본문 폭과 구분되지 않으므로 무가로넘침으로 단정하지 않는다.

## Search Console 통지

메일은 Search Console이 2026-12-04부터 이 URL-prefix 속성의 노출 데이터 수집을 시작했다는 알림(WNC-756200)이다. 지표·검색어 원행·색인·사이트맵·대표 URL 검사 결과는 계정 자료이므로 공개 저장소에 복사하지 않았다. 비공개 기록: `/Users/suyeon/Workspace/ProjectOutputs/Tooly/private/research/2026-12-06-base-rate-gsc/gsc-observation.md`.
