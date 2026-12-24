// 달토끼 콩대포 등록용 그림: FONT=<black-han-sans korean woff2> node _src/wip/test/moon-beans-art.js → play/moon-beans/store/
// 봇이 만든 판을 저장 키에 넣고 실제로 끌어서 쏜 장면을 찍는다
const {open}=require('./store-lib.js'),B=require('../tune-beans.js'),fs=require('fs'),path=require('path'),{chromium}=require('playwright');
const OUT=path.join(__dirname,'../../../play/moon-beans/store/');fs.mkdirSync(OUT,{recursive:true});const F=fs.readFileSync(process.env.FONT).toString('base64');
const HOOK=`window.T={get g(){return g},X,Y,home,goblin,bunny,mini,shot,star,scene,circ,town,set recoil(v){recoil=v},set aimed(v){aim=v}};\n`;
const css=`@font-face{font-family:H;src:url(data:font/woff2;base64,${F})}*{margin:0}body{font-family:H,"Black Han Sans"}`;
const MET={kid:1,horn:1,bomb:1,lid:1,lamp:1,wind:1,boss:1};
function board(ch,want,ok){for(let s=1;s<4000;s++){const g=B.newRun(ch,s*131,{up:{bean:5,pow:4,hp:0}});g.ev=[];while(g.st==='aim'||g.st==='card'){if(g.st==='card'){const k=g.offer.find(k=>want.includes(k)&&(g.own[k]||0)<4)||g.offer[0];B.choose(g,k);g.ev=[];continue}if(ok(g))return g;B.fire(g,g.en.length?B.bot('mid',g):-1.5);let n=0;while(g.st==='fly'&&n++<4000){B.step(g,1/60);g.ev=[]}}}throw Error('못 찾음')}
const top2=(g,a)=>a.every(k=>(g.own[k]||0)>1);
const SHOTS=[
 ['콩을 튕겨 도깨비를 막아라',5,['fire','boom','more'],g=>top2(g,['fire'])&&g.own.fire>2&&g.en.length>13&&g.hp>3&&g.wave>9,'#e0553f',1000],
 ['끌어서 겨누고, 놓으면 발사',3,['wall','more'],g=>g.en.length>12&&g.wave>8&&g.hp>4,'#6a4fc4',-1],
 ['번개콩, 얼음콩… 골라서 키워요',2,['zap','ice','more'],g=>top2(g,['zap','ice'])&&g.en.length>9&&g.hp>3,'#1f7fae',1100],
 ['도깨비 대장이 나타났다!',7,['iron','crit','more'],g=>g.en.some(e=>e.k==='boss'&&e.y>0&&e.y<4)&&g.own.crit>1&&g.en.length>8&&g.hp>2,'#8a3fc0',1200],
 ['마을을 지켜 내면 축하 잔치',6,['boom','fire','more'],g=>g.hp>4&&g.wave>6&&g.own.boom>1,'#c8801a',-2]];
