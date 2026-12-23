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
REQ = '<a href="../../#yours" onclick="event.preventDefault();event.stopPropagation();parent.postMessage(\'esperion-request\',\'*\')">Request a mockup</a>'
NEW.update({
  # two sites have no page to scroll, so the request link sits in their own small print
  'stussy': dict(mark='id="slip"', over='.op,.bg', esc='.op,.mk,.bg',
    css='body #lab{left:50%;top:13px;translate:-50% 0;width:max-content;max-width:calc(100vw - 132px);text-align:center;pointer-events:auto}#lab a{color:inherit;font-weight:700}body.td #lab{left:20px;top:auto;bottom:20px;translate:none;text-align:left}body #flt{padding:16px 160px 14px 138px}@media(max-width:700px){body #flt{padding:58px 14px 10px}body.td #lab{left:0;bottom:0;max-width:none;width:auto;text-align:center}}',
    link=('Not affiliated with Stüssy.</p>', 'Not affiliated with Stüssy. ' + REQ + '</p>')),
  'polo': dict(mark='id="mag"', over='.x-none', css='.i2 a{color:inherit}.tall .k2{display:none}',
    link=('and belong to Ralph Lauren.</p>', 'and belong to Ralph Lauren.<br>' + REQ + '</p>'), swap=('H=vh-bar;}', 'H=vh-bar-50;top=50}')),  # phones: the magazine starts under the two buttons
  'uniqlo': dict(mark='class="tabs"', over='.bag:not([hidden])', esc='.bag:not([hidden]),.fit.on', low=0,
    css='body .note{min-height:52px;display:grid;place-items:center;text-align:center;padding:5px 150px}@media(min-width:821px){body header.bar{padding:0 158px 0 112px}}@media(max-width:820px){body .note{padding:5px 64px}body header.bar{padding:0 62px}body .foot{padding-bottom:26px}body .esp-strip{padding-bottom:84px!important}}'),
  'north-face': dict(mark='class="track"', over='dialog[open]', low=0, after='</main>',
    css='@media(min-width:701px){body .bar{padding:0 176px 0 138px}}@media(max-width:700px),(orientation:portrait){html:root{--tb:104px}body .bar{align-items:flex-end;padding-bottom:6px}}'),
  'nike': dict(mark='id="ad"', over='dialog[open],#race.on', low=68, css='body .note{padding:12px 150px}@media(max-width:760px){body .note{padding:9px 64px;font-size:12px}}'),
})
# "Skip to clothes" on every site (Arnav's idea): in the site's own style, always on screen until you are at the clothes.
# css = where it sits and how it looks, attr = lets the site's own click code handle it, go = otherwise what a press does, done = already at the clothes
SKIP = {
  'sp5der': dict(cls='gel k', attr='data-go="shop"', done="scrollY>$('#shop').offsetTop-innerHeight*.4", css='.esp-skip{--c:#c6ff12;position:fixed;right:18px;bottom:76px}@media(max-width:640px){.esp-skip{right:12px;bottom:78px}}'),
  'comfrt': dict(go="$('#shop').scrollIntoView({behavior:'smooth'})", done="scrollY>$('#shop').offsetTop-innerHeight*.5", css='.esp-skip{position:fixed;left:50%;bottom:92px;translate:-50% 0;height:48px;padding:0 24px;border:0;border-radius:99px;background:#2b2422;color:#fff;font:inherit;font-weight:600;cursor:pointer;box-shadow:0 10px 30px rgba(43,30,24,.25)}@media(max-width:860px){.esp-skip{bottom:84px}}'),
  'polo': dict(attr='data-go="13"', done="[...document.querySelectorAll('.plan button')].findIndex(b=>b.classList.contains('on'))===7", css='.esp-skip{position:fixed;left:50%;top:8px;translate:-50% 0;height:36px;padding:0 20px;border:0;border-radius:99px;background:#f6f1e4;color:#15171c;font:400 17px/1 Gar,Georgia,serif;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.22)}@media(min-width:701px){.esp-skip{left:clamp(16px,2.4vw,36px);top:auto;bottom:58px;translate:none;height:42px}}'),
  'uniqlo': dict(go="scrollTo({top:$('.grid').getBoundingClientRect().top+scrollY-98,behavior:'smooth'})", done="$('.grid').getBoundingClientRect().top<innerHeight*.25", css='.esp-skip{position:fixed;left:50%;bottom:22px;translate:-50% 0;height:50px;padding:0 26px;border:0;background:#f00;color:#fff;font:600 16px/1 Archivo,Helvetica,Arial,sans-serif;cursor:pointer}@media(max-width:820px){.esp-skip{bottom:70px}}'),
}
# these two already have a button for it at the top of the page, so that one gets the clear name and a solid look
RENAME = {
  'gap': [('aria-expanded="false">Shop guide</button>', 'aria-expanded="false">Skip to clothes</button>'), ('>Shop all ${Object.keys(PR).length}</button>', '>Skip to clothes</button>')],
  'north-face': [('<button data-gear>Shop gear</button>', '<button data-gear class="esp-gear">Skip to clothes</button>')],
  'sp5der': [('data-go="shop">Skip to shop</button>', 'data-go="shop">Skip to clothes</button>')],
}
new = NEW.get(slug)
if new and new['mark'] not in page: new = None  # an older version of that site
over = new['over'] if new else 'dialog[open]'
esc = new.get('esc', over) if new else over
watch = "'open','class','inert','hidden'" if new else "'open'"
add = f'''<meta name="robots" content="noindex"><script>
if(top===self)location.replace('../../#{slug}');
else addEventListener('keydown',function(e){{if(e.key==='Escape'&&!document.querySelector('{esc}'))parent.postMessage('esperion-close','*')}},true);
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
    if 'swap' in new:
        assert page.count(new['swap'][0]) == 1
        page = page.replace(*new['swap'])
    for a, b in RENAME.get(slug, []):
        assert page.count(a) == 1, a
        page = page.replace(a, b)
    if slug == 'north-face': add = add.replace('</style>', '.bar .r .esp-gear{background:#f3f5f7;color:#07090b;white-space:nowrap}.bar .r .esp-gear:hover{background:#ffc04a}.bar b{white-space:nowrap}</style>')
    if slug in SKIP:
        s = SKIP[slug]
        add = add.replace('</style>', '.esp-skip{z-index:40;white-space:nowrap;transition:opacity .3s,visibility 0s,background .2s,transform .2s}.esp-skip:active{transform:scale(.95)}.esp-skip.gone{opacity:0;visibility:hidden;pointer-events:none;transition:opacity .25s,visibility 0s .25s}' + s['css'] + '</style>')
        k = page.rfind('</body>'); assert k > 0
        page = page[:k] + f'''<button class="esp-skip {s.get('cls', '')}" {s.get('attr', '')}>Skip to clothes</button><script>(()=>{{const $=q=>document.querySelector(q),b=$('.esp-skip'),t=()=>b.classList.toggle('gone',!!({s['done']}));{"b.onclick=()=>{" + s['go'] + "};" if 'go' in s else ''}addEventListener('scroll',t,{{passive:true}});setInterval(t,250);t()}})()</script>''' + page[k:]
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
    if new: strip = strip.replace('<aside ', '<aside class="esp-strip" ')
    end = new.get('after', '</footer>') if new else '</footer>'
    k = page.lower().rfind(end)
    assert k > 0, 'no ' + end + ' found'
    page = page[:k + len(end)] + strip + page[k + len(end):]
out = pathlib.Path(__file__).resolve().parent.parent / 'work' / slug / 'index.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(page, encoding='utf-8')
print(out, len(page) // 1024, 'KB')
