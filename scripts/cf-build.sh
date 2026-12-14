#!/usr/bin/env bash
# Cloudflare Pages 빌드: 사이트에 올릴 파일만 dist/ 로 복사한다.
# (작업 문서·규칙 원본·서버 코드·앱 소스는 올리지 않는다)
set -euo pipefail
rm -rf dist
mkdir dist
for f in ./* ./.well-known ./_headers ./_redirects; do
  [ -e "$f" ] || continue
  name="${f#./}"
  case "$name" in
    CLAUDE.md|README.md|firestore.rules|i18n-src|android|seo-src|api|functions|scripts|dist|node_modules|vercel.json|package.json|package-lock.json|wrangler.toml) continue ;;
  esac
  cp -R "$f" dist/
done
find dist -name '__pycache__' -type d -prune -exec rm -rf {} + 
find dist -name '*.py' -delete
echo "dist 파일 수: $(find dist -type f | wc -l)"
