#!/bin/bash
# B-modules bouwen: bron/1B-modules/build.sh [1 2 3 4 5 6 2b6 2b7]  (1B module 1-6, en de nieuwe 2B-modules 6 en 7 met dezelfde motor)   (REPO= pad naar de repository, standaard twee mappen hoger)
# Plakt de motor (bron/), de kaarten van de module (m<n>/) en de opbouw aan elkaar tot 1B/modules/<map>/inhoud.js.
set -e
cd "$(dirname "$0")"
REPO=${REPO:-../..}
declare -A MAP=( [1]=1B/modules/module-1-getallen [2]=1B/modules/module-2-rekenen [3]=1B/modules/module-3-lengte [4]=1B/modules/module-4-inhoud [5]=1B/modules/module-5-grafieken [6]=1B/modules/module-6-escaperoom [2b6]=2B/modules/module-6-escaperoom [2b7]=2B/modules/module-7-driehoek )
declare -A SRC=( [1]=m1 [2]=m2 [3]=m3 [4]=m4 [5]=m5 [6]=m6 [2b6]=m2b6 [2b7]=m2b7 )
for n in "${@:-1}"; do
  d="$REPO/${MAP[$n]}"; mkdir -p "$d"
  cat bron/00_motor.js bron/[1-4]*.js ${SRC[$n]}/[5-8]*.js bron/90_opbouw.js > "$d/inhoud.js"
  node --check "$d/inhoud.js"
  echo "gebouwd: $d/inhoud.js ($(wc -c < "$d/inhoud.js") bytes)"
done
