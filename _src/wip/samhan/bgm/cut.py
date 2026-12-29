"""짧은 효과음 자르기(CC0 묶음 game-sound-effects): python3 cut.py <푼 폴더>/public/sounds → fx/*.ogg"""
import sys,subprocess,numpy as np
from pathlib import Path
G=Path(sys.argv[1]);O=Path(__file__).parent/'fx';fs=48000
L='''clash0 impact-sounds/impactMetal_light_000 .5 .8;clash1 impact-sounds/impactMetal_light_002 .5 .8;clash2 impact-sounds/impactPlate_light_001 .5 .7;clash3 rpg-audio/knifeSlice .5 .7;clash4 rpg-audio/drawKnife2 .6 .6
arrow opengameart/arrow-1 .7 .8;tok impact-sounds/impactPlank_medium_001 .25 .7;page rpg-audio/bookFlip2 .6 .6;coin rpg-audio/handleCoins .7 .6;horse opengameart/horse-1 1.5 .7;build opengameart/wood_chop-2 .5 .8;crash opengameart/ground_slam-1 .5 .95;sel ui-audio/click3 .2 .5'''
for q in L.replace('\n',';').split(';'):
    k,f,d,v=q.split();x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(G/f'{f}.mp3'),'-f','f32le','-ac','1','-ar',str(fs),'-'],capture_output=True,check=True).stdout,'<f4').copy();a=np.argmax(np.abs(x)>np.abs(x).max()*.03);x=x[max(0,a-60):][:int(float(d)*fs)];n=min(len(x),int(.09*fs));x[-n:]*=np.linspace(1,0,n);x*=float(v)/np.abs(x).max()
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(fs),'-ac','1','-i','-','-c:a','libopus','-b:a','40k',str(O/f'{k}.ogg')],input=x.astype('<f4').tobytes(),check=True);print(k,len(x)/fs,end=' ')
