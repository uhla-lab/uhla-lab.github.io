#!/usr/bin/env python3
"""구성원 엑셀(UHLA_구성원정보_웹사이트용.xlsx) → data/people.json 변환 도구.

사용법 (저장소 루트에서):
    pip install openpyxl pillow
    python3 tools/xlsx_to_people.py <엑셀 파일 경로>

- 엑셀의 '관리자용 규칙' 탭에 적힌 규칙을 따릅니다.
- 기존 people.json에 있던 links, bio_ko, bio_en, photo 값은 이름(한글)이 같으면 그대로 유지합니다
  (Pages CMS에서 따로 입력한 내용이 지워지지 않도록).
- 각 탭의 '사진' 칸에 붙인 사진은 images/people/ 에 600px 이하 JPG로 저장합니다.
  같은 이름의 사진이 이미 있고 그쪽이 더 크면(고화질) 덮어쓰지 않습니다.
  표 아래 '미배정' 사진은 누구 것인지 알 수 없으므로 건너뜁니다.
- 정렬은 사이트(js/main.js)가 자동으로 하므로 여기서는 하지 않습니다.
- '연락처(휴대폰)' 칸은 읽지 않습니다(사이트 비공개).
- 입학 월 전 신입생 숨김, 졸업 예정 월이 지난 재학생의 졸업생 표시도 사이트가 날짜를 보고 자동으로 합니다.
"""
import io
import json
import re
import sys
from pathlib import Path

import openpyxl
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "people.json"
PHOTO_DIR = ROOT / "images" / "people"

GROUP = {"책임연구원": "pi", "박사후연구원": "postdoc", "지도학생": "student", "졸업생": "alumni"}
GSEN_GRADUATED = {"석사졸업", "박사졸업"}


def s(v):
    """셀 값을 문자열로 정리 (None → "", 날짜 → YYYY-MM)."""
    if v is None:
        return ""
    if hasattr(v, "strftime"):
        return v.strftime("%Y-%m")
    return re.sub(r"\s+", " ", str(v)).strip()


def slug(name_en, fallback):
    if not name_en:
        return fallback
    parts = [p.strip() for p in name_en.split(",")]
    raw = "-".join(p for p in parts if p).lower()
    return re.sub(r"[^a-z0-9]+", "-", raw).strip("-") or fallback


def header_index(ws):
    """1행 머리글에서 칸 이름 → 열 번호(1부터). 줄바꿈 앞 첫 줄만 사용."""
    idx = {}
    for c in ws[1]:
        if c.value:
            idx[str(c.value).split("\n")[0].strip()] = c.column
    return idx


def photos_by_row(ws, photo_col):
    """'사진' 칸 안에 붙인 그림만 {행 번호: PIL 이미지}로 반환."""
    found = {}
    for im in getattr(ws, "_images", []):
        a = im.anchor._from
        if a.col + 1 == photo_col:
            found[a.row + 1] = Image.open(io.BytesIO(im._data())).convert("RGB")
    return found


def save_photo(img, name):
    """사진 저장. 이미 같은 이름의 더 큰(고화질) 사진이 있으면 덮어쓰지 않음
    (엑셀에는 작은 사진이 붙어 있는 경우가 많아, 원본으로 바꿔 둔 사진을 보호)."""
    PHOTO_DIR.mkdir(parents=True, exist_ok=True)
    path = PHOTO_DIR / f"{name}.jpg"
    if path.exists():
        with Image.open(path) as cur:
            if cur.width >= min(img.width, 600):
                return f"images/people/{name}.jpg"
    if img.width > 600:
        img = img.resize((600, round(img.height * 600 / img.width)), Image.LANCZOS)
    img.save(path, "JPEG", quality=85, optimize=True)
    return f"images/people/{name}.jpg"


