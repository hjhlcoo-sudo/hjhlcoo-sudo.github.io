/* 게임 음악 굽기: 악보(js) → 악기 소리 → ogg. 게임에는 구워진 소리만 들어간다(악기 파일은 저장소에 넣지 않음)
   준비: 빈 폴더에서 `npm pack generaluser spessasynth_core`를 풀고 (spessasynth_core 안에서 npm i --omit=dev)
   SF=<generaluser 폴더>/GeneralUser.sf2 SP=<spessasynth_core 폴더> node _src/media/music.mjs mole-stream [이름]
   악보: _src/media/<slug>/score.mjs 의 export default { 이름: { bpm, beats, loop, tail, kbps, tr: [{ p 악기, v 세기, pan, rev, d: [[박, 음, 길이, 세기]...] }] } }
   악기 번호는 General MIDI(0부터). ch: 9면 북 묶음. trim이면 앞의 빈 소리를 잘라 박자에 딱 맞게 하고 끝을 부드럽게(악기를 음 하나씩 구울 때). loop면 두 번 돌려 뒤쪽을 잘라 이음매가 없게 한다 */
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { pathToFileURL } from 'url';
const [slug, only] = process.argv.slice(2), D = path.dirname(new URL(import.meta.url).pathname), SP = await import(pathToFileURL(path.join(process.env.SP, 'dist/index.js'))), R = 48000;
const score = (await import(pathToFileURL(path.join(D, slug, 'score.mjs')))).default, buf = fs.readFileSync(process.env.SF), bank = SP.SoundBankLoader.fromArrayBuffer(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length));
for (const [name, s] of Object.entries(score)) {
  if (only && only !== name) continue; const sy = new SP.SpessaSynthProcessor(R, { eventsEnabled: false }); sy.soundBankManager.addSoundBank(bank, 'main'); await sy.processorInitialized;
  const b = 60 / s.bpm, len = s.beats * b, n = s.loop ? 2 : 1, ev = []; let c = 0;
  s.tr.forEach(t => { const ch = t.ch ?? (c === 9 ? ++c : c); if (t.ch === undefined) c = ch + 1; if (ch !== 9) sy.programChange(ch, t.p); sy.controllerChange(ch, 7, t.v ?? 90); sy.controllerChange(ch, 10, t.pan ?? 64); sy.controllerChange(ch, 91, t.rev ?? 40); for (let k = 0; k < n; k++) for (const [at, m, d, v] of t.d) for (const q of [].concat(m)) { const T = at * b + k * len; ev.push([T, 1, ch, q, v ?? 90], [T + (d ?? .5) * b, 0, ch, q]); } });
  ev.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const tot = Math.ceil((len * n + (s.loop ? 0 : s.tail ?? 1.2)) * R), L = new Float32Array(tot), Q = new Float32Array(tot); let p = 0, i = 0;
  while (p < tot) { while (i < ev.length && ev[i][0] * R <= p) { const e = ev[i++]; e[1] ? sy.noteOn(e[2], e[3], e[4]) : sy.noteOff(e[2], e[3]); } const m = Math.min(tot - p, 64); sy.process(L, Q, p, m); p += m; }
  let a = s.loop ? Math.round(len * R) : 0; if (s.trim) { let q = 0; for (const x of L) q = Math.max(q, Math.abs(x)); a = Math.max(0, L.findIndex(x => Math.abs(x) > q * .12) - 96); const f = Math.round(.05 * R); for (const z of [L, Q]) for (let k = 0; k < f; k++) z[tot - 1 - k] *= k / f; } const l = L.subarray(a), r = Q.subarray(a); let pk = 0; for (let k = 0; k < l.length; k++) pk = Math.max(pk, Math.abs(l[k]), Math.abs(r[k])); const w = Buffer.alloc(l.length * 4); for (let k = 0; k < l.length; k++) { w.writeInt16LE(Math.round(l[k] / pk * .9 * 32767), k * 4); w.writeInt16LE(Math.round(r[k] / pk * .9 * 32767), k * 4 + 2); }
  const o = path.join(D, slug, name + '.ogg'); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(R), '-ac', '2', '-i', '-', '-c:a', 'libopus', '-b:a', (s.kbps ?? 48) + 'k', ...(s.mono ? ['-ac', '1'] : []), o], { input: w, maxBuffer: 1e9 }); console.log(name, (l.length / R).toFixed(3) + 's', 'peak', pk.toFixed(2), fs.statSync(o).size);
}
