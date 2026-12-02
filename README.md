# UHLA Lab Website

Urban Health & Landscape Analytics (UHLA) Laboratory, Graduate School of Urban Studies, Hanyang University
→ https://uhla-lab.github.io

## 구조
```
index.html        About (홈)
people.html       People
research.html     Research
contact.html      Contact
data/site.json      연락처·링크 (주소, 이메일, Scholar, Instagram, Lab-diary)
data/people.json    구성원 (members / affiliates / alumni)
data/projects.json  연구 프로젝트
images/           로고(images/logo.png), 사진(images/people/)
css/style.css     디자인
js/main.js        헤더·푸터·목록 표시 (보통 수정 불필요)
CLAUDE.md         AI(Claude) 작업 규칙
CHANGELOG.md      변경 기록
```

## 수정 방법
- **간단한 수정**: GitHub에서 파일 클릭 → ✏️ → 수정 → *Commit changes*
- **AI로 수정**: Claude에게 "uhla-lab.github.io 저장소 연결해서 CLAUDE.md 확인하고 ○○ 해줘" → PR 확인 → Merge
- `main`에 반영되면 1~2분 뒤 사이트에 자동 반영됩니다.

## 사진 추가
- `images/people/` 폴더에 `성-이름.jpg` 형식으로 업로드 (예: `lee-chansol.jpg`)
- 사진이 없으면 이니셜이 자동 표시됩니다.
- 로고는 `images/logo.png`로 올리면 상단에 자동 표시됩니다.
