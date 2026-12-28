"""만드는 중인 게임을 Claude 아티팩트(비공개 해보기 페이지)용으로 묶는다: python3 _src/wip/pack-try.py <slug> <나갈 폴더>
원스토어 스크립트를 빼고, 음악을 music.js 에 넣는다. 올린 뒤 멀티가 있으면 room 기능을 켤 것(topics a, c, w = interact)"""
import base64, json, re, sys
from pathlib import Path
slug, out = sys.argv[1], Path(sys.argv[2]); src = Path(__file__).parent.parent/'preview/play'/slug; out.mkdir(parents=True, exist_ok=True)
h = (src/'index.html').read_text('utf-8'); head = next(Path(__file__).parent.glob('*.html')); m = next(f for f in Path(__file__).parent.glob('*.html') if f'slug: {slug}\n' in f.read_text('utf-8')).read_text('utf-8'); d = re.search(r'^description: (.+)$', m, re.M).group(1)
h = re.sub(r'<script src="onestore-config.js"></script>\n<script type="module" src="onestore.js"></script>\n', '', h).replace('<script>window.IN_STORE=true</script>', '<script src="music.js"></script>')
h = h.replace('</title>\n', f'</title>\n<meta name="claude:search" content="{d} 휴대폰 세로 화면용 만화 그림 게임 시험판.">\n', 1); (out/'index.html').write_text(h, 'utf-8')
[(out/f).write_bytes((src/f).read_bytes()) for f in ('lib.js', 'media.js') if (src/f).exists()]
(out/'music.js').write_text('window.MUSD=' + json.dumps({p.stem: base64.b64encode(p.read_bytes()).decode() for p in src.glob('*.ogg')}) + ';', 'utf-8')
print([(p.name, p.stat().st_size) for p in sorted(out.iterdir())])
