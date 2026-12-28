#!/bin/bash
# 打包 3D 舞台：改了 stage3d.src.js 之後跑一次，會產生 docs/stage3d.js（three.js 已經包在裡面，學生不會連到別的網站）
set -e
D="$(cd "$(dirname "$0")" && pwd)"; B="${TMPDIR:-/tmp}/stage3d-build"; mkdir -p "$B"; cd "$B"
[ -d node_modules/three ] || { npm init -y >/dev/null; npm i three@0.188.0 esbuild@0 >/dev/null; }
cp "$D/stage3d.src.js" in.js; npx esbuild in.js --bundle --minify --format=iife --global-name=S3 --target=es2020 --legal-comments=eof --outfile="$D/../../docs/stage3d.js"
ls -l "$D/../../docs/stage3d.js" | awk '{print $5" bytes"}'; gzip -c "$D/../../docs/stage3d.js" | wc -c
