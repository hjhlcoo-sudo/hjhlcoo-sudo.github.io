"""걷기판을 원스토어 웹게임 한 폴더로 만든다(정식 파일). 저장소에는 넣지 않고 _src/preview/play/jeju-together/ 에 만들어 본다.
사용: PK=<three와 esbuild 폴더> python3 store.py [나갈 폴더]
그림은 p/*.webp, 소리는 s/*.ogg 그대로 두어(글자로 바꾸지 않아) 받는 양이 4분의 1쯤 준다. 광고 ID는 onestore-config.js에 넣고, 다시 만들어도 남는다"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
D = Path(__file__).resolve().parent; SRC = D.parents[2]; out = Path(sys.argv[1]) if len(sys.argv) > 1 else SRC/'preview/play/jeju-together'
with tempfile.TemporaryDirectory() as t:
    t = Path(t); subprocess.run(['sh', str(D/'build.sh'), str(t)], check=True)
    pics = json.loads(re.match(r'window\.HAVE=(\{.*?\});', (t/'pic.js').read_text('utf-8'))[1]); snds = list(json.loads((t/'snd.js').read_text('utf-8').split('=', 1)[1]))
    for d in ('p', 's'): shutil.rmtree(out/d, ignore_errors=True); (out/d).mkdir(parents=True)
    for f in ('lib.js', 'dine.js', 'guest.js', 'tower.js', 'pic.js'): shutil.copy(t/f, out/f)
    h = (t/'index.html').read_text('utf-8')
for n in pics: shutil.copy(D/(n+'.webp'), out/'p')
for n in snds: shutil.copy(SRC/'media/jeju-together'/(n+'.ogg'), out/'s')
def one(a, b):
    global h
    assert h.count(a) == 1, a; h = h.replace(a, b)
h = re.sub(r'<meta name="claude:search"[^>]*>\n', '', h); one('<title>제주 억새길 걷기</title>', '<title>혼저옵서</title>\n<meta name="robots" content="noindex">\n<meta name="theme-color" content="#d9a08c">')
one('width=device-width,initial-scale=1,', 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,')
h = h.replace('env(safe-area-inset-top)', 'var(--sat,env(safe-area-inset-top,0px))')  # 스토어 앱이 알려 주는 위쪽 여백
one('<script src="pic.js">', '<script>window.IN_STORE=true;window.DIRECT=' + json.dumps(snds) + '</script>\n<script src="pic.js">')
one('</body>', '<script src="onestore-config.js"></script>\n<script type="module" src="onestore.js"></script>\n</body>')
(out/'index.html').write_text(h, 'utf-8'); shutil.copy(SRC/'store_bridge.js', out/'onestore.js')
c = out/'onestore-config.js'
if not c.exists(): c.write_text("/* 원스토어 광고 ID (rewarded 보상형, interstitial 전면). 비어 있으면 그 광고는 꺼져 있어요 */\nwindow.ONE_CFG={rewarded:'',interstitial:''};\n", 'utf-8')
print('묶음 →', out, round(sum(f.stat().st_size for f in out.rglob('*') if f.is_file())/1e6, 2), 'MB')
