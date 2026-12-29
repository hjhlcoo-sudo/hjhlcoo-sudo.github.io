"""악기마다 구운 소리를 섞고 다듬는다: python3 master.py <raw 폴더> [겹 이름…] → 이 폴더의 *.ogg
MIX의 숫자: 음수는 귀에 들리는 크기(dB, 가락이 0), 양수는 북처럼 때리는 악기의 봉우리"""
import sys,json,subprocess,numpy as np
from pathlib import Path
from scipy.signal import bilinear_zpk,zpk2sos,sosfilt,fftconvolve,butter
fs=48000;D=Path(sys.argv[1]);O=Path(__file__).parent
f1,f2,f3,f4=20.6,107.65,737.86,12194.2;p=-2*np.pi*np.array([f1,f1,f2,f3,f4,f4]);A=zpk2sos(*bilinear_zpk([0,0,0,0],p,(2*np.pi*f4)**2*10**.1,fs))
MIX={'title':[-9,-15,-9,-.5,-6,-2,-10,-11,-12,.34,.62,-21],
'calm':[-5.5,-15,-13,-15,-1,-11,-4.5,.22,-25],'calm2':[-6,-12,-12,-.5,-4.5,-1.5,-13,.24],
'war1':[-4,-6,-15,-15,.42,-11,-17,-5],'war2':[-1,-6.5,-5,-13,-8,-13,-4,-8.5,-16,.34,.6,-17],
'win':[0,-4,-7,-10,.42,.7,-13],'lose':[-5,-8,0,.5],'drum':[.8,.35],'horn':[0,-6]}
VOL={'title':-16,'calm':-18.5,'calm2':-18.5,'war1':-18.5,'war2':-15.5,'win':-14,'lose':-17,'drum':-14,'horn':-14}# 마지막 크기(LUFS)
def lufs(x):
    r=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar','48000','-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype('<f4').tobytes(),capture_output=True).stderr.decode();v=float(r.rsplit('I:',1)[1].split('LUFS')[0]);return v if v>-60 else rms(x)+1
def rms(x):
    a=sosfilt(A,x.mean(1));w=a[:len(a)//4800*4800].reshape(-1,4800);r=(w**2).mean(1);t=r.max()*.0025;return 10*np.log10(r[r>t].mean()+1e-12)
rg=np.random.default_rng(7)
def hall(T=2.3,pre=.022):# 넓은 마당 같은 울림: 가까운 되돌림 몇 개 + 높은 소리부터 사라지는 꼬리
    n=int(fs*T*1.3);t=np.arange(n)/fs;h=np.zeros((n,2))
    for c in range(2):
        w=rg.standard_normal(n);lo=sosfilt(butter(2,900,'low',fs=fs,output='sos'),w)*1.6;hi=sosfilt(butter(1,900,'high',fs=fs,output='sos'),w);h[:,c]=lo*np.exp(-6.9*t/T)+hi*np.exp(-6.9*t/(T*.52))
        h[:,c]*=np.minimum(1,t/.03)
        for k in range(9):h[int(fs*(.009+.011*k+rg.random()*.006)),c]+=(1 if k%2 else -1)*7*.8**k
    h=np.vstack([np.zeros((int(fs*pre),2)),h]);return h/np.sqrt((h**2).sum(0))
H=hall()
def ens(x):# 여럿이 켜는 두께: 조금씩 흔들리는 늦은 소리를 겹친다
    n=len(x);t=np.arange(n)/fs;y=x.copy()
    for k,(d,a,r,g) in enumerate([(.017,.0022,.31,.42),(.026,.0028,.23,.36)]):
        i=np.arange(n)-(d+a*np.sin(6.283*r*t+k*2))*fs;q=[np.interp(i,np.arange(n),x[:,c],left=0) for c in range(2)];y+=g*np.stack(q[::-1] if k else q,1)
    return y/1.25
def comp(x,th,ra,at=.012,re=.22):
    w=240;m=len(x)//w+1;e=np.array([np.sqrt((x[i*w:(i+1)*w]**2).mean()) if len(x[i*w:(i+1)*w]) else 0 for i in range(m)]);g=np.ones(m);s=0
    for i in range(m):
        s+=(e[i]-s)*(1-np.exp(-w/fs/(at if e[i]>s else re)));db=20*np.log10(s+1e-9);g[i]=10**(-(max(0,db-th))*(1-1/ra)/20)
    return x*np.interp(np.arange(len(x)),np.arange(m)*w+w/2,g)[:,None]
def limit(x,c=.93):
    pk=np.abs(x).max(1);w=96;m=len(pk)//w+1;e=np.array([pk[i*w:(i+1)*w].max() if i*w<len(pk) else 0 for i in range(m)]);g=np.minimum(1,c/np.maximum(e,1e-9));g=np.minimum.reduce([g,np.r_[g[1:],1],np.r_[1,g[:-1]]]);q=1
    for i in range(m):q=min(g[i],q+(1-q)*.03);g[i]=q
    g=np.minimum(g,np.r_[g[1:],1]);return np.clip(x*np.interp(np.arange(len(x)),np.arange(m)*w+w/2,g)[:,None],-.985,.985)
for k in sys.argv[2:] or MIX:
    J=json.loads((D/f'{k}.json').read_text());bus=0;wet=0
    for i,(v,pr) in enumerate(zip(MIX[k],J['p'])):
        x=np.fromfile(D/f'{k}_{i}.raw','<f4').reshape(-1,2).astype(float)
        if v>0:x*=v/np.abs(x).max()
        else:x*=10**((-20+v-rms(x))/20)
        if pr in(48,49,44,52,57,42):x=ens(x)
        if pr==110:x=sosfilt(butter(1,3600,'low',fs=fs,output='sos'),x,axis=0)*1.15
        bus=bus+x;wet=wet+x*{116:.32,47:.3,32:.1,43:.16,'d':.4,117:.25}.get(pr,.5 if pr in(77,110,73,111) else .36)
    r=np.stack([fftconvolve(wet[:,c],H[:,c])[:len(bus)] for c in range(2)],1);x=bus+r*.62
    x=sosfilt(butter(2,32,'high',fs=fs,output='sos'),x,axis=0);x+=.22*sosfilt(butter(1,5200,'high',fs=fs,output='sos'),x,axis=0)-.13*sosfilt(butter(1,[230,480],'band',fs=fs,output='sos'),x,axis=0)
    x=comp(x,-21,2.1);x*=10**((VOL[k]-lufs(x)+.5)/20);x=np.tanh(x*.9)/.9;x=limit(x)
    n=J['len'];d=1200
    if J['loop']:# 첫 박이 잘리지 않게 조금 앞에서 자르고, 이음매는 그다음 소리와 겹쳐 잇는다
        y=x[n-d:2*n-d].copy();t=np.linspace(0,1,d)[:,None];y[:d]=x[2*n-d:2*n]*(1-t)+y[:d]*t;x=y
    if not J['loop']:f=int(fs*.8);x[-f:]*=np.linspace(1,0,f)[:,None]**1.5
    print(k,f"{len(x)/fs:.2f}초 크기 {lufs(x):.1f} LUFS 봉우리 {np.abs(x).max():.2f}")
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-c:a','libopus','-b:a','64k',str(O/f'{k}.ogg')],input=x.astype('<f4').tobytes(),check=True);np.save(D/f'{k}.npy',x.astype('f4'))
