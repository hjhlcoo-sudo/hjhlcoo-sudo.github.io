# 무료 공개(CC0) KayKit 동작 → 우리 병사 뼈 17개의 표(15 기운 무기, 16 눕힌 창). KK=<kaykit-animations 폴더> python3 motion.py <낼 파일.json>
# 뼈: 0골반 1왼허벅지 2오른허벅지 3왼정강이 4오른정강이 5가슴 6머리 7왼위팔 8오른위팔 9왼아래팔 10오른아래팔 11오른손무기 12왼손물건 13왼팔(멀리) 14오른팔(멀리)
import sys,base64
from kk import *
F=20;V=lambda *a:np.array(a,float);I=V(0,0,0,1)
HIP=V(0,.9,0);WA=V(0,1.0,0);NK=V(0,1.5,0);SH=V(.27,1.38,0);EL=V(.275,1.1,-.085);HA=V(.262,.95,-.3);TH=V(.105,.9,0);KN=V(.105,.48,0)
mir=lambda v:v*V(-1,1,1)
M,G,K,T='rig-medium-combat-melee','rig-medium-general','rig-medium-tools','rig-medium-movement-basic';RG='rig-medium-combat-ranged';SM='rig-medium-simulation'
A1,A2='Melee_1H_Attack_','Melee_2H_Attack_'
# 이름, 파일, 동작(여럿이면 이어 붙임), 무기 잡는 법, 갖가지
C=[('idle',G,['Idle_A'],0,dict(arm=.15,ch=.7)),('run',T,['Running_A'],0,dict(arm=.32,ch=.75)),
('stab',M,[A1+'Stab'],0,dict(left=.35)),('slash',M,[A1+'Slice_Diagonal'],0,dict(left=.45)),('hsl',M,[A1+'Slice_Horizontal'],0,dict(left=.45)),('chop',M,[A1+'Chop'],0,dict(left=.45)),
('stab2',M,[A2+'Stab'],0,dict(two=1)),('sl2',M,[A2+'Slice'],0,dict(two=1)),('chop2',M,[A2+'Chop'],0,dict(two=1)),
('bhit',M,['Melee_Block_Hit'],0,dict(left=.8)),('batk',M,['Melee_Block_Attack'],0,dict(left=.8)),('hit',G,['Hit_A'],0,dict(left=.6,arm=.7)),
('bow',RG,['Ranged_Bow_Draw','Ranged_Bow_Release'],1,dict()),('xbow',RG,['Ranged_2H_Aiming','Ranged_2H_Shoot','Ranged_2H_Reload'],2,dict()),('throw',G,['Throw'],0,dict(left=.5)),
('cheer',SM,['Cheering'],0,dict(up=1)),('pick',K,['Pickaxing'],0,dict(two=1,cut=.5)),('ham',K,['Hammering'],0,dict(cut=.5)),('use',G,['Interact'],0,dict(arm=.8)),
('ridle',G,['Idle_A'],0,dict(arm=.12,ch=.5,ride=1)),('rstab',M,[A1+'Stab'],0,dict(left=.2,ride=1)),('rslash',M,[A1+'Slice_Diagonal'],0,dict(left=.2,ride=1)),('rchop',M,[A1+'Chop'],0,dict(left=.2,ride=1)),
('rbow',RG,['Ranged_Bow_Draw','Ranged_Bow_Release'],1,dict(ride=1)),('rcheer',SM,['Cheering'],0,dict(ride=1,up=1)),('hsl2',M,['Melee_Dualwield_Attack_Slice'],0,dict())]
LB={}
def lib(f):
    if f not in LB:LB[f]=Lib(f);LB[f].B=LB[f].pose(None,0)
    return LB[f]
