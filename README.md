# Kim Sung Won Portfolio

VS Code에서 이 폴더를 열고 터미널에서 아래 명령을 실행합니다. 별도 빌드는 필요 없습니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[홈](http://127.0.0.1:8000/)에서 시작하거나 [About](http://127.0.0.1:8000/#about)과 [프로젝트 목록](http://127.0.0.1:8000/#project-index)을 바로 확인할 수 있습니다.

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

[프로젝트 편집 가이드](./PROJECTS_GUIDE.md)에 이미지 연결 방법을 정리했습니다. 기존 주소인 `/about/`, `/works/`, `/elsewhere/`는 홈의 해당 섹션으로 연결됩니다.
