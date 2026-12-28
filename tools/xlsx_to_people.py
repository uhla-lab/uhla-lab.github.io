#!/usr/bin/env python3
"""구성원 엑셀(UHLA_구성원정보_웹사이트용.xlsx) → data/people.json 변환 도구.

사용법 (저장소 루트에서):
    pip install openpyxl pillow
    python3 tools/xlsx_to_people.py <엑셀 파일 경로>

- 엑셀의 '관리자용 규칙' 탭에 적힌 규칙을 따릅니다.
- 기존 people.json에 있던 links, bio_ko, bio_en, photo 값은 이름(한글)이 같으면 그대로 유지합니다
  (Pages CMS에서 따로 입력한 내용이 지워지지 않도록).
- 도시대학원 탭의 '사진' 칸에 붙인 사진은 images/people/ 에 600px 이하 JPG로 저장합니다.
  같은 이름의 사진이 이미 있고 그쪽이 더 크면(고화질) 덮어쓰지 않습니다.
  표 아래 '미배정' 사진은 누구 것인지 알 수 없으므로 건너뜁니다.
- 정렬은 사이트(js/main.js)가 자동으로 하므로 여기서는 하지 않습니다.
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


def split_list(v):
    return [x.strip() for x in s(v).split(",") if x.strip()]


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


def read_gsus(ws):
    h = header_index(ws)
    col = lambda r, key: s(ws.cell(r, h[key]).value) if key in h else ""
    pics = photos_by_row(ws, h.get("사진", -1))
    people = []
    for r in range(2, ws.max_row + 1):
        group = GROUP.get(col(r, "구분"))
        name_ko = col(r, "이름(한글)")
        if not group or not name_ko:
            continue
        name_en = col(r, "Name (English)")
        p = {
            "group": group,
            "school": "gsus",
            "name_ko": name_ko,
            "name_en": name_en,
            "position": col(r, "과정"),
            "major": col(r, "전공"),
            "employment": col(r, "근무형태"),
            "admitted": col(r, "입학"),
            "graduated": col(r, "졸업"),
            "email": col(r, "이메일"),
            "interests_ko": split_list(ws.cell(r, h["연구관심(한글)"]).value),
            "interests_en": split_list(ws.cell(r, h["Research Interests"]).value),
            "affiliation_ko": col(r, "현 소속·직함"),
            "affiliation_en": col(r, "Current Affiliation"),
            "thesis_ko": col(r, "학위논문명"),
            "thesis_en": col(r, "Thesis Title"),
            "photo": "",
        }
        if r in pics:
            name = slug(name_en, f"gsus-row{r:02d}")
            p["photo"] = save_photo(pics[r], name)
            print(f"  사진 저장: {p['photo']} ({name_ko})")
        people.append(p)
    return people


def read_gsen(ws):
    h = header_index(ws)
    col = lambda r, key: s(ws.cell(r, h[key]).value) if key in h else ""
    people = []
    for r in range(2, ws.max_row + 1):
        name_ko = col(r, "이름(한글)")
        position = col(r, "과정")
        if not name_ko or not position:
            continue
        people.append({
            "group": "alumni" if position in GSEN_GRADUATED else "student",
            "school": "gsen",
            "name_ko": name_ko,
            "name_en": col(r, "Name (English)"),
            "position": position,
            "major": "",
            "employment": "",
            "admitted": col(r, "입학"),
            "graduated": col(r, "졸업"),
            "email": "",
            "interests_ko": [],
            "interests_en": [],
            "affiliation_ko": col(r, "현 소속·직함"),
            "affiliation_en": "",
            "thesis_ko": col(r, "학위논문명"),
            "thesis_en": col(r, "Thesis Title (English)"),
            "photo": "",
        })
    return people


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    wb = openpyxl.load_workbook(sys.argv[1])
    sheets = {ws.title: ws for ws in wb.worksheets}
    gsus = next(ws for t, ws in sheets.items() if t.startswith("도시대학원"))
    gsen = next((ws for t, ws in sheets.items() if t.startswith("공학대학원")), None)

    people = read_gsus(gsus) + (read_gsen(gsen) if gsen else [])

    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    old_by_name = {p.get("name_ko"): p for p in old.get("people", [])}
    for p in people:
        prev = old_by_name.get(p["name_ko"], {})
        for key in ("major", "links", "bio_ko", "bio_en", "thesis_ko", "thesis_en", "thesis_keywords", "thesis_url", "thesis_areas"):
            if prev.get(key) and not p.get(key):
                p[key] = prev[key]
        # 현 소속·직함: "소속, 직함" 형식. ㈜ → (주) 통일.
        # 엑셀에 콤마 없이 적혀 있어도 JSON에 이미 콤마로 정리된 같은 값이 있으면 그것을 유지.
        aff = (p.get("affiliation_ko") or "").replace("㈜", "(주)").replace("·", ", ")
        if aff and "," not in aff and prev.get("affiliation_ko", "").replace(",", "") == aff:
            aff = prev["affiliation_ko"]
        p["affiliation_ko"] = aff
        if not p["photo"] and prev.get("photo") and (ROOT / prev["photo"].lstrip("/")).exists():
            p["photo"] = prev["photo"]

    out = {"people": people}
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{OUT.relative_to(ROOT)}: {len(people)}명 저장")
    for p in people:
        if p["school"] == "gsus" and not p["name_en"]:
            print(f"  확인 필요: {p['name_ko']} — 영문 이름 없음")


if __name__ == "__main__":
    main()
