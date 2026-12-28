"""미니게임 하나를 원스토어 웹게임용 단독 페이지(play/<slug>/)로 만든다.
사용: python3 build_store.py fish-bread   (광고 ID는 play/<slug>/onestore-config.js 에 직접 넣고, 다시 빌드해도 유지됨)"""
import re, sys, shutil
from pathlib import Path
R = Path(__file__).parent; slug = sys.argv[1]; wip = '--wip' in sys.argv  # --wip: 만드는 중인 게임을 _src/preview/play/ 에만 만들어 본다
src = next(f for f in [*(R/'wip' if wip else R/'store').glob('*.html'), *(R/'src/games').glob('*.html')] if f'slug: {slug}\n' in f.read_text('utf-8'))
head, rest = src.read_text('utf-8').split('\n---\n', 1)
m = dict(l.split(': ', 1) for l in head.splitlines() if ': ' in l)
body, tail = rest.split('<!--info-->', 1); script = tail.split('<!--script-->', 1)[1]
A = R/'src/assets'; css = (A/'game.css').read_text('utf-8'); js = (A/'game.js').read_text('utf-8')
out = (R/'preview' if wip else R.parent)/'play'/slug; out.mkdir(parents=True, exist_ok=True)
media = '<script src="media.js"></script>\n' if (out/'media.js').exists() else ''  # 소리·글꼴 묶음(_src/media/build.py)이 있는 게임만
lib = R/'media'/slug/'lib.js'  # 게임이 쓰는 무료 라이브러리 묶음
if lib.exists(): shutil.copy(lib, out/'lib.js'); media = '<script src="lib.js"></script>\n' + media
html = f'''<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">
<title>{m["name"]}</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#14161c">
<style>
*{{box-sizing:border-box}}html,body{{margin:0;height:100%;overflow:hidden;background:#14161c;overscroll-behavior:none}}
body{{font:16px/1.65 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif;word-break:keep-all}}
{css}
.stage{{margin:var(--sat,env(safe-area-inset-top,0px)) auto 0!important;height:calc(100dvh - var(--sat,env(safe-area-inset-top,0px)))!important;max-height:none;border-radius:0!important}}
</style>
</head>
<body class="game-page">
<div class="stage" id="stage">
{body}
  <div class="ov" id="ov"><div class="ovbox"><div class="ovt" id="ovt"></div><div class="ovs" id="ovs"></div>
  <button class="gbtn" id="ovbtn" type="button">시작</button><button class="gshare" id="ovshare" type="button" hidden></button></div></div>
</div>
<script>window.IN_STORE=true</script>
<script>{js}</script>
{media}{script}
<script src="onestore-config.js"></script>
<script type="module" src="onestore.js"></script>
</body>
</html>
'''
(out/'index.html').write_text(html, 'utf-8'); shutil.copy(R/'store_bridge.js', out/'onestore.js')
cfg = out/'onestore-config.js'
if not cfg.exists(): cfg.write_text("/* 원스토어 광고 ID (rewarded 보상형, interstitial 전면). 비어 있으면 그 광고는 꺼져 있어요 */\nwindow.ONE_CFG={rewarded:'',interstitial:''};\n", 'utf-8')
print('store build →', out)
