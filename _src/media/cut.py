"""무료(CC0) 효과음을 게임에 맞게 잘라 _src/media/<slug>/ 에 넣는다.
준비: 빈 폴더에서 `npm pack game-sound-effects` 를 풀고
사용: SFX=<푼 폴더>/public/sounds python3 _src/media/cut.py mole-stream
media.json 의 cut: {"이름": [["묶음/파일", 시작초, 길이초, {"loop":1}], ...]} → 이름_0.ogg, 이름_1.ogg …"""
import json, os, subprocess, sys
from pathlib import Path
D = Path(__file__).parent / sys.argv[1]; S = Path(os.environ['SFX']); M = json.loads((D/'media.json').read_text('utf-8'))
for name, L in M['cut'].items():
    for i, (f, a, d, *o) in enumerate(L):
        o = o[0] if o else {}; src = str(S/f) + '.mp3'; out = D/f'{name}_{i}.ogg'
        fade = f'afade=t=in:d=0.004,afade=t=out:st={max(0, d-.06):.3f}:d=0.06'
        if o.get('loop'):  # 끝 .4초를 앞머리에 겹쳐 이음매를 없앤다
            x = .4; flt = f'[0]asplit[a][b];[a]atrim={a+d}:{a+d+x},asetpts=PTS-STARTPTS,afade=t=out:d={x}[t];[b]atrim={a}:{a+d},asetpts=PTS-STARTPTS,afade=t=in:d={x}[h];[h][t]amix=inputs=2:normalize=0:duration=first,volume={o.get("v", 1)}'
        else: flt = f'[0]atrim={a}:{a+d},asetpts=PTS-STARTPTS,{fade},volume={o.get("v", 1)}'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', flt, '-ac', '1', '-ar', '48000', '-c:a', 'libopus', '-b:a', o.get('b', '40k'), str(out)], check=True)
        print(out.name, out.stat().st_size)
