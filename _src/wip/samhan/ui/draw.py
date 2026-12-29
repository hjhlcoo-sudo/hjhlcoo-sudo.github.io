"""화면 틀 그림: 옻칠 나무, 놋쇠 장식, 한지. 높낮이 그림을 만들고 빛을 비춰 굽는다. python3 ui/draw.py → ui/*.webp"""
import numpy as np
from PIL import Image,ImageFilter
from pathlib import Path
O=Path(__file__).parent;rg=np.random.default_rng(5);SS=3
def noise(h,w,sy,sx,oc=4,tile=True):
    o=np.zeros((h,w))
    for k in range(oc):
        ny,nx=max(1,int(round(sy*2**k))),max(1,int(round(sx*2**k)));g=rg.random((ny,nx));y=np.arange(h)/h*ny;x=np.arange(w)/w*nx;i=y.astype(int);j=x.astype(int);f=y-i;q=x-j;f=f*f*(3-2*f);q=q*q*(3-2*q);a=g[i%ny][:,j%nx];b=g[i%ny][:,(j+1)%nx];c=g[(i+1)%ny][:,j%nx];d=g[(i+1)%ny][:,(j+1)%nx];o+=((a*(1-q)+b*q)*(1-f[:,None])+(c*(1-q)+d*q)*f[:,None])*.5**k
    return o/sum(.5**k for k in range(oc))
