// 여섯째 고침(2026-12-31): 전적과 공훈을 페이지 묶음에 넣는다. 규칙은 저장소의 book.js, 모양은 ui/style.css를 그대로 읽어 씀. live1231e까지 넣은 판 위에:
// PK=<@fontsource/song-myung, gowun-dodum이 든 폴더> node live1231f.cjs <받은> <낼>  (python3의 fonttools와 brotli를 씀. 페이지 글꼴에 없는 글자만 더한다)
const fs=require('fs'),{execFileSync}=require('child_process'),[,,A,B]=process.argv,P=__dirname+'/../';let s=fs.readFileSync(A+'/lib.js','utf8'),h=fs.readFileSync(A+'/index.html','utf8');
const one=(t,a,b)=>{const c=t.split(a).length-1;if(c!==1)throw Error(c+'곳: '+a.slice(0,90));return t.replace(a,()=>b);},r=(a,b)=>{s=one(s,a,b);},m=(a,b)=>{h=one(h,a,b);};const E=t=>t.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
if(/\bBKQ\b|\.dc=|samhan_book/.test(s)||/id="rb"/.test(h))throw Error('이미 들어 있거나 이름 겹침');
const src=fs.readFileSync(P+'book.js','utf8'),F=src.split('\n').filter(l=>!/^\s*(\/\/|import)/.test(l)).join('\n').replace(/^export /gm,'');
r('var WQ2=(()=>{',E(`var BKQ=(()=>{const PF=dn,MAPS=Oo,LV=Fi,FAC=yt;${F}\nreturn{book,DEED,nD,note,done,undo,after,page}})();var WQ2=(()=>{`));
// 판 중 공훈(자유 성장은 빼고), 끝날 때 적기, 되돌리면 지우기
r('if(ut.event(t),ln)continue;let[e,i,s]=t;',E('if(ut.event(t),ln)continue;if(!C.lf){let q=BKQ.note(C,it,t);if(q){let G0=C;setTimeout(()=>{C===G0&&Ze&&(Pt("새 공훈: "+q[1]),ot("horn",.45,1.3),ot("s7",.35,1,.2))},3200)}}let[e,i,s]=t;'));
r('if(C.ms)return y4(n,t);','if(C.ms)return y4(n,t);let Rb=BKQ.done(C,it,C.o.mp?0:Math.max(...C.o.players.filter((q,j)=>j!==it&&C.foe(j,it)).map(q=>q.lv|0)));');
r('ab(t),window.G&&vi.done&&vi.done())},i)}','ab(t),n&&BKQ.after(W("el"),Rb),window.G&&vi.done&&vi.done())},i)}');
r('ts.length=n+1,Dm(t,1),','ts.length=n+1,BKQ.undo(),Dm(t,1),C.hp0=1,');
// 화면: 첫 화면 단추, 창, 닫기(단추, Esc, 뒤로)
r('W("dgo").onclick=',E(`var bkk="r",bookP=k=>{bkk=k;let T=W("bt0");W("rb").hidden=!1,T.innerHTML="",[["r","전적"],["d","공훈 "+BKQ.nD()+"/"+BKQ.DEED.length],["l","최근 열 판"]].forEach(([q,n])=>{ft(T,"button",q===k?"on":"",n).onclick=()=>{ot("tok",.3,1.2),bookP(q)}});let c=W("bl");BKQ.page(c,{th:on},k),c.scrollTop=0},bookX=()=>{W("rb").hidden=!0,ot("tok",.3)};W("rgo").onclick=()=>{Ki(),ot("page",.4),bookP("r")};W("rbx").onclick=bookX;addEventListener("keydown",n=>{n.code==="Escape"&&!W("rb").hidden&&(bookX(),n.stopImmediatePropagation())},!0);`)+'W("dgo").onclick=');
r('for(let n of["mp","cp"])','for(let n of["rb","mp","cp"])');
// 그림 준비(warm)가 덜 끝났는데 화질이 바뀌면 줄 가운데의 표시(0)를 그림으로 여겨 오류가 나던 것
r('let r=t.shift();if(r.program&&','let r=t.shift();if(!r){t.unshift(0);break}if(r.program&&');
m('난전을 벌인다. 삼국시대 생산 전쟁 시뮬레이션.','난전을 벌인다. 이긴 기록과 공훈이 쌓인다. 생산 전쟁 시뮬레이션.');
m('<button id="dgo">','<button id="rgo">전적</button><button id="dgo">');
m('<div id="pk" class="ov" hidden>','<div id="rb" class="ov" hidden><div class="cq"><h3>전적과 공훈</h3><div id="bt0" class="ch"></div><div id="bl"></div><button id="rbx" class="go">돌아가기</button></div></div>\n<div id="pk" class="ov" hidden>');
const css=fs.readFileSync(P+'ui/style.css','utf8').split('\n').filter(l=>/^(#rb |#bl|\.rs\{|#bl \.r|\.rf\{|\.rd\{|#el \.nb)/.test(l)).join('\n');if(!/#el \.nb/.test(css)||!/#bl \.rd/.test(css))throw Error('모양을 못 찾음');
const text=[...new Set(src.replace(/^\s*\/\/.*$/gm,'')+'전적과 공훈 돌아가기 최근 열 판 새 공훈')].join('');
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
m('</head>',`<style>${font}#rb{background:radial-gradient(#0a0504b0,#050202e8);justify-content:center;align-items:center;padding:12px}\n${css}
#rgo{border:0 solid transparent;border-image:var(--bdark) 34 fill/14px;text-shadow:0 1px 2px #000b}#rgo:active{filter:brightness(1.25);transform:translateY(1px)}#hb .w4{grid-template-columns:1.2fr 1.32fr .66fr .66fr;gap:6px}#hb .w4 button{font-size:16px;letter-spacing:-.05em;white-space:nowrap}#hb .w4 #go{font-size:24px}@media(max-width:380px){#hb .w4 button{font-size:15px}#hb .w4 #go{font-size:22px}}</style></head>`);
fs.mkdirSync(B,{recursive:true});fs.writeFileSync(B+'/lib.js',s);fs.writeFileSync(B+'/index.html',h);console.log('됨',(s.length/1024|0)+'KB',(font.length/1024).toFixed(1)+'KB 글꼴');
