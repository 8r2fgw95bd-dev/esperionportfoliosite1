"""Copy a finished one-file website into the portfolio.
   python3 tools/add-site.py gap path/to/gap-showcase.html"""
import sys, pathlib
slug, src = sys.argv[1:3]
page = pathlib.Path(src).read_text(encoding='utf-8')
add = f'''<meta name="robots" content="noindex"><script>
if(top===self)location.replace('../../#{slug}');
else addEventListener('keydown',function(e){{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))parent.postMessage('esperion-close','*')}},true)
</script>'''
i = page.lower().find('<head>')
i = i + 6 if i >= 0 else page.lower().find('<meta')
assert i >= 0, 'no <head> or <meta> found'
strip = '''<aside style="all:initial;display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center;justify-content:center;background:#0c0c0d;color:#fff;font:500 17px/1.3 system-ui,sans-serif;padding:26px 20px;position:relative;z-index:5;border-top:1px solid #2c2c30">Want a website like this for your brand?<a href="../../#yours" onclick="event.preventDefault();event.stopPropagation();parent.postMessage('esperion-request','*')" style="all:initial;font:600 16px/1 system-ui,sans-serif;background:#fff;color:#0c0c0d;border-radius:99px;padding:16px 24px;cursor:pointer">Request a mockup</a></aside>'''
page = page[:i] + add + page[i:]
k = page.lower().rfind('</footer>')
assert k > 0, 'no </footer> found'
page = page[:k + 9] + strip + page[k + 9:]
out = pathlib.Path(__file__).resolve().parent.parent / 'work' / slug / 'index.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page, encoding='utf-8')
print(out, len(page) // 1024, 'KB')
