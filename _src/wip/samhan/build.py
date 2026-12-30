"""묶기: PK=<three, esbuild, @fontsource/song-myung, gowun-dodum이 든 폴더> python3 build.py 나갈폴더 → index.html, lib.js (저장소에는 넣지 않는다)"""
import os,sys,re,base64,subprocess,io,glob
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter,Options
from fontTools.merge import Merger
D=Path(__file__).resolve().parent;O=Path(sys.argv[1]).resolve();O.mkdir(parents=True,exist_ok=True);PK=Path(os.environ['PK']).resolve()
src=''.join((D/f).read_text('utf-8') for f in('data.js','geo.js','camp.js','story.js','net.js','vs.js','open.js','battle.js','fall.js','game.js','trader.js','tiger.js','gate.js','tide.js','fx.js','main.js','info.js','book.js','replay.js','index.src.html'));chars=set(src)|set(map(chr,range(32,127)))
def font(pkg,nm):
    # 조각난 웹글꼴에서 쓰는 글자만 골라 조각마다 @font-face로 넣는다
    css=''
    fs=sorted(set(glob.glob(str(PK/'node_modules/@fontsource'/pkg/'files'/'*-400-normal.woff2'))));seen=set()
    for f in sorted(fs,key=lambda f:-os.path.getsize(f)):
        t=TTFont(f);have=[c for c in chars if ord(c) in t.getBestCmap() and c not in seen]
        if not have:continue
        seen|=set(have);o=Options();o.flavor='woff2';o.layout_features=[];s=Subsetter(o);s.populate(text=''.join(have));s.subset(t);t.flavor='woff2';b=io.BytesIO();t.save(b);css+="@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s);unicode-range:%s}\n"%(nm,base64.b64encode(b.getvalue()).decode(),','.join('U+%x'%ord(c) for c in sorted(have)))
    print(nm,len(css)//1024,'KB 조각',css.count('@font-face'));return css
b64=lambda f:base64.b64encode(Path(f).read_bytes()).decode()
css=re.sub(r'url\(ui/(\w+)\.webp\)',lambda m:'url(data:image/webp;base64,'+b64(D/'ui'/(m[1]+'.webp'))+')',(D/'ui/style.css').read_text('utf-8'))
# 소리 묶음: 곡마다 작은 파일로 두고 그때그때 부른다
(O/'bgm').mkdir(exist_ok=True)
for f in sorted((D/'bgm').glob('*.ogg')):(O/'bgm'/(f.stem+'.js')).write_text('(window.SHB=window.SHB||{})["%s"]="%s"'%(f.stem,b64(f)))
(O/'bgm'/'fx.js').write_text('(window.SHB=window.SHB||{}).fx={'+','.join('"%s":"%s"'%(f.stem,b64(f)) for f in sorted((D/'bgm/fx').glob('*.ogg')))+'}')
h=(D/'index.src.html').read_text('utf-8').replace('/*FONT*/',font('song-myung','SM')+font('gowun-dodum','GD')).replace('/*STYLE*/',css);(O/'index.html').write_text(h,'utf-8')
import hashlib
# 다시 보기는 같은 셈으로만 맞으므로, 셈 파일이 바뀌면 번호가 달라지게 한다
sv=hashlib.sha1(b''.join((D/f).read_bytes() for f in('data.js','geo.js','dmath.js','game.js','camp.js','net.js','open.js','battle.js','fall.js','ai.js','ways.js','ways2.js','trader.js','tiger.js','gate.js','tide.js','replay.js'))).hexdigest()[:10]
subprocess.run([str(PK/'node_modules/.bin/esbuild'),'main.js','--bundle','--minify','--define:SIMV="'+sv+'"','--format=iife','--loader:.webp=dataurl','--loader:.jpg=dataurl','--outfile='+str(O/'lib.js'),'--log-level=warning'],check=True,cwd=D,env={**os.environ,'NODE_PATH':str(PK/'node_modules')});print({p.name:p.stat().st_size//1024 for p in O.glob('*.*')})
