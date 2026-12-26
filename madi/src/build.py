from pathlib import Path
from base64 import b64encode
src=Path(__file__).resolve().parent
read=lambda f:(src/f).read_text()
qr=b64encode((src/'payment.svg').read_bytes()).decode()
font=b64encode((src/'jersey.ttf').read_bytes()).decode()
html='''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1,viewport-fit=cover">
<title>MADI® — 404: Block Breaker | Shijo Sylan</title>
<link rel="icon" href="data:,">
<style>@font-face{font-family:Pixel;src:url(data:font/ttf;base64,'''+font+''') format("truetype");font-display:swap}
'''+read('style.css')+'''</style></head>
<body><div id="app"></div><script>
'use strict';
const paymentQR = "data:image/svg+xml;base64,'''+qr+'''";
'''+ '\n'.join(read(p+'.js') for p in ['levels','engine','art','services','music','render','ui','input'])+'''
</script><!-- Jersey 10
'''+'\n'.join(line.rstrip() for line in read('OFL.txt').splitlines()).replace('--','—')+'''--></body></html>'''
(src.parent/'madi.html').write_text(html)
