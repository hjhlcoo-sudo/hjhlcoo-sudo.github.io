// 바가지 쓴 서생원 밤별 화면만 보기: OUT=<폴더> NS=7,24,0 [W=390 H=844] [K=솜씨] node _src/wip/test/gourd-mouse-peek.js (0은 첫 화면)
const { open, HOOK, E, wait, run } = require('./gourd-mouse-lib');
const {FULL}=require('./gourd-mouse');
(async()=>{const w=+process.env.W||390,h=+process.env.H||844;
for(const n of process.env.NS.split(',').map(Number)){const p=await open('gourd-mouse',{width:w,height:h},{hook:HOOK,ls:FULL(Math.max(n,41))});await wait(p,1200);if(n===0){await p.screenshot({path:`${process.env.OUT}/p${w}-home.png`});await p.b.close();continue;}
await E(p,n=>__t.start(n),n);await wait(p,300);await p.tap('#sb [data-a="res"]');await wait(p,700);await p.screenshot({path:`${process.env.OUT}/p${w}-${n}-a.png`});
const U=(process.env.U||'g.t>4;;g.p.cov>=1&&g.p.covT>.4&&!g.p.hid;;g.es.some(e=>e.st==="chase")').split(';;');let i=0;for(const u of U){const r=await run(p,25000,u,+process.env.K||.6,true);await p.screenshot({path:`${process.env.OUT}/p${w}-${n}-${++i}.png`});if(r===1)break;}
console.log(n,p.errs);await p.b.close();}process.exit()})();
