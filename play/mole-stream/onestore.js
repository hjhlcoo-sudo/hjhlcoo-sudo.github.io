/* 원스토어 웹게임 SDK 연동 (미니게임 공용). window.GAME_BACK / GAME_ADS / G.hush / G.done / G.play 만 사용 */
import { createSDK } from 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';
const CFG=window.ONE_CFG||{},PID=CFG.rewarded,IID=CFG.interstitial,G=window.G,sdk=createSDK(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let paused=false,silent=false,busy=false,lock=false;
const quiet=()=>G.hush(paused||silent);
const newId=()=>'mg-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const preload=()=>{try{sdk.ads.loadRewarded({placementId:PID})}catch(e){}};
const preloadI=()=>{try{sdk.ads.loadInterstitial({placementId:IID})}catch(e){}};
sdk.on('pause',()=>{paused=true;quiet()});
sdk.on('resume',e=>{paused=false;if(e&&typeof e.ringerSilent==='boolean')silent=e.ringerSilent;quiet()});
sdk.onBackPressed(()=>lock?true:window.GAME_BACK?window.GAME_BACK()===true:false);

/* 전면 광고: 판이 끝난 뒤(G.done) 다음 판으로 가는 큰 버튼(.go)을 누를 때만. 게임 도중에는 절대 나오지 않는다.
   처음 3판과 켠 뒤 90초는 광고 없음, 그 뒤로는 2판 이상 + 150초 이상 간격(보상형 광고를 본 시각도 포함) */
const FREE=3,GAP=2,REST=150e3,WARM=90e3,KEY='ttg_ad_rounds';
let total=+G.store.get(KEY)||0,since=0,ended=false,pend=false,lastAd=0,born=Date.now(),moved=0,pass=false;
G.done=()=>{if(ended)return;ended=pend=true;since++;total++;G.store.set(KEY,String(total))};
G.play=()=>{ended=pend=false};
const due=()=>!busy&&pend&&total>FREE&&since>=GAP&&Date.now()-born>=WARM&&Date.now()-lastAd>=REST;
const ready=()=>Promise.race([Promise.resolve(sdk.ads.isReadyAsync('interstitial',IID)).catch(()=>false),sleep(800).then(()=>false)]);
async function interstitial(b){
 busy=lock=true;pend=false;
 try{
  if(await ready()){
   const p=sdk.ads.showInterstitialAsync({placementId:IID}).catch(()=>({status:'failed'}));
   /* 광고가 뜨지도 않고 답도 없으면 10초 뒤에 그냥 다음 판으로 */
   const r=await Promise.race([p,sleep(10000).then(()=>paused?p:{status:'failed'})]);
   if(r&&r.status==='completed'){lastAd=Date.now();since=0}
  }
 }catch(e){}
 busy=lock=false;preloadI();
 if(b.isConnected){pass=true;try{b.click()}finally{pass=false}}
}
function watch(){
 new MutationObserver(()=>{moved=performance.now()}).observe(document.getElementById('stage'),{childList:true,subtree:true});
 document.addEventListener('click',e=>{
  if(pass)return;
  if(lock){e.stopPropagation();e.preventDefault();return}
  const b=e.target.closest&&e.target.closest('.go');
  if(!b||b.disabled||b.matches('.ad,.keep')||performance.now()-moved<600||!due())return;
  e.stopPropagation();e.preventDefault();interstitial(b);
 },true);
}

async function rewarded(done){
 if(busy)return;busy=true;const requestId=newId();
 try{
  const r=await sdk.ads.showRewardedAsync({placementId:PID,requestId});
  if(r.status==='dismissed'){done(false);return}
  if(r.status!=='rewarded'){done(false,'load');return}
  lastAd=Date.now();since=0;
  const end=Date.now()+30000;
  while(Date.now()<end){const s=await sdk.ads.getRewardStatusAsync(requestId);if(s.status==='received'){G.play();done(true);return}await sleep(1500)}
  done(false,'check');
 }catch(e){done(false,'load')}finally{busy=false;preload()}
}
try{
 const info=await sdk.initializeAsync();
 if(!info.err){
  if(typeof info.ringerSilent==='boolean'){silent=info.ringerSilent;quiet()}
  if(info.safeArea&&info.safeArea.top){document.documentElement.style.setProperty('--sat',info.safeArea.top+'px');window.dispatchEvent(new Event('resize'))}
  sdk.setLoadingProgress(100);await sdk.startGameAsync();
  if(PID&&sdk.ads.isSupported('rewarded')&&sdk.ads.isSupported('getRewardStatus')){preload();window.GAME_ADS={rewarded}}
  if(IID&&sdk.ads.isSupported('interstitial')){preloadI();watch()}
 }
}catch(e){console.warn('ONE store SDK',e&&e.reason)}
