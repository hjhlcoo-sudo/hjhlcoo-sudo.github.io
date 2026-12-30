// 해보기 페이지의 묶음(lib.js, index.html)에 바로 넣은 고침(2026-12-31). node live1231.cjs <받은 폴더> <낼 폴더>
// 소스가 저장소에 들어오면 이 목록을 보고 소스로 옮길 것
const fs=require('fs'),[,,A,B]=process.argv;let s=fs.readFileSync(A+'/lib.js','utf8'),h=fs.readFileSync(A+'/index.html','utf8');
const u=t=>t.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
const r=(a,b,n=1)=>{a=u(a);b=u(b);const c=s.split(a).length-1;if(c!==n)throw Error(c+'곳: '+a.slice(0,90));s=s.split(a).join(b);};
// 1. 단축키: 건물 단추의 글쇠가 B 없이도 바로 들음. 장수(F D J)·부대 고르기(Z X C V N)와 겹치던 글쇠 넷을 바꿈
r('hall:"C",house:"S",camp:"B"','hall:"O",house:"S",camp:"Q"');r('stable:"F",clinic:"H"','stable:"Y",clinic:"H"');r('altar:"D",trade:"G"','altar:"I",trade:"G"');
r('p.dataset.k="S",p.onclick=()=>C.stop(h)','p.dataset.k="L",p.onclick=()=>C.stop(h)');r('v.dataset.k="A",v.onclick=()=>ii("a"),o.insertBefore(v,p),c()','v.dataset.k="P",v.onclick=()=>ii("a"),o.insertBefore(v,p),c()');
r('if(Xu(0),l){s(l);return}Pt("그 글쇠의 건물은 없어요","bad");return}let r=ws.querySelector(\'[data-k="\'+e+\'"]\');','if(!l){let q={B:"Q",C:"O",F:"Y",D:"I"}[e];q&&(l=ws.querySelector(\'[data-b="\'+q+\'"]\'))}if(Xu(0),l){s(l);return}}let r=ws.querySelector(\'[data-k="\'+e+\'"]\')||ws.querySelector(\'[data-b="\'+e+\'"]\');');
r('["짓기(B를 먼저)",[["B C","관아"],["B S","민가"],["B B","훈련장"],["B R","논밭"],["B E","대장간"],["B T","망루"],["B A","무예관"],["B F","마구간"],["B W","공성소"],["그 밖","단추에 적힌 글쇠"]]]','["짓기(부대를 안 골랐을 때)",[["S","민가"],["Q","훈련장"],["R","논밭"],["E","대장간"],["T","망루"],["Y","마구간"],["O","관아"],["그 밖","단추에 적힌 글쇠"],["B","부대를 고른 채 짓기로"]]]');
// 한글 자판이나 글쇠 자리를 안 알려 주는 자판에서도 들음
r('addEventListener("keydown",n=>{let t=n.code,e=t.startsWith("Key")?t[3]:"";','var keyOf=n=>{if(n.code&&n.code!=="Unidentified")return n.code;let k=n.keyCode|0,i="ㅁㅠㅊㅇㄷㄹㅎㅗㅑㅓㅏㅣㅡㅜㅐㅔㅂㄱㄴㅅㅕㅍㅈㅌㅛㅋ".indexOf(n.key||"-");return i>=0?"Key"+String.fromCharCode(65+i):k>64&&k<91?"Key"+String.fromCharCode(k):k>47&&k<58?"Digit"+(k-48):k>111&&k<122?"F"+(k-111):n.key===" "?"Space":n.key||""};addEventListener("keydown",n=>{let t=keyOf(n),e=t.startsWith("Key")?t[3]:"";');
r('addEventListener("keyup",n=>ua[n.code]=0)','addEventListener("keyup",n=>ua[keyOf(n)]=0)');
// 자판 초점이 게임 밖(대화 창)에 있으면 마우스를 게임 위에서 움직이거나 누를 때 되찾고, 못 찾으면 알려 줌
if(/\b(keyOf|fcT|fcs|ntS)\b/.test(fs.readFileSync(A+'/lib.js','utf8')))throw Error('이름 겹침');
r('var la=null;function t4(){','var fcT=0,fcs=n=>{if(n.pointerType!=="mouse"||!Ze||ln)return;let t=performance.now();if(n.type==="pointermove"&&t-fcT<250)return;fcT=t;if(!document.hasFocus())try{window.focus()}catch{}setTimeout(()=>{W("kf").hidden=document.hasFocus()||!Ze||!!ln},60)};["pointermove","pointerdown","pointerup"].forEach(n=>addEventListener(n,fcs,!0));addEventListener("focus",()=>W("kf").hidden=!0);var la=null;function t4(){');
// 2. 덜 뭉치게: 같은 편 사이를 넓히고, 서는 자리도 넓게
r('Zp=3.8,','Zp=5.4,');r('p=(_+Uw)*.92,','p=(_+Uw)*1.24,');r('H=(_+pu[A])*(L>>3===u?.92:.8)','H=(_+pu[A])*(L>>3===u?c?.92:1.24:.8)');r('p=o>90?3.25:3.7,','p=o>90?4.4:4.9,');
// 3. 덜 정신없게: 깃발은 조금만, 우리 편 고리는 옅게 적은 또렷하게
r('this.fgk=x>420?5:x>260?4:x>150?3:x>80?2:1','this.fgk=x>260?9:x>150?7:x>80?5:x>36?4:x>14?2:1');
r('mt.r*1.1,mt.g*1.1,mt.b*1.1,.36)','mt.r*1.1,mt.g*1.1,mt.b*1.1,le?.13:.5)');r('.45,1,.55,this.sel.size>90?.42:.95)','.45,1,.55,this.sel.size>60?.34:this.sel.size>20?.55:.95)');
// 4. 인구: 한도 200(알맞게)이 처음 값, 1000과 끝없이는 고르기. 위쪽에 막대와 군사·백성 수
r('maxp(){return this.o.big?9999:Kg}','maxp(){return this.o.big===2?200:this.o.big?9999:Kg}');
r('big:Mt.big?1:0}','big:[2,0,1][Mt.pc|0]}');r('"인구 한도: "+(Mt.big?"끝없이 (시험)":"1000")','"인구 한도: "+["200 (알맞게)","1000 (아주 많이)","끝없이 (시험)"][Mt.pc|0]');r('Mt.big=Mt.big?0:1,rb()','Mt.pc=((Mt.pc|0)+1)%3,rb()');
r('W("po").textContent=i,','W("po").textContent=i,(()=>{let q=Math.min(C.maxp(n),n.cap),w=0,z=0;for(let v of C.u)v.o===it&&v.hp>0&&(v.k==="worker"?w++:z++);W("pi").textContent="군사 "+z+" · 백성 "+w,W("pb0").style.transform=`scaleX(${Er(n.pop/(q||1),0,1)})`,W("po").parentNode.title="인구 "+n.pop+" / 살 곳 "+q+" (한도 "+C.maxp(n)+")"})(),');

