/* 원스토어 웹게임 SDK 연동 (game page top-level, type=module) */
import { createSDK } from 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';
const G=window.WGD,CFG=window.ONE_CFG||{},PID=CFG.rewarded,IID=CFG.interstitial;
const sdk=createSDK(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const newId=()=>'mg-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const preload=()=>{try{sdk.ads.loadRewarded({placementId:PID})}catch(e){}};
const preloadI=()=>{try{sdk.ads.loadInterstitial({placementId:IID})}catch(e){}};
let shown=false,lock=false,lastAd=0,falls=0,born=Date.now();
sdk.on('pause',e=>{shown=true;G.pause(e&&e.reason)});
sdk.on('resume',e=>{shown=false;G.resume();if(e&&typeof e.ringerSilent==='boolean')G.silent(e.ringerSilent)});
sdk.on('exit',()=>G.save());
sdk.onBackPressed(()=>lock?true:G.back());
let busy=false;
/* 전면 광고: 성벽이 모두 무너져 '다시 도전'을 누를 때만. 켠 뒤 5분, 다른 광고와 5분 간격, 첫 번째 패배는 광고 없음 */
const REST=300e3;
async function between(next){
 if(busy)return;
 const ov=document.createElement('div');falls++;
 if(falls<2||Date.now()-born<REST||Date.now()-lastAd<REST){next();return}
 busy=lock=true;ov.style.cssText='position:fixed;inset:0;z-index:99999';document.body.append(ov);
 try{
  const ok=await Promise.race([Promise.resolve(sdk.ads.isReadyAsync('interstitial',IID)).catch(()=>false),sleep(800).then(()=>false)]);
  if(ok){
   const p=sdk.ads.showInterstitialAsync({placementId:IID}).catch(()=>({status:'failed'}));
   const r=await Promise.race([p,sleep(10000).then(()=>shown?p:{status:'failed'})]);
   if(r&&r.status==='completed')lastAd=Date.now();
  }
 }catch(e){}
 ov.remove();busy=lock=false;preloadI();next();
}
async function rewarded(done){
 if(busy)return;busy=true;
 const requestId=newId(),ov=G.overlay('광고 불러오는 중…');
 try{
  const r=await sdk.ads.showRewardedAsync({placementId:PID,requestId});
  if(r.status==='dismissed'){done(false);return}
  if(r.status!=='rewarded'){done(false,'load');return}
  lastAd=Date.now();
  /* 서버가 없는 게임: 광고 서버가 보상을 접수했는지 확인한 뒤에만 지급 */
  ov.text('보상 확인 중…');
  const end=Date.now()+30000;
  while(Date.now()<end){
   const s=await sdk.ads.getRewardStatusAsync(requestId);
   if(s.status==='received'){done(true);return}
   await sleep(1500);
  }
  done(false,'check');
 }catch(e){done(false,'load')}
 finally{ov.remove();busy=false;preload()}
}
try{
 const info=await sdk.initializeAsync();
 if(!info.err){
  if(info.safeArea)G.safeArea(info.safeArea);
  if(typeof info.ringerSilent==='boolean')G.silent(info.ringerSilent);
  sdk.setLoadingProgress(100);
  await sdk.startGameAsync();
  if(PID&&sdk.ads.isSupported('rewarded')&&sdk.ads.isSupported('getRewardStatus')){
   preload();window.ONE_ADS={rewarded};document.documentElement.classList.remove('noads');
   if(IID&&sdk.ads.isSupported('interstitial')){preloadI();window.ONE_ADS.between=between}
  }
 }
}catch(e){console.warn('ONE store SDK',e&&e.reason)}
