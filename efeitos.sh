#!/bin/bash
set -e
dest="$PWD"
cd "${SA3:?Defina SA3 com o caminho de optimized/tflite}"
efeito(){
python scripts/sa3_tflite.py --dit sm-sfx --decoder same-s --precision w8a8 --threads 2 --seed "$2" --seconds "$3" --prompt "$4" --out "$dest/$1.wav"
}
efeito latido 371 4 "An angry dog barking loudly several times, sharp distinct barks with short pauses, dry isolated close recording, clean sound effect."
efeito risada 701 4 "A little boy bursting into happy high pitched giggles and laughing playfully, only laughter, close up dry studio sound effect."
efeito lambida 425 4 "Close mic wet sloppy licking sounds, repeated quick tongue slurps of a puppy licking, isolated sound effect."
efeito passos 524 4 "Rapid footsteps running on dirt, rhythmic pattering shoes in a quick run, clean close up foley."
efeito confusao 112 2.4 "Cartoon slapstick scuffle, fast rattling and scrambling with multiple hollow bumps and crashes. Comical sound effect."
