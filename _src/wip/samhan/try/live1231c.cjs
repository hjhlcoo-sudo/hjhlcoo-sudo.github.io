// 셋째 고침(2026-12-31): 병사에게 진짜 전투 동작(motion.json = CC0 KayKit 동작을 motion.py로 구운 표). live1231b까지 넣은 판 위에: node live1231c.cjs <받은> <낼>
const fs=require('fs'),[,,A,B]=process.argv;let s=fs.readFileSync(A+'/lib.js','utf8');const J=JSON.parse(fs.readFileSync(__dirname+'/motion.json','utf8'));
const r=(a,b)=>{const c=s.split(a).length-1;if(c!==1)throw Error(c+'곳: '+a.slice(0,90));s=s.replace(a,()=>b);};
if(/\b(boneTag|mvT|mvJ|_nn)\b/.test(s))throw Error('이름 겹침');
const DT=(s.match(/class (?:\w+ )?extends \w+\{constructor\(t=null,e=1,i=1,[^)]*\)\{super\([^)]*\),this\.isDataTexture=!0/)||[])[0];const nm=DT&&s.slice(0,s.indexOf(DT)).match(/(\w+)=$/);if(!nm)throw Error('표 그림');const n=x=>{const i=J.names.indexOf(x);if(i<0)throw Error(x);return i;};
const V=(...a)=>a.map(n),SET=[ // 부대 갈래마다: 칼싸움 넷, [쏘기, 쉼, 달리기, 만세]
[V('stab','stab','batk','bhit'),V('throw','idle','run','cheer')],[V('stab2','stab2','stab2','hit'),V('throw','idle','run','cheer')],[V('slash','chop','hsl','bhit'),V('throw','idle','run','cheer')],[V('chop2','sl2','chop2','hsl2'),V('throw','idle','run','cheer')],
[V('chop','batk','bhit','stab'),V('throw','idle','run','cheer')],[V('chop','slash','hit','chop'),V('bow','idle','run','cheer')],[V('chop','slash','hit','chop'),V('xbow','idle','run','cheer')],[V('stab','slash','stab','hit'),V('throw','idle','run','cheer')],
[V('pick','pick','ham','pick'),V('throw','idle','run','cheer')],[V('use','use','use','use'),V('use','idle','run','cheer')],[V('rstab','rstab','rslash','rstab'),V('rstab','ridle','ridle','rcheer')],[V('rslash','rchop','rslash','rstab'),V('rbow','ridle','ridle','rcheer')],[V('rslash','rchop','rslash','rchop'),V('rslash','ridle','ridle','rcheer')]];
r('function _n(n,t,e,i,s){',`var mvJ=${JSON.stringify(J.d)},mvT=null;function mvG(){if(mvT)return mvT;let b=atob(mvJ),B=${J.B},N=${J.N},w=B*2,u=new Uint8Array(b.length);for(let i=0;i<u.length;i++)u[i]=b.charCodeAt(i);let v=new Int16Array(u.buffer),d=new Float32Array(w*(N+3)*4);for(let i=0;i<N*B;i++){let o=i*8;for(let k=0;k<4;k++)d[o+k]=v[i*7+k]/32767;for(let k=0;k<3;k++)d[o+4+k]=v[i*7+4+k]/32767*4}${JSON.stringify(SET)}.forEach((q,i)=>{for(let k=0;k<4;k++)d[(N*w+i)*4+k]=q[0][k],d[((N+1)*w+i)*4+k]=q[1][k]});${JSON.stringify(J.pv)}.forEach((q,i)=>{for(let k=0;k<3;k++)d[((N+2)*w+i)*4+k]=q[k]});mvT=new ${nm[1]}(d,w,N+3,1023,1015);mvT.needsUpdate=!0;return mvT}
function boneTag(e,k){if(e.hz===void 0)return;let ride=e.hr?1:0,bw=[9,16,18,34].includes(k),st=ride?bw?11:[26,29,37].includes(k)?12:10:({0:0,33:0,14:1,30:1,5:2,23:2,10:2,15:2,20:2,7:3,28:3,13:3,36:3,11:4,1:5,25:5,32:5,6:6,21:7,8:8,12:9})[k]??2,wp=[5,7,10,15,20,23,28,13,36,14,21,8,26,29,37,11].includes(k)?15:ride&&!bw?16:11;for(let i=e.hz;i<e.length;i++){let q=e[i],a=q[0].attributes.position,y0=1e9,y1=-1e9,z=0,x=0;for(let j=0;j<a.count;j++){let y=a.getY(j);y0=Math.min(y0,y);y1=Math.max(y1,y);z+=a.getZ(j);x+=a.getX(j)}z/=a.count;x/=a.count;let y=(y0+y1)/2-e.hb,p=typeof q[2]=="number"?q[2]:0,b;if(p===1||p===2)b=y>.45&&(y>.47||y1-y0>.6)?p:p+2;else if((p===3||p===4)&&(i<e.he||q[5]===3))b=y1-y0>.44?p+10:y>1.13?p+4:p+6;else if(p===4)b=wp;else if(p===3)b=12;else b=y>1.53&&z<.2&&Math.abs(x)<.2?6:y>=.98?5:0;for(let j=q.length;j<5;j++)q[j]=0;q[4]=100+b+32*st+4096*ride}}
function _n(n,t,e,i,s){let z=t.length;_nn(n,t,e,i,s);t.hz=z;t.he=t.length;t.hb=e;t.hr=i}function _nn(n,t,e,i,s){`);
// 활이 등 뒤에 있던 것을 앞으로, 시위를 닮
{const c=(s.match(/\.rotateZ\(Math\.PI-1(?:\.05|\.1)?\),(\w)\.rotateY\(Math\.PI\/2\)/g)||[]).length;if(c!==4)throw Error('활 '+c);s=s.replace(/(\.rotateZ\(Math\.PI-1(?:\.05|\.1)?\),\w\.rotateY\()Math\.PI\/2\)/g,'$1-Math.PI/2)');}
r('r.translate(-.26,.96,.28),e.push([r,se,3,1.38,0,0],[tt(.07','r.translate(-.26,.96,.28),e.push([tt(.006,.006,1.07,-.26,.96,-.03,3),"#e9e0cc",3,1.38,0,0],[r,se,3,1.38,0,0],[tt(.07');
r('r.translate(-.26,.98,.42),e.push(','r.translate(-.26,.98,.42),e.push([tt(.007,.007,1.44,-.26,.98,-.04,3),"#e9e0cc",3,1.38,0,0],');
r('f.translate(-.27,c+.98,.2),e.push(','f.translate(-.27,c+.98,.2),e.push([tt(.006,.006,.98,-.27,c+.98,-.05,3),"#e9e0cc",3,c+1.38,0,0],');
r('return Ve(e)}var Hw=','return boneTag(e,t),Ve(e)}var Hw=');
r('uniform float tm,bk;varying float vM,vY,vX,vZ;varying vec3 vC;\nmat2 rt',`uniform float tm,bk;uniform highp sampler2D bt;varying float vM,vY,vX,vZ;varying vec3 vC;
vec3 qv(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void bsm(float b,float cl,float x,out vec4 q,out vec3 t){x=fract(x)*${J.F}.;int i=int(x),r=int(cl+.5)*${J.F},c=int(b+.5)*2;float f=x-float(i);ivec2 A=ivec2(c,r+i),B=ivec2(c,r+(i+1)%${J.F}),o=ivec2(1,0);q=texelFetch(bt,A,0);vec4 u=texelFetch(bt,B,0);if(dot(q,u)<0.)u=-u;q=mix(q,u,f);t=mix(texelFetch(bt,A+o,0).xyz,texelFetch(bt,B+o,0).xyz,f);}
mat2 rt`);
r('if(dt>0.){act=0.;mv=0.;}float w=sin(ph);',`if(dt>0.){act=0.;mv=0.;}float w=sin(ph);
if(pp.z>50.&&dt<=0.){float e=pp.z-100.,rd=step(4000.,e);e-=rd*4096.;float st=floor(e/32.),b=e-st*32.,cy=tm*(.78+.12*fract(a3*3.7))+a3*6.4,x=cy,cl;int S=int(st+.5);vec4 T1=texelFetch(bt,ivec2(S,${J.N}),0),T2=texelFetch(bt,ivec2(S,${J.N+1}),0),q1,q2;vec3 t1,t2;
if(act>2.5){cl=T2.w;x=tm*1.05+a3*5.;}else if(act>1.5){cl=T2.x;x=tm*(.52+.07*fract(a3*3.7))+a3*6.4+.3;}else if(act>.5){float h=bk>.5?.1:fract(sin(floor(cy)*12.99+floor(a3*977.)*.618)*437.6);cl=h<.25?T1.x:h<.5?T1.y:h<.75?T1.z:T1.w;}else{cl=T2.y;x=tm*(.4+.1*fract(a3*5.3))+a3*7.;}
bsm(b,cl,x,q1,t1);if(act<.5&&mv>.02){bsm(b,T2.z,ph*.1591549,q2,t2);if(dot(q1,q2)<0.)q2=-q2;float k=min(1.,mv*1.25);q1=mix(q1,q2,k);t1=mix(t1,t2,k);}
q1=normalize(q1);p.y-=rd*.62;p=qv(q1,p-texelFetch(bt,ivec2(int(b+.5),${J.N+2}),0).xyz)+t1;n=qv(q1,n);p.y+=rd*.62;
if(rd>.5){float ln=act>.5&&act<1.5?-.16*pow(max(0.,sin(tm*5.2+a3*40.)),3.):-.07*mv;p.yz=rt(ln)*p.yz;p.y+=abs(cos(ph))*.05*mv;if(mv>.05){float g=mv*.085*sin(ph+.6);p.yz=rt(g)*p.yz;n.yz=rt(g)*n.yz;p.y+=.09*mv*max(0.,sin(ph+1.2));}if(act>2.5)p.y+=.26*max(0.,sin(tm*9.+a3*25.));}
}else{`);
r('p.y-=a2.y;}\nvZ=dt>0.','p.y-=a2.y;}}\nvZ=dt>0.');
r('vec2 c=vec2(pp.y,pp.z);p.yz-=c;p.yz=rt(-a)*p.yz','vec2 c=vec2(pp.y,pp.z>50.?0.:pp.z);p.yz-=c;p.yz=rt(-a)*p.yz');
r('o.uniforms.bk=n.bk,','o.uniforms.bk=n.bk,o.uniforms.bt={value:mvG()},');
fs.mkdirSync(B,{recursive:true});fs.writeFileSync(B+'/lib.js',s);if(A!==B)fs.copyFileSync(A+'/index.html',B+'/index.html');console.log('됨',(s.length/1024|0)+'KB');
