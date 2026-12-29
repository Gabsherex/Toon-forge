set -eu
cd "$(dirname "$0")"
"${ZIG:-zig}" c++ -target wasm32-freestanding -nostdlib -mbulk-memory -ffp-contract=off -O3 -Wl,--no-entry -Wl,--export=decode -Wl,--export=buffer -Wl,--export=palette -Wl,--export=fire -Wl,--export=input -Wl,--export=water -Wl,--export-memory fx.cpp -o fx.wasm
python - <<'PY'
from pathlib import Path
import base64
Path('core.js').write_text("""Forge.cpp = (() => {
 try {
 const bytes=Uint8Array.from(atob('%s'), c=>c.charCodeAt(0))
 return new WebAssembly.Instance(new WebAssembly.Module(bytes),{env:{seno:Math.sin,cosseno:Math.cos}}).exports
 } catch(err){ console.warn('C++ indisponível',err);return null }
})();\n"""%base64.b64encode(Path('fx.wasm').read_bytes()).decode())
PY
