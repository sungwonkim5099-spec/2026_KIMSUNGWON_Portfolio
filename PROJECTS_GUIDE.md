# 프로젝트 편집 가이드

## 목록에 추가하기

1. 썸네일을 `assets/works/previews/`에 넣습니다.
2. `projects.js`의 `projectSource`에 항목을 추가합니다. 배열 순서로 번호가 정해지며 상세 화면의 오른쪽 메뉴는 제목순으로 정렬됩니다.
3. 기존 상세 폴더를 복사해 `href`와 같은 경로에 두고, `index.html`의 `body`에 있는 `data-project`를 새 `slug`와 일치시킵니다. 페이지 제목, 설명, 역할, 기간, 기여도와 이미지를 교체합니다.

```js
{
  slug: "project-name",
  title: "Project Name",
  duration: "2026.01 - 2026.03",
  description: "UX/UI",
  projectType: "Responsive Web",
  team: "Solo",
  image: "assets/works/previews/project-name.jpg",
  href: "project-name/",
},
```

Project Index는 `duration`의 시작일을 기준으로 최신순으로 정렬하고 Unsplash는 맨 아래에 표시합니다. 날짜는 `YYYY.MM` 또는 `YYYY.MM.DD` 형식으로 적고, 시작일과 종료일 사이는 ` - `로 구분합니다.

상세 화면의 `TEAM` 항목은 `team`에서 수정합니다. 개인 작업은 `Solo`, 팀 작업은 `1 Designer · 1 Developer`처럼 본인을 포함한 역할별 인원수를 적습니다.

`alternate`에 다른 이미지 경로를 추가하면 첫 화면의 반복 카드에도 사용할 수 있습니다. 외부 프로젝트는 `href`에 전체 주소를 입력하고 `external: true`와 `sequence: false`를 설정합니다.

## 상세 이미지와 바로가기

`.project-image-stack` 안에 이미지를 표시할 순서대로 넣습니다. 로딩 중에도 스크롤 도착 지점이 유지되도록 원본의 가로와 세로 크기를 적습니다.

```html
<figure class="project-image-frame" id="system" data-chapter="Design System">
  <img src="../assets/project-name/system.jpg" alt="브랜드 색상과 서체"
    width="1920" height="1080" loading="lazy">
</figure>
```

- 상단 목차는 이미지 영역에서 `id`와 `data-chapter`가 있는 요소를 순서대로 읽어 만듭니다. 같은 페이지에서 `id`는 한 번만 사용합니다.
- 버튼을 다른 이미지로 옮길 때는 두 속성을 함께 옮깁니다. 기존 공유 링크를 유지하면서 목차에서만 빼려면 `id`를 남깁니다.
- 외부 데모는 `calmato-dashboard/index.html`처럼 이미지 안의 링크에 `data-shortcut="View Demo"`를 지정합니다. 이미지와 상단 목차가 같은 주소를 사용합니다.

긴 이미지 중간으로 이동하려면 `img` 다음에 아래처럼 `span`을 넣습니다. `top`에는 원본 위에서부터 잰 거리와 전체 높이의 비율을 적습니다. Beerby의 픽업 주문은 높이 2,933px 중 1,885px에서 시작합니다.

```html
<figure class="project-image-frame">
  <img src="../assets/beerby/15_beerby.jpg" alt="맥주 상세 정보와 픽업 주문 과정"
    width="1920" height="2933" loading="lazy">
  <span id="pickup" data-chapter="Pickup Flow" style="top: calc(1885 / 2933 * 100%)"></span>
</figure>
```