// 5. 군령: 고를 것이 바닥나 빈 창에 갇히던 것 고침(지원군·군자금은 끝없이), 닫기 단추와 Esc, 밀린 군령은 이어서 고르기
r('["gift","gold"].includes(r)?9:2','["gift","gold"].includes(r)?1e9:2');
r('function Rm(){let n=C.pl[it];if(!n.pick)return;Kn=1,W("pk").hidden=!1,W("pt").textContent="군령",W("ps").textContent="셋 가운데 하나를 골라요";','function Rm(){let n=C.pl[it];if(n.pick&&!n.pick.length&&(n.pick=null,C.merit(it,0)),!n.pick){W("pk").hidden||(W("pk").hidden=!0,Kn=0);return}Kn=1,W("pk").hidden=!1,W("pkx").hidden=!1,W("pt").textContent="군령";let pq=0;for(let q=n.ml;pq<99&&n.mp>=C.need1({...n,ml:q});q++)pq++;W("ps").textContent=pq>1?"하나를 골라요. 아직 "+pq+"번 고를 수 있어요":"셋 가운데 하나를 골라요";');
r('Kn=0,W("pk").hidden=!0,Pt(i.n+"!"),Oc="",Mn(1)}})}','Kn=0,W("pk").hidden=!0,Pt(i.n+"!"),Oc="",Mn(1),!Se&&C.pl[it].pick&&Rm()}})}W("pkx").onclick=()=>{Kn=0,W("pk").hidden=!0,ot("tok",.3,.8)};');
r('Kn=1,W("pk").hidden=!1,W("pt").textContent="떠돌이 상인"','Kn=1,W("pk").hidden=!1,W("pkx").hidden=!0,W("pt").textContent="떠돌이 상인"');r('function M4(n,t,e){W("pk").hidden=!1,','function M4(n,t,e){W("pk").hidden=!1,W("pkx").hidden=!0,');
r('if(t==="Escape"&&!W("mu").hidden&&Ze&&W("rs").onclick(),','if(t==="Escape"&&!W("mu").hidden&&Ze&&W("rs").onclick(),t==="Escape"&&!W("pk").hidden&&!W("pkx").hidden&&W("pkx").onclick(),');
// 6. 마지막 결전: 진짜 지형 18분, 다른 전장 14분부터 건물이 약해지고 새 부대가 더디게 나와 판이 끝남
r('this.fjob(),this.t+=t,','this.fjob(),this.t+=t,this.esc=this.ms||this.lf?0:Math.min(12,Math.max(0,(this.t-(this.map.type===4?1080:840))/60)),');
r('t.qt+=e*(s.ai?','t.qt+=e/(a[0]==="#"?1:1+.3*(this.esc||0))*(s.ai?');r('o=i*(1+.12*r.up.atk)*(t.am||1),','o=i*(1+.12*r.up.atk)*(t.am||1)*(e.un?1:1+.3*(this.esc||0)),');
r('i.lim=i.hu&&t.lv<2,','i.lim=i.hu&&t.lv<2&&!(this.esc>0),');r('*O2(this,t)*ex(this,t);','*O2(this,t)*ex(this,t)/(1+.35*(this.esc||0));');r('if(E<i.n0*.3)N()','if(E<i.n0*(this.esc>3?.08:.3))N()');
r('if(e!==Oc){Oc=e;','if(e!==Oc){Oc=e;C.esc>0&&!C.eW&&(C.eW=1,Pt("마지막 결전! 성이 약해지고 새 부대가 더디게 나와요"),ot("horn",.6,.7),ot("drum",.6,.7,.3));W("tm").classList.toggle("es",C.esc>0);');
// 7. 위쪽 할 일 안내를 끄고 켜기
r('W("pq").onclick=()=>{','var ntS=()=>{document.documentElement.classList.toggle("nt",!!Mt.nt),W("ntb").textContent="할 일 안내: "+(Mt.nt?"숨김":"보임")};W("tpx").onclick=()=>{Mt.nt=1,ntS(),Ss(),Pt("할 일 안내를 껐어요. 메뉴에서 다시 켤 수 있어요")},W("ntb").onclick=()=>{Mt.nt=Mt.nt?0:1,ntS(),Ss()},ntS();W("pq").onclick=()=>{');
const m=(a,b)=>{const c=h.split(a).length-1;if(c!==1)throw Error('index '+c+'곳: '+a.slice(0,80));h=h.replace(a,()=>b);};
m('<span id="po"></span></div>','<span id="po"></span><em id="pi"></em><i id="pbw"><s id="pb0"></s></i></div><div id="kf" hidden>화면을 한 번 누르면 단축키가 들어요</div>');
m('</head>',`<style>#tb div:has(>#po){position:relative}#pbw{position:absolute;left:32px;right:9px;bottom:5px;height:3px;border-radius:2px;background:#0009;overflow:hidden}#pb0{display:block;height:100%;background:#8fd36a;transform-origin:0 50%}#tb .full #pb0{background:#ff7a52}#pi{display:none;font-style:normal;font-size:13px;opacity:.85;margin-left:8px;white-space:nowrap}@media(min-width:760px){#pi{display:inline}}#tb #kf{position:fixed;left:50%;top:calc(58px + var(--t));transform:translateX(-50%);height:auto;border:1px solid #d9a35a;border-image:none;border-radius:6px;padding:8px 14px;background:#24110cee;color:#ffe2a0;font-size:15px;white-space:nowrap;z-index:9;pointer-events:none}#tb #kf[hidden]{display:none}</style></head>`);
m('<button id="tp"></button>','<div id="tpw"><button id="tp"></button><button id="tpx" aria-label="할 일 안내 끄기">×</button></div>');
m('<div id="pc"></div></div></div>','<div id="pc"></div><button id="pkx" hidden>나중에 고르기</button></div></div>');
m('<button id="sp">1배속</button>','<button id="ntb">할 일 안내: 보임</button><button id="sp">1배속</button>');
m('</head>',`<style>#tpw{position:fixed;left:50%;transform:translateX(-50%);top:calc(54px + var(--t));display:flex;align-items:center;max-width:96vw}#tpw #tp{position:relative;left:0;top:0;transform:none;max-width:86vw}#tpx{width:40px;height:40px;margin-left:-6px;border:0;background:none;color:#ffe2a0;font:26px/1 system-ui,sans-serif;text-shadow:0 1px 4px #000,0 0 3px #000}#tp[data-n=m]+#tpx,.nt #tpx,.nt #tp:not(.ho):not([data-n=m]),.sp #tpx{display:none}#pk .bxx{grid-template-columns:1fr}#pkx[hidden]{display:none}#pk{overflow:auto}#tm.es{color:#ff9c7c}#tb #kf{top:calc(104px + var(--t))}</style></head>`);
s=s.replace(/([,; ]P0=)(\d+)/,(_,a,b)=>a+(+b+1));
fs.mkdirSync(B,{recursive:true});fs.writeFileSync(B+'/lib.js',s);fs.writeFileSync(B+'/index.html',h);console.log('됨');
