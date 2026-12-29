#!/bin/bash
set -eu
cd "$(dirname "$0")"
(cd cenas/aro && python mix.py && python montar_player.py)
python render.py cenas/aro/projeto.json Aro.mp4
