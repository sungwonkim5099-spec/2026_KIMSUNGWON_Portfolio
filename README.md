# Kim Sung Won Portfolio

VS Code에서 이 폴더를 열고 터미널에서 아래 명령을 실행합니다. 별도 빌드는 필요 없습니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

[홈](http://127.0.0.1:8000/)에서 시작하거나 [About](http://127.0.0.1:8000/#about)과 [프로젝트 목록](http://127.0.0.1:8000/#project-index)을 바로 확인할 수 있습니다.

## 편집할 파일

| 내용 | 파일 |
| --- | --- |
| 홈 화면 구성, 소개 문구, 메일, YouTube 영상 | `index.html` |
| 프로젝트 정보, 목록 순서, 썸네일 | `projects.js` |
| 홈 레이아웃, 진입 모션, About 스냅, 섹션 등장 | `works/works.css`, `works/works.js` |
| 소개 언어와 도구 목록, 사진 앨범 | `works/profile.js`, `works/album.js` |
| 프로젝트별 소개와 이미지 바로가기 | 각 프로젝트 폴더의 `index.html` |
| 상세 레이아웃, 목차와 프로젝트 전환 메뉴 | `project-detail.css`, `project-detail.js` |
| 공통 스타일과 페이지 이동 시 목록 상태 복원 | `styles.css`, `script.js` |

[프로젝트 편집 가이드](./PROJECTS_GUIDE.md)에 이미지 연결 방법을 정리했습니다. 기존 주소인 `/about/`, `/works/`, `/elsewhere/`는 홈의 해당 섹션으로 연결됩니다.
