from playwright.sync_api import sync_playwright
import base64
S='../../'
b=lambda p: base64.b64encode(open(S+p,'rb').read()).decode()
ff=f"""@font-face{{font-family:C;font-style:italic;font-weight:500;src:url(data:font/woff2;base64,{b('node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2')})}}
@font-face{{font-family:D;font-weight:500;src:url(data:font/woff2;base64,{b('node_modules/@fontsource/dm-sans/files/dm-sans-latin-500-normal.woff2')})}}"""
logo=b('public/brand/unks-logo-gold.png')
def tin(line): return f"""<div style="width:1536px;height:2048px;position:relative;background:#000">
<div style="position:absolute;inset:300px 150px 190px;border:7px solid #fff"></div><div style="position:absolute;inset:328px 178px 218px;border:2.5px solid #fff"></div>
<img src="data:image/png;base64,{logo}" style="position:absolute;left:393px;top:480px;width:750px;filter:brightness(0) invert(1)">
<div style="position:absolute;left:0;right:0;top:1270px;text-align:center;font:500 56px D;letter-spacing:.2em;color:#fff">{line}</div>
<div style="position:absolute;left:668px;width:200px;height:4px;top:1395px;background:#fff"></div>
<div style="position:absolute;left:0;right:0;top:1450px;text-align:center;font:italic 500 96px C;color:#fff">The Morning Ritual</div></div>"""
with sync_playwright() as p:
    br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=br.new_page(viewport={'width':1536,'height':2048})
    for n,l in (('coffee','SIGNATURE COFFEE'),('tea','SIGNATURE HIBISCUS TEA')):
        pg.set_content(f'<style>{ff}body{{margin:0}}</style>'+tin(l)); pg.wait_for_timeout(500); pg.screenshot(path=f'label-{n}.png')
    pg.set_viewport_size({'width':1024,'height':1024})
    pg.set_content(f'<body style="margin:0;background:#000"><img src="data:image/png;base64,{logo}" style="position:absolute;left:112px;top:180px;width:800px;filter:brightness(0) invert(1)">'); pg.wait_for_timeout(200); pg.screenshot(path='logo.png')
    br.close()
