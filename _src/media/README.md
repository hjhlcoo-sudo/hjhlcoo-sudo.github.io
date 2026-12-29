# 무료 소리·음악·글꼴 묶음 (2026-12-28부터)
사용자가 "연결할 수 있는 무료는 모두 써서 품질을 높이자"고 해서, 상업적으로 써도 되는 무료 재료만 골라 쓴다. 새 게임과 고치는 게임에 이 방식을 쓸 것.

## 재료와 라이선스 (게임에 들어가는 것)
| 재료 | 라이선스 | 받는 곳 |
|---|---|---|
| 효과음 997개 `game-sound-effects` | CC0 1.0 (표시 의무 없음) | `npm pack game-sound-effects` |
| 주아 글꼴 | SIL OFL 1.1 (`fonts/jua-OFL.txt`를 같이 둘 것, 글꼴만 따로 팔면 안 됨) | `npm pack @fontsource/jua` → `fonts/jua.woff2`로 합쳐 둠 |
| 악기 소리 GeneralUser GS | 만든 음악은 상업적으로 써도 됨. 악기 파일(.sf2)은 저장소와 게임에 넣지 않고 구운 소리만 넣음 | `npm pack generaluser` |
| (삼한쟁패) 위의 악기 소리와 CC0 효과음을 `_src/wip/samhan/bgm/`에서 따로 구움 | 위와 같음 | `bgm/bake.mjs`, `master.py`, `cut.py` 머리말 |
| 음악 굽는 도구 spessasynth_core | Apache-2.0 (굽기에만 씀) | `npm pack spessasynth_core` |
| three.js (입체 그래픽) | MIT (`lib.js`에 이름이 남아 있어야 함) | `npm pack three`, esbuild로 `lib.entry.js`를 묶음 |

새 재료를 더할 때는 CC0, MIT, OFL처럼 상업적 이용이 분명한 것만 쓰고 이 표에 적을 것. 돈이 들거나 비상업용(NC)인 것은 쓰지 않는다.

## 만드는 순서
1. `_src/media/<slug>/media.json`: `font`, `music`(배경 음악 이름과 크기), `vol`(효과음 크기), `cut`(효과음 자르는 표)
2. 효과음: `SFX=<푼 폴더>/public/sounds python3 _src/media/cut.py <slug>`
3. 음악: `<slug>/score.mjs`에 악보를 쓰고 `SF=… SP=… node _src/media/music.mjs <slug>` (자세한 것은 파일 머리말)
4. 묶기: `pip install fonttools brotli` 뒤 `python3 _src/media/build.py <slug>` → `play/<slug>/media.js`와 음악 파일. 만드는 중인 게임은 `--wip`. **게임 글이 바뀌면 다시 할 것**(글꼴에 쓰는 글자만 들어감)
5. `python3 _src/build_store.py <slug>`가 `media.js`(와 `lib.js`)를 알아서 불러오게 함

## 게임에서 쓰는 법 (`player.js`)
- `G.snd('이름', 크기, 빠르기, 최소 간격, 늦추기)`: 소리를 못 쓰면 false → 예전 `G.tone`으로 내면 됨
- `G.flow('이름', 크기)`: 물·바람처럼 이어지는 소리. 매 프레임 불러도 됨
- `G.music('이름' 또는 null)`: 배경 음악 바꾸기. `G.stems([이름…], [크기…])`: 여러 겹을 함께 돌리며 하나씩 키우기
- `G.sfx('tap'·'win'·'over'·'good')`은 같은 이름의 소리가 묶음에 있으면 그것으로 남
- 채팅처럼 아무 글자나 나오는 게임은 media.json에 `"fontAll": 1`(한글 전부, 약 360KB)
- 글꼴은 `GameFont`. 글꼴이 준비되면 `<html class="gf">`가 됨
- 리듬 게임처럼 빠르기가 바뀌는 음악은 악기를 음 하나씩 굽고(`score.mjs`에 `trim: 1`), 게임이 `G.media().B['gaya63']`의 소리 조각을 가까운 음으로 골라 박자에 맞춰 예약한다. 예: `_src/media/dokkaebi-beat/score.mjs`와 `200-beat.html`의 `tone`
