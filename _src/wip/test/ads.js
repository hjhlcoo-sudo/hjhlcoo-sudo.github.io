// 전면 광고 점검(전 게임 공통): 저장소 루트에서 `python3 -m http.server 8123` 뒤 `node _src/wip/test/ads.js [slug ...]`
// 판의 끝은 코드로 만들고, 버튼은 실제로 누른다. 시계(Date.now)만 앞으로 돌려 간격 규칙을 본다
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../../../');
const MOCK = `export function createSDK(){const h={},S=window.__sdk={i:0,r:0,load:0,mode:'ok',ready:true,h,back:null,open:false};return{on:(e,f)=>{h[e]=f},onBackPressed:f=>{S.back=f},initializeAsync:async()=>({}),setLoadingProgress(){},startGameAsync:async()=>{window.__started=1},
ads:{isSupported:()=>true,loadRewarded(){},loadInterstitial(){S.load++},isReadyAsync:async()=>S.ready,
showInterstitialAsync:async o=>{if(o.placementId!=='test-i')throw 0;S.i++;if(S.mode==='fail')return{status:'failed',reason:'no_fill'};if(S.mode==='throw')throw{reason:'x'};if(S.mode==='hang')return new Promise(()=>{});S.open=true;h.pause&&h.pause({});await new Promise(r=>setTimeout(r,S.wait||300));h.resume&&h.resume({});S.open=false;return{status:'completed'}},
showRewardedAsync:async()=>{S.r++;await new Promise(r=>setTimeout(r,100));return{status:'rewarded'}},getRewardStatusAsync:async()=>({status:'received'})}}}`;
const END = { 'cozy-fire': "g.st='lose';g.why='out';over()", 'plow-ox': "g.st='lose';g.why='sun';over()", 'peek-village': "g.st='lose';over()", 'porridge-granny': "g.st='lose';over()", 'winding-imugi': "g.st='lose';g.why='turn';over()", 'kite-fight': "g.st='lose';over()", 'moon-beans': "playing=false;g.st='lose';result()", 'raccoon-bath': "g.st='lose';result()", sumbi: "g.st='lose';result()", 'rain-frog': "g.st='lose';result()", 'tiger-tteok': 'over()', 'sapsal-sled': 'R.star=0;finish()',
 'magpie-rail': 'over()', 'chain-fishing': 'over()', 'acorn-top': 'over()', 'gourd-mouse': 'over()', 'dokkaebi-beat': 'if(g.s.prac)doneP();over()', ganggang: 'over()', 'iron-eater': 'over()', 'porter-bear': "g.st='fail';over()", 'mole-stream': "g.end=1;g.shown=1;g.why='dry';g.lack=g.need;over()", 'paper-pals': 'g.ani=null;over()', 'magic-jar': "g.st='lose';over()", 'ink-boy': "g.st='lose';over()", 'zodiac-yut': "g.st='end';g.win=1;finish()", 'fish-bread': 'win()', 'sand-jar': 'over()', 'yarn-cats': "sim.state='win';sim.star=2;sim.got={};ended()" };