def basis(x,y):# 두 축으로 돌림값
    x=nz(x);y=nz(y-x*(x@y));z=np.cross(x,y);m=np.stack([x,y,z],1);t=np.trace(m)
    w=np.sqrt(max(0,1+t))/2
    if w>1e-3:return nz(V(m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],4*w*w)/(4*w))
    i=int(np.argmax(np.diag(m)));j,k=(i+1)%3,(i+2)%3;s=np.sqrt(max(1e-9,1+m[i,i]-m[j,j]-m[k,k]))*2;q=np.zeros(4);q[i]=s/4;q[3]=(m[k,j]-m[j,k])/s;q[j]=(m[j,i]+m[i,j])/s;q[k]=(m[k,i]+m[i,k])/s;return nz(q)
def bake(c):
    n,f,cl,hold,o=c;L=lib(f);cs=[L.clip(x) for x in cl];D=[d*o.get('cut',1) for _,d in cs];tot=sum(D);out=[];B=L.B
    for k in range(F):
        t=tot*k/F;i=0
        while t>D[i] and i<len(D)-1:t-=D[i];i+=1
        W=L.pose(cs[i][0],t);d=lambda b:nz(qm(W[b][1],qi(B[b][1])));rh=d('hips');ride=o.get('ride')
        un=(lambda q:nz(qm(qi(rh),q))) if ride else (lambda q:q)
        hd=W['hips'][0]-B['hips'][0]
        R=[I]*15;P=[None]*15
        R[0]=I if ride else rh;hp=HIP+(V(0,0,0) if ride else V(hd[0]*1.5,0,hd[2]*1.5))
        chq=slerp(I,un(d('chest')),o.get('ch',.9 if not ride else .7));hq=slerp(I,un(d('head')),.6)
        legs=[]
        for s,b in((0,'l'),(1,'r')):
            m=(mir if s==0 else (lambda v:v));qt,qs=(I,I) if ride else (d('upperleg.'+b),d('lowerleg.'+b))
            j=hp+qr(R[0],m(TH)-HIP);kn=j+qr(qt,m(KN)-m(TH));ft=min((kn+qr(qs,m(p)-m(KN)))[1] for p in(V(.105,0,.06),V(.105,0,-.15)));legs.append((s,qt,qs,j,kn,ft,m))
        dy=0 if ride else -min(l[5] for l in legs);hp=hp+V(0,dy,0);P[0]=(R[0],HIP,hp)
        for s,qt,qs,j,kn,ft,m in legs:P[1+s]=(qt,m(TH),j+V(0,dy,0));P[3+s]=(qs,m(KN),kn+V(0,dy,0))
        wa=hp+qr(R[0],WA-HIP);P[5]=(chq,WA,wa);nk=wa+qr(chq,NK-WA);P[6]=(hq,NK,nk)
        hands={}
        for s,b in((0,'l'),(1,'r')):
            m=(mir if s==0 else (lambda v:v));am=o.get('arm',1)*(o.get('left',1) if s==0 else 1)
            sh=wa+qr(chq,m(SH)-WA);x=V(1,0,0) if s else V(-1,0,0)
            qu=nz(qm(un(d('upperarm.'+b)),q2(m(EL)-m(SH),x)));ql=nz(qm(un(d('lowerarm.'+b)),q2(m(HA)-m(EL),x)))
            if am<1:qu=slerp(chq,qu,am);ql=slerp(chq,ql,am)
            el=sh+qr(qu,m(EL)-m(SH));ha=el+qr(ql,m(HA)-m(EL));hands[s]=[qu,ql,sh,el,ha,m]
        sl=W['handslot.r'][1];wq=un(sl)
        # 무기: 우리 무기의 (옆, 위)를 자료의 (x, y)축에. 칼은 앞으로 기울어 있어 곧은 창과 따로 낸다
        qx,qy=qr(wq,V(1,0,0)),qr(wq,V(0,1,0))
        if hold==2:W11=basis(np.cross(qy,-qx)*-1*-1,qy) if 0 else nz(qm(basis(qx,qy),qi(basis(V(0,0,-1),V(0,1,0)))))
        else:W11=basis(qx,qy)
        am=o.get('arm',1)
        if o.get('two'):
            r=hands[1];l=hands[0];dr=qy;v=W['hand.l'][0]-W['hand.r'][0];off=np.clip((v@dr)*.8,-.55,.55);off=off if abs(off)>.16 else -.3
            tg=r[4]+dr*off;sh=l[2];a=np.linalg.norm(EL-SH);b2=np.linalg.norm(HA-EL);dv=tg-sh;ds=min(np.linalg.norm(dv),(a+b2)*.995);dv=nz(dv)
            po=l[3]-sh;po=po-dv*(po@dv);po=nz(po) if np.linalg.norm(po)>1e-3 else V(0,-1,0);ca=(a*a+ds*ds-b2*b2)/(2*a*ds);ca=np.clip(ca,-1,1);el=sh+dv*a*ca+po*a*np.sqrt(1-ca*ca);ha=sh+dv*ds
            m=mir;l[0]=q2(m(EL)-m(SH),el-sh);l[1]=q2(m(HA)-m(EL),ha-el);l[3]=el;l[4]=ha
        for s in(0,1):
            qu,ql,sh,el,ha,m=hands[s];P[7+s]=(qu,m(SH),sh);P[9+s]=(ql,m(EL),el);P[13+s]=(q2(m(HA)-m(SH),ha-sh),m(SH),sh)
        P[11]=(W11,HA,hands[1][4])
        lh=hands[0]
        if hold==1:
            dr=lh[4]-lh[2];h=np.hypot(dr[0],dr[2]);q=q2(V(0,0,-1),V(dr[0],0,dr[2]) if h>.05 else V(0,0,-1));q=slerp(I,q,np.clip(h*3,0,1))
        else:q=slerp(I,chq,.6)
        P[12]=(q,mir(HA),lh[4]);out.append((P,am,chq,o,hold))
    return out