def read_sheet(ws, school):
    """도시대학원·공학대학원 탭 모두 같은 형식(1행 머리글)으로 읽음."""
    h = header_index(ws)
    col = lambda r, key: s(ws.cell(r, h[key]).value) if key in h else ""
    pics = photos_by_row(ws, h.get("사진", -1))
    people = []
    for r in range(2, ws.max_row + 1):
        name_ko = col(r, "이름(한글)")
        position = col(r, "과정")
        group = GROUP.get(col(r, "구분"))
        if not group and school == "gsen" and position:  # 예전 공학대학원 탭(구분 칸 없음)
            group = "alumni" if position in GSEN_GRADUATED else "student"
        if not group or not name_ko:
            continue
        name_en = col(r, "Name (English)")
        p = {
            "group": group,
            "school": school,
            "name_ko": name_ko,
            "name_en": name_en,
            "position": position,
            "major": col(r, "전공") if school == "gsus" else "",
            "employment": col(r, "근무형태"),
            "admitted": col(r, "입학"),
            "graduated": col(r, "졸업"),
            "email": col(r, "이메일"),
            "affiliation_ko": col(r, "현 소속·직함"),
            "affiliation_en": col(r, "Current Affiliation"),
            "thesis_ko": col(r, "학위논문명"),
            "thesis_en": col(r, "Thesis Title"),
            "thesis_url": col(r, "논문 링크"),
            "photo": "",
        }
        if r in pics:
            p["_pic"] = (pics[r], slug(name_en, f"{school}-row{r:02d}"))
        people.append(p)
    return people


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    wb = openpyxl.load_workbook(sys.argv[1])
    sheets = {ws.title: ws for ws in wb.worksheets}
    gsus = next(ws for t, ws in sheets.items() if t.startswith("도시대학원"))
    gsen = next((ws for t, ws in sheets.items() if t.startswith("공학대학원")), None)

    people = read_sheet(gsus, "gsus") + (read_sheet(gsen, "gsen") if gsen else [])

    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    # 같은 사람이 재학생(박사과정)과 졸업생(석사) 두 행으로 있을 수 있으므로 (이름, 구분)으로 찾음
    old_by_key = {(p.get("name_ko"), p.get("group")): p for p in old.get("people", [])}
    for p in people:
        prev = old_by_key.get((p["name_ko"], p["group"]))
        if prev is None:  # 구분이 바뀐 경우(예: 졸업생 → 졸업 예정 재학생): 같은 학교에 같은 이름이 하나뿐이면 그 값을 유지
            same = [q for q in old.get("people", []) if q.get("name_ko") == p["name_ko"] and q.get("school") == p["school"]]
            twins = [q for q in people if q["name_ko"] == p["name_ko"] and q["school"] == p["school"]]
            prev = same[0] if len(same) == 1 and len(twins) == 1 else {}
        for key in ("major", "links", "bio_ko", "bio_en", "thesis_ko", "thesis_en", "thesis_keywords", "thesis_url", "thesis_areas"):
            if prev.get(key) and not p.get(key):
                p[key] = prev[key]
        if not p.get("thesis_url"):
            p.pop("thesis_url", None)
        # 현 소속·직함: "소속, 직함" 형식. ㈜ → (주) 통일.
        # 엑셀에 콤마 없이 적혀 있어도 JSON에 이미 콤마로 정리된 같은 값이 있으면 그것을 유지.
        aff = (p.get("affiliation_ko") or "").replace("㈜", "(주)").replace("·", ", ")
        if aff and "," not in aff and prev.get("affiliation_ko", "").replace(",", "") == aff:
            aff = prev["affiliation_ko"]
        p["affiliation_ko"] = aff
        prev_photo = prev.get("photo") if prev.get("photo") and (ROOT / prev["photo"].lstrip("/")).exists() else ""
        if "_pic" in p:
            img, name = p.pop("_pic")
            # 이미 사이트에 사진이 있으면 그 파일 이름을 그대로 씀 (더 큰 원본이 있으면 덮어쓰지 않음)
            p["photo"] = save_photo(img, Path(prev_photo).stem if prev_photo else name)
            print(f"  사진 저장: {p['photo']} ({p['name_ko']})")
        if not p["photo"] and prev_photo:
            p["photo"] = prev_photo

    out = {"people": people}
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {len(people)}명 저장")
    for p in people:
        if p["group"] != "alumni" and not p["name_en"]:
            print(f"  확인 필요: {p['name_ko']} — 영문 이름 없음")


if __name__ == "__main__":
    main()
