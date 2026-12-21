# FuturePrep · IPRES 행동유형 검사 웹앱 (초등 40 · 청소년·성인 80)

FuturePrep 공식 **IPRES 행동유형 검사**의 온라인 버전입니다. 첫 화면에서 **초등 고학년 / 청소년 / 성인** 세 대상 중 하나를 고르고, 대상에 맞는 문항으로 검사를 받습니다.

- 사이트: <https://grace0717.github.io/futureprep-disc/>
- 홈페이지: <https://futureprep.kr>
- 구성: `index.html` (단일 파일, 외부 CDN·폰트 의존 없음) · `apps-script/Code.gs` (구글 시트 집계) · `wp-embed/` (워드프레스 삽입용)
- 검사
  - **초등 고학년(ELEMENTARY 40)** — 초등 4~6학년 눈높이의 쉬운 문항 40개(D/I/S/C 각 10), 4단계 × 10문항, 약 5~7분
  - **청소년·성인(CORE 80)** — 종이 검사지 80문항 그대로(D/I/S/C 각 20), 8단계 × 10문항, 약 10~15분
  - 응답은 1~5점 + 0(판단하기 어렵다)
- 채점: 유형별 합계를 20~100점으로 환산(0 응답은 그 유형에서 제외하고 그 유형 문항 수 기준 환산). 초등은 10문항, 청소년·성인은 20문항 기준입니다.
- 결과지
  - 청소년·성인: ① 꺾은선 그래프(60점 평균선·구간 라벨) ② 스트레스 해소 2×2 ③ 장점과 단점 ④ 선·후배(동료) 대처법 + 주유형 자세히
  - 초등 고학년: ① 꺾은선 그래프 ② 학습 스타일 ③ 모둠 활동·친구관계 ④ 부모님·선생님과의 소통 팁 + 보호자 안내
- 저장: 결과 카드 PNG(1080×1560), A4 인쇄(PDF), 구글 시트(Apps Script `doPost`), 중복 제거·90일 보관·연구 동의 분리

## 화면 흐름

1. **대상 선택** — 초등 고학년 / 청소년 / 성인
2. **이름과 소속** — 이름(필수, 별칭 가능), 소속·학교·단체명(선택), 개인정보 동의(필수), 연구 활용 동의(선택) · 만 14세 미만은 보호자·지도교사 안내·동의 안내
3. **문항** — 초등 40문항(4단계) / 청소년·성인 80문항(8단계)
4. **결과지** — 대상에 맞는 결과지 + `futureprep.kr` CTA(초등은 학부모 상담 안내)

### 링크로 미리 채우기

| 파라미터 | 값 | 동작 |
| --- | --- | --- |
| `track` | `elementary` · `teen` · `adult` | 대상 카드를 고른 것으로 보고 바로 '이름과 소속' 화면을 엽니다 (예전 `group`·`youth` 는 `성인`으로 대체) |
| `group` | 소속·학교·단체명 (URL 인코딩) | 소속 입력란을 미리 채웁니다 |

예) `https://grace0717.github.io/futureprep-disc/?track=elementary&group=OO초%205학년`

## 시트 연동

`index.html` 의 `CONFIG.ENDPOINT` 에 Apps Script 웹 앱 URL이 들어 있습니다.
`Code.gs`(v4.2)는 **세 트랙**과 `track`·`org` 필드를 받고, 응답 길이(40/80)로 문항 묶음을 골라 채점합니다. 시트의 `소속` 칸에는 `대상 · 소속명` 이 함께 들어가고, `대상` 칸에는 `elementary / teen / adult` 코드가 들어갑니다. `버전` 칸에는 `ELEMENTARY 40 · v1.0` 또는 `CORE 80 · v4.0` 이 기록됩니다. 예전 4트랙(고등학생·청소년 / 대학생·청년 / 직장인·일반 성인 / 공동체·교회·단체)과 교회 워크숍 값(2부 찬양대·챔버·기타·스태프)은 `LEGACY_PARTS` 로 계속 저장됩니다.

> **`Code.gs` 를 붙여 넣은 뒤에는 반드시 `배포 → 배포 관리 → 편집 → 버전: 새 버전 → 배포` 로 재배포해야 합니다.**
> 재배포 전에는 초등 고학년 응답이 서버에서 거부되어 시트 저장만 실패합니다(결과 화면·이미지 저장은 정상). 설정 방법은 `구글시트_연동_가이드.md` 참고.

## 워드프레스(futureprep.kr) 삽입

`wp-embed/` 폴더에 두 가지 방법이 있습니다. **테마 CSS와 부딪히지 않는 iframe 방식(권장)** 을 먼저 보세요.

```bash
cd work/disc-profile && python3 tools/build_wp_embed.py   # index.html 수정 후 임베드 파일 재생성
```

자세한 사용법은 `wp-embed/README.md`.

## 문항·채점

`ITEM_DEF`(80문항) · `ITEM_DEF_ELEM`(초등 40문항) · `ITEMS` · `ITEMS_ELEM` · `scoreItems()` 가 원본 로직입니다.
점수는 `Math.round(합계 / 응답수 * 20)` 으로 20~100 범위에 맞춥니다. 0(판단하기 어렵다)은 평균에서 제외합니다.
`apps-script/Code.gs` 의 `score_()` 는 응답 길이로 초등 40 / 청소년·성인 80 을 판별해 같은 방식으로 채점합니다.

## 검증

```bash
PLAYWRIGHT_BROWSERS_PATH=/workspace/pw-browsers python3 tools/test_codegs.py     # Code.gs 채점·저장(가짜 시트)
PLAYWRIGHT_BROWSERS_PATH=/workspace/pw-browsers python3 tools/test_live_v8.py    # 라이브 3종
PLAYWRIGHT_BROWSERS_PATH=/workspace/pw-browsers python3 tools/test_live_v8.py --local --proof downloads/disc-profile/_proof_v8_local
```

`test_live_v8.py` 는 모바일 390×844에서 3개 대상 카드, 초등 40문항 완주·결과지 3종·PNG·PDF, 청소년·성인 80문항 완주·결과지 4종, `?track/?group` 자동 채움, 예전 `?track=group|youth` 폴백을 확인합니다. 결과물은 `downloads/disc-profile/_proof_v8_live/`(`*_v8.png`).

> 이 작업환경에는 Chromium 시스템 라이브러리가 없어 `tools/fetch_chromium_libs.py` 로 Debian 패키지를 `/workspace/.libs` 에 풀어 쓰고 `LD_LIBRARY_PATH=/workspace/.libs/usr/lib/x86_64-linux-gnu` 로 실행했습니다.

> 교육용 자기성찰 도구입니다. 표준화 심리검사·임상 진단·선발 도구가 아닙니다.
