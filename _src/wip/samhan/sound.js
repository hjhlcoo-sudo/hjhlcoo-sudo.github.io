// 소리는 모두 코드로 만든다: 북, 나발, 칼 부딪는 소리, 화살, 함성, 가락
let C=null,M,mute=0,buf={},loop=null,mode='',tm=0;try{mute=localStorage.getItem('samhan_mute')==='1'?1:0;}catch(e){}
const R=Math.random;function mkb(s,f){const n=C.sampleRate*s|0,b=C.createBuffer(1,n,C.sampleRate),d=b.getChannelData(0);f(d,n,C.sampleRate);return b;}
export function wake(){if(C){if(C.state==='suspended'&&!document.hidden)C.resume();return;}try{C=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}M=C.createGain();M.gain.value=mute?0:.8;const k=C.createDynamicsCompressor();M.connect(k);k.connect(C.destination);
buf.drum=mkb(1.1,(d,n,r)=>{let p=0,y=0;for(let i=0;i<n;i++){const t=i/r;p+=6.283*(52+70*Math.exp(-t*26))/r;y+=.2*((R()*2-1)-y);d[i]=(Math.sin(p)*Math.exp(-t*4.6)+y*.9*Math.exp(-t*34))*.9;}});
buf.tok=mkb(.2,(d,n,r)=>{let p=0;for(let i=0;i<n;i++){const t=i/r;p+=6.283*(300-500*t)/r;d[i]=(Math.sin(p)*.6+(R()*2-1)*.25)*Math.exp(-t*38);}});
buf.clash=mkb(.5,(d,n,r)=>{const F=[1870,2710,3390,4480,5230].map(f=>f*(.96+R()*.08));for(let i=0;i<n;i++){const t=i/r;let v=0;F.forEach((f,k)=>v+=Math.sin(6.283*f*t+k)*Math.exp(-t*(11+k*5)));d[i]=(v*.12+(R()*2-1)*.3*Math.exp(-t*70));}});
buf.arrow=mkb(.6,(d,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/r,x=R()*2-1;a+=(.35-.4*t)*(x-a);b+=.06*(a-b);d[i]=(a-b)*Math.min(1,t*14)*Math.exp(-t*6.5)*1.3;}});
buf.roar=mkb(3,(d,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/r;a+=.12*((R()*2-1)-a);b+=.012*(a-b);d[i]=(a-b)*2.6*(.7+.3*Math.sin(t*9+Math.sin(t*3)*2))*Math.min(1,t*3)*Math.min(1,(3-t)*1.2);}});
buf.horn=mkb(1.9,(d,n,r)=>{let p=0;for(let i=0;i<n;i++){const t=i/r,f=196*(t<.12?.75+t*2.1:1)*(1+.006*Math.sin(t*34));p+=f/r;const w=p%1;d[i]=((w*2-1)*.4+Math.sin(p*6.283)*.5+Math.sin(p*12.566)*.25)*Math.min(1,t*9)*Math.min(1,(1.9-t)*2.4)*.55;}});
buf.crash=mkb(1.6,(d,n,r)=>{let a=0;for(let i=0;i<n;i++){const t=i/r;a+=.09*((R()*2-1)-a);d[i]=a*4*Math.exp(-t*3)*(R()<.02?1.8:1);}});
buf.fire=mkb(2.4,(d,n,r)=>{let a=0;for(let i=0;i<n;i++){const t=i/r;a+=.05*((R()*2-1)-a);d[i]=(a*2.6+(R()<.0016?(R()-.5)*1.6:0))*Math.min(1,t*4)*Math.min(1,(2.4-t)*1.4);}});
const pl=f=>mkb(2.2,(d,n,r)=>{const N=Math.round(r/f);for(let i=0;i<n;i++)d[i]=i<N?R()*2-1:.4983*(d[i-N]+(d[i-N-1]||0));let y=0;for(let i=0;i<n;i++){y+=.4*(d[i]-y);d[i]=y*Math.min(1,(n-i)/6000);}});// 가야금 줄: 계면조 다섯 음
[146.8,174.6,196,220,261.6,293.7,349.2,392].forEach((f,i)=>buf['s'+i]=pl(f));if(mode)music(mode);}
export function sfx(k,v=.5,rt=1,at=0){if(!C||!buf[k]||C.state!=='running')return;const s=C.createBufferSource(),g=C.createGain();s.buffer=buf[k];s.playbackRate.value=rt;g.gain.value=v;s.connect(g);g.connect(M);s.start(C.currentTime+at);}
export function toggle(){mute=mute?0:1;try{localStorage.setItem('samhan_mute',mute?'1':'0');}catch(e){}if(C)M.gain.setTargetAtTime(mute?0:.8,C.currentTime,.05);return!mute;}export const on=()=>!mute;
// 지도에서는 느린 가야금, 전투에서는 북 장단
const LINE=[[0,2,3,-1,5,4,3,-1,2,3,2,0,-1,-1,-1,-1],[3,5,6,-1,5,4,3,-1,4,3,2,3,-1,-1,-1,-1],[7,6,5,-1,4,5,3,-1,2,0,2,3,-1,-1,-1,-1],[0,-1,2,3,-1,2,0,-1,0,-1,-1,-1,-1,-1,-1,-1]];let nt=0,st=0;
export function music(m){mode=m;st=0;if(C)nt=C.currentTime+.1;if(loop)return;loop=setInterval(()=>{if(!C||C.state!=='running'||!mode)return;if(nt<C.currentTime-.5)nt=C.currentTime+.05;while(nt<C.currentTime+.4){const d=nt-C.currentTime;if(mode==='map'){const n=LINE[(st>>4)%4][st%16];if(n>=0){sfx('s'+n,.2+R()*.07,1,d);if(R()<.18)sfx('s'+Math.max(0,n-2),.09,1,d+.12);}if(st%16===0)sfx('drum',.11,.8,d);nt+=.42;}else{const k=st%16;if([0,6,10].includes(k))sfx('drum',.34,k?1.08:.92,d);if([3,8,13,14].includes(k))sfx('drum',.15,1.5,d);if(k%2)sfx('tok',.07+R()*.04,1+R()*.1,d);if(st%32===16)sfx('s0',.16,.5,d);if(st%64===40)sfx('s3',.13,.5,d);nt+=.155;}st++;}},120);}
document.addEventListener('visibilitychange',()=>{if(C)document.hidden?C.suspend():C.resume();});
