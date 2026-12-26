#!/usr/bin/env bash
# Makes the small copies the page shows. Run it after scripts/cache_tweets.mjs or after you add a picture. Needs cwebp and ImageMagick.
#   bash scripts/shrink-pictures.sh
# media/x keeps the originals. media/t holds faces and 64 px chat pictures. media/m holds the 800 px card pictures.
set -euo pipefail
cd "$(dirname "$0")/../site"
mkdir -p media/t media/m
export LC_ALL=C
one() { # source, target, width, quality
  [ -f "$2" ] || cwebp -quiet -mt -q "$4" -resize "$3" 0 "$1" -o "$2"
}
square() { # source, target, size
  [ -f "$2" ] || { magick "$1" -resize "$3x$3^" -gravity center -extent "$3x$3" png:- | cwebp -quiet -q 82 -o "$2" -- -; }
}
post() { # one file of media/x
  local n="${1%.*}" w
  case "$n" in
    av-*) square "media/x/$1" "media/t/$n.webp" 96 ;;
    *) square "media/x/$1" "media/t/$n.webp" 160
       w=$(magick identify -format "%w" "media/x/$1"); one "media/x/$1" "media/m/$n.webp" $(( w < 800 ? w : 800 )) 84 ;;
  esac
}
still() { one "$1" "${1%.webp}-800.webp" 800 84; }
export -f one square post still
ls media/x | xargs -P 8 -n 1 bash -c 'post "$0"'
ls img/real/*.webp | grep -v -- '-800' | xargs -P 8 -n 1 bash -c 'still "$0"'
# phones show a square of the hero and the right side of each banner, so they get just that part
crop() { # source, target, geometry, resize
  [ -f "$2" ] || magick "$1" -crop "$3" +repage -resize "$4" png:- | cwebp -quiet -q 84 -o "$2" -- -
}
for f in img/banner-*.webp; do case "$f" in *-phone.webp) ;; *) crop "$f" "${f%.webp}-phone.webp" 1408x640+512+0 x480 ;; esac; done
crop img/hero.webp img/hero-phone.webp 1080x1080+672+0 1080x
[ -f img/poteto-icon.webp ] || magick img/poteto-anime.webp -resize 140x png:- | cwebp -quiet -q 84 -o img/poteto-icon.webp -- -
echo "pictures: $(ls media/t | wc -l | tr -d ' ') small, $(ls media/m | wc -l | tr -d ' ') card size"
