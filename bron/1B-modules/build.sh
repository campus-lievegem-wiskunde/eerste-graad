#!/bin/bash
# 1B Modules bouwen: bron/1B-modules/build.sh [1 2 3 4 5]   (REPO= pad naar de repository, standaard twee mappen hoger)
# Plakt de motor (bron/), de kaarten van de module (m<n>/) en de opbouw aan elkaar tot 1B/modules/<map>/inhoud.js.
set -e
cd "$(dirname "$0")"
REPO=${REPO:-../..}
declare -A MAP=( [1]=module-1-getallen [2]=module-2-rekenen [3]=module-3-lengte [4]=module-4-inhoud [5]=module-5-grafieken [6]=module-6-escaperoom )
for n in "${@:-1}"; do
  d="$REPO/1B/modules/${MAP[$n]}"; mkdir -p "$d"
  cat bron/00_motor.js bron/[1-4]*.js m$n/[5-8]*.js bron/90_opbouw.js > "$d/inhoud.js"
  node --check "$d/inhoud.js"
  echo "gebouwd: $d/inhoud.js ($(wc -c < "$d/inhoud.js") bytes)"
done
