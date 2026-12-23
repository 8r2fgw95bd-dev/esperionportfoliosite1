"""Copy a finished one-file website into the portfolio.
   python3 tools/add-site.py gap path/to/gap-showcase.html"""
import sys, pathlib
slug, src = sys.argv[1:3]
page = pathlib.Path(src).read_text(encoding='utf-8')
label = ';color:#0b1c46' if slug == 'gap' else ''  # Gap's label was white on a navy strip
# Uniqlo's model has his hair right behind the label, so the label gets a small pale pill to stay readable
pill = 'body .note{left:50%!important;right:auto;top:26px;translate:-50% -50%;height:auto;width:max-content;max-width:calc(100% - 132px);padding:6px 14px!important;border-radius:99px;background:rgba(255,255,255,.74);color:#1d1d1f}\n' if slug == 'uniqlo' else ''
# The redesigned sites each have their own layout, so each one says what it needs:
# over = what is on the page while a window covers it (Back and Next hide, Escape closes that window first), css = room for Back and Next,
# label = the unofficial label when the site has none at the top, low = space the strip needs above a menu fixed to the bottom, link = for a site with no footer
NEW = {
  'sp5der': dict(mark='id="stage"', over='#ov.on,#menu.on', low=58,
    label='<p class="esp-label">Unofficial design concept by Esperion. Not affiliated with Sp5der.</p>',
    css='.esp-label{position:absolute;z-index:3;left:50%;top:26px;translate:-50% -50%;width:max-content;max-width:calc(100% - 132px);padding:6px 14px;border-radius:99px;background:rgba(7,7,12,.62);color:#fff;font:400 13px/1.35 system-ui,sans-serif;text-align:center;pointer-events:none}'),
  'gap': dict(mark='id="guide"', over='.gon,#bag:not([inert])',
    css='body .ui>header{margin-top:46px}body #bag{top:calc(var(--p) + 108px);max-height:calc(100dvh - var(--p)*2 - 126px)}.fine a{color:inherit;font-weight:600}',
    link=('<span>Portfolio design by Esperion</span>', '<span>Portfolio design by Esperion. <a href="../../#yours" onclick="event.preventDefault();parent.postMessage(\'esperion-request\',\'*\')">Request a mockup</a></span>')),
  'comfrt': dict(mark='id="dock"', over='dialog[open]', low=0, css='body .note{height:52px;padding:0 150px;display:grid;place-items:center}body .logo{margin-top:6px}@media(max-width:640px){body .note{padding:0 64px}}'),
}
new = NEW.get(slug)
if new and new['mark'] not in page: new = None  # an older version of that site
over = new['over'] if new else 'dialog[open]'
watch = "'open','class','inert'" if new else "'open'"
add = f'''<meta name="robots" content="noindex"><script>
if(top===self)location.replace('../../#{slug}');
else addEventListener('keydown',function(e){{if(e.key==='Escape'&&!document.querySelector('{over}'))parent.postMessage('esperion-close','*')}},true);
/* tell the portfolio how visible its Back and Next buttons should be */
if(top!==self)(function(){{var last=0,dir='',near=false,was='';
function tell(){{var y=scrollY,s=document.querySelector('{over}')?'none':y<120||near?'':dir;if(s!==was)parent.postMessage('bar-'+(was=s),'*')}}
addEventListener('scroll',function(){{var y=scrollY;if(y>last+3){{dir='quiet';last=y}}else if(y<last-12){{dir='half';last=y}}tell()}},{{passive:true}});
addEventListener('pointermove',function(e){{var n=e.pointerType==='mouse'&&e.clientY<72;if(n!==near){{near=n;tell()}}}},{{passive:true}});
new MutationObserver(tell).observe(document,{{subtree:true,attributes:true,attributeFilter:[{watch}]}})}})()
</script><style>
/* the Back and Next buttons sit in the corners of the label row, so the row is 52px and the menu stays under it */
html:root{{--nh:52px}}body .note{{padding:0 150px;background:none{label}}}body header#hd{{top:52px}}body header#hd.away{{transform:translateY(calc(-100% - 54px))}}
body header#hd::before{{top:-52px}}body header#hd::after{{content:"";position:absolute;inset:-52px 0 100%;background:inherit;z-index:-1}}
@media(max-width:640px){{body .note{{padding:0 64px}}}}
{pill}</style>'''
if new:
    add = add[:add.index('<style>')] + '<style>' + new['css'] + '</style>'
    if 'label' in new: page = page.replace('<body>', '<body>' + new['label'], 1)
i = page.lower().find('<head>')
i = i + 6 if i >= 0 else page.lower().find('<meta')
assert i >= 0, 'no <head> or <meta> found'
strip = '''<aside style="all:initial;display:flex;flex-wrap:wrap;gap:14px 28px;align-items:center;justify-content:center;background:#0c0c0d;color:#fff;font:500 17px/1.3 system-ui,sans-serif;padding:26px 20px;position:relative;z-index:5;border-top:1px solid #2c2c30">Want a website like this for your brand?<a href="../../#yours" onclick="event.preventDefault();event.stopPropagation();parent.postMessage('esperion-request','*')" style="all:initial;font:600 16px/1 system-ui,sans-serif;background:#fff;color:#0c0c0d;border-radius:99px;padding:16px 24px;cursor:pointer">Request a mockup</a></aside>'''
page = page[:i] + add + page[i:]
if new and 'link' in new:
    assert page.count(new['link'][0]) == 1
    page = page.replace(*new['link'])
else:
    if new: strip = strip.replace('padding:26px 20px', f"padding:26px 20px {26 + new['low']}px")
    k = page.lower().rfind('</footer>')
    assert k > 0, 'no </footer> found'
    page = page[:k + 9] + strip + page[k + 9:]
out = pathlib.Path(__file__).resolve().parent.parent / 'work' / slug / 'index.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page, encoding='utf-8')
print(out, len(page) // 1024, 'KB')
