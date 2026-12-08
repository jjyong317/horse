# ÉTERNEL — Figma 디자인 웹 구현

Figma `이준용 / Section 1` (node 2101:1072)의 향수 브랜드 모바일 앱 흐름을 **빌드 도구 없는 순수 HTML · CSS · JS**로 구현했습니다. 배포는 하지 않았고 로컬 파일로만 저장되어 있습니다.

## 실행

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

이후 브라우저에서 http://localhost:5173 을 엽니다. (`index.html` 더블클릭으로도 열리지만 일부 브라우저는 `file://`에서 제한이 있을 수 있어 서버 실행을 권장합니다.)

- 폭 520px 이상(데스크톱): 402×874 폰 프레임 + iOS 상태바 목업으로 미리보기
- 모바일: 전체 화면, 상태바 목업 숨김

## 폴더 구조

```
eternel/
├─ index.html            앱 셸 (메뉴 드로어, 토스트)
├─ css/
│  ├─ tokens.css         디자인 토큰 (색 · 타입 스케일 · 라운드 · 라이트/다크 테마)
│  ├─ components.css     공통 컴포넌트
│  └─ screens.css        화면별 레이아웃 · 애니메이션
├─ js/
│  ├─ data.js            상품 · 퀴즈 데이터
│  └─ app.js             해시 라우터 + 화면 렌더/이벤트
├─ assets/img|icons/     Figma에서 받은 이미지 · SVG
└─ serve.ps1             로컬 미리보기 서버
```

## 화면 ↔ Figma 프레임 매핑

| 경로 | 화면 | Figma 프레임 |
|---|---|---|
| `#/collection` | 컬렉션 (카드 캐러셀 + 그리드) | 컬랙션 1 · 커랙션 2 |
| (전환) | 불룸 전환: 카드가 커지고 어둠·안개·입자 등장 | 불룸1 · 불룸 전환(중간) |
| `#/story/:id` | 향의 여정 — 타임라인으로 새벽/낮/밤 전환 | 새벽 · 낮 · 밤 · 밤 등장 1–4 |
| `#/product/:id` | 상품 상세 (용량 선택 시 가격 갱신) | 상품 상세 · Blue Eternity |
| `#/cart` | 장바구니 (수량 · 삭제 · 함께 어울리는 향) | 장바구니 |
| `#/quiz/1~3` | 향 찾기 질문 | 향 찾기 · 질문 1–3 |
| `#/quiz/result` | 향 찾기 결과 (답변으로 향 · 일치도 계산) | 향 찾기 · 결과 |
| `#/checkout` | 결제 (포장 · 결제 수단 선택) | 결제 |
| `#/complete` | 주문 완료 | 주문 완료 |

## 디자인 스타일 분석

**타이포그래피** — 전부 `Noto Serif KR`, line-height 100%

| 토큰 | 크기 / 굵기 | 용도 |
|---|---|---|
| 1 Display 32 | 32 / SemiBold | 화면 제목, 상품명 |
| 2 Title 20 | 20 / Medium | 로고, 섹션 제목, 가격 |
| 기타 18 Regular | 18 / Regular | The Journey of Scent |
| 3 Body 14 | 14 / Regular · Medium | 본문, 옵션 제목, 값 |
| 기타 12 Medium | 12 / Medium | 스토리 설명, 타임라인 |
| 4 Caption 10 | 10 / Regular · Light | 보조 설명, 메타 |

**색상**
- 라이트 테마: 배경 `#f4f1ea`, 선 `#d9d1c3`, 버튼 `#15120f`, 보조 텍스트 `rgba(0,0,0,.7)`
- 다크 테마: 배경 = 향 색, 선 `#8297a7`, 텍스트 `#f0f2f4`, 버튼 흰색
- 향 색(카드 띠 · 다크 배경): Blue Eternity `#091a28` · Silent Forest `#14251d` · Golden Hour `#392a1b` · Nocturnal Rose `#301820` · White Silence `#39454f`
- 시간대 배경: 새벽 `#445f7f` · 낮 `#0b416e` · 밤 `#091a28`

**라운드** — 버튼 26 · 옵션/카드 12 · 입력 10 · 썸네일 8 · 태그 pill

## 컴포넌트 (Figma 컴포넌트 → 코드)

| Figma | 코드 | 비고 |
|---|---|---|
| 헤더 (라이트/다크) | `header()` / `.header` | 라이트=메뉴 버튼, 다크=뒤로 버튼 |
| 향수 카드 | `perfumeCard()` / `.p-card` | 기준 156×234. 캐러셀은 중앙 100%, 양옆 85%·70% + ±7°·±12° 회전 (Figma 설명 그대로) |
| 페이지네이션 | `.pagination` | 색은 선택된 향 색으로 바뀜 |
| 컬렉션 아이템 | `.c-item` | |
| 버튼 Primary/Outline | `.btn-primary` / `.btn-outline` | 테마 변수로 라이트/다크 대응 |
| 선택지 (라디오) | `option()` / `.option` | 퀴즈 · 포장 · 결제 수단에 공통 사용 |
| 노트 태그 · 용량 옵션 | `.note-tag` · `.size-opt` | |
| 정보 행 | `infoRow()` / `.info-row` | 향 정보, 결제 정보, 주문 정보 |
| 장바구니 아이템 · 수량 조절 | `.cart-item` · `.stepper` | |
| 진행 표시 · 이미지 타일 | `.progress` · `.tile` | |

## 참고 사항

- **샘플 데이터**: Blue Eternity 외 4개 향은 Figma에 상세 화면이 없어 설명 · 노트 · 정보를 임시로 작성했습니다 (`js/data.js`). 배송지 · 주문번호도 샘플입니다.
- **결제는 동작하지 않는 목업**입니다. "결제하기"를 누르면 주문 완료 화면으로만 이동합니다.
- 장바구니는 `localStorage`에 저장되며, 처음 열면 시안과 같은 2개 상품이 담겨 있습니다.
- 안개 · 입자 효과: Figma에서 받은 SVG가 애니메이션 시작 상태(투명)라 CSS 그라데이션으로 다시 만들었습니다.
- 시간대(새벽/낮) 이미지는 Blue Eternity에만 있어, 다른 향의 스토리 화면에는 타임라인이 나오지 않습니다.
