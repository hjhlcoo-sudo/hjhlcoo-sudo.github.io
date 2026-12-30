// 다섯째 고침(2026-12-31): 고구려(매복 유인)·신라(에워싸기)·당(투석 진지)의 꾀를 페이지 묶음에 넣는다. 규칙은 저장소의 ways2.js를 그대로 씀. live1231d까지 넣은 판 위에: node live1231e.cjs <받은> <낼>
const fs=require('fs'),[,,A,B]=process.argv;let s=fs.readFileSync(A+'/lib.js','utf8');
const r=(a,b)=>{const c=s.split(a).length-1;if(c!==1)throw Error(c+'곳: '+a.slice(0,90));s=s.replace(a,()=>b);};const E=t=>t.replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).toUpperCase().padStart(4,'0'));
if(/\bWQ2\b|\.ws=|"amb2"/.test(s))throw Error('이름 겹침');
// V(칸 수)와 Ht(땅 절반)는 전장마다 바뀌니 살아 있는 이름을 그대로 쓰고, 나머지는 안에서 이름만 이어 준다. 매복은 페이지의 "ambush"(숨은 부대가 덮침)와 겹쳐 "amb2"
const F=fs.readFileSync(__dirname+'/../ways2.js','utf8').split('\n').filter(l=>!/^\s*(\/\/|import)/.test(l)).join('\n').replace(/^export /gm,'').replace(/\bDM\./g,'rt.').replace(/\bisH\(/g,'ee(').replace(/\bcell\(/g,'et(').replace(/\bdist\(/g,'dt(').replace(/\bguard\(/g,'qn(').replace(/\bHF\b/g,'Ht').replace(/\bN\b/g,'V').replace(/'ambush'/g,"'amb2'").replace('if(g.ms||!p.lv||','if(g.ms||g.lf||g.esc>0||!p.lv||').replace('p.lv>0&&!g.ms&&','p.lv>0&&!g.ms&&!g.lf&&');
r('var FQ=(()=>{',`var WQ2=(()=>{const UNIT=K;${F}\nreturn{early,stage,ways2,first}})();var FQ=(()=>{`);
r('b>(t.f===1&&t.lv&&!this.ms?4:7)*s.th','b>(t.f===1&&t.lv&&!this.ms?4:WQ2.early(this,t)?4.6:7)*s.th');
r('this.train(k,m&&x.length>1&&this.R()<.6?x[1]:x[0])','this.train(k,m&&x.length>1&&this.R()<.6&&!EZ?x[1]:x[0])');
r('R=t.f===1&&t.lv&&!this.ms;if(R&&g(),','R=t.f===1&&t.lv&&!this.ms,EZ=WQ2.early(this,t)&&!a.some(k=>k.k==="treb");if((R||EZ)&&g(),');
r('g(),!w&&t.pop<_&&','g(),!w&&!(EZ&&h("works").some(k=>!k.q.length))&&t.pop<_&&'); // 첫 투석기 값을 모을 때까지 다른 부대는 잠깐 안 뽑음
r('U2(this,t,l,A)),h("camp")','U2(this,t,l,A),WQ2.ways2(this,t,l)),h("camp")');
r('N=l.filter(F=>!ee(F.k)||i.wave>1).filter(F=>F.k==="fcart"||','N=WQ2.first(this,t,l.filter(F=>!ee(F.k)||i.wave>1)).filter(F=>F.k==="fcart"||F.k==="treb"&&WQ2.early(this,t)||');
r('L2(this,t,N.filter(B=>!B.rd),x,A),this.emit("march"','L2(this,t,N.filter(B=>!B.rd),x,A),WQ2.stage(this,t,N.filter(B=>!B.rd),x,A),this.emit("march"');
r('if(!(i.ld&&B.ld===i.wid||','if(!(i.st&&B.ws===i.wid||i.ld&&B.ld===i.wid||');
r(',P0=13,',',P0=14,');
// 알림
r('e==="cart"&&s===it&&Ms("ct",15e3)&&',E('(e==="wing"||e==="siege"||e==="amb2")&&s===it&&(Pt(yt[i.f].n+{wing:" 부대가 양옆으로 돌아와요! 눌러서 보기",siege:" 투석기가 다가와요! 눌러서 보기",amb2:" 매복이 일어났어요! 물러나요"}[e],"bad"),ot("horn",.5,e==="amb2"?1.2:.8),ot("drum",.5,.9,.25),Ke={x:i.x,z:i.z,t:C.t},$a=C.t,ut.mark(i.x,i.z,[1,.45,.3])),e==="lure"&&s===it&&Pt("궁기병이 달아나요. 쫓아가면 매복이 있을지 몰라요"),e==="cart"&&s===it&&Ms("ct",15e3)&&'));
fs.mkdirSync(B,{recursive:true});fs.writeFileSync(B+'/lib.js',s);if(A!==B)fs.copyFileSync(A+'/index.html',B+'/index.html');console.log('됨',(s.length/1024|0)+'KB');
