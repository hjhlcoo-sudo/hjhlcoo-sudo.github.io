// 일곱째 고침(2026-12-31): 다시 보기를 페이지 묶음에 넣는다. 규칙은 저장소의 replay.js, 모양은 ui/style.css의 "다시 보기" 묶음을 그대로 읽어 씀. live1231f까지 넣은 판 위에:
// PK=<@fontsource/song-myung, gowun-dodum이 든 폴더> node live1231g.cjs <받은> <낼>
// 페이지에만 있는 명령(fallB, hitB, setForm, swap)을 CMD에 더함. 페이지의 길 셈은 조금씩 나눠 하므로 되감기용 자리(key, back)는 하다 만 셈까지 떠 둔다. 자유 성장 모드(lf)는 다시 보기 없음
const fs=require('fs'),{execFileSync}=require('child_process'),[,,A,B]=process.argv,P=__dirname+'/../';let s=fs.readFileSync(A+'/lib.js','utf8'),h=fs.readFileSync(A+'/index.html','utf8');
const one=(t,a,b)=>{const c=t.split(a).length-1;if(c!==1)throw Error(c+'곳: '+a.slice(0,90));return t.replace(a,()=>b);},r=(a,b)=>{s=one(s,a,b);},m=(a,b)=>{h=one(h,a,b);};const E=t=>t.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
if(/\bRVQ\b|\bRV7\b/.test(s)||/id="rv"/.test(h)||!/\bBKQ\b/.test(s))throw Error('이미 들어 있거나 앞 고침이 없음');
let src=fs.readFileSync(P+'replay.js','utf8'),F=src.split('\n').filter(l=>!/^\s*(\/\/|import)/.test(l)).join('\n').replace(/^export /gm,'');const f=(a,b)=>{F=one(F,a,b);};
f("const VER=typeof SIMV==='undefined'?'0':SIMV;","const VER=(()=>{let n=5381;for(const c of gs.toString()+Iu+JSON.stringify([K,yt,Ge,tn]))n=Math.imul(n,33)^c.charCodeAt(0);return'p'+(n>>>0).toString(36);})();");
f("'fall','counter',","'fallB','hitB','setForm','swap',");
// 되감기용 자리: 다 셈한 길은 같은 것이면 앞의 자리와 나눠 쓰고, 하다 만 것은 통째로 베낀다
const cut=(a,b,t)=>{const i=F.indexOf(a),j=F.indexOf(b,i);if(i<0||j<0)throw Error('못 찾음 '+a);F=F.slice(0,i)+t+F.slice(j);};
cut('key(){const g=this.g,G={}','size(){',`key(){const g=this.g,G={},P=this.F[this.F.length-1],W=[],J=g.FF.job;for(const k in g)if(!['FF','hash','ev','cmp','AN'].includes(k))G[k]=g[k];
const one=q=>{const o=P&&P.M.get(q);return o&&!q.w&&!o.w&&o.v===q.v&&o.G===q.F?{...o,m:q.m,u:q.u,x:q.x}:{F:q.F.slice(),G:q.F,w:cw(q.w),v:q.v,m:q.m,k:q.k,u:q.u,x:q.x};},M=new Map();for(const[k,q]of g.FF){const o=one(q);M.set(q,o);W.push([k,o]);}
this.F.push({s:g.sc,G:structuredClone(G),W,M,J:J?{i:W.findIndex(e=>M.get(J.e)===e[1]),e:M.has(J.e)?null:one(J.e),F:J.F.slice(),w:cw(J.w),v:J.v}:null,i:this.i,uid:this.uid});while(this.F.length>2&&this.size()>5e7){let j=1,m=1e9;for(let q=1;q<this.F.length-1;q++){const w=this.F[q+1].s-this.F[q-1].s;if(w<m){m=w;j=q;}}this.F.splice(j,1);}}
`);
f('for(const q of f.W.values())if(!S.has(q)){S.add(q);n+=q.F.byteLength;}','for(const[,q]of f.W)if(!S.has(q.F)){S.add(q.F);n+=q.F.byteLength;}');
cut('back(s){','const cl=(v,a,b)',`back(s){const f=this.F.filter(f=>f.s<=s).pop();if(!f){this.first();return;}const E=q=>({F:q.F.slice(),w:cw(q.w),v:q.v,m:q.m,k:q.k,u:q.u,x:q.x}),L=f.W.map(([k,q])=>[k,E(q)]),FF=new Map(L);if(f.J)FF.job={e:f.J.e?E(f.J.e):L[f.J.i][1],F:f.J.F.slice(),w:cw(f.J.w),v:f.J.v};
mc(Math.round(Math.sqrt(f.G.map.T.length)));this.g=Object.assign(Object.create(Game.prototype),structuredClone(f.G),{ev:[],hash:new Map(),FF});this.i=f.i;this.uid=f.uid;this.bad=0;uidSet(this.uid);}}
const cw=w=>w?{L:w.L.map((a,i)=>a.slice(0,w.n[i])),n:w.n.slice(),i:w.i,left:w.left}:null;
`);
r('function Px(n){',E(`var RVQ=(()=>{const Game=gs,uidGet=cx,uidSet=t0,dist=dt,FAC=yt,UNIT=K,MAPS=Oo,apply=Iu,takeover=ES,sum=TS;${F}
return{Rec,log,tick,seen,marks,Play,replay}})();`)+'function Px(n){');
// 멀티에서 온 명령과 컴퓨터가 이어받은 때도 적는다
r('if(!Array.isArray(e))return;let i=gs.prototype','if(!Array.isArray(e))return;if(n.rp)n.rp.C.push(JSON.stringify([n.sc|0,"@",t,e]));let i=gs.prototype');
r('function ES(n,t){','function ES(n,t){if(n.rp)n.rp.C.push(JSON.stringify([n.sc|0,"T",t]));');
// 원정에 남아 있던 Math.random을 판의 난수로(일반 판의 셈은 그대로)
{const a=s.indexOf('t.or={t:"go",x:e.x+(Math.random()'),b=s.indexOf('var BKQ=');if(a<0||b<a)throw Error('원정을 못 찾음');const q=s.slice(a,b),n=q.split('Math.random()').length-1;if(n!==9)throw Error('원정의 난수 '+n);s=s.slice(0,a)+q.replace(/Math\.random\(\)/g,'n.R()')+s.slice(b);}
// 판 열기, 걸음마다 적기, 이어 하기와 구원병
r('C=new gs(n),ln=t?1:0','C=RV7n(n,t),ln=t?1:0');
r('function Wc(n,t){','function RV7n(n,t){let u=cx(),g=new RVQ.Rec(n);return g.rp=t||n.lf?null:RVQ.log(n,u,n.me|0),g}function Wc(n,t){');
r('C.step(.05)}catch','C.step(.05),RVQ.tick(C)}catch');
r('if(ut.event(t),ln)continue;','if(ut.event(t),ln)continue;RVQ.seen(C,t);');
r('Object.create(gs.prototype)','Object.create(RVQ.Rec.prototype)');
r('s.g+=r,Ji(','C.bonus(it,r),Ji(');
{const a=s.indexOf('C.pl[0].g+=300,C.pl[0].ir+=150'),i=s.lastIndexOf('{let i=C.b.find(',a);if(a<0||i<0||a-i>520)throw Error('구원병을 못 찾음');s=s.slice(0,i)+'{C.helpers(0)'+s.slice(a+'C.pl[0].g+=300,C.pl[0].ir+=150'.length);}
r('if(t0(n.uid),','if(t0(n.uid),e.again(),');
// 결과 화면과 전적
r('function E4(){','function E4(){W("rvo").hidden=!!C.lf||!!C.o.mp||!RV7.can(C.rp);');
r('let Rb=BKQ.done(C,it,C.o.mp?0:Math.max(...C.o.players.filter((q,j)=>j!==it&&C.foe(j,it)).map(q=>q.lv|0)));','let Rb=BKQ.done(C,it,C.o.mp?0:Math.max(...C.o.players.filter((q,j)=>j!==it&&C.foe(j,it)).map(q=>q.lv|0)));{let L=BKQ.book().L;!C.over.why&&C.over.w!==-1&&L[0]&&RV7.keep(C.rp,L[0].at,L.map(q=>q.at))}');
r('BKQ.page(c,{th:on},k)',E(`BKQ.page(c,{th:on,rp:q=>RV7.has(q.at)?()=>{W("ld").hidden=!1,RV7.load(q.at).then(r=>{if(W("ld").hidden=!0,W("rb").hidden||Ze)return;if(!r){Pt("이 판은 이제 다시 볼 수 없어요","bad"),bookP("l");return}ma(r.o.players.map(p=>p.f)),W("rb").hidden=W("hm0").hidden=!0,RV7.open(r,"l")||Gm()})}:null},k)`));
r('W("rgo").onclick=()=>{Ki(),',E(`var RV7=RVQ.replay({V:ut,el:ft,th:on,sfx:ot,say:Pt,music:Gi,DB:Pm,back:f=>{if(document.body.className="",f==="l"){Gm(),bookP("l");return}C=f,mc(Math.round(Math.sqrt(f.map.T.length))),tb(),ut.start(C,it),Gi("map"),W("en").hidden=!1}});RV7.list();W("rvo").onclick=()=>{let q=C;RV7.can(q.rp)&&(ma(q.pl.filter(p=>!p.neu).map(p=>p.f)),W("en").hidden=!0,RV7.open(q.rp,q)||(W("en").hidden=!1,Pt("이 판은 다시 볼 수 없어요","bad")))};`)+'W("rgo").onclick=()=>{Ki(),');
r('if(ut.wq.length&&ut.warm(),ln&&','if(ut.wq.length&&ut.warm(),RV7.loop(e)){window.__g=C;return}if(ln&&');
r('window.GAME_BACK=()=>{','window.GAME_BACK=()=>{if(RV7.on)return RV7.close(),!0;');
r('window.__a={','window.__a={rv:RV7,rt:{tick:RVQ.tick,seen:RVQ.seen},rq:RVQ,');
// 화면
m('<button id="hh">처음으로</button>','<button id="rvo" hidden>다시 보기</button><button id="hh">처음으로</button>');
const HT=fs.readFileSync(P+'index.src.html','utf8').split('\n').find(l=>l.startsWith('<div id="rv" hidden>'));m('<div id="rb" class="ov" hidden>',HT.trim()+'\n<div id="rb" class="ov" hidden>');
const C0=fs.readFileSync(P+'ui/style.css','utf8').split('\n'),ci=C0.indexOf('/* 다시 보기 */');let css=[];for(let i=ci+1;i<C0.length&&/^[.#]r/.test(C0[i]);i++)css.push(C0[i]);css=css.join('\n').replace(/(^|\})\.rf button/gm,'$1#bl .rf button');if(css.length<1500)throw Error('모양을 못 찾음');
const text=[...new Set(src.replace(/^\s*\/\/.*$/gm,'')+HT+'다시 보기 이 판은 이제 다시 볼 수 없어요')].join('');
const font=execFileSync('python3',['-c',`
import sys,re,glob,io,os,base64
from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter,Options
h=open(sys.argv[1],encoding='utf-8').read();text=sys.argv[2];out=''
for nm,pkg in(('SM','song-myung'),('GD','gowun-dodum')):
    cov=set()
    for m in re.finditer(r'@font-face\\{([^}]*)\\}',h):
        if "'%s'"%nm not in m[1]:continue
        for x in re.search(r'unicode-range:([^;}]*)',m[1])[1].split(','):
            a=x.strip()[2:].split('-');cov|=set(range(int(a[0],16),int(a[-1],16)+1))
    need={c for c in text if '가'<=c<='힣' and ord(c) not in cov}
    for f in sorted(glob.glob(os.environ['PK']+'/node_modules/@fontsource/'+pkg+'/files/*-400-normal.woff2'),key=lambda f:-os.path.getsize(f)):
        t=TTFont(f);have=[c for c in need if ord(c) in t.getBestCmap()]
        if not have:continue
        need-=set(have);o=Options();o.flavor='woff2';o.layout_features=[];s=Subsetter(o);s.populate(text=''.join(have));s.subset(t);t.flavor='woff2';b=io.BytesIO();t.save(b)
        out+="@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s);unicode-range:%s}\\n"%(nm,base64.b64encode(b.getvalue()).decode(),','.join('U+%x'%ord(c) for c in sorted(have)))
    if need:sys.exit('글자가 없음 '+''.join(need))
print(out)`,A+'/index.html',text],{encoding:'utf8'});
m('</head>',`<style>${font}${css}</style></head>`);
fs.mkdirSync(B,{recursive:true});fs.writeFileSync(B+'/lib.js',s);fs.writeFileSync(B+'/index.html',h);console.log('됨',(s.length/1024|0)+'KB',(font.length/1024).toFixed(1)+'KB 글꼴');
