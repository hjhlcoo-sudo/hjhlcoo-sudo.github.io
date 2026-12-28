"""게임에 들어갈 소리·글꼴 묶음 play/<slug>/media.js 와 배경 음악 파일을 만든다. 준비물은 pip 의 fonttools, brotli 뿐.
사용: python3 _src/media/build.py <slug>   (그다음 python3 _src/build_store.py <slug> 를 하면 페이지가 알아서 불러옴)
media.json: font 글꼴, music {이름: 크기}, vol {이름: 크기}, cut 효과음 자르기 표(cut.py)"""
import base64, io, json, re, sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont
H = Path(__file__).parent; slug = sys.argv[1]; D = H/slug; R = H.parent.parent; O = (R/'_src/preview' if '--wip' in sys.argv else R)/'play'/slug; O.mkdir(parents=True, exist_ok=True); M = json.loads((D/'media.json').read_text('utf-8'))
src = next(f for f in [*(H.parent/'store').glob('*.html'), *(H.parent/'wip').glob('*.html')] if f'slug: {slug}\n' in f.read_text('utf-8')); need = {ord(c) for c in src.read_text('utf-8')} | set(range(32, 127)) | {ord(c) for c in '·…×→'}
if M.get('fontAll'): need |= set(range(0xAC00, 0xD7A4)) | set(range(0x3131, 0x3164))  # 채팅이 있는 게임은 한글 전부
b64 = lambda b: base64.b64encode(b).decode(); font = ''
if M.get('font'):
    f = TTFont(H/'fonts'/(M['font'] + '.woff2')); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; s = subset.Subsetter(o); s.populate(unicodes=need); s.subset(f); f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); font = b64(b.getvalue()); print('font', len(b.getvalue()), '없는 글자', '' if M.get('fontAll') else ''.join(sorted(chr(c) for c in need if c not in f.getBestCmap() and 0xAC00 <= c < 0xD7A4)))
snd = {}
for p in sorted(D.glob('*.ogg')):
    n = re.sub(r'_\d+$', '', p.stem)
    if n in M.get('music', {}): (O/p.name).write_bytes(p.read_bytes()); print('music', p.name, p.stat().st_size); continue
    snd.setdefault(n, []).append(b64(p.read_bytes()))
js = (H/'player.js').read_text('utf-8').replace('/*DATA*/', 'var FONT=' + json.dumps(font) + ',SND=' + json.dumps(snd, separators=(',', ':')) + ',VOL=' + json.dumps(M.get('vol', {})) + ',MUS=' + json.dumps(M.get('music', {})) + ';')
(O/'media.js').write_text(js, 'utf-8'); print('media.js', len(js))
