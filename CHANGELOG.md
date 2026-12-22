# CHANGELOG

## 2026-12-22
- 디자인 정리(문장형 레이아웃 + 연구실 이름): 장식 요소(/ 표시, 점, 격자, 등고선, 둥근 카드) 제거, 텍스트 링크 버튼, 연구 분야를 상단 하단 5칸으로
- 모바일 글자 크기 축소, 구성원 카드 가로형, 졸업생 표 가로 스크롤
- 디자인 변경(C5 "애널리틱스"): 어두운 녹색 상단·하단, 민트 강조색, 홈 상단에 등고선 배경과 연구 분야 목록, 날짜·번호는 고정폭 글꼴

## 2026-12-17
- 1단계 개편: 한글 사이트, 메뉴를 구성원·프로젝트·논문·소식·모집안내로 변경 (Lab-diary 삭제, Research·Contact는 새 페이지로 이동)
- 홈 확장(연구 분야 카드, 최근 소식, 대표 논문, 모집안내 안내), 하단에 연락처·바로가기·관련 사이트
- 구성원 엑셀 반영(도시대학원·공학대학원, 재학생·졸업생 30명) 및 변환 도구 tools/xlsx_to_people.py 추가
- 모든 내용을 한/영 쌍(_ko/_en)으로 구성, 영어 전환 버튼은 영어판 준비 후 표시
- Pages CMS 설정(.pages.yml) 추가

## 2026-12-02
- Webflow 사이트(uhla-lab.webflow.io)에서 GitHub Pages로 이전: About, People, Research, Contact 페이지
- 콘텐츠를 data/*.json으로 분리 (site, people, projects)
- 운영 파일 추가: CLAUDE.md, README.md
- 미완: 로고·인물 사진 업로드 필요 (images/logo.png, images/people/)
