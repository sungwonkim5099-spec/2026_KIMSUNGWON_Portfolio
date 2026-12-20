# Kim Sung Won Portfolio

VS Code에서 이 폴더를 열고 터미널에서 아래 명령을 실행합니다. 원본을 편집하고 확인할 때는 별도 빌드가 필요 없습니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[홈](http://127.0.0.1:8000/)에서 시작하거나 [About](http://127.0.0.1:8000/#about)과 [프로젝트 목록](http://127.0.0.1:8000/#project-index)을 바로 확인할 수 있습니다.

홈에서 메뉴를 눌러도 주소는 `/`로 유지됩니다. 상단 로고와 푸터의 로고, Back to top을 누르면 첫 화면으로 돌아갑니다. 특정 섹션을 공유하려면 메뉴에서 링크 주소를 복사하세요. 받는 사람이 `/#about` 같은 링크를 열면 해당 섹션으로 이동한 뒤 주소창에서 `#about`이 사라집니다.

## 편집할 파일

| 내용 | 파일 |
| --- | --- |
| 홈 화면 구성, 소개 문구, YouTube 영상 | `index.html` |
| 홈과 상세의 공통 푸터, About에 표시할 이메일 | `footer.js`, `styles.css` |
| 프로젝트 정보, 목록 순서, 썸네일 | `projects.js` |
| 홈 레이아웃, 갤러리 관성, 카드와 제목 디졸브, 섹션 등장 | `works/works.css`, `works/works.js` |
| 소개 언어와 도구 목록, 사진 앨범 | `works/profile.js`, `works/album.js` |
| 프로젝트별 소개와 이미지 바로가기 | 각 프로젝트 폴더의 `index.html` |
| 상세 레이아웃, 목차와 프로젝트 전환 메뉴 | `project-detail.css`, `project-detail.js` |
| 공통 스타일, 홈·상세의 스크롤 감속과 목록 상태 복원 | `styles.css`, `script.js` |

홈과 상세의 데스크톱 스크롤은 `vendor/lenis-1.3.26/`에 포함된 Lenis를 사용합니다. 스크롤 속도와 감속 곡선은 `script.js`에서 함께 조정합니다.

Tools는 `works/profile.js`의 `toolGroups` 순서대로 세 분야에 각각 4개씩 배치됩니다. 각 도구의 `level`이 `null`이면 마우스를 올리거나 탭할 때 `use`에 적힌 용도가 표시됩니다. `level`에 0~100 사이의 숫자를 넣으면 숙련도가 표시됩니다.

[프로젝트 편집 가이드](./PROJECTS_GUIDE.md)에 이미지 연결 방법을 정리했습니다. 기존 주소인 `/about/`, `/works/`, `/elsewhere/`는 홈의 해당 섹션으로 연결됩니다.

## Cloudflare Pages 배포

`main`에 푸시하면 [GitHub Actions](.github/workflows/cloudflare-pages.yml)가 테스트와 웹용 빌드를 실행한 후 기존 [fromwontoace](https://fromwontoace.pages.dev/) 프로젝트에 자동 배포합니다. 사이트 주소와 도메인은 바뀌지 않습니다. 다른 브랜치에서는 배포하지 않습니다.

GitHub 저장소의 **Settings → Secrets and variables → Actions**에서 변수 `CLOUDFLARE_ACCOUNT_ID`와 비밀 값 `CLOUDFLARE_PAGES_API_TOKEN`을 관리합니다. 토큰에는 해당 계정의 Cloudflare Pages 편집 권한만 필요합니다. 배포 이력 확인과 수동 재실행은 **Actions → Deploy portfolio to Cloudflare Pages**에서 합니다. 재실행할 때는 최신 `main`만 배포됩니다.

로컬에서 직접 배포할 때만 아래 명령을 실행합니다.

```sh
pnpm test
pnpm run build:cloudflare
pnpm dlx wrangler@4.176.0 pages deploy dist --project-name=fromwontoace --branch=main
```

배포본은 기존 상세 페이지 주소와 한글 파일명을 유지합니다. `assets/calmato/14_calmato.jpg`는 원본으로 보관하고 웹에는 `14_calmato.webp`만 사용합니다. 이 이미지를 바꿀 때는 WebP도 같이 갱신하세요. Cloudflare용 빌드는 개별 파일이 25 MiB를 넘으면 중단됩니다. 대시보드 상세 화면의 데모 버튼은 [읽기 전용 사이트](https://calmato-studio-demo.pages.dev/)에 연결됩니다.

## 배포 전 확인

Vercel은 `vercel.json`에 따라 `scripts/build.mjs`를 실행하고 `dist/`만 제공합니다. 홈과 프로젝트 상세는 각각 스타일 한 파일과 스크립트 한 파일을 사용합니다. 스크립트에는 Lenis가 포함됩니다. 여덟 개 상세 페이지는 같은 파일을 공유합니다.

Node.js 22 이상과 pnpm이 있는 환경에서 아래 순서로 배포용 화면을 확인할 수 있습니다. `pnpm test`는 새로 빌드한 결과를 검사합니다. 검사 없이 생성만 할 때는 `pnpm run build`를 사용합니다.

```sh
pnpm install --frozen-lockfile
pnpm test
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

빌드할 때마다 `dist/`를 새로 만듭니다. 편집은 원본 폴더에서 하고 `dist/`와 `node_modules/`는 커밋에서 제외합니다. 빌드에 필요한 `package.json`, `pnpm-lock.yaml`, `scripts/build.mjs`, `vercel.json`은 함께 관리합니다.

- HTML은 60초, 파비콘은 하루 동안 브라우저가 재사용합니다. 묶은 CSS와 JS는 내용이 바뀔 때 파일명도 바뀌므로 1년 동안 재사용할 수 있습니다.
- 이미지와 영상도 기존 설정대로 1년간 캐시됩니다. 교체할 때는 새 파일명을 쓰고 연결 경로를 바꾸세요.
- 새 상세 페이지를 추가할 때는 기존 상세 폴더를 복사하고 `projects.js`의 내부 주소에서 마지막 `/`를 생략합니다. 로컬 Python 서버와 Vercel은 주소 이동 및 캐시 동작이 다릅니다.
