# Maakt één zelfstandig HTML-bestand om een 1B-module te bekijken zonder aanmelden (voorbeeld om na te kijken).
# python3 hulp/bundel.py <map> <uitbestand>
import sys, re, base64, pathlib
repo = pathlib.Path(__file__).resolve().parents[3]; map_ = sys.argv[1]; uit = sys.argv[2]
css = (repo/'gedeeld/stijl.css').read_text() + '\n' + (repo/'2B/modules/module2b.css').read_text()
def img(m):
    p = repo/'gedeeld'/m.group(1)
    return 'url(data:image/png;base64,' + base64.b64encode(p.read_bytes()).decode() + ')' if p.exists() else m.group(0)
css = re.sub(r"url\(['\"]?(?:\.\./)?(img/[^)'\"]+)['\"]?\)", img, css)
js = (repo/f'1B/modules/{map_}/inhoud.js').read_text()
html = (repo/f'1B/modules/{map_}/index.html').read_text()
kop = re.search(r'<header class="top">[\s\S]*?</header>', html).group(0)
titel = re.search(r'<title>(.*?)</title>', html).group(1)
logo = 'data:image/png;base64,' + base64.b64encode((repo/'gedeeld/img/logo.png').read_bytes()).decode()
pathlib.Path(uit).write_text(f'''<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{titel}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Carlito:ital,wght@0,400;0,700;1,400;1,700&display=swap">
<style>{css}
.vb-balk{{background:#FFF4DC;border-bottom:2px solid #FCAF17;padding:.5rem 16px;font-size:.9rem;color:#173436}}
header.top{{display:flex;gap:1.2rem;align-items:center;flex-wrap:wrap}} header.top img.lg{{height:54px}}
</style></head><body data-prefix="vb_1b_">
<div class="vb-balk"><b>Voorbeeld zonder aanmelden.</b> Antwoorden blijven enkel in deze browser. Op het platform staat de module met kop, Bord, het basisrekentoestel en de voortgang.</div>
{kop.replace('<header class="top">', f'<header class="top"><img class="lg" src="{logo}" alt="Campus Lievegem">')}
<div class="shell"><nav class="side" aria-label="Onderdelen"><ol id="nav"></ol></nav><main id="main"><div id="app"></div><div class="pager" id="pager"></div></main></div>
<script>window.CL={{vraag(){{}},res(){{}},toets(){{}}}};</script>
<script>{js}</script>
</body></html>
''')
print(uit, len(pathlib.Path(uit).read_text()))
