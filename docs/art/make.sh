#!/bin/sh
# Draws every figure again, in about 10 minutes on 4 cores. Needs the packages and the font named in README.md.
# Q is the quality: "Q=.5 sh make.sh" is a quick test.
export Q=${Q:-1} RAW=${RAW:-raw/}; P=${PYTHON:-python3}; mkdir -p "$RAW"
$P sprites.py snow &
printf '%s\n' still tbar chair goods gondola tbar-empty chair-empty goods-empty gondola-empty grip clip sign3 sign5 $(printf 'walk%02d ' 0 1 2 3 4 5 6 7 8 9 10 11) letter-w letter-e letter-g letter-l letter-o letter-s post fir0 fir1 fir2 rock0 rock1 peak0 peak1 top mast base base-shade man-shade tbar-shade chair-shade gondola-shade goods-shade g-still g-tbar g-chair g-gondola g-goods $(printf 'g-walk%02d ' 0 1 2 3 4 5 6 7 8 9 10 11) $(printf '%s ' f-front f-pick f-wait f-wrong f-top f-wave g-front g-pick g-wait g-wrong g-top g-wave) $(printf 'bag-%s ' thermos gurkerl ersatz semmel bier krapfen zeitung) | xargs -P 3 -n 3 $P sprites.py
wait
$P pack.py
