// 배경 음악은 악보(bgm/score.mjs)를 악기 소리로 구운 것, 효과음은 구운 북·나팔과 무료(CC0) 소리, 나머지는 코드로 만든 소리. 못 불러오면 코드로 만든 소리와 가락이 대신한다
let C=null,M,mute=0,buf={},loop=null,mode='',tm=0;try{mute=localStorage.getItem('samhan_mute')==='1'?1:0;}catch(e){}
const R=Math.random;function mkb(s,f){const n=C.sampleRate*s|0,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);f(d,n,C.sampleRate);return b;}
export function wake(){if(C){if(C.state==='suspended'&&!document.hidden)C.resume();return;}try{C=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}M=C.createGain();M.gain.value=mute?0:.8;const k=C.createDynamicsCompressor();M.connect(k);k.connect(C.destination);
buf.drum=mkb(1.1,(d,n,r)=>{let p=0,y=0;for(let i=0;i<n;i++){const t=i/r;p+=6.283*(52+70*Math.exp(-t*26))/r;y+=.2*((R()*2-1)-y);d[i]=(Math.sin(p)*Math.exp(-t*4.6)+y*.9*Math.exp(-t*34))*.9;}});
buf.tok=mkb(.2,(d,n,r)=>{let p=0;for(let i=0;i<n;i++){const t=i/r;p+=6.283*(300-500*t)/r;d[i]=(Math.sin(p)*.6+(R()*2-1)*.25)*Math.exp(-t*38);}});
buf.clash=mkb(.5,(d,n,r)=>{const F=[1870,2710,3390,4480,5230].map(f=>f*(.96+R()*.08));for(let i=0;i<n;i++){const t=i/r;let v=0;F.forEach((f,k)=>v+=Math.sin(6.283*f*t+k)*Math.exp(-t*(11+k*5)));d[i]=(v*.12+(R()*2-1)*.3*Math.exp(-t*70));}});
buf.arrow=mkb(.6,(d,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/r,x=R()*2-1;a+=(.35-.4*t)*(x-a);b+=.06*(a-b);d[i]=(a-b)*Math.min(1,t*14)*Math.exp(-t*6.5)*1.3;}});
buf.roar=mkb(3,(d,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/r;a+=.12*((R()*2-1)-a);b+=.012*(a-b);d[i]=(a-b)*2.6*(.7+.3*Math.sin(t*9+Math.sin(t*3)*2))*Math.min(1,t*3)*Math.min(1,(3-t)*1.2);}});
buf.horn=mkb(1.9,(d,n,r)=>{let p=0;for(let i=0;i<n;i++){const t=i/r,f=196*(t<.12?.75+t*2.1:1)*(1+.006*Math.sin(t*34));p+=f/r;const w=p%1;d[i]=((w*2-1)*.4+Math.sin(p*6.283)*.5+Math.sin(p*12.566)*.25)*Math.min(1,t*9)*Math.min(1,(1.9-t)*2.4)*.55;}});
// 함성 '와': 여러 목소리를 겹치고 입 모양 울림 둘을 지나게 한다
buf.cheer=mkb(1.7,(d,n,r)=>{const V=Array.from({length:9},()=>({f:150+R()*190,p:R(),v:4+R()*3,d:R()*.12}));let a1=0,a2=0,b1=0,b2=0;const w=f=>2*Math.cos(6.283*f/r)*.985,q=.985*.985,A=w(760),B=w(1180);for(let i=0;i<n;i++){const t=i/r;let s=0;for(const v of V){if(t<v.d)continue;v.p+=v.f*(1+.16*Math.min(1,(t-v.d)*5)-.1*t+.012*Math.sin(t*v.v*6.283))/r;s+=(v.p%1)*2-1;}s=s/9+(R()*2-1)*.22;const x=s+A*a1-q*a2,y=s+B*b1-q*b2;a2=a1;a1=x;b2=b1;b1=y;d[i]=(x*.05+y*.034)*Math.min(1,t*9)*Math.min(1,(1.7-t)*1.5);}});
buf.crash=mkb(1.6,(d,n,r)=>{let a=0;for(let i=0;i<n;i++){const t=i/r;a+=.09*((R()*2-1)-a);d[i]=a*4*Math.exp(-t*3)*(R()<.02?1.8:1);}});
buf.fire=mkb(2.4,(d,n,r)=>{let a=0;for(let i=0;i<n;i++){const t=i/r;a+=.05*((R()*2-1)-a);d[i]=(a*2.6+(R()<.0016?(R()-.5)*1.6:0))*Math.min(1,t*4)*Math.min(1,(2.4-t)*1.4);}});
const pl=f=>mkb(2.2,(d,n,r)=>{const N=Math.round(r/f);for(let i=0;i<n;i++)d[i]=i<N?R()*2-1:.4983*(d[i-N]+(d[i-N-1]||0));let y=0;for(let i=0;i<n;i++){y+=.4*(d[i]-y);d[i]=y*Math.min(1,(n-i)/6000);}});// 가야금 줄: 계면조 다섯 음
[146.8,174.6,196,220,261.6,293.7,349.2,392].forEach((f,i)=>buf['s'+i]=pl(f));MU=C.createGain();MU.gain.value=mv();MU.connect(M);pack('fx').then(q=>{for(const k in q)dec(q[k],48000).then(b=>{const m=k.match(/^clash(\d)$/);if(m){(buf.clashes=buf.clashes||[]).push(b);}else buf[k]=b;}).catch(()=>{});}).catch(()=>{});if(mode)music(mode);}
export function sfx(k,v=.5,rt=1,at=0){if(!C||!buf[k]||C.state!=='running')return;const s=C.createBufferSource(),g=C.createGain();s.buffer=k==='clash'&&buf.clashes?buf.clashes[R()*buf.clashes.length|0]:buf[k];s.playbackRate.value=rt;g.gain.value=v;s.connect(g);g.connect(M);s.start(C.currentTime+at);}
export function toggle(){mute=mute?0:1;try{localStorage.setItem('samhan_mute',mute?'1':'0');}catch(e){}if(C)M.gain.setTargetAtTime(mute?0:.8,C.currentTime,.05);return!mute;}export const on=()=>!mute;
// 돌격 북: 점점 빨라지며 커진다
export function roll(v=.5){let t=0;for(let i=0;i<15;i++){sfx('drum',v*(.35+.65*i/14),1+(i%2)*.12,t);t+=.26*Math.pow(.86,i)+.045;}sfx('horn',v*.9,1.1,t*.55);sfx('cheer',v*.8,.94,t);}
// 만세 세 번
export function hurrah(v=.5,n=3){for(let i=0;i<n;i++){sfx('cheer',v*(.75+.12*i),.96+.05*i,i*.95);sfx('drum',v,.9,i*.95);sfx('drum',v*.6,1.2,i*.95+.2);}}
// 싸움의 크기(0~1): 조용할 때는 가야금, 붙으면 북 장단, 크게 싸우면 북이 겹치고 나발이 울린다
let hot=0;export const heat=h=>{hot=h;},hotNow=()=>hot;
// ── 배경 음악: 첫 화면 곡 하나, 평화로울 때 두 곡을 번갈아, 전투는 두 겹(북과 현 / 나팔과 합창)을 함께 돌리며 싸움 크기만큼 키운다
let MU=null,mvol=1,OLD=0,cur=null,W=null,CI=0,calmT=0,wHot=0,wOff=0,sting=0;try{const v=localStorage.getItem('samhan_mvol');if(v!==null)mvol=Math.max(0,Math.min(2,+v|0));}catch(e){}
const mv=()=>[0,.75,.36][mvol],PK={},BUF={},RATE=(navigator.deviceMemory||4)<=2?22050:32000;
// 묶음은 따로 둔 작은 파일(bgm/이름.js)에서 그때그때 부른다
function pack(k){return PK[k]||(PK[k]=new Promise((y,n)=>{const e=document.createElement('script');e.src='bgm/'+k+'.js';e.onload=()=>window.SHB&&SHB[k]?y(SHB[k]):n();e.onerror=()=>{delete PK[k];n();};document.head.append(e);}));}
const bin=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer;},dec=(b,r)=>new Promise((y,n)=>{let c;try{c=new(window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,r);}catch(e){c=C;}const p=c.decodeAudioData(bin(b),y,n);p&&p.catch&&p.catch(n);});
const song=k=>BUF[k]||(BUF[k]=pack(k).then(q=>dec(q,RATE)).catch(e=>{delete BUF[k];OLD=1;throw e;}));
// 하나를 돌린다: 서서히 들어오고, 물러날 때는 서서히 사라진 뒤 멈춘다
function play(k,b,v,fade,lp){const s=C.createBufferSource(),g=C.createGain(),t=C.currentTime;s.buffer=b;s.loop=!!lp;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+fade);s.connect(g);g.connect(MU);s.start();return{k,s,g,v,at:t,len:b.duration};}
const to=(q,v,sec)=>{if(!q||q.v===v)return;q.v=v;const t=C.currentTime;q.g.gain.cancelScheduledValues(t);q.g.gain.setValueAtTime(q.g.gain.value,t);q.g.gain.linearRampToValueAtTime(v,t+sec);},bye=(q,sec)=>{if(!q)return;to(q,0,sec);try{q.s.stop(C.currentTime+sec+.05);}catch(e){}};
let want='',busy=0;function solo(k,fade=2.2,lp=1){if(cur&&cur.k===k||want===k)return;want=k;song(k).then(b=>{if(want!==k)return;want='';bye(cur,fade);cur=play(k,b,1,fade,lp);}).catch(()=>{want='';});}
export function music(m){if(m==='war')sting=0;if(m!==mode){mode=m;wHot=0;}if(!C)return;oldMusic();if(!tick0)tick0=setInterval(tick,300);tick();}
let tick0=0;function tick(){if(!C||C.state!=='running'||!mode||!MU||OLD&&!cur)return;const t=C.currentTime;if(sting&&t<sting)return;
if(mode==='map'){if(W){bye(W[0],1.5);bye(W[1],1.5);W=null;}delete BUF.war1;delete BUF.war2;solo('title',1.6);return;}delete BUF.title;
// 싸움이 붙으면 전투 곡으로, 잠잠해지고 여섯 초 뒤에 돌아온다
if(hot>.1){wHot=1;wOff=t+6;}else if(wHot&&hot<.05&&t>wOff)wHot=0;
if(wHot&&!W&&!busy){busy=1;Promise.all([song('war1'),song('war2')]).then(([a,b])=>{busy=0;if(mode!=='war')return;W=[play('war1',a,0,.01,1),play('war2',b,0,.01,1)];}).catch(()=>{busy=0;});}
if(W){const h=Math.max(0,Math.min(1,(hot-.28)/.3));if(wHot){to(W[0],.95,.9);to(W[1],Math.round(h*10)/10,h>W[1].v?1.2:3);W.q=0;}else{to(W[0],0,4);to(W[1],0,3);if(!W.q)W.q=t+5;if(t>W.q){bye(W[0],.1);bye(W[1],.1);W=null;}}}
if(wHot&&W){if(cur){bye(cur,1.6);cur=null;calmT=t+2;}want='';}else if(!wHot){if(!cur&&!want&&t>calmT)solo(CI++%2?'calm2':'calm',W?3.5:2.2,0);else if(cur&&cur.k!=='calm'&&cur.k!=='calm2'){bye(cur,1.6);cur=null;}else if(cur&&t>cur.at+cur.len-2.6){const k=CI++%2?'calm2':'calm';delete BUF[cur.k];bye(cur,2.4);cur=null;solo(k,2.4,0);}}}
// 이겼을 때와 졌을 때의 짧은 곡. 끝난 뒤에 첫 화면 곡이 이어진다
export function finale(w){if(!C||OLD||!MU)return false;const k=w?'win':'lose';sting=C.currentTime+(w?9:11);want='';song(k).then(b=>{bye(cur,.5);cur=null;if(W){bye(W[0],.6);bye(W[1],.6);W=null;}play(k,b,1,.02,0);}).catch(()=>{sting=0;});return true;}
export function calmNow(){sting=0;}
// 음악 크기: 보통, 작게, 끔
export const mlev=()=>mvol;export function mnext(){mvol=(mvol+1)%3;try{localStorage.setItem('samhan_mvol',mvol);}catch(e){}if(MU)MU.gain.setTargetAtTime(mv(),C.currentTime,.1);return mvol;}
export const now=()=>({cur:cur&&cur.k,war:W&&[W[0].v,W[1].v],OLD,hot,mode,st:C&&C.state});
// 지도에서는 느린 가야금, 전투에서는 북 장단
const LINE=[[0,2,3,-1,5,4,3,-1,2,3,2,0,-1,-1,-1,-1],[3,5,6,-1,5,4,3,-1,4,3,2,3,-1,-1,-1,-1],[7,6,5,-1,4,5,3,-1,2,0,2,3,-1,-1,-1,-1],[0,-1,2,3,-1,2,0,-1,0,-1,-1,-1,-1,-1,-1,-1]];let nt=0,st=0;
function oldMusic(){st=0;if(C)nt=C.currentTime+.1;if(loop)return;loop=setInterval(()=>{if(!C||C.state!=='running'||!mode||!OLD||!mvol)return;if(nt<C.currentTime-.5)nt=C.currentTime+.05;while(nt<C.currentTime+.4){const d=nt-C.currentTime;if(mode==='map'){const n=LINE[(st>>4)%4][st%16];if(n>=0){sfx('s'+n,.2+R()*.07,1,d);if(R()<.18)sfx('s'+Math.max(0,n-2),.09,1,d+.12);}if(st%16===0)sfx('drum',.11,.8,d);nt+=.42;}else if(hot<.1){const k=st%4?-1:LINE[(st>>6)%4][(st>>2)%16];if(k>=0)sfx('s'+k,.13+R()*.05,1,d);if(st%32===0)sfx('drum',.12,.8,d);if(st%32===20)sfx('drum',.06,1.2,d);nt+=.125;}else{const k=st%16,B=hot>.45?1:0;if(B){if(k%4===0)sfx('drum',.26*hot,.72,d);if(k===2||k===7||k===11||k===15)sfx('drum',.15*hot,1.3,d);if(st%64===0)sfx('horn',.16*hot,.75,d);if(st%64===8)sfx('horn',.13*hot,1,d);if(st%32===30)sfx('clash',.06,.5,d);}if([0,6,10].includes(k))sfx('drum',.22+.2*hot,k?1.08:.92,d);if([3,8,13,14].includes(k))sfx('drum',.15,1.5,d);if(k%2)sfx('tok',.07+R()*.04,1+R()*.1,d);if(st%32===16)sfx('s0',.16,.5,d);if(st%64===40)sfx('s3',.13,.5,d);nt+=.155;}st++;}},120);}
document.addEventListener('visibilitychange',()=>{if(C)document.hidden?C.suspend():C.resume();});
