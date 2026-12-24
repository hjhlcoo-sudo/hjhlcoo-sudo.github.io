const { chromium } = require('playwright'); const fs=require('fs');
const MOCK=`export function createSDK(){const h={};window.__sdk={mode:'ok',ads:0,h,back:null};return{on:(e,f)=>{h[e]=f},onBackPressed:f=>{window.__sdk.back=f},initializeAsync:async()=>window.__sat?{safeArea:{top:window.__sat}}:{},setLoadingProgress(){},startGameAsync:async()=>{window.__started=1},
ads:{isSupported:()=>true,loadRewarded(){},showRewardedAsync:async()=>{window.__sdk.ads++;await new Promise(r=>setTimeout(r,window.__sdk.wait||150));if(window.__sdk.mode==='err')throw{reason:'x'};return{status:window.__sdk.mode==='ok'?'rewarded':'dismissed'}},getRewardStatusAsync:async()=>({status:'received'})}}}`;
const DIR=process.env.WIP?'_src/preview/play/':'play/'; // WIP=1: build_store.py --wip 결과로 시험
exports.open=async(slug,vp,o={})=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});
 const x=await b.newContext({viewport:vp,hasTouch:true,isMobile:true,deviceScaleFactor:o.dpr||1,locale:'ko-KR'}); const p=await x.newPage(); p.errs=[];
 p.on('console',m=>{if(['error','warning'].includes(m.type()))p.errs.push(m.text())}); p.on('pageerror',e=>p.errs.push('PE '+e.message));
 await x.route('https://h5sdk.onestore.net/**',r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:MOCK}));
 if(!o.noads) await x.route('**/onestore-config.js',r=>r.fulfill({contentType:'text/javascript',body:"window.ONE_CFG={rewarded:'test'}"}));
 if(o.hook) await x.route('**/play/'+slug+'/',async r=>{let t=fs.readFileSync(require('path').join(__dirname,'../../../')+DIR+slug+'/index.html','utf8');const i=t.lastIndexOf('})();\n</script>');t=t.slice(0,i)+o.hook+t.slice(i);r.fulfill({contentType:'text/html; charset=utf-8',body:t})});
 await p.addInitScript(o=>{if(o.sat)window.__sat=o.sat;for(const k in o.ls||{})if(!localStorage.getItem('__i'))localStorage.setItem(k,o.ls[k]);localStorage.setItem('__i','1')},{sat:o.sat,ls:o.ls});
 const cdp=await x.newCDPSession(p);
 p.drag=async(x0,y0,x1,y1)=>{const t=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await t('touchStart',x0,y0);for(let i=1;i<=6;i++)await t('touchMove',x0+(x1-x0)*i/6,y0+(y1-y0)*i/6);await t('touchEnd')};
 p.btn=a=>p.tap(`#spb [data-a="${a}"]`); p.yb=a=>p.tap(`#yp [data-a="${a}"]`); p.back=()=>p.evaluate(()=>window.__sdk.back());
 await p.goto('http://localhost:8123/'+DIR+slug+'/'); await p.waitForTimeout(700); p.b=b; return p;
};
