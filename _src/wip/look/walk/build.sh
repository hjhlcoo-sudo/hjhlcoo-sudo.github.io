cd $(dirname $0); python3 - <<'P'
import base64,os
b=lambda f:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode()
sk={n:b(n+'.webp') for n in('morning','day','night') if os.path.exists(n+'.webp')}
import json,glob
open('snd.js','w').write('window.SND='+json.dumps({os.path.basename(f)[:-4]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('snd/*.ogg'))}))
open('sky.js','w').write('window.SKY="%s";window.GRASS="%s";window.STONE="%s";window.SKIES=%s'%(b('sky.webp'),b('grass2.webp'),b('stone.webp'),json.dumps(sk)))
open('sky.js','a').write(';window.TEX='+json.dumps({n:b(n+'.webp') for n in('path','lawn','plants','wtree','wmandarin','wplants','roadside','tall','far','house','house_in','foods','empty','folk','folk_eat') if os.path.exists(n+'.webp')}))
P
cp walk.js ../pk/b/; (cd ../pk/b; npx esbuild walk.js --bundle --minify --format=iife --outfile=../../walk/lib.js 2>&1|grep -iA4 error); NODE_PATH=$(npm root -g) timeout 110 node ${1:-s2.js} 2>&1|grep -v "agent\|google\|Allowed\|README"|head; python3 ../mt.py m.png 1.png 2.png 3.png 4.png
