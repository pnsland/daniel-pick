# 대니얼픽 · Daniel's Pick — 쇼핑 링크 허브

유튜브 `대니얼픽` 채널 프로필 1번 링크로 연결되는 모바일용 상품 모음 페이지입니다.
GitHub Pages로 서빙됩니다: **https://pnsland.github.io/daniel-pick/**

## 구조

| 파일 | 역할 |
| --- | --- |
| `index.html` | 화면 골격 (헤더·검색·필터·목록·공정위 문구) |
| `styles.css` | 모바일 우선 에디토리얼 커머스 스타일 |
| `app.js` | `products.json`을 읽어 카드 렌더링·검색·카테고리 필터 |
| `products.json` | **상품 데이터 (유일한 편집 지점)** |

## 새 상품 추가 방법 (매일 오후 5시 자동화용)

`products.json`의 `products` 배열 **맨 앞**에 아래 형식의 객체를 넣고 커밋·푸시하면 끝입니다.
`app.js`가 날짜(`date`) 최신순으로 정렬하므로 배열 순서가 달라도 화면은 최신순으로 나옵니다.
가장 최근 날짜 상품에는 자동으로 `NEW` 배지가 붙습니다 (`date`가 가장 큰 값 기준).

```json
{
  "id": "고유-식별자",
  "date": "2026-12-09",
  "category": "생활필수품",
  "emoji": "🧴",
  "name": "상품명",
  "subtitle": "옵션·용량 등 짧은 부제",
  "point": "핵심 한 줄 포인트",
  "price": { "list": 25900, "sale": 14680, "discount": 43, "wow": 127450, "wowDiscount": 39 },
  "rating": 4.8,
  "reviews": 121934,
  "coupang": "https://link.coupang.com/a/xxxx",
  "shorts": "https://youtube.com/shorts/xxxx",
  "video": "https://youtu.be/xxxx"
}
```

- `category`는 `겨울·생활가전` · `생활필수품` · `뷰티·건강` 중 하나를 씁니다. 새 값이 생기면 탭이 자동으로 추가됩니다.
- `price`·`rating`·`reviews`는 **확인된 값만** 넣습니다. 모르면 필드를 빼면 카드에 표시되지 않습니다(숫자를 지어내지 않음).
- `price.list`(정가)는 `sale`보다 클 때만 취소선으로 표시됩니다. `discount`는 할인율(%), `wow`는 쿠팡 와우 회원가.
- `shorts`·`video`·`coupang`은 없으면 해당 버튼이 빠집니다.
- `"new": true`를 넣으면 날짜와 무관하게 NEW 배지를 강제로 붙일 수 있습니다.

## 확인

```bash
python3 -m http.server 8080   # 로컬 미리보기 (fetch 사용하므로 file:// 직접 열기는 안 됨)
```
