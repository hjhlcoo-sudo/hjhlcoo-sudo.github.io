# 걷기판 묶기: sh build.sh 나갈폴더  (그 폴더에 index.html lib.js pic.js snd.js p_그림이름.js가 생긴다. 저장소에는 넣지 않는다)
# three와 esbuild가 든 폴더를 PK로 준다: mkdir pk && cd pk && npm init -y && npm i three esbuild
set -e; D=$(cd "$(dirname "$0")" && pwd); O=$(mkdir -p "$1" && cd "$1" && pwd); PK=${PK:?PK가 필요해요}; cd "$D"
O=$O M=$D/../../../media/jeju-together python3 - <<'P'
import base64,os,json
O=os.environ['O'];M=os.environ['M']
S='wave_0 bird_0 cric_0 foot_0 foot_1 foot_2 gull_0 gull_1 m1 m2 hello friend pop_0 pick_0 eat_0 eat_1 snap_0'.split()
open(O+'/snd.js','w').write('window.SND='+json.dumps({n:base64.b64encode(open(M+'/'+n+'.ogg','rb').read()).decode() for n in S}))
N='morning day night sky grass2 stone path lawn plants wtree wmandarin wplants roadside tall far house house_in foods empty folk folk_eat rides goods stay lounge guests walk_m walk_w walk_mk'.split();N=[n for n in N if os.path.exists(n+'.webp')]
for n in N:open(O+'/p_'+n+'.js','w').write('PICD("%s","%s")'%(n,base64.b64encode(open(n+'.webp','rb').read()).decode()))
open(O+'/pic.js','w').write('window.HAVE='+json.dumps({n:1 for n in N})+';\n'+open('pic.js').read())
P
for f in dine.js guest.js tower.js pic.js; do node --check $f; done; cp index.html dine.js guest.js tower.js "$O/"; NODE_PATH=$PK/node_modules "$PK/node_modules/.bin/esbuild" walk.js --bundle --minify --format=iife --outfile="$O/lib.js" --log-level=warning
