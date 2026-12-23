/* 폰에서 소리가 안 나는 경우 대비: 멈춘 소리 엔진 다시 켜기 + 미디어 볼륨 0 안내 */
(()=>{
 const GA=window.GameAudio;if(!GA)return;
 const C=window.Capacitor,native=!!(C&&C.isNativePlatform&&C.isNativePlatform());
 const test=!!(window.APP_CFG&&window.APP_CFG.testBuild);
 let P=null;try{if(native)P=window.capacitorExports.registerPlugin('PhoneSound')}catch(e){}
 const ctx=()=>{try{return GA.engine.core.context}catch(e){return null}};
 const wake=()=>{const c=ctx();if(c&&c.state!=='running'&&c.state!=='closed')c.resume().catch(()=>{})};
 for(const ev of['pointerup','touchend','click'])document.addEventListener(ev,wake,{capture:true,passive:true});
 let el=null,tm=0;
 const toast=(t,ms)=>{if(!el){el=document.createElement('div');el.id='sndToast';el.style.cssText='position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:9999;width:max-content;max-width:86vw;padding:12px 16px;border-radius:12px;background:rgba(15,10,25,.95);color:#fff;border:1px solid #ffd23f;font-size:14px;line-height:1.5;text-align:center;white-space:pre-line;pointer-events:none';document.body.append(el)}
  el.textContent=t;el.style.display='block';clearTimeout(tm);tm=setTimeout(()=>{el.style.display='none'},ms||5000)};
 const vol=async()=>{if(!P)return null;try{return await P.get()}catch(e){return null}};
 const on=()=>GA.settings.music||GA.settings.sfx;
 const low=v=>v&&(v.volume===0||v.muted);
 const LOW='🔇 폰의 미디어 볼륨이 꺼져 있어요\n옆면의 볼륨 ▲ 버튼을 눌러 주세요';
 const check=async()=>{if(on()&&low(await vol()))toast(LOW,6000)};
 let an=null;
 const peak=()=>{try{const e=GA.engine,c=ctx();if(!an){an=c.createAnalyser();an.fftSize=16384;e.mixer.output.connect(an)}const b=new Float32Array(an.fftSize);an.getFloatTimeDomainData(b);let m=0;for(const x of b){const y=Math.abs(x);if(y>m)m=y}return m}catch(e){return -1}};
 const btn=document.getElementById('qSnd');
 if(btn)btn.addEventListener('click',async()=>{
  const v=await vol(),c=ctx(),t0=c?c.currentTime:0;peak();
  if(on()&&low(v)){toast(LOW,6000);return}
  if(!test||!native)return;
  setTimeout(()=>{const s=GA.settings;toast(`[소리 점검]\n게임: 음악 ${s.music?'켬':'끔'} · 효과음 ${s.sfx?'켬':'끔'}\n폰 미디어 볼륨: ${v?v.volume+' / '+v.max:'확인 못 함'}\n출력: ${v&&v.device||'?'}\n엔진: ${c?c.state:'없음'} · ${c&&c.currentTime>t0?'작동':'멈춤'} · 신호 ${peak().toFixed(2)}`,9000)},700)});
 if(native){setTimeout(check,2500);document.addEventListener('visibilitychange',()=>{if(!document.hidden){wake();setTimeout(check,800)}})}
})();
