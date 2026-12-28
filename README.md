# UHLA Lab Website

Urban Health & Landscape Analytics (UHLA) Laboratory, 한양대학교 도시대학원
→ https://uhla-lab.github.io

## 메뉴 구성
홈(로고) · 소개(연구실 소개·지도교수·오시는 길) · 구성원(연구원·졸업생) · 프로젝트 · 논문(학술지·학술대회·학위논문) · 소식 · 모집안내
하단(모든 페이지): 연구실 연락처 · 바로가기(Google Scholar) · 관련 사이트

## 내용 수정하기

### 1. Pages CMS (추천: 입력 칸으로 수정)
1. https://app.pagescms.org 접속 → **Sign in with GitHub**
2. 처음 한 번만: 안내에 따라 Pages CMS GitHub App을 `uhla-lab` 조직에 설치하고 `uhla-lab.github.io` 저장소 선택
3. 왼쪽 메뉴(구성원·프로젝트·논문·소식·홈 화면·모집안내·연락처·링크)에서 수정 → **Save**
4. 저장하면 GitHub에 바로 반영되고, 1~2분 뒤 사이트에 나타납니다.

- 영어(English) 칸은 비워 두어도 됩니다. 영어판을 만들 때 일괄 번역합니다.
- 사진은 `images/people/`에 올립니다 (가로 600px 이하 JPG, 300KB 미만).
- 논문 저자 중 연구실 구성원은 `**Choi, D.**`처럼 별표 두 개로 감싸면 굵게 표시됩니다.
- 긴 글 칸: 빈 줄은 문단 나눔, `- `로 시작하는 줄은 목록, `[글자](주소)`는 링크입니다.

### 2. 구성원 엑셀로 한 번에 갱신 (학기 초 등)
구글 시트 → 파일 → 다운로드 → Microsoft Excel(.xlsx) → Claude에게 전달하거나 직접 실행:
```
pip install openpyxl pillow
python3 tools/xlsx_to_people.py UHLA_구성원정보_웹사이트용.xlsx
```
`data/people.json`을 다시 만듭니다. 기존에 입력한 링크·소개·사진은 유지됩니다.

### 3. Claude로 수정
"uhla-lab.github.io 저장소 연결해서 CLAUDE.md 확인하고 ○○ 해줘" → PR 확인 → Merge

## 파일 구조
```
index.html, about.html, professor.html, contact.html, people.html, alumni.html, projects.html, publications.html, theses.html, news.html, join.html   페이지 틀
research.html, contact.html   예전 주소 → 새 페이지로 이동
data/site.json          연구실 이름·연락처·로고·언어·하단 링크
data/home.json          홈 소개문·연구 분야
data/people.json        구성원 (재학생·졸업생, 도시대학원·공학대학원)
data/labels.json        전공·과정 이름 (한글→영문)
data/projects.json      프로젝트
data/publications.json  논문
data/news.json          소식
data/join.json          모집안내
.pages.yml              Pages CMS 입력 칸 설정
tools/xlsx_to_people.py 구성원 엑셀 → people.json 변환
js/main.js              화면 표시 (보통 수정 불필요)
css/style.css           디자인
CLAUDE.md               AI(Claude) 작업 규칙
CHANGELOG.md            변경 기록
```

## 영어판 (2단계)
모든 내용 칸이 `_ko` / `_en` 쌍으로 되어 있습니다. `_en` 칸을 채운 뒤 `data/site.json`의 `languages`에 `"en"`을 추가하면 상단에 **한국어 / English** 버튼이 나타납니다.
