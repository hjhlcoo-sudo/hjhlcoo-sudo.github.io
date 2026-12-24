/* 가로 화면 모드: 전장을 화면 전체로 키우고 버튼을 전장 위에 올려요.
   - 폰을 세로로 들고 있거나 앱이 화면 회전을 막아도 게임을 통째로 90도 돌려서 항상 가로로 보여줘요.
   - 가로 화면은 높이 약 390 기준으로 그린 뒤 기기 크기에 맞게 한 번에 늘려요 (LAND.k).
   - 이 파일이 없거나 실패하면 게임은 원래 세로 화면으로 돌아가요. */
(()=>{
const R=document.documentElement,$=i=>document.getElementById(i),q=s=>document.querySelector(s);
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
let pref=get('wgdView')||'land',H=null,mounted=false,W=0,q0=1,ema=16,slow=0,was=0,lock=false,lastT=0,place=0;
const touch=()=>matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0&&!matchMedia('(pointer:fine)').matches;
const ICON='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9.5" width="18" height="10" rx="2"/><path d="M8 5.5h6.5a3 3 0 0 1 3 3M10.5 3L8 5.5 10.5 8"/></svg>';

const L=window.LAND={on:false,rot:false,k:1,w:844,h:390,cp:[132,32],hp:[300,8],gp:[310,264],
 /* 화면 좌표 → 돌리고 늘린 게임 안 좌표 */
 pt(ev){const x=ev.clientX,y=ev.clientY;return!L.on?{x,y}:L.rot?{x:y/L.k,y:(W-x)/L.k}:{x:x/L.k,y:y/L.k}},
 rect(el){const r=el.getBoundingClientRect(),k=L.k;if(!L.on)return r;return L.rot?{left:r.top/k,top:(W-r.right)/k,width:r.height/k,height:r.width/k}:{left:r.left/k,top:r.top/k,width:r.width/k,height:r.height/k}},
 /* 전장이 4배 넓어져서 그리는 점의 수에 상한을 둬요 */
 dpr(w){return Math.min((window.devicePixelRatio||1)*L.k,1600*q0/Math.max(1,w))},
 fx(el){return L.on&&el&&el.id==='up'&&!(R.classList.contains('dopen')&&$('p-weapon').classList.contains('on'))?$('qUp'):el},
 /* 느린 폰이면 해상도를 조금씩 낮춰요 */
 tick(now){const d=now-lastT;lastT=now;if(!L.on||d<=0||d>200)return;ema+=(d-ema)*.05;if(!lock){slow=ema>25?slow+1:0;if(slow>90){slow=0;
   /* 낮춰도 빨라지지 않으면(절전 모드 등) 원래 해상도로 되돌리고 그만둬요 */
   if(was&&ema>was*.93){q0=Math.min(1,q0/.8);lock=true}else if(q0>.6){was=ema;q0*=.8}else lock=true;H.resize()}}
  if(now-place>1500){place=now;spots()}},
 sized(top){L.top=top;spots()},
 ui(o){if(!L.on)return;const s=$('hp').parentNode;s.style.setProperty('--hpp',Math.max(0,Math.min(1,o.hp)));s.classList.toggle('low',o.hp<.3);
  const u=$('qUp'),t=o.up?`${o.up.c} · ${o.up.p}`:'최종 무기';if(u.dataset.t!==t){u.dataset.t=t;$('qUpT').textContent=t}u.disabled=!(o.up&&o.up.ok);
  if(o.img&&$('qUpI').src!==o.img)$('qUpI').src=o.img;
  q('.lcl').style.setProperty('--hc',$('duoBar').style.getPropertyValue('--hc'))},
 inset(){insets();spots()},
 toggle(){pref=L.on?'port':'land';put('wgdView',pref);apply()},
 back(){if(L.on&&R.classList.contains('dopen')){drawer(false);return true}return false},
 mount(h){H=h;build();mounted=true;apply()}};

function calc(){W=innerWidth;const V=innerHeight,wide=W>V;
 L.on=(pref!=='port'||(wide&&V<560))&&(wide||touch());L.rot=L.on&&!wide;
 const vw=L.rot?V:W,vh=L.rot?W:V,a=vw/Math.max(1,vh);
 let d=Math.max(390,693/a);if(vh/d<.85)d=Math.max(330,693/a,vh/.85);
 L.k=vh/d;L.h=d;L.w=vw/L.k;
 R.classList.toggle('land',L.on);R.classList.toggle('rot',L.rot);
 R.style.setProperty('--lw',L.w+'px');R.style.setProperty('--lh',L.h+'px');
 R.style.setProperty('--ltf',L.rot?`translateX(${W}px) rotate(90deg) scale(${L.k})`:`scale(${L.k})`);insets()}
/* 노치: 돌린 화면에서는 위쪽 노치가 왼쪽으로 와요 */
function insets(){const p=document.createElement('div');p.style.cssText='position:fixed;visibility:hidden;padding:max(var(--sat,0px),env(safe-area-inset-top,0px)) max(var(--sar,0px),env(safe-area-inset-right,0px)) max(var(--sab,0px),env(safe-area-inset-bottom,0px)) max(var(--sal,0px),env(safe-area-inset-left,0px))';R.append(p);
 const c=getComputedStyle(p),f=k=>(parseFloat(c['padding'+k])||0)/L.k,t=f('Top'),r=f('Right'),b=f('Bottom'),l=f('Left');p.remove();
 const v=L.rot?{L:t,T:r,R:b,B:l}:{L:l,T:t,R:r,B:b};for(const k in v)R.style.setProperty('--i'+k,v[k].toFixed(1)+'px')}
function apply(){calc();if(!mounted)return;L.on?arrange():restore();H.resize();H.ui();if(L.on)tip()}
/* 전장 안에 그리는 콤보·위험도·동전 위치를 버튼과 겹치지 않게 */
function spots(){if(!L.on||!mounted)return;const u=L.w/500,t=L.top||0,b=q('.lleft'),r=L.rect(b),g=L.rect($('gold')),x=r.left+r.width;
 L.cp=[(x+14)/u+78,(r.top+44)/u-t];L.hp=[r.left/u,(r.top+r.height+7)/u-t];L.gp=[(g.left+8)/u,(g.top+8)/u-t]}

/* ---- 화면 조립: 원래 있던 버튼을 옮기고, 세로로 돌아가면 제자리에 돌려놔요 ---- */
const moved=[];
const mv=(el,to)=>{if(!el)return;if(!el._ph){el._ph=document.createComment('');el.before(el._ph);moved.push(el)}to.append(el)};
function build(){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);
 q('.wrap').insertAdjacentHTML('beforeend',`<div class="lhud" id="lhud"><div class="ltop"></div><div class="lright"><button id="viewBtn" aria-label="세로 화면으로 바꾸기">${ICON}</button></div><div class="lleft"><div class="lduo"></div></div><div class="lcl"></div><div class="ldock"></div>
 <button id="qUp"><img id="qUpI" alt=""><span><b>강화하기</b><small id="qUpT"></small></span></button>
 <div class="ldraw" id="ldraw"><div class="ldh"><button id="ldX" aria-label="메뉴 닫기">✕</button></div><div class="ldb" id="ldb"></div></div><div class="lrail"></div><div class="ltip" id="ltip" role="status"></div></div>`);
 $('viewBtn').addEventListener('click',L.toggle);$('ldX').addEventListener('click',()=>drawer(false));$('qUp').addEventListener('click',()=>$('up').click());
 const a=document.createElement('a');a.id='viewLn';a.textContent='가로 화면으로';a.addEventListener('click',L.toggle);$('reset').before(a);
 for(const b of $('tabs').querySelectorAll('button'))b.addEventListener('click',()=>{if(!L.on)return;const same=R.classList.contains('dopen')&&b===cur;cur=b;drawer(!same);if(!same)$('ldb').scrollTop=0});
 addEventListener('resize',()=>{if(innerWidth!==W||Math.abs(innerHeight-(L.rot?L.w*L.k:L.h*L.k))>1||!L.on)apply()})}
let cur=null;
function drawer(v){R.classList.toggle('dopen',v);spots()}
function arrange(){const h=$('lhud'),c=k=>h.querySelector(k),rk=c('.lright'),vb=$('viewBtn');
 mv($('pauseBtn'),c('.ltop'));mv(q('.stats'),c('.ltop'));mv(q('.qbar'),rk);rk.append(vb);
 mv(q('.herorow'),c('.lleft'));c('.lleft').append(c('.lduo'));mv($('duoBar'),c('.lduo'));mv($('lkBar'),c('.lduo'));if($('siege'))mv($('siege'),c('.lleft'));
 mv($('ultBtn'),c('.lcl'));mv($('duoSwap'),c('.lcl'));
 mv($('autoTog'),c('.ldock'));mv($('skills'),c('.ldock'));mv($('tabs'),c('.lrail'));
 const dh=c('.ldh');mv($('buyMode'),dh);dh.append($('ldX'));
 for(const p of document.querySelectorAll('.panel'))mv(p,$('ldb'));mv($('perks'),$('ldb'));mv(q('.foot'),$('ldb'));mv($('log'),h)}
function restore(){R.classList.remove('dopen');for(const el of moved.splice(0).reverse()){el._ph.replaceWith(el);el._ph=null}window.scrollTo(0,0)}
let tipped=false;
function tip(){if(tipped||get('wgdTip'))return;tipped=true;const el=$('ltip');el.innerHTML=(L.rot?'📱 폰을 <b>옆으로 눕혀</b> 주세요':'<b>가로 화면</b>으로 바뀌었어요')+`<br>세로가 편하면 오른쪽 위 ${ICON} 버튼을 눌러요`;el.classList.add('on');
 setTimeout(()=>{el.classList.remove('on');put('wgdTip','1')},7000)}

const CSS=`
#lhud,#viewLn{display:none}
html:not(.land) #viewLn{display:inline;margin-left:auto}
html.land{overflow:hidden;height:100%;background:#09060f}
html.land body{position:fixed;left:0;top:0;width:var(--lw);height:var(--lh);min-height:0;padding:0;overflow:hidden;transform-origin:0 0;transform:var(--ltf);overscroll-behavior:none}
html.land .wrap{display:block;position:absolute;inset:0;max-width:none;margin:0;padding:0}
html.land .topbar{display:none}
html.land .stage{position:absolute;inset:0;margin:0;padding:0;display:block;border:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;z-index:0}
html.land .field{position:absolute;inset:0;width:100%;height:100%;margin:0;aspect-ratio:auto;border-radius:0;box-shadow:none}
html.land .field::after{border-radius:0;box-shadow:inset 0 46px 40px -26px rgba(8,4,16,.6),inset 0 -40px 36px -24px rgba(8,4,16,.55)}
html.land .field .eras{left:0;right:0;top:0;bottom:auto;gap:2px}
html.land .field .eras div{height:3px;border-radius:0;box-shadow:none}
html.land #lhud{display:block;position:absolute;inset:0;z-index:5;pointer-events:none;--rail:calc(54px + var(--iR));--dw:min(400px,calc(var(--lw)*.52));--hud:rgba(16,10,27,.66)}
html.land #lhud button,html.land #lhud a,html.land .lrail,html.land .ldraw,html.land .skills{pointer-events:auto}
/* 위쪽 상태 줄 */
.ltop{position:absolute;left:calc(var(--iL) + 8px);top:calc(var(--iT) + 8px);display:flex;gap:6px;align-items:center}
html.land .pz{position:relative;left:auto;top:auto;flex:none;width:34px;height:34px;background:var(--hud);border-color:var(--hair)}
html.land .pz svg{width:16px;height:16px}
html.land .stats{display:flex;gap:0;height:34px;border-radius:11px;background:var(--hud);border:1px solid var(--hair);overflow:hidden}
html.land .stats .stat{position:relative;flex:none;display:grid;grid-template-columns:16px auto;column-gap:5px;align-content:center;padding:0 9px;border:0;border-left:1px solid var(--hair2);border-radius:0;background:none;box-shadow:none}
html.land .stats .stat:first-child{border-left:0}
html.land .stats .stat::before{width:16px;height:16px}
html.land .stats .stat b{font-size:15px;line-height:1.05;letter-spacing:0}
html.land .stats .stat span{font-size:9.5px;line-height:1.25;color:#cfc3dc;opacity:1}
html.land .stats .heart{min-width:104px}
html.land .stats .heart::after{content:'';position:absolute;left:0;bottom:0;height:3px;width:calc(var(--hpp,1)*100%);background:linear-gradient(90deg,#c41c42,#ff6a86);transition:width .25s}
html.land .stats .low{background:rgba(190,20,50,.5)}
/* 오른쪽 위 버튼 */
.lright{position:absolute;right:calc(var(--rail) + 8px);top:calc(var(--iT) + 8px);display:flex;gap:6px}
html.land .qbar{display:flex;gap:6px}
html.land .qbar button,html.land #viewBtn{width:auto;height:34px;min-height:34px;padding:0 10px;border-radius:11px;font-size:12px;font-weight:700;color:var(--ink);background:var(--hud);border:1px solid var(--hair);box-shadow:none;white-space:nowrap}
html.land .qbar button.on{background:linear-gradient(180deg,#ffe08a,#eaa22e);color:#2a1500}
html.land .qbar button.can{color:var(--jade);border-color:var(--jade)}
html.land #qSnd,html.land #viewBtn{width:34px!important;padding:0!important;display:grid;place-items:center}
/* 영웅 정보 */
.lleft{position:absolute;left:calc(var(--iL) + 8px);top:calc(var(--iT) + 48px);width:min(336px,calc(var(--lw) - var(--iL) - 200px));display:flex;flex-direction:column;gap:5px}
html.land.dopen .lleft{width:min(336px,calc(var(--lw) - var(--iL) - var(--dw) - var(--rail) - 16px))}
html.land .herorow{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:5px}
html.land .hbar{min-height:32px;height:32px;padding:0 9px;gap:7px;border-radius:11px;background:linear-gradient(90deg,color-mix(in srgb,var(--hc,#fff) 24%,rgba(16,10,27,.7)),var(--hud))}
html.land .hbar .hnm{font-size:12px;line-height:1.15}html.land .hbar .hic{font-size:16px}html.land .hbar .hxp{height:4px}html.land .hbar .hnx{font-size:10.5px}
html.land .hsk{gap:3px}html.land .hs{width:31px;height:31px}
.lduo{display:flex;gap:5px}
html.land .duob{flex:0 1 58%;display:grid;grid-template-columns:minmax(0,1fr) 58px;gap:5px}
html.land .duob.empty{flex:1;grid-template-columns:1fr}
html.land .duob button{min-height:32px;height:32px;padding:0 8px;border-radius:11px;font-size:11.5px;line-height:1.15;background:var(--hud)}
html.land .duob small{font-size:9.5px;color:#cfc3dc}html.land .duob #duoAim{width:auto;padding:0 4px}
html.land .duob.lock #duoWho{background:linear-gradient(90deg,rgba(240,195,90,.3) calc(var(--lp,0)*100%),var(--hud) 0)}
html.land #duoWho i{font-size:17px}
html.land #lkBar{flex:1;min-width:0;height:32px;min-height:32px;margin:0;padding:0 9px;border-radius:11px;font-size:11px;background:linear-gradient(90deg,color-mix(in srgb,var(--lc) 40%,transparent) calc(var(--jp,0)*100%),transparent 0),var(--hud)}
html.land #lkBar b{font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}html.land #lkBar i,html.land #lkBar em{display:none}html.land #lkBar span{font-size:9.5px;line-height:1.2;color:#cfc3dc}
html.land #siege{min-height:28px;height:28px;padding:0 9px;font-size:11px;background:color-mix(in srgb,var(--sc,#cbbfae) 18%,rgba(16,10,27,.7))}
html.land.dopen .hbar:not(.jready) .hnx{display:none}
/* 필살기 · 교대 */
.lcl{position:absolute;right:calc(var(--rail) + 10px);top:calc(var(--iT) + 54px);display:flex;flex-direction:column;gap:9px;align-items:center;transition:right .18s}
html.land .ult{position:relative;right:auto;top:auto;width:66px;height:66px;font-size:11px}html.land .ult .ui2{font-size:25px}html.land .ult b{font-size:11px}
html.land #duoSwap{flex:none;width:56px;height:56px;min-height:0;padding:0;border-radius:50%;font-size:11.5px;line-height:1.15;color:#fff;border:1.5px solid color-mix(in srgb,var(--hc,#fff) 60%,transparent);background:conic-gradient(rgba(5,3,12,.72) calc(var(--p,0)*1turn),transparent 0),color-mix(in srgb,var(--hc,#888) 42%,#1d1529);box-shadow:0 3px 10px rgba(0,0,0,.5)}
html.land #duoSwap small{font-size:10px;font-weight:400;color:#e6dcf0}html.land #duoSwap b{display:block;max-width:50px;margin:auto;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html.land #lhud:has(#duoBar.empty) #duoSwap{display:none}
/* 알림 한 줄 */
html.land #log{position:absolute;left:calc(var(--iL) + 354px);right:calc(var(--rail) + 86px);top:calc(var(--iT) + 50px);margin:0;min-height:0;font-size:12px;line-height:1.4;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.8);opacity:1}
html.land.dopen #log{display:none}
/* 아래 스킬 줄 */
.ldock{position:absolute;left:calc(var(--iL) + 8px);right:calc(var(--rail) + 174px);bottom:calc(var(--iB) + 6px);display:flex;gap:5px;align-items:center;height:46px}
html.land.dopen .ldock{right:calc(var(--dw) + var(--rail) + 8px)}
html.land .skills{flex:1;gap:5px;padding:0;align-items:center;height:46px}
html.land .skills .sk{width:43px;height:43px;padding:3px 0 0;border-radius:12px;box-shadow:inset 0 0 0 2px rgba(0,0,0,.25),inset 0 2px 0 rgba(255,255,255,.3)}
html.land .skills .sk svg{width:20px;height:20px}html.land .skills .sk span{font-size:8.5px;line-height:1.2;margin-top:0}html.land .skills .sk small{font-size:8px}
html.land .skills:not(:has(.sk:not(.lock)))::before{font-size:11px;color:#fff;padding:6px 10px;border-radius:10px;background:var(--hud);white-space:nowrap}
html.land #autoTog:not([hidden]){flex:none;align-self:center;width:46px!important;height:43px;min-height:0!important;padding:0 3px!important;border-radius:12px!important;font-size:9.5px!important;line-height:1.25;background:var(--hud)!important;border-color:var(--hair)!important}
/* 강화 버튼: 메뉴를 안 열어도 바로 */
#qUp{position:absolute;right:calc(var(--rail) + 8px);bottom:calc(var(--iB) + 9px);width:158px;height:46px;min-height:0;padding:0 8px 0 4px;display:grid;grid-template-columns:42px minmax(0,1fr);align-items:center;text-align:left;border-radius:14px;color:#2a0e00;background:linear-gradient(180deg,#ffe0a0,#ffae4a 38%,#f0701f);box-shadow:0 3px 0 #7a2a08,inset 0 1px 0 #fff4d0,0 8px 20px -6px rgba(255,120,40,.7)}
#qUp img{display:block;width:42px;height:38px;filter:drop-shadow(0 2px 2px rgba(60,20,0,.5))}
#qUp b{display:block;font:400 18px/1.05 "Black Han Sans",sans-serif}#qUp small{font-size:11px;line-height:1.2;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#qUp:disabled{opacity:1;color:#e9dcc4;background:linear-gradient(180deg,#54465f,#2c2238);box-shadow:0 3px 0 #15101d,inset 0 1px 0 rgba(255,255,255,.18)}
html.land.dopen #qUp{display:none}
/* 오른쪽 메뉴 */
.lrail{position:absolute;right:0;top:0;bottom:0;width:var(--rail);padding:4px var(--iR) 4px 0;background:linear-gradient(90deg,rgba(16,10,27,.72),rgba(12,7,20,.92));border-left:1px solid var(--hair)}
html.land .tabs{display:flex;flex-direction:column;height:100%;border:0}
html.land .tabs button{flex:1;min-height:0;padding:0;gap:2px;font-size:10.5px;color:#cfc3dc}
html.land .tabs button::before{width:20px;height:20px}
html.land .tabs button .dot{top:4px;right:9px}
html.land:not(.dopen) .tabs button[aria-selected=true]{color:#cfc3dc;box-shadow:none;text-shadow:none}html.land:not(.dopen) .tabs button[aria-selected=true]::before{filter:none}
html.land.dopen .tabs button[aria-selected=true]{box-shadow:inset 2px 0 0 var(--gold);background:rgba(240,195,90,.12)}
/* 메뉴 창 */
.ldraw{position:absolute;right:var(--rail);top:0;bottom:0;width:var(--dw);display:flex;flex-direction:column;background:linear-gradient(180deg,rgba(38,28,54,.97),rgba(20,14,30,.97));border-left:1px solid var(--hair);box-shadow:-14px 0 34px rgba(0,0,0,.45);transform:translateX(calc(100% + 80px));visibility:hidden;transition:transform .18s ease-out,visibility 0s .18s}
html.land.dopen .ldraw{transform:none;visibility:visible;transition:transform .18s ease-out}
.ldh{flex:none;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:calc(var(--iT) + 7px) 8px 6px 10px}
html.land #buyMode{align-self:center}
html.land #ldX{width:36px;height:34px;min-height:0;padding:0;border-radius:10px;font-size:15px;color:var(--ink);background:rgba(255,255,255,.08);box-shadow:none}
.ldb{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:0 0 calc(var(--iB) + 10px)}
html.land .ldb .panel{border:0;border-radius:0;background:none;box-shadow:none}
html.land #p-weapon{padding-top:4px}html.land #p-weapon .card{grid-template-columns:96px minmax(0,1fr)}html.land #p-weapon .card svg{width:96px;height:82px}
html.land #up{margin-top:9px;min-height:56px;font-size:22px}
html.land #up small{font-size:11.5px}
html.land #perks{padding:8px 14px 4px;white-space:normal}html.land .foot{padding:6px 14px 0}
html.land.dopen .lcl{right:calc(var(--dw) + var(--rail) + 8px);top:calc(var(--iT) + 126px)}
/* 안내 */
.ltip{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:60;padding:14px 20px;border-radius:16px;background:rgba(16,10,27,.94);border:1px solid var(--gold);color:var(--ink);font-size:14px;line-height:1.7;text-align:center;white-space:nowrap;opacity:0;visibility:hidden;transition:opacity .3s}
.ltip.on{opacity:1;visibility:visible}.ltip svg{vertical-align:-3px}.ltip b{color:var(--gold)}
/* 팝업 창 */
html.land .modal{padding:8px calc(var(--iR) + 12px) 8px calc(var(--iL) + 12px)}
html.land .mbox{max-height:calc(var(--lh) - 16px);max-width:480px;padding:12px 16px;gap:8px}
html.land .mbox.wide{max-width:1000px}
html.land .mbox h2{font-size:22px}
html.land .mbox:has(>.pk),html.land .mbox:has(>.mis){display:grid;max-width:760px;grid-template-columns:repeat(3,minmax(0,1fr))}
html.land .mbox:has(>.pk)>*,html.land .mbox:has(>.mis)>*{grid-column:1/-1}
html.land .mbox>.pk,html.land .mbox>.mis{grid-column:auto!important}
html.land .mbox>.rar{justify-self:center}
html.land .mbox>.pk{grid-template-columns:1fr;justify-items:center;text-align:center;align-content:center;gap:6px;min-height:132px}
html.land .mbox>.mis{grid-template-columns:1fr;text-align:center}
html.land .mbox button:not(.pk):not(.chc):not(.jopt):not(.mis button){min-height:46px;font-size:16px}
html.land .mbox>#jobX{position:sticky;bottom:0;z-index:2;flex:none;background:#3a2c50!important;box-shadow:0 0 0 1px var(--hair),0 0 14px 10px #17111f!important}
html.land .chgrid{grid-template-columns:repeat(4,minmax(0,1fr))}html.land .chc:last-child{grid-column:auto}
html.land #fxl{z-index:90}
html.land #ending .ebt{flex-direction:row;width:440px;bottom:calc(var(--iB) + 14px)}html.land #ending .ebt button{min-height:46px;font-size:15px}
html.land #ending .esk{top:calc(var(--iT) + 12px);right:calc(var(--iR) + 12px)}
@media(prefers-reduced-motion:reduce){.ldraw,.lcl,.ltip{transition:none!important}}
`;
calc();
})();
