/* 원스토어 웹게임 SDK 연동 (game page top-level, type=module) */
import { createSDK } from 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';
const G=window.WGD,CFG=window.ONE_CFG||{},PID=CFG.rewarded;
const sdk=createSDK(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const newId=()=>'mg-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const preload=()=>{try{sdk.ads.loadRewarded({placementId:PID})}catch(e){}};
sdk.on('pause',e=>G.pause(e&&e.reason));
sdk.on('resume',e=>{G.resume();if(e&&typeof e.ringerSilent==='boolean')G.silent(e.ringerSilent)});
sdk.on('exit',()=>G.save());
sdk.onBackPressed(()=>G.back());
let busy=false;
async function rewarded(done){
 if(busy)return;busy=true;
 const requestId=newId(),ov=G.overlay('광고 불러오는 중…');
 try{
  const r=await sdk.ads.showRewardedAsync({placementId:PID,requestId});
  if(r.status==='dismissed'){done(false);return}
  if(r.status!=='rewarded'){done(false,'load');return}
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
  }
 }
}catch(e){console.warn('ONE store SDK',e&&e.reason)}
