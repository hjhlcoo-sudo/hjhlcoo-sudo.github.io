#!/bin/sh
# 빌드 후 결과물을 저장소 루트로 복사 (GitHub Pages가 루트를 공개)
set -e
cd "$(dirname "$0")"
python3 build.py
python3 - <<'PY'
import shutil
from pathlib import Path
src, dst = Path("docs"), Path("..")
keep = {"_src", ".git", ".gitignore", "play"}
for p in dst.iterdir():
    if p.name in keep: continue
    shutil.rmtree(p) if p.is_dir() else p.unlink()
for p in src.iterdir():
    (shutil.copytree if p.is_dir() else shutil.copy2)(p, dst / p.name)
print("deployed to repo root")
PY
