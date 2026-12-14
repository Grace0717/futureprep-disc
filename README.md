# FuturePrep · IPRES 행동유형 검사 (CORE 80) 웹앱

FuturePrep 공식 **IPRES 행동유형 검사(CORE 80)** 의 온라인 버전입니다. 첫 화면에서 **청소년 / 성인** 두 대상 중 하나를 골라 같은 80문항 검사를 받습니다.

- 사이트: <https://grace0717.github.io/futureprep-disc/>
- 홈페이지: <https://futureprep.kr>
- 구성: `index.html` (단일 파일, 외부 CDN·폰트 의존 없음) · `apps-script/Code.gs` (구글 시트 집계) · `wp-embed/` (워드프레스 삽입용)
- 검사: CORE 80 · v4.0 — 종이 검사지 80문항 그대로, 8단계 × 10문항, 1~5점 + 0(판단하기 어렵다)
- 채점: 유형별 20문항 합계를 20~100점으로 환산(0 응답은 그 유형에서 제외하고 20문항 기준 환산) · A=D, B=I, C=S, D=C
- 결과지 4종: ① 꺾은선 그래프(60점 평균선·구간 라벨) ② 스트레스 해소 2×2 ③ 장점과 단점 ④ 선·후배(동료) 대처법
- 저장: 결과 카드 PNG(1080×1560), A4 인쇄, 구글 시트(Apps Script `doPost`), 중복 제거·90일 보관·연구 동의 분리

## 화면 흐름

1. **대상 선택** — 청소년 / 성인
2. **이름과 소속** — 이름(필수), 소속·학교·단체명(선택), 개인정보 동의(필수), 연구 활용 동의(선택)
3. **80문항** — 8단계 × 10문항
4. **결과지** — 네 가지 행동 자원 그래프 + `futureprep.kr` CTA(IPRES 통합 진단·1:1 상담)

### 링크로 미리 채우기

| 파라미터 | 값 | 동작 |
| --- | --- | --- |
| `track` | `teen` · `adult` | 대상 카드를 고른 것으로 보고 바로 '이름과 소속' 화면을 엽니다 (예전 `group`·`youth` 는 `성인`으로 대체) |
| `group` | 소속·학교·단체명 (URL 인코딩) | 소속 입력란을 미리 채웁니다 |

예) `https://grace0717.github.io/futureprep-disc/?track=adult&group=분당우리교회%202부%20찬양대`

## 시트 연동

`index.html` 의 `CONFIG.ENDPOINT` 에 Apps Script 웹 앱 URL이 들어 있습니다.
`Code.gs`(v4.1)는 **청소년/성인 두 트랙**과 `track`·`org` 필드를 받습니다. 시트의 `소속` 칸에는 `대상 · 소속명` 이 함께 들어가고, `대상` 칸에는 `teen/adult` 코드가 들어갑니다. 예전 4트랙(고등학생·청소년 / 대학생·청년 / 직장인·일반 성인 / 공동체·교회·단체)과 교회 워크숍 값(2부 찬양대·챔버·기타·스태프)은 `LEGACY_PARTS` 로 계속 저장됩니다.

> **`Code.gs` 를 붙여 넣은 뒤에는 반드시 `배포 → 배포 관리 → 편집 → 버전: 새 버전 → 배포` 로 재배포해야 합니다.**
> 재배포 전에는 새 대상 값이 서버에서 거부되어 시트 저장만 실패합니다(결과 화면·이미지 저장은 정상). 설정 방법은 `구글시트_연동_가이드.md` 참고.

## 워드프레스(futureprep.kr) 삽입

`wp-embed/` 폴더에 두 가지 방법이 있습니다. **테마 CSS와 부딪히지 않는 iframe 방식(권장)** 을 먼저 보세요.

```bash
cd work/disc-profile && python3 tools/build_wp_embed.py   # index.html 수정 후 임베드 파일 재생성
```

자세한 사용법은 `wp-embed/README.md`.

## 문항·채점

`ITEM_DEF`(80문항 · 유형 태그), `ITEMS`, `score_()` 가 원본 로직입니다. 유형별 20문항입니다.
점수는 `Math.round(합계 / 응답수 * 20)` 으로 20~100 범위에 맞춥니다. 0(판단하기 어렵다)은 평균에서 제외합니다.

## 검증

```bash
PLAYWRIGHT_BROWSERS_PATH=/workspace/pw-browsers python3 tools/test_live_v7.py            # 라이브(?v=7)
PLAYWRIGHT_BROWSERS_PATH=/workspace/pw-browsers python3 tools/test_live_v7.py --local    # 로컬 index.html
```

모바일 390×844에서 2개 대상(청소년·성인) · 소속 입력 · 80문항 · 결과지 · CTA · PNG 저장 · 인쇄 PDF · `?track/?group` 자동 채움 · 예전 `?track=group|youth` 폴백을 확인합니다. 결과물은 `downloads/disc-profile/_proof_live/`(`*_v7.png`).

> 이 작업환경에는 Chromium 시스템 라이브러리가 없어 `tools/fetch_chromium_libs.py` 로 Debian 패키지를 `/workspace/.libs` 에 풀어 쓰고 `LD_LIBRARY_PATH=/workspace/.libs/usr/lib/x86_64-linux-gnu` 로 실행했습니다.

> 교육용 자기성찰 도구입니다. 표준화 심리검사·임상 진단·선발 도구가 아닙니다.
