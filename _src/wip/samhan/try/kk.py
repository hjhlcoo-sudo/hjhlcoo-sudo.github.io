# KayKit(CC0, Kay Lousberg) 동작 파일을 읽어 뼈마다 세계 자세를 낸다
import json,struct,numpy as np,os
D=os.environ.get('KK','.')
CT={5120:('b',1,127.),5121:('B',1,255.),5122:('h',2,32767.),5123:('H',2,65535.),5126:('f',4,1.)}
def qm(a,b):
    x1,y1,z1,w1=a;x2,y2,z2,w2=b
    return np.array([w1*x2+x1*w2+y1*z2-z1*y2,w1*y2-x1*z2+y1*w2+z1*x2,w1*z2+x1*y2-y1*x2+z1*w2,w1*w2-x1*x2-y1*y2-z1*z2])
qi=lambda q:np.array([-q[0],-q[1],-q[2],q[3]])
def qr(q,v):
    u=q[:3];return v+2*np.cross(u,np.cross(u,v)+q[3]*v)
nz=lambda v:v/np.linalg.norm(v)
def q2(a,b):
    a=nz(np.array(a,float));b=nz(np.array(b,float));d=a@b
    if d<-.99999:return np.array([0,0,1.,0])
    return nz(np.array([*np.cross(a,b),1+d]))
def slerp(a,b,t):
    if a@b<0:b=-b
    d=min(1,a@b)
    if d>.9995:return nz(a+(b-a)*t)
    h=np.arccos(d);return (np.sin((1-t)*h)*a+np.sin(t*h)*b)/np.sin(h)
class Lib:
    def __init__(s,f):
        b=open(f'{D}/{f}.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+n]);s.b=b[28+n:]
        s.N=s.j['nodes'];s.par={c:i for i,x in enumerate(s.N) for c in x.get('children',[])};s.id={x['name']:i for i,x in enumerate(s.N)}
        s.A={a['name']:a for a in s.j['animations']}
    def acc(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];c,z,m=CT[a['componentType']];k={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',z*k);r=np.array([struct.unpack_from('<%d%s'%(k,c),s.b,o+q*st) for q in range(a['count'])],float)
        return r/m if a.get('normalized') else r
    def clip(s,name):
        a=s.A[name];T={}
        for c in a['channels']:
            q=a['samplers'][c['sampler']];T[(c['target']['node'],c['target']['path'])]=(s.acc(q['input'])[:,0],s.acc(q['output']))
        return T,max(t[-1] for t,_ in T.values())
    def pose(s,T,t):
        L={}
        for i,n in enumerate(s.N):
            p=np.array(n.get('translation',[0,0,0]),float);q=np.array(n.get('rotation',[0,0,0,1]),float)
            for path in('translation','rotation'):
                if T and (i,path) in T:
                    ts,v=T[(i,path)];k=int(np.clip(np.searchsorted(ts,t)-1,0,max(0,len(ts)-2)))
                    if len(ts)==1:r=v[0]
                    else:
                        f=np.clip((t-ts[k])/(ts[k+1]-ts[k]),0,1);r=v[k]+(v[k+1]-v[k])*f if path=='translation' else slerp(nz(v[k]),nz(v[k+1]),f)
                    if path=='translation':p=r
                    else:q=nz(r)
            L[i]=(p,q)
        W={}
        def w(i):
            if i in W:return W[i]
            p,q=L[i]
            if i in s.par:
                P,Q=w(s.par[i]);r=(P+qr(Q,p),nz(qm(Q,q)))
            else:r=(p,q)
            W[i]=r;return r
        Y=np.array([0,1.,0,0]) # 앞을 -z로 돌림
        return {n['name']:(qr(Y,w(i)[0]),nz(qm(Y,w(i)[1]))) for i,n in enumerate(s.N)}