const GO = '.go:not(.keep):not(.ad):visible';
async function one(b, slug) {
  const errs = [], x = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'ko-KR' }), log = [], bad = [], ok = (c, m) => { if (!c) bad.push(m); };
  async function open(cfg) {
    const p = await x.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => errs.push('PE ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.route('https://h5sdk.onestore.net/**', r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: MOCK }));
    await p.route('**/onestore-config.js', r => r.fulfill({ contentType: 'text/javascript', body: 'window.ONE_CFG=' + JSON.stringify(cfg) }));
    await p.route('**/play/' + slug + '/', r => { let t = fs.readFileSync(ROOT + 'play/' + slug + '/index.html', 'utf8'); const i = t.lastIndexOf('})();\n</script>'); r.fulfill({ contentType: 'text/html; charset=utf-8', body: t.slice(0, i) + ';window.__end=function(){' + END[slug] + '};window.__play=function(){return playing};' + t.slice(i) }); });
    await p.addInitScript(() => { const n = Date.now.bind(Date); window.__off = 0; Date.now = () => n() + window.__off; });
    await p.goto('http://localhost:8123/play/' + slug + '/'); await p.waitForFunction(() => window.__started); await p.waitForTimeout(900); return p;
  }
  const n = p => p.evaluate(() => window.__sdk.i);
  async function enter(p) { for (let k = 0; k < 6; k++) { if (!await p.locator(GO).count()) return; await p.waitForTimeout(750); await p.locator(GO).first().tap(); await p.waitForTimeout(350); } ok(0, '판이 시작되지 않음'); }
  async function end(p) { // 끝내고 결과 창의 큰 버튼까지
    await p.evaluate(() => window.__end()); await p.waitForTimeout(400);
    if (slug === 'sand-jar') { await p.locator('[data-a="quit"]:visible').first().waitFor(); await p.waitForTimeout(500); await p.locator('[data-a="quit"]:visible').first().tap(); }
    await p.locator(GO).first().waitFor(); await p.waitForTimeout(900);
  }
  const skip = (p, s) => p.evaluate(s => { window.__off += s * 1000; }, s);
  const p = await open({ rewarded: 'test-r', interstitial: 'test-i' }); await enter(p); ok(await n(p) === 0, '첫 화면에서 광고');
  await skip(p, 200);
  for (let k = 1; k <= 6; k++) { await end(p); await p.locator(GO).first().tap(); await p.waitForTimeout(900); log.push(await n(p)); await enter(p); await skip(p, 200); }
  ok(log.join() === '0,0,0,1,1,2', '간격 규칙: ' + log); ok(await p.evaluate(() => window.__play()), '광고 뒤 판이 안 시작됨');
  // 쉬기 → 계속하기에서는 안 나옴
  await skip(p, 999); await p.evaluate(() => window.__sdk.back()); await p.waitForTimeout(800); if (await p.locator(GO).count()) { await p.locator(GO).first().tap(); await p.waitForTimeout(500); } ok(await n(p) === 2, '쉬기에서 광고'); await enter(p);
  // 광고가 떠 있는 동안 두 번 누르기·뒤로가기
  await end(p); await p.locator(GO).first().tap(); await p.waitForTimeout(500); await enter(p); await skip(p, 200); await end(p); await p.evaluate(() => { window.__sdk.wait = 1500; }); const m = await n(p); await p.locator(GO).first().tap(); await p.waitForTimeout(300);
  const c = await p.locator(GO).count(); ok(c > 0, '광고 중에 창이 닫힘'); if (c) await p.locator(GO).first().tap(); ok(await p.evaluate(() => window.__sdk.open && window.__sdk.back()) === true, '광고 중 뒤로가기'); await p.waitForTimeout(2000); ok(await n(p) === m + 1, '광고 두 번: ' + (await n(p) - m)); await enter(p); ok(await p.evaluate(() => window.__play()), '긴 광고 뒤 시작 안 됨');
  // 광고가 없거나 오류·무응답이어도 다음 판으로
  for (const mode of ['notready', 'fail', 'throw', 'hang']) {
    await skip(p, 200); await p.evaluate(m => { window.__sdk.ready = m !== 'notready'; window.__sdk.mode = m; }, mode); await end(p); await p.locator(GO).first().tap(); await p.waitForTimeout(mode === 'hang' ? 11300 : 600); await enter(p); await skip(p, 200);
    await end(p); const t = Date.now(); await p.locator(GO).first().tap(); if (mode === 'hang') await p.waitForTimeout(10600); await p.waitForTimeout(700); await enter(p); ok(await p.evaluate(() => window.__play()), mode + '에서 막힘'); if (mode !== 'hang') ok(Date.now() - t < 6000, mode + ' 느림');
  }
  const had = await n(p); await p.close();
  // 보상형 광고를 본 직후에는 안 나옴
  const q = await open({ rewarded: 'test-r', interstitial: 'test-i' }); await enter(q); await skip(q, 300); await end(q); await q.locator(GO).first().tap(); await q.waitForTimeout(900); await enter(q); await skip(q, 300);
  await q.evaluate(() => window.__end()); await q.waitForTimeout(400); const before = await n(q); if (slug !== 'fish-bread') { const got = await q.evaluate(() => new Promise(r => window.GAME_ADS.rewarded(r))); ok(got === true, '보상형'); if (slug === 'sand-jar') { await q.locator('[data-a="quit"]:visible').first().waitFor(); await q.waitForTimeout(500); await q.locator('[data-a="quit"]:visible').first().tap(); } await q.locator(GO).first().waitFor(); await q.waitForTimeout(900); await q.locator(GO).first().tap(); await q.waitForTimeout(800); ok(await n(q) === before, '보상형 직후 전면 광고'); } await q.close();
  // 전면 광고 ID가 없으면 예전 그대로
  const z = await open({ rewarded: '', interstitial: '' }); await enter(z); await skip(z, 999); for (let k = 0; k < 2; k++) { await z.evaluate(() => window.__end()); await z.waitForTimeout(400); await z.locator(GO).first().waitFor(); await z.waitForTimeout(900); await z.locator(GO).first().tap(); await z.waitForTimeout(500); await enter(z); } ok(await n(z) === 0 && await z.evaluate(() => !window.GAME_ADS && window.__sdk.load === 0), 'ID 없는데 광고'); ok(await z.evaluate(() => window.__play()), 'ID 없을 때 시작 안 됨');
  await x.close(); if (errs.length) bad.push('오류 ' + [...new Set(errs)].slice(0, 3).join(' | ')); console.log((bad.length ? '✗ ' : '✓ ') + slug + ' [' + log + '] 전면 ' + had + (bad.length ? '\n   - ' + bad.join('\n   - ') : '')); return bad.length;
}
(async () => { const L = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(END), b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] }); let f = 0; for (const s of L) { try { f += await one(b, s) ? 1 : 0; } catch (e) { f++; console.log('✗ ' + s + ' ' + String(e.message).split('\n').slice(0, 3).join(' ')); } } await b.close(); console.log(f ? f + '개 실패' : '모두 통과'); process.exit(f ? 1 : 0); })();
