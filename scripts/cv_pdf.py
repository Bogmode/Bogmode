#!/usr/bin/env python3
"""Render content/resume.json to a one-column, ATS-safe PDF with headless Chrome (stdlib only).

  python3 scripts/cv_pdf.py                      -> public/cv/Bogdan-Tkachuk-CV.pdf (no phone)
  python3 scripts/cv_pdf.py --private            -> ~/.bogmode-jobs/Bogdan-Tkachuk-CV.pdf (phone from ~/.bogmode-jobs/private.json)
  python3 scripts/cv_pdf.py --role revops --out x.pdf   -> bullets for that role first (used by the job engine)
"""
import argparse, html, json, os, subprocess, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHROMES = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
           "/Applications/Chromium.app/Contents/MacOS/Chromium",
           "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"]
MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
e = html.escape


def fmt(ym):
    if not ym: return "Present"
    y, m = ym.split("-"); return f"{MON[int(m) - 1]} {y}"


def ordered(items, role):
    if not role: return items
    return [b for b in items if role in b.get("roles", [])] + [b for b in items if role not in b.get("roles", [])]


def render(cv, role=None, phone=None):
    contact = [cv["location"], cv["email"]] + ([phone] if phone else []) + [cv["web"], cv["linkedin"]]
    summary = cv["summary"] + (" " + cv["roleFocus"][role] if role in cv.get("roleFocus", {}) else "")
    out = [f"<h1>{e(cv['name'])}</h1><p class=sub>{e(cv['headline'])}</p>",
           f"<p class=contact>{' | '.join(e(c) for c in contact)}</p>",
           f"<h2>Summary</h2><p>{e(summary)}</p><h2>Experience</h2>"]
    for j in cv["experience"]:
        out.append(f"<h3>{e(j['title'])}, {e(j['org'])}</h3><p class=meta>{e(j['place'])} | {fmt(j['start'])} – {fmt(j['end'])}</p><ul>")
        out += [f"<li>{e(b['text'])}</li>" for b in ordered(j["bullets"], role)]
        out.append("</ul>")
    out.append("<h2>Selected builds</h2><ul>")
    out += [f"<li><b>{e(b['name'])}:</b> {e(b['text'])}</li>" for b in ordered(cv["builds"], role)]
    out.append("</ul><h2>Skills</h2>")
    out += [f"<p><b>{e(s['group'])}:</b> {e(', '.join(s['items']))}</p>" for s in cv["skills"]]
    out.append("<h2>Education</h2>")
    out += [f"<p><b>{e(d['degree'])}</b>, {e(d['school'])}, {fmt(d['end'])}. {e(d.get('note', ''))}</p>" for d in cv["education"]]
    out.append("<h2>Certifications</h2><p>" + "; ".join(
        e(c["name"] + (f", {c['issuer']}" if c["issuer"] else "") + f" ({fmt(c['date'])})") for c in cv["certifications"]) + "</p>")
    out.append(f"<h2>Languages</h2><p>{e(', '.join(cv['languages']))}</p>")
    css = ("@page{size:Letter;margin:0.6in}body{font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;line-height:1.35;color:#111}"
           "h1{font-size:20pt;margin:0}.sub{margin:2px 0 4px;font-size:11.5pt}.contact{margin:0 0 6px;font-size:9.5pt}"
           "h2{font-size:11pt;text-transform:uppercase;letter-spacing:.04em;border-bottom:1px solid #999;margin:12px 0 5px;padding-bottom:2px}"
           "h3{font-size:10.5pt;margin:8px 0 0}.meta{margin:0 0 3px;color:#444;font-size:9.5pt}p{margin:0 0 4px}ul{margin:2px 0 4px;padding-left:16px}li{margin:0 0 2px}")
    return f"<!doctype html><html lang=en><head><meta charset=utf-8><title>{e(cv['name'])} CV</title><style>{css}</style></head><body>{''.join(out)}</body></html>"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--role"); ap.add_argument("--private", action="store_true"); ap.add_argument("--out")
    a = ap.parse_args()
    cv = json.loads((ROOT / "content/resume.json").read_text())
    home = Path.home() / ".bogmode-jobs"
    phone = None
    if a.private and (home / "private.json").exists():
        phone = json.loads((home / "private.json").read_text()).get("phone")
    out = Path(a.out).expanduser() if a.out else (home / "Bogdan-Tkachuk-CV.pdf" if a.private else ROOT / "public/cv/Bogdan-Tkachuk-CV.pdf")
    out.parent.mkdir(parents=True, exist_ok=True)
    chrome = next((c for c in CHROMES if os.path.exists(c)), None)
    if not chrome: raise SystemExit("No Chrome/Chromium found for PDF printing.")
    with tempfile.NamedTemporaryFile("w", suffix=".html", delete=False, encoding="utf-8") as f:
        f.write(render(cv, a.role, phone)); src = f.name
    subprocess.run([chrome, "--headless", "--disable-gpu", "--no-pdf-header-footer", f"--print-to-pdf={out}", f"file://{src}"],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.unlink(src); print(out)


if __name__ == "__main__":
    main()
