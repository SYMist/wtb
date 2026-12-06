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
- Cloudflare OpenNext production build: 기록 예정.
- GitHub `main`, Cloudflare 배포 버전, 운영 HTTP/SSR, 390×844 검수: 기록 예정.

## Search Console 통지

메일은 Search Console이 2026-12-04부터 이 URL-prefix 속성의 노출 데이터 수집을 시작했다는 알림(WNC-756200)이다. 지표·검색어 원행·색인·사이트맵·대표 URL 검사 결과는 계정 자료이므로 공개 저장소에 복사하지 않았다. 비공개 기록: `/Users/suyeon/Workspace/ProjectOutputs/Tooly/private/research/2026-12-06-base-rate-gsc/gsc-observation.md`.
