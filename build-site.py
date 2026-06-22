#!/usr/bin/env python3
"""Build a multi-course interactive RTL learning platform (SPA).

Layout:
  courses.json                       -> registry: [{id,name,emoji,desc,modules:[{id,name,eps}]}]
  courses/<id>/units/epNN.md         -> Hebrew lesson units
  courses/<id>/quiz/epNN.json        -> quizzes
  app.template.html                  -> SPA shell
  site/{index.html,data.js}          -> output
"""
import os, re, glob, json
import markdown

ROOT = os.path.dirname(os.path.abspath(__file__))
COURSES_DIR = os.path.join(ROOT, "courses")
SITE = os.path.join(ROOT, "site")
os.makedirs(SITE, exist_ok=True)

def make_md():
    return markdown.Markdown(extensions=["tables", "fenced_code", "sane_lists", "nl2br"])

def first_h1(text):
    for line in text.splitlines():
        if line.startswith("# "):
            return line[2:].strip()
    return "פרק"

def extract_lab_steps(section_md):
    steps, in_code = [], False
    for line in section_md.splitlines():
        s = line.strip()
        if s.startswith("```"):
            in_code = not in_code; continue
        if not in_code or not s:
            continue
        if "#" in s:
            code, note = s.split("#", 1); code, note = code.strip(), note.strip()
        else:
            code, note = s, ""
        if not code:
            continue
        steps.append({"code": code, "note": note})
    return steps

def build_episode(num, path, quiz_dir):
    md = make_md()
    with open(path, encoding="utf-8") as f:
        raw = f.read()
    # Strip stray <div ...> wrappers some agents add — markdown treats content
    # inside raw HTML blocks as opaque and would NOT convert the markdown inside.
    raw = re.sub(r'</?div[^>]*>', '', raw)
    title = first_h1(raw)
    lines = raw.splitlines()
    idxs = [i for i, l in enumerate(lines) if l.startswith("## ")]
    header_md = "\n".join(lines[: idxs[0]]) if idxs else raw

    md.reset(); slides = [{"title": "סקירה", "html": md.convert(header_md)}]
    lab_steps = []
    for k, start in enumerate(idxs):
        end = idxs[k + 1] if k + 1 < len(idxs) else len(lines)
        sec_title = lines[start][3:].strip()
        sec_md = "\n".join(lines[start:end])
        md.reset(); h = md.convert(sec_md)
        h = re.sub(r'href="([^"]+)\.md"', r'href="#"', h)
        slides.append({"title": sec_title, "html": h})
        if "מעבדה" in sec_title or "תרגול" in sec_title:
            lab_steps = extract_lab_steps(sec_md)

    md.reset(); full_html = md.convert(raw)
    full_html = re.sub(r'href="[^"]*ep\d+\.md"', r'href="#"', full_html)

    quiz = []
    qp = os.path.join(quiz_dir, f"ep{num:02d}.json")
    if os.path.exists(qp):
        try:
            with open(qp, encoding="utf-8") as f:
                quiz = json.load(f).get("questions", [])
        except Exception as e:
            print(f"  WARN ep{num:02d} quiz invalid: {e}")

    return {"num": num, "title": title, "fullHtml": full_html,
            "slides": slides, "labSteps": lab_steps, "quiz": quiz}

# Load registry
with open(os.path.join(ROOT, "courses.json"), encoding="utf-8") as f:
    registry = json.load(f)["courses"]

course_list, course_data = [], {}
for course in registry:
    cid = course["id"]
    units_dir = os.path.join(COURSES_DIR, cid, "units")
    quiz_dir = os.path.join(COURSES_DIR, cid, "quiz")
    episodes = {}
    for p in sorted(glob.glob(os.path.join(units_dir, "ep*.md"))):
        m = re.search(r"ep(\d+)\.md$", p)
        if not m:
            continue
        num = int(m.group(1))
        episodes[str(num)] = build_episode(num, p, quiz_dir)
    course_data[cid] = {"modules": course["modules"], "episodes": episodes}
    nq = sum(1 for e in episodes.values() if e["quiz"])
    course_list.append({"id": cid, "name": course["name"], "emoji": course["emoji"],
                        "desc": course["desc"], "count": len(episodes), "quizzed": nq})
    print(f"  [{cid}] {len(episodes)} episodes, {nq} with quizzes")

payload = {"list": course_list, "data": course_data}
data_js = "window.COURSES = " + json.dumps(payload, ensure_ascii=False) + ";"
data_js = data_js.replace("</", "<\\/")
with open(os.path.join(SITE, "data.js"), "w", encoding="utf-8") as f:
    f.write(data_js)

with open(os.path.join(ROOT, "app.template.html"), encoding="utf-8") as f:
    APP_HTML = f.read()
with open(os.path.join(SITE, "index.html"), "w", encoding="utf-8") as f:
    f.write(APP_HTML)

print(f"Built {len(course_list)} course(s) -> {SITE}")
