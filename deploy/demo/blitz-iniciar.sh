#!/bin/sh
set -eu
if [ "$#" -ne 0 ]; then
  echo 'Blitz requiere el arranque de la demo con su inicializador.' >&2
  exit 64
fi
node deploy/demo/legajo-init.mjs
exec python3 -B deploy/demo/legajo.py