def lerp(a,b,t):return np.asarray(a)*(1-t[...,None])+np.asarray(b)*t[...,None]
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def light(H,col,metal,k=1.):
    """H 높이(px), col 바탕빛, metal 0~1. 왼쪽 위에서 비추는 빛"""
    gy,gx=np.gradient(H);n=np.stack([-gx*k,-gy*k,np.ones_like(H)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);L=np.array([-.42,-.72,.62]);L/=np.linalg.norm(L);d=np.clip((n*L).sum(-1),0,1);hv=L+np.array([0,0,1]);hv/=np.linalg.norm(hv);s=np.clip((n*hv).sum(-1),0,1)
    wood=col*(.34+.92*d)[...,None]+(np.array([1,.86,.68])*.20)*(s**22)[...,None]
    e=.5-n[...,1]*.62-n[...,0]*.22;ref=lerp([.20,.10,.03],[.62,.40,.14],sm(.1,.5,e));ref=lerp(ref,[1.,.86,.52],sm(.55,.82,e));ref=lerp(ref,[.72,.48,.2],sm(.86,1.05,e))
    m=ref*(col/.62)*.95+(np.array([1,.96,.82])*.85)*(s**46)[...,None]
    return wood*(1-metal[...,None])+m*metal[...,None]
def save(n,rgb,a=None,size=None,q=86):
    im=np.clip(rgb,0,1);im=(im**(1/1.12)*255).astype('u1');I=Image.fromarray(im if a is None else np.dstack([im,(np.clip(a,0,1)*255).astype('u1')]));
    if size:I=I.resize(size,Image.LANCZOS)
    I.save(O/f'{n}.webp',quality=q,method=6);print(n,I.size,(O/f'{n}.webp').stat().st_size//1024,'KB')
def rrect(h,w,r,inset=0):# 둥근 네모까지의 거리(안쪽이 음수)
    y,x=np.mgrid[0:h,0:w]+.5;qx=np.abs(x-w/2)-(w/2-inset-r);qy=np.abs(y-h/2)-(h/2-inset-r);return np.hypot(np.maximum(qx,0),np.maximum(qy,0))+np.minimum(np.maximum(qx,qy),0)-r
def grain(h,w,s=1.):
    a=noise(h,w,34*s,2.4*s,4);b=noise(h,w,5*s,1.2*s,3);r=.5+.5*np.sin((a*2.2+b*5)*9);return .55*a+.25*r+.2*noise(h,w,90*s,5*s,2)
B=np.array([.62,.62,.62])
# 1 옻칠 나무 바탕(이어 붙는 무늬)
n=512;g=grain(n,n);c=lerp([.085,.036,.026],[.215,.092,.058],sm(.25,.8,g));save('wood',light(g*2.6,c,np.zeros((n,n)),1.)*1.02,q=74)
# 2 창 틀: 놋쇠 테 두 줄과 귀퉁이 장석. 가운데는 비어 있다
def frame(name,S,bw,corner,out):
    h=w=S*SS;y,x=np.mgrid[0:h,0:w]+.5;x/=SS;y/=SS;d=rrect(h,w,10*SS,1*SS)/SS;H=np.zeros((h,w));M=np.zeros((h,w));A=np.zeros((h,w));col=np.ones((h,w,3))*np.array([.10,.045,.03])
    A=np.maximum(A,sm(.5,-.5,d)*(d>-bw-7)*1.);H+=np.clip(-d,0,5)*.9
    def rail(c0,r,hh):# 둥근 놋쇠 줄
        nonlocal H,M;t=(d+c0)/r;q=np.clip(1-t*t,0,1);m=sm(1.02,.9,np.abs(t));H=np.maximum(H,H*(1-m)+(np.sqrt(q)*hh+4)*m);M=np.maximum(M,m)
    rail(5.2,2.6,3.2);rail(bw+1.2,1.3,1.6)
    X=np.minimum(x,S-x);Y=np.minimum(y,S-y)
    if corner:# 귀퉁이 장석: 구름 모양 쇠판과 못
        R=corner;pl=np.minimum.reduce([np.hypot(X-R*.30,Y-R*.30)-R*.42,np.hypot(X-R*.86,Y-R*.27)-R*.27,np.hypot(X-R*.27,Y-R*.86)-R*.27,np.hypot(X-R*.60,Y-R*.60)-R*.20,np.maximum(np.maximum(X,Y)-R*.62,-1e9)]);pl=np.maximum(pl,-np.minimum(X,Y)+2.2);m=sm(.4,-.4,pl)
        P=7+np.clip(-pl,0,1.6)*1.7+.5*np.sin(np.clip(-pl,0,9)*1.6)*(np.clip(-pl,0,9)>2.4)
        for a,b in((.30,.30),(.86,.27),(.27,.86)):q=np.hypot(X-R*a,Y-R*b);P=np.where(q<2.9,9.4+np.sqrt(np.clip(2.9**2-q*q,0,None))*1.25,np.where(q<3.9,6.4,P))
        H=H*(1-m)+P*m;M=np.maximum(M,m);A=np.maximum(A,m)
    H+=noise(h,w,40,40,2)*.35;col=np.where(M[...,None]>.5,B*(.9+.2*noise(h,w,9,9,3))[...,None],col)
    sh=np.asarray(Image.fromarray((M*255).astype('u1')).filter(ImageFilter.GaussianBlur(5*SS)),float)/255;rgb=light(H,col,M,SS*.55);ins=sm(bw+15,bw+1,-d)*(-d>bw);rgb=np.where((A<.02)[...,None],0,rgb);A=np.maximum(A,ins*.62*(d<0));save(name,rgb,A,(out,out),88)
frame('frame',128,12,34,256);frame('frameS',72,7,15,144)
# 3 단추: 도톰한 옻칠판에 놋쇠 테
def plate(name,c0,c1,S=64,rim=1,out=128,r=9,flat=0):
    h=w=S*SS;y,x=np.mgrid[0:h,0:w]+.5;x/=SS;y/=SS;d=rrect(h,w,r*SS,1.2*SS)/SS;A=sm(.5,-.5,d);H=np.clip(-d,0,4)*1.1;M=np.zeros((h,w));t=(d+3)/2.5;m=sm(1.02,.86,np.abs(t))*rim;H=H*(1-m)+(np.sqrt(np.clip(1-t*t,0,1))*3.+3)*m;M=m
    dep=np.clip(-d-6.4,0,6);H=np.where(-d>5.6,3.2+(6-dep)*.0+np.sin(np.clip(dep/6,0,1)*np.pi/2)*(-2.2 if flat else 2.6),H);g=noise(h,w,16,2,4);col=lerp(c0,c1,sm(.95,.05,y/S)*.75+.25*g);col=np.where(M[...,None]>.5,B,col);rgb=light(H+g*.5,col,M,SS*.5)
    gl=sm(.52,.16,y/S)*(-d>6.5)*(0 if flat else .13);rgb=rgb+gl[...,None]*np.array([1,.9,.75]);sh=sm(6,14,-d);rgb*=(.80+.20*sh)[...,None];save(name,rgb,A,(out,out),88)
plate('bred',[.33,.055,.035],[.80,.20,.12]);plate('bdark',[.10,.052,.036],[.27,.145,.095]);plate('bjade',[.045,.17,.14],[.15,.44,.35]);plate('bgold',[.36,.20,.05],[.86,.58,.20]);plate('bblue',[.05,.13,.19],[.17,.39,.50]);plate('slot',[.055,.027,.02],[.15,.078,.052],flat=1)
# 4 한지: 섬유가 비치는 누런 종이, 가장자리는 거칠다
def paper(name,S,out,edge):
    h=w=S*2;y,x=np.mgrid[0:h,0:w]+.5;x/=2;y/=2;d=rrect(h,w,8,2)/2+ (noise(h,w,26,26,3,)-.5)*edge;A=sm(.6,-.6,d);f=noise(h,w,6,6,4);fb=noise(h,w,70,9,2)*.5+noise(h,w,9,70,2)*.5;tt=(sm(.2,.8,f*.85+fb*.15)-.55)*sm(20,11,-d)*.9+.62;c=lerp([.86,.77,.59],[.95,.885,.735],tt);c*=(1-.34*sm(9,0,-d))[...,None];save(name,c,A,(out,out),84)
paper('paper',96,192,3.4)
# 5 둥근 놋쇠 단추(누르는 자리)와 네모 지도 틀은 위의 frameS
def coin(name,S,out,c0,c1):
    h=w=S*SS;y,x=np.mgrid[0:h,0:w]+.5;x=x/SS-S/2;y=y/SS-S/2;q=np.hypot(x,y);R=S/2-1.5;d=q-R;A=sm(.5,-.5,d);a=np.arctan2(y,x);H=np.zeros((h,w));m=sm(-8.6,-7.8,d);t=(d+4.4)/4.3;H=np.where(m>.5,np.sqrt(np.clip(1-t*t,0,1))*4.4+3,H)
    be=(np.abs(d+4.4)<1.5)*np.maximum(0,np.cos(a*28))*1.0;H+=be*1.3;ins=sm(0,9,-d-8);H=np.where(m<=.5,2.2+np.sin(np.clip((R-8.4-q)/(R-8.4),0,1)*np.pi/2)*-3.4,H);col=lerp(c0,c1,sm(.6,-.7,y/R));col=np.where(m[...,None]>.5,B,col);rgb=light(H,col,m,SS*.5);rgb*=np.where(m>.5,1,.62+.38*ins)[...,None];save(name,rgb,A,(out,out),88)
coin('coin',72,144,[.09,.045,.03],[.25,.13,.085]);coin('coinR',96,192,[.36,.05,.03],[.86,.22,.12]);coin('coinJ',72,144,[.04,.16,.13],[.14,.42,.33])
# 6 현판: 제목을 거는 검은 옻칠 널
h,w=132*2,520*2;y,x=np.mgrid[0:h,0:w]+.5;x/=2;y/=2;d=rrect(h,w,12,3)/2;A=sm(.6,-.6,d);H=np.clip(-d,0,5)*1.3;t=(d+8)/4.6;m=sm(1.02,.88,np.abs(t));H=H*(1-m)+(np.sqrt(np.clip(1-t*t,0,1))*5+4)*m;t2=(d+16)/1.5;m2=sm(1.02,.8,np.abs(t2));H=np.where(m2>.5,np.sqrt(np.clip(1-t2*t2,0,1))*2+3,H);M=np.maximum(m,m2);X=np.minimum(x,520-x);Y=np.minimum(y,132-y);pl=np.minimum.reduce([np.hypot(X-13,Y-13)-17,np.hypot(X-34,Y-11)-9,np.hypot(X-11,Y-34)-9]);pl=np.maximum(pl,3-np.minimum(X,Y));mm=sm(.5,-.5,pl);r=np.hypot(X-13,Y-13);H=H*(1-mm)+(7+np.clip(-pl,0,2)*1.5+np.where(r<4,np.sqrt(np.clip(16-r*r,0,None)),0))*mm;M=np.maximum(M,mm);g=grain(h,w,.7);col=lerp([.035,.022,.02],[.10,.058,.045],g);col=np.where(M[...,None]>.5,B,col);save('sign',light(H+g*1.4,col,M,1.1),A,(780,198),84)
# 7 놋쇠 띠: 가로로 이어 붙는다
h,w=13*SS,96*SS;y,x=np.mgrid[0:h,0:w]+.5;x/=SS;y/=SS;H=np.zeros((h,w));M=np.zeros((h,w))
for c0,r,hh in((4.6,3.4,3.6),(9.6,1.4,1.6)):
    t=(y-c0)/r;m=sm(1.02,.88,np.abs(t));H=H*(1-m)+(np.sqrt(np.clip(1-t*t,0,1))*hh+2)*m;M=np.maximum(M,m)
q=np.hypot((x%24)-12,y-4.6);H=np.where(q<2.3,6+np.sqrt(np.clip(2.3**2-q*q,0,None))*1.2,H);A=sm(12.6,11.6,y);save('rail',light(H,np.where(M[...,None]>.5,B,np.array([.08,.035,.025])),M,SS*.5),A,(192,26),88)
