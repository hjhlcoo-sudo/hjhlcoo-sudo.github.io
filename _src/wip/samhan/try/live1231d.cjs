// 넷째 고침(2026-12-31): 질서 있는 후퇴와 되받아치기를 페이지 묶음에 넣는다. 규칙은 저장소의 fall.js를 그대로 씀. live1231c까지 넣은 판 위에: node live1231d.cjs <받은> <낼>
const fs=require('fs'),[,,A,B]=process.argv;let s=fs.readFileSync(A+'/lib.js','utf8');
const r=(a,b)=>{const c=s.split(a).length-1;if(c!==1)throw Error(c+'곳: '+a.slice(0,90));s=s.replace(a,()=>b);};const E=t=>t.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
if(/\bFQ\b|\.fv\b|\.rv\b/.test(s))throw Error('이름 겹침');
const F=fs.readFileSync(__dirname+'/../fall.js','utf8').split('\n').filter(l=>!/^\s*(\/\/|import)/.test(l)).join('\n').replace(/^export /gm,'').replace(/\bUNIT\b/g,'K').replace(/\bdist\(/g,'dt(');
// 셈
r('function P2(n){for(let t of n.pl)t.ai||bw(n,t)}',`var FQ=(()=>{${F}\nreturn{FALL,haven,fall,canFall,mine,losing,host,ripe,canHit,counter}})();function P2(n){for(let t of n.pl)t.ai||bw(n,t)}`);
r('function bw(n,t){if(t.dead||n.over)return;','function bw(n,t){if(t.dead||n.over)return;t.rv&&FQ.ripe(n,t)&&n.emit("ripe",{x:t.hq.x,z:t.hq.z,o:t.i});');
r('if(a.some(h=>h.o!==n.neu)&&(s.foe=1),r.length){','if(a.some(h=>h.o!==n.neu)&&(s.foe=1),s.foe&&!s.ask&&e-s.t>1.5&&FQ.losing(n,t,s)&&(s.ask=1,n.emit("losing",{x:s.x,z:s.z,o:t.i})),r.length){');
r('}stop(t){t.forEach(e=>{e.wp=null','}fallB(t){return FQ.fall(this,t)}hitB(t){return FQ.counter(this,t)}stop(t){t.forEach(e=>{e.wd=0,e.wp=null');
r('}hold(t){t.forEach(e=>{e.wp=null','}hold(t){t.forEach(e=>{e.wd=0,e.wp=null');
r('let a=(r%5-2)*2.2,o=((r/5|0)%5-2)*2.2;s.wp=[[s.x,s.z,1]]','let a=(r%5-2)*2.2,o=((r/5|0)%5-2)*2.2;s.wd=0,s.wp=[[s.x,s.z,1]]');
r('if(t.forEach(g=>{g.wp=null,g.pa=0}),s&&s.am!==void 0)','if(t.forEach(g=>{g.wd=0,g.wp=null,g.pa=0}),s&&s.am!==void 0)');
r('(t.run>0?1.4:1)*(t.c?','(t.run>0?1.4:t.wd>this.t?FQ.FALL.v:t.fv>this.t?FQ.FALL.cv:1)*(t.c?');
r('if(t.dr&&(o*=1.15),e.un){','if(t.dr&&(o*=1.15),t.fv>this.t&&(o*=FQ.FALL.ca),e.un){');
r('e.buf>0&&(o*=.5),','e.buf>0&&(o*=.5),e.wd>this.t&&(o*=FQ.FALL.d),');
r('(t.dep?.035:0))))}','(t.dep?.035:0)+(t.wm>this.t?FQ.FALL.h:0))))}');
// 친구와 겨루기: 명령 둘(fl 물러나기, fc 되받아치기). 'f'는 진형이 씀
r(',P0=12,',',P0=13,');
r('else if(s==="h")i.hold.call(n,r(e[1]));','else if(s==="h")i.hold.call(n,r(e[1]));else if(s==="fl")i.fallB.call(n,r(e[1]));else if(s==="fc")i.hitB.call(n,t);');
r('i("skill",o=>!(o.sk>0)','i("fallB",o=>{o=r(o);if(!o.length||!FQ.haven(n,s,o[0]))return 0;a(["fl",Jr(o)]);return FQ.canFall(n,s)?2:1}),i("hitB",()=>FQ.canHit(n,s)?(a(["fc"]),{}):null),i("skill",o=>!(o.sk>0)');
r('"patrol","stop","hold","skill","train"','"patrol","stop","hold","fallB","hitB","skill","train"');
// 화면
{const i=s.indexOf('function n4(n){if(C.pl[it].nob'),j=s.indexOf('function ad(){',i);if(i<0||j<0)throw Error('후퇴 단추');s=s.slice(0,i)+E('function n4(n){if(!n.length)return;let t=C.fallB(n);t&&(Pt(t>1?"방패를 들고 물러나요":"본진으로 물러나요"),ot("horn",.3,.8),t>1&&ot("drum",.35,.9))}function n4b(){let n=FQ.host(C,it),t=C.hitB(it);if(!t){Pt("되받아칠 때를 놓쳤어요");return}He(n),n.forEach(e=>e.joy=C.t+1.6),Pt("되받아쳐라! 잠깐 동안 더 빠르고 세요"),em(.5),ot("drum",.6,.9)}')+s.slice(j);}
r('e==="rout"&&i.o===it&&Pt(',E('e==="losing"&&i.o===it&&(Pt("크게 밀리고 있어요! 눌러서 물러나기","bad"),ot("horn",.4,.7),Ke={x:i.x,z:i.z,t:C.t,f:1},$a=C.t),e==="ripe"&&i.o===it&&(Pt("적을 물리쳤어요! 눌러서 되받아치기"),ot("drum",.5,1.1),ot("horn",.4,1.3),Ke={x:i.x,z:i.z,t:C.t,f:2},$a=C.t),e==="rout"&&i.o===it&&Pt('));
r('.onclick=()=>{Ke&&C.t-Ke.t<9&&ut.look(','.onclick=()=>{if(Ke&&Ke.f){let n=Ke;C.t-n.t<9&&Ze&&!C.over&&(Ke=null,W("ms").className="",n.f<2?n4(FQ.mine(C,it,n)):n4b());return}Ke&&C.t-Ke.t<9&&ut.look(');
// 이미 펼친 모양을 또 펼치라고 해서 나던 경고 없앰
r('g=new Ls(1,d).toNonIndexed()','g=new Ls(1,d)');r('let n=new Ls(1,1).toNonIndexed()','let n=new Ls(1,1)');
fs.mkdirSync(B,{recursive:true});fs.writeFileSync(B+'/lib.js',s);if(A!==B)fs.copyFileSync(A+'/index.html',B+'/index.html');console.log('됨',(s.length/1024|0)+'KB');