FL=nz(V(0,np.cos(-1.35),np.sin(-1.35)));SW=nz(V(0,np.cos(-.42),np.sin(-.42)))
rows=[];PV=None
for c in C:
    for P,am,chq,o,hold in bake(c):
        # 무기 두 벌: 곧은 것(창, 도끼 자루)과 앞으로 기운 것(칼)
        L=[];PV=[[float(x) for x in a] for _,a,_ in P]+[[float(x) for x in HA]]*2
        for q,a,b in P:L.append((q,b))
        q,a,b=P[11];w=[]
        for up in(V(0,1,0),SW,FL):
            r=q if hold==2 else nz(qm(q,qi(basis(V(1,0,0),up))))
            if hold==1 or o.get('up'):r=chq
            if am<1:r=slerp(chq,r,am*.5)
            w.append((r,b))
        L[11]=w[0];L+=w[1:];rows.append(L)
# 이웃 장면과 돌림값 부호를 맞춘다
n=len(rows);nb=len(rows[0]);A=np.zeros((n,nb,8))
for i,L in enumerate(rows):
    for b,(q,t) in enumerate(L):A[i,b,:4]=q;A[i,b,4:7]=t
for c in range(len(C)):
    for k in range(1,F):
        for b in range(nb):
            if A[c*F+k,b,:4]@A[c*F+k-1,b,:4]<0:A[c*F+k,b,:4]*=-1
print('뼈',nb,'장면',n,'옮김 최대',abs(A[:,:,4:7]).max())
Q=A.copy();Q[:,:,4:7]/=4;D=(np.clip(Q[:,:,[0,1,2,3,4,5,6]],-1,1)*32767).round().astype('<i2')
json.dump(dict(pv=PV,F=F,B=nb,N=n,names=[c[0] for c in C],d=base64.b64encode(D.tobytes()).decode()),open(sys.argv[1],'w'));print('글자',len(open(sys.argv[1]).read())//1024,'KB')
if len(sys.argv)>2:
    c=[c for c in C if c[0]==sys.argv[2]][0]
    for k,(P,*_) in enumerate(bake(c)):
        f=lambda b,p:' '.join('%5.2f'%x for x in P[b][2]+qr(P[b][0],p-P[b][1]))
        print(k,'왼손',f(9,mir(HA)),'오른손',f(10,HA),'왼팔꿈치',f(7,mir(EL)),f(9,mir(EL)),'활위',f(12,V(-.26,1.5,-.1)))
