#!/bin/bash
set -e
python render.py
python mix.py
ffmpeg -y -loglevel error -framerate 25 -i frames/%03d.png -i efeitos.wav -c:v libx264 -crf 14 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart Aro.mp4
