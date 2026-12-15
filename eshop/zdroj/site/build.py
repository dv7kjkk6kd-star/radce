"""Build ../index.html (the live page radce/eshop/) from site/index.src.html + shared CSS/JS (fin-agent style) + calc.js.

    python3 site/build.py
"""
import subprocess, sys
from pathlib import Path

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">')
TOPBAR = ('<header class="topbar"><a class="brand" href="./" aria-label="Zero to 1k – úvod"><span class="brand-bot"></span>zero to 1k</a>'
          '<nav class="nav" aria-label="Sekce"><a href="#h-v"><b>1</b>Verdikt</a><a href="#h-t"><b>2</b>Testy</a>'
          '<a href="#h-d"><b>3</b>Data</a><a href="#h-p"><b>4</b>Prompty</a><a href="#h-c"><b>5</b>7 dní</a></nav></header>')


def main():
    css, js, calc = ((SRC / n).read_text() for n in ("common.css", "common.js", "calc.js"))
    h = (SRC / "index.src.html").read_text()
    h = h.replace("<!--@HEAD@-->", '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                  f"<title>Zero to $1k/den – rozbor a nástroj</title>{FONTS}<style>{css}")
    h = h.replace("<!--@TOPBAR@-->", TOPBAR)
    h = h.replace("/*@JS@*/", js + "\n" + calc + "\n$$('.brand-bot').forEach(n=>n.innerHTML=robotSVG());\n")
    assert "@-->" not in h and "/*@" not in h, "unreplaced marker"
    out = ROOT.parent / "index.html"  # rovnou stránka na webu (radce/eshop/)
    out.write_text(h)
    print("built", out, len(h))
    # pruh s menu Rádce nahoře (společný vzhled webů je ve fin-agent/weby.py)
    weby = Path.home() / "Documents" / "fin-agent" / "weby.py"
    if weby.exists():
        subprocess.run([sys.executable, str(weby), "/radce/eshop/"], check=True)
    else:
        print("POZOR: chybí", weby, "– stránka je bez pruhu s menu Rádce")


if __name__ == "__main__":
    main()
