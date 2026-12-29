set -eu
cd "$(dirname "$0")"
g++ -std=c++17 -O3 -ffp-contract=off -shared -fPIC ssim.cpp -o libssim.so
