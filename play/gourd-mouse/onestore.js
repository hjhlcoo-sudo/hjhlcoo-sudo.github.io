/* 원스토어 웹게임 SDK 연동 (미니게임 공용). window.GAME_BACK / GAME_ADS / G.hush 만 사용 */
import { createSDK } from 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';
const PID=(window.ONE_CFG||{}).rewarded,sdk=createSDK(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
let paused=false,silent=false,busy=false;
const quiet=()=>window.G.hush(paused||silent);
const newId=()=>'mg-'+(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
const preload=()=>{try{sdk.ads.loadRewarded({placementId:PID})}catch(e){}};
sdk.on('pause',()=>{paused=true;quiet()});
sdk.on('resume',e=>{paused=false;if(e&&typeof e.ringerSilent==='boolean')silent=e.ringerSilent;quiet()});
sdk.onBackPressed(()=>window.GAME_BACK?window.GAME_BACK()===true:false);
async function rewarded(done){
 if(busy)return;busy=true;const requestId=newId();
 try{
  const r=await sdk.ads.showRewardedAsync({placementId:PID,requestId});
  if(r.status==='dismissed'){done(false);return}
  if(r.status!=='rewarded'){done(false,'load');return}
  const end=Date.now()+30000;
  while(Date.now()<end){const s=await sdk.ads.getRewardStatusAsync(requestId);if(s.status==='received'){done(true);return}await sleep(1500)}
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
 }
}catch(e){console.warn('ONE store SDK',e&&e.reason)}
