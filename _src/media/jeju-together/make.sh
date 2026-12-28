#!/bin/sh
# cut.py로 안 되는 두 소리(CC0). 파도 네 개를 겹쳐 11초짜리 이어지는 파도로, 발전기 소리를 낮게 걸러 스쿠터로. SFX=<푼 폴더>/public/sounds sh make.sh
O="$SFX/opengameart/ocean_wave"; cd "$(dirname "$0")" || exit 1; E="-ac 1 -ar 48000 -c:a libopus"
ffmpeg -v error -y -i "$O-1.mp3" -i "$O-3.mp3" -i "$O-4.mp3" -i "$O-2.mp3" -filter_complex "[0]afade=t=in:d=0.3,afade=t=out:st=2.6:d=0.8[a];[1]afade=t=in:d=0.3,afade=t=out:st=1.4:d=0.8,adelay=3000[b];[2]afade=t=in:d=0.3,afade=t=out:st=2.4:d=0.8,adelay=5400[c];[3]afade=t=in:d=0.3,afade=t=out:st=1.2:d=0.8,adelay=8800[d];anoisesrc=d=11:c=brown:a=0.16,lowpass=f=900[n];[a][b][c][d][n]amix=inputs=5:normalize=0:duration=longest,atrim=0:11" $E -b:a 40k wave_0.ogg
ffmpeg -v error -y -i "$SFX/freesound/generator-1.mp3" -filter_complex "lowpass=f=420,lowpass=f=420,volume=3,asplit[a][b];[a]atrim=2.4:2.8,asetpts=PTS-STARTPTS,afade=t=out:d=0.4[t];[b]atrim=0.4:2.4,asetpts=PTS-STARTPTS,afade=t=in:d=0.4[h];[h][t]amix=inputs=2:normalize=0:duration=first" $E -b:a 32k motor_0.ogg
ls -l wave_0.ogg motor_0.ogg
