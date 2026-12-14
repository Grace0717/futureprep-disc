# futureprep.kr 워드프레스 삽입용 파일

`https://grace0717.github.io/futureprep-disc/` 검사 화면을 FuturePrep 홈페이지(futureprep.kr, 워드프레스)에 넣는 두 가지 방법입니다.
두 파일 모두 `index.html` 에서 자동 생성됩니다. **직접 고치지 말고** 원본을 고친 뒤 다시 생성하세요.

```bash
cd work/disc-profile
python3 tools/build_wp_embed.py
```

## 1. iframe 임베드 (권장) — `iframe-snippet.html`

- 테마의 CSS·폰트와 섞이지 않아 화면이 그대로 나옵니다.
- 검사 화면 높이에 맞춰 iframe 높이가 자동으로 늘어납니다(postMessage).
- 넣는 곳: 워드프레스 편집화면 → 블록 추가 → **사용자 정의 HTML** → `iframe-snippet.html` 전체 붙여넣기
- 필요하면 `src` 뒤에 대상을 지정할 수 있습니다.
  - `?embed=1` (기본) · `?embed=1&track=adult&group=분당우리교회%202부%20찬양대`
  - `track`: `elementary`(초등 고학년) · `teen`(청소년) · `adult`(성인)
- 버튼 한 번으로 참여하게 하려면 페이지에 아래처럼 링크를 걸어도 됩니다.
  `<a href="https://grace0717.github.io/futureprep-disc/?track=adult">IPRES 행동유형 검사 시작하기</a>`

## 2. 코드 직접 삽입 — `disc-page.html`

- `style` + 본문 + `script` 를 그대로 붙여넣는 조각입니다.
- 장점: 페이지 안에 자연스럽게 들어가고 로딩이 빠릅니다.
- 주의: `body`·`html`·`input` 같은 **일반 태그 규칙까지 포함**되어 있어, 테마에 따라 홈페이지 전체 글꼴·여백이 바뀔 수 있습니다.
  → 블로그 글 본문보다는 **빈 페이지 템플릿(전체 화면)** 에 넣을 때 맞습니다.
- 넣는 곳: 워드프레스 편집화면 → 블록 추가 → **사용자 정의 HTML** → `disc-page.html` 전체 붙여넣기
- 테마가 `!important` 로 스타일을 덮으면 일부 색·여백이 달라질 수 있습니다. 그럴 때는 iframe 방식을 쓰세요.

## 확인할 것

- 모바일에서 3개 대상 카드(초등 고학년·청소년·성인)가 한 줄에 하나씩, 응답 버튼이 눌리기 좋은 크기로 보이는지
- 초등 고학년 40문항과 청소년·성인 80문항이 각각 끝까지 진행되는지
- 결과지의 `futureprep.kr` CTA 버튼이 새 창으로 열리는지
- 구글 시트(`응답` 탭)에 `대상 · 소속명` 이 함께 쌓이는지 — `Code.gs` 재배포 후 확인