(async()=>{const only=process.env.N;const b2=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 for(let i=0;i<5;i++){if(only&&!only.includes(i+1))continue;const [t,ch,want,ok,col,ms]=SHOTS[i];const g=board(ch,want,ok);
  const p=await open('moon-beans',{width:400,height:640},{hook:HOOK,dpr:1.8,ls:{ttg_bean_save:JSON.stringify({ch,met:MET,best:0,candy:0}),ttg_bean_run:JSON.stringify(g)}});
  await p.tap('#mbb [data-a="go"]');await p.waitForTimeout(1900);
  const a=ms===-2?0:(()=>{let best=-1,ba=-1.2;for(let k=0;k<40;k++){const a=-.6-k/39*1.94,c=structuredClone(g);B.fire(c,a);let hit=0,n=0;const lim=ms<0?90:Math.round(ms*.06);while(c.st==='fly'&&n++<lim){B.step(c,1/60);hit+=c.ev.filter(e=>e.k==='hit').length+c.ev.filter(e=>e.k==='zap'||e.k==='boom').length*2;c.ev=[]}if(hit>best){best=hit;ba=a}}return ba})();
  const from=await p.evaluate(a=>[T.X(T.g.x)+Math.cos(a)*170,T.Y(9.85)+Math.sin(a)*170],a);
  if(ms===-1){const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:Math.max(5,Math.min(395,from[0])),y:from[1]}]});await p.waitForTimeout(250)}
  else if(ms===-2){await p.evaluate(()=>{const g=T.g;g.wave=g.last;g.en=[];g.it=[];g.st='win'});await p.waitForTimeout(1350)}
  else{await p.drag(Math.max(5,Math.min(395,from[0])),from[1]+20,Math.max(5,Math.min(395,from[0])),from[1]);await p.waitForTimeout(ms)}
  const im=(await p.screenshot()).toString('base64');const errs=p.errs;await p.b.close();
  const q=await b2.newPage({viewport:{width:720,height:1280}});await q.setContent(`<style>${css}h1{height:128px;width:720px;background:${col};color:#fff8e4;font-size:52px;font-weight:400;display:flex;align-items:center;justify-content:center;white-space:nowrap}img{display:block;width:720px;height:1152px}</style><h1>${t}</h1><img src="data:image/png;base64,${im}">`);await q.evaluate(()=>document.fonts.ready);await q.waitForTimeout(200);await q.screenshot({path:OUT+'shot'+(i+1)+'.png'});await q.close();console.log(i+1,errs,JSON.stringify(g.own))}
 if(!only||only.includes('i')){const p=await open('moon-beans',{width:1024,height:578},{hook:HOOK});await p.addStyleTag({content:css+'.turn{display:none!important}'});
  const art=async(kind)=>p.evaluate(async kind=>{await document.fonts.load('60px H','달토끼콩대포');T.home();const w=kind==='icon'?512:1024,h=kind==='icon'?512:578,o=document.createElement('canvas');o.width=w;o.height=h;const c=o.getContext('2d'),G=(k,x,y,z,m)=>{c.drawImage(T.goblin(k,z,m||0),x-z*.65,y-z*.68,z*1.3,z*1.3)};
   let m=c.createLinearGradient(0,0,0,h);m.addColorStop(0,'#1a1650');m.addColorStop(.55,'#54379a');m.addColorStop(1,'#a765b4');c.fillStyle=m;c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.globalAlpha=.3+(i%5)*.12;T.circ(c,(i*197)%w,(i*83)%(h*.75),1.5+i%3,'#fff')}c.globalAlpha=1;
   const ground=y=>{m=c.createLinearGradient(0,y,0,h);m.addColorStop(0,'#fff3c4');m.addColorStop(1,'#e0b364');c.fillStyle=m;c.beginPath();c.moveTo(0,y+20);c.quadraticCurveTo(w/2,y-24,w,y+20);c.lineTo(w,h);c.lineTo(0,h);c.fill()};
   const fly=(x0,y0,x1,y1,n,z,k,l,two)=>{const im=T.shot(k,l,two),a=Math.atan2(y1-y0,x1-x0);for(let i=0;i<n;i++){const t=n<2?0:i/(n-1);c.save();c.translate(x0+(x1-x0)*t,y0+(y1-y0)*t);c.rotate(a);c.drawImage(im,-88*z,-22*z,110*z,44*z);c.restore()}};
   const boom=(x,y,r)=>{for(let i=0;i<12;i++){const a=i*Math.PI/6+.2;c.strokeStyle=i%2?'#fff3a0':'#ff9a4a';c.lineWidth=r*.12;c.lineCap='round';c.beginPath();c.moveTo(x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.75);c.lineTo(x+Math.cos(a)*r*1.15,y+Math.sin(a)*r*1.15);c.stroke()}};
   if(kind==='icon'){m=c.createRadialGradient(256,190,20,256,190,300);m.addColorStop(0,'rgba(255,235,170,.55)');m.addColorStop(1,'rgba(255,235,170,0)');c.fillStyle=m;c.fillRect(0,0,w,h);ground(430);boom(392,116,92);G('horn',392,120,176,1);T.bunny(c,232,478,250,.42-Math.PI/2+.22,1,false);fly(330,262,362,196,2,2.1,'fire',3,'')}
   else{ground(480);G('boss',820,150,210);G('kid',622,130,104);G('lamp',965,300,104);G('bomb',498,196,92);G('wind',962,92,96);boom(842,342,66);G('horn',842,342,112,1);T.bunny(c,640,516,162,-.72,2,false);fly(735,436,786,390,2,1.5,'fire',3,'');[0,1].forEach(i=>T.mini(c,850+i*100,540+i*6,92,i+1,2,1));
    const txt=(s,x,y,z,col)=>{c.font=z+'px H';c.textAlign='left';c.lineJoin='round';c.lineWidth=z*.2;c.strokeStyle='#2a1450';c.strokeText(s,x,y);c.fillStyle=col;c.fillText(s,x,y)};txt('달토끼',58,190,128,'#fff6d8');txt('콩대포',58,332,146,'#ffc94a');txt('콩을 튕겨 도깨비를 막아라',62,410,37,'#fff')}
   return o.toDataURL('image/png').split(',')[1]},kind);
  fs.writeFileSync(OUT+'icon.png',Buffer.from(await art('icon'),'base64'));fs.writeFileSync(OUT+'feature.png',Buffer.from(await art('feature'),'base64'));console.log('그림',p.errs);await p.b.close()}
 await b2.close()})().catch(e=>{console.log('ERR',e);process.exit(1)});
