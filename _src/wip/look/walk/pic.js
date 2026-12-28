// 그림과 소리를 필요할 때 하나씩 받는다. build.sh가 맨 앞에 window.HAVE(있는 그림 이름)를 붙인다.
// 그림마다 파일 하나(p_이름.js)이고 그 안에서 PICD(이름, 자료)를 부른다. 한 번에 셋까지, want가 큰 것부터 받는다
(()=>{const P={},Q=[],DONE={},FAIL={};let run=0;
const js=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=()=>{s.remove();ok();};s.onerror=()=>{s.remove();no(new Error(src));};document.head.append(s);});
const raw={};window.PICD=(n,d)=>{raw[n]=d;};
const blob=(d,t)=>{const s=atob(d),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Blob([u],{type:t});};
async function get(n){if(window.DIRECT){const m=new Image();for(let i=0;;i++){try{m.src='p/'+n+'.webp';await m.decode();break;}catch(e){if(i>4)throw e;await new Promise(r=>setTimeout(r,700*2**i));}}DONE[n]=m;return m;}for(let i=0;;i++){try{if(!raw[n])await js('p_'+n+'.js');break;}catch(e){if(i>4)throw e;await new Promise(r=>setTimeout(r,700*2**i));}}const m=new Image();m.src=URL.createObjectURL(blob(raw[n],'image/webp'));delete raw[n];await m.decode();DONE[n]=m;return m;}
function next(){while(run<3&&Q.length){Q.sort((a,b)=>b.w-a.w);const q=Q.shift();run++;get(q.n).then(q.ok,e=>{delete P[q.n];FAIL[q.n]=1;q.no(e);}).finally(()=>{run--;next();});}}
// PIC(이름, 급한 정도) → 그림. 같은 그림은 한 번만 받고, 다시 부르면 급한 정도만 올라간다
window.PIC=(n,w=0)=>{if(!window.HAVE[n])return Promise.reject(new Error(n));if(!P[n]){P[n]=new Promise((ok,no)=>Q.push({n,w,ok,no}));P[n].catch(()=>{});next();}else{const q=Q.find(q=>q.n===n);if(q)q.w=Math.max(q.w,w);}return P[n];};
// 받아 둔 그림이면 바로, 아니면 받기 시작하고 null
window.PICN=(n,w=5)=>{if(DONE[n])return DONE[n];if(window.HAVE[n]&&!P[n])PIC(n,w).catch(()=>{});else if(window.HAVE[n])PIC(n,w);return null;};
let S=null;window.SNDS=()=>S||(S=window.DIRECT&&Promise.all(DIRECT.map(n=>fetch('s/'+n+'.ogg').then(r=>r.ok?r.arrayBuffer():null,()=>null))).then(A=>{const o={};A.forEach((b,i)=>{if(b)o[DIRECT[i]]=new Uint8Array(b);});return o;}))||(S=js('snd.js').then(()=>window.SND||{},()=>{S=null;return{};}));
window.PICS=()=>({got:Object.keys(DONE),left:Q.map(q=>q.n),run,fail:Object.keys(FAIL)});})();
