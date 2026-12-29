// Coordenadas normalizadas em uma área de 960 × 540.
Forge.fx = (() => {
  const { sin, cos, PI, exp, max, min, hypot } = Math,
    T = 2 * PI;
  function ellipse(c, x, y, w, h, col, a = 0, line = 0) {
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, T);
    if (line) {
      c.strokeStyle = col;
      c.lineWidth = line;
      c.stroke();
    } else {
      c.fillStyle = col;
      c.fill();
    }
  }
  // Advecção semi-lagrangiana. Reconstruir a janela anterior torna o acesso aleatório determinístico.
  const cache = new WeakMap();
  function flame(c, p, f) {
    const w = 480,
      h = 270,
      field = new Float32Array(w * h),
      tmp = new Float32Array(w * h);
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const ctx = off.getContext("2d"),
      im = ctx.createImageData(w, h);
    let src = field,
      dst = tmp;
    const previous = cache.get(c.canvas);
    const reuse =
      previous &&
      previous.frame === f - 1 &&
      previous.force === p.force &&
      previous.frames === p.frames;
    if (reuse) src.set(previous.src);
    let painted = false;
    if (
      Number.isFinite(p.force) &&
      p.force >= 0 &&
      p.force <= 2 &&
      p.backend !== "js" &&
      Forge.cpp
    ) {
      const core = Forge.cpp;
      new Float32Array(core.memory.buffer, core.input(), w * h).set(src);
      const out = core.fire(reuse ? f : f - 26, f, p.frames, p.force);
      src.set(new Float32Array(core.memory.buffer, out, w * h));
      if (
        p.palette.length === 3 &&
        p.palette.every((row) => row.length === 4)
      ) {
        new Uint8ClampedArray(core.memory.buffer, core.buffer(), 12).set(
          p.palette.flat(),
        );
        const ptr = core.palette(out === core.input() ? 0 : 1);
        im.data.set(new Uint8Array(core.memory.buffer, ptr, im.data.length));
        painted = true;
      }
    } else
      for (let k = reuse ? f : f - 26; k <= f; k++) {
        const t = (T * k) / p.frames;
        const cx = 240 + 108 * sin(2 * t),
          cy = 154 + 38 * sin(4 * t + 0.35);
        const vortices = Array.from({ length: 7 }, (_, i) => [
          240 + 132 * sin(2 * t + i * 2.3),
          117 + 72 * cos(t * 3 + i * 1.9),
          i % 2 ? 1 : -1,
        ]);
        for (let y = 1; y < h - 1; y++) {
          const drift =
            2.6 * sin(0.089 * y + 12 * t) + 1.4 * cos(0.145 * y + 18 * t);
          for (let x = 1; x < w - 1; x++) {
            let u = -3 + drift,
              v = -4.6 + 1.6 * sin(0.085 * x + 9 * t);
            for (let j = 0; j < 7; j++) {
              const a = vortices[j][0],
                b = vortices[j][1],
                dir = vortices[j][2];
              const dx = x - a,
                dy = y - b,
                q = (dir * 245) / (dx * dx + dy * dy + 500);
              u -= dy * q;
              v += dx * q;
            }
            const X = x - u * p.force,
              Y = y - v * p.force,
              i = Math.floor(X),
              j = Math.floor(Y),
              a = X - i,
              b = Y - j,
              n = j * w + i;
            let val =
              i >= 0 && i < w - 1 && j >= 0 && j < h - 1
                ? ((1 - a) * src[n] + a * src[n + 1]) * (1 - b) +
                  ((1 - a) * src[n + w] + a * src[n + w + 1]) * b
                : 0;
            const r = (x - cx) ** 2 + (y - cy) ** 2;
            dst[y * w + x] = max(
              0,
              val - 0.052,
              r < 1200 ? 1 - r / (1150 + 120 * sin(14 * t)) : 0,
            );
          }
        }
        [src, dst] = [dst, src];
      }
    cache.set(c.canvas, { frame: f, force: p.force, frames: p.frames, src });
    const colors = p.palette;
    if (!painted)
      for (let i = 0; i < src.length; i++) {
        const v = src[i] * min(1, Math.floor(i / w) / 22);
        if (v < 0.115) continue;
        im.data.set(colors[v > 0.68 ? 2 : v > 0.38 ? 1 : 0], 4 * i);
      }
    ctx.putImageData(im, 0, 0);
    c.drawImage(off, 0, 0, 960, 540);
  }
  function water(c, p, f) {
    const t = f / p.fps - 0.55,
      base = 420,
      blue = "#049cff",
      ice = "#d6faff";
    const ring = (r, h, color, width) =>
      ellipse(c, 480, base, r, h, color, 0, width);
    if (t < 0) {
      const y = base - 23 - 1500 * t * t;
      ellipse(c, 480, y, 17, 22 - 19 * t, "#62dafa", 0);
      ellipse(c, 474, y - 7, 5, 10, "white", 0.3);
      return;
    }
    for (let i = 0; i < 3; i++) {
      const s = t - 0.18 * i;
      if (s <= 0) continue;
      c.globalAlpha = max(0, 1 - s / 2.1);
      ring(35 + 220 * s, 4 + 24 * s, i === 0 ? ice : blue, 3);
      c.globalAlpha = 1;
    }
    const g = 1430,
      rise = (speed, s) => max(0, speed * p.force * s - (g * s * s) / 2);
    const radius = 149 * (1 - exp(-11 * t)) + 55 * t;
    const peak = (a) => 0.5 + 0.5 * sin(9 * a + 1.2 * cos(5 * a));
    const height = (a) =>
      rise(
        610 +
          136 * peak(a) ** 4 +
          67 * sin(5 * a) +
          26 * sin(27 * a) +
          17 * cos(41 * a),
        t,
      );
    if (t < 1.35) {
      c.globalAlpha = min(1, (1.35 - t) * 6);
      const mesh =
        p.backend !== "js" && Forge.cpp
          ? new Float64Array(
              Forge.cpp.memory.buffer,
              Forge.cpp.water(t, p.force, radius),
              6 * 361 * 4,
            )
          : null;
      for (const side of [-1, 1]) {
        for (let layer = 0; layer < 3; layer++) {
          const path = new Path2D();
          if (mesh) {
            const start = ((side < 0 ? 0 : 3) + layer) * 361 * 4;
            path.moveTo(mesh[start], mesh[start + 1]);
            for (let n = start + 4; n <= start + 1440; n += 4)
              path.lineTo(mesh[n], mesh[n + 1]);
            for (let n = start + 1440; n >= start; n -= 4)
              path.lineTo(mesh[n + 2], mesh[n + 3]);
          } else {
            for (let i = 0; i <= 360; i++) {
              const a = (side * PI * i) / 360;
              const z =
                height(a) * (1 - 0.16 * layer) * (1 - 0.46 * sin(a) ** 2);
              const r = radius + z * (0.38 + 0.09 * sin(7 * a));
              const x = 480 + r * cos(a),
                y = base + sin(a) * r * 0.094 - z;
              if (i === 0) path.moveTo(x, y);
              else path.lineTo(x, y);
            }
            for (let i = 360; i >= 0; i--) {
              const a = (side * PI * i) / 360;
              path.lineTo(
                480 + radius * cos(a),
                base + sin(a) * radius * 0.094,
              );
            }
          }
          path.closePath();
          const shade = c.createLinearGradient(0, 200, 0, 420);
          shade.addColorStop(0, side < 0 ? "#004ec1" : "#008bff");
          shade.addColorStop(1, side < 0 ? "#009cfb" : "#45cfff");
          c.fillStyle = [blue, ice, shade][layer];
          c.fill(path);
          c.strokeStyle = blue;
          c.lineWidth = layer === 0 ? 5 : 2;
          c.stroke(path);
        }
      }
      ring(radius, radius * 0.094, ice, 1.8);
    }
    c.globalAlpha = 1;
    for (let j = 0; j < 54; j++) {
      const a = j * 2.39996,
        s = t - 0.1 - 0.095 * sin(j * 31);
      if (s <= 0) continue;
      const speed = 610 + 190 * cos(13 * j) + 65 * sin(j * 7),
        z = rise(speed, s);
      if (!z) continue;
      const r = 73 + s * (198 + 99 * cos(j * 17)),
        x = 480 + r * cos(a),
        y = base - z + 0.085 * r * sin(a);
      const angle = Math.atan2(240 * cos(a), speed * p.force - g * s);
      const size = (3 + 2 * sin(j * 27)) * min(1, z / 32, s * 15);
      ellipse(c, x, y, size, size * 2, blue, angle);
      ellipse(c, x, y, size * 0.6, size * 1.45, ice, angle);
    }
    const s = t - 0.74;
    if (s > 0) {
      const z = rise(451, s);
      if (z > 0) {
        c.fillStyle = blue;
        c.beginPath();
        c.moveTo(422, base);
        c.quadraticCurveTo(478, base - 4, 470, base - z);
        c.lineTo(490, base - z);
        c.quadraticCurveTo(482, base - 4, 538, base);
        c.fill();
        ellipse(c, 480, base - z, 10, 14, ice);
      }
    }
  }
  function draw(c, p, f) {
    if (p.loop) f = f % p.frames;
    c.save();
    c.setTransform(p.width / 960, 0, 0, p.height / 540, 0, 0);
    c.clearRect(0, 0, 960, 540);
    if (p.background) {
      c.fillStyle = p.background;
      c.fillRect(0, 0, 960, 540);
    }
    (p.kind === "agua" ? water : flame)(c, p, f);
    c.restore();
    return { chains: [] };
  }
  Forge.adapters.set("fx", (cv, p) => (f) => draw(cv.getContext("2d"), p, f));
  function audit(p) {
    if (p.adapter === "camada")
      return p.layers.length === p.frames ? [] : [{ erro: "Faltam camadas" }];
    const issues = [];
    if (!(p.force >= 0.6 && p.force <= 1.1))
      issues.push({ erro: "Intensidade fora da faixa" });
    if (p.kind === "agua" && p.frames / p.fps < 3)
      issues.push({ erro: "Tempo curto para dissipação" });
    return issues;
  }
  return { draw, water, flame, audit };
})();

// Camadas esparsas RGBA em linhas horizontais. Não dependem de decodificação assíncrona.
Forge.adapters.set("camada", (cv, p) => {
  const c = cv.getContext("2d"),
    data = c.createImageData(p.width, p.height);
  return (f) => {
    const out = data.data,
      core = Forge.cpp;
    if (
      p.backend !== "js" &&
      core &&
      Uint8Array.fromBase64 &&
      out.length <= 1920 * 1080 * 4 &&
      p.layers[f].length <= 1398100
    ) {
      const bytes = Uint8Array.fromBase64(p.layers[f]);
      new Uint8Array(core.memory.buffer, core.buffer(), 1048576).set(bytes);
      const ptr = core.decode(bytes.length, p.width, p.height);
      if (!ptr) throw Error("Linha inválida");
      out.set(new Uint8Array(core.memory.buffer, ptr, out.length));
    } else {
      const raw = atob(p.layers[f]);
      out.fill(0);
      for (let i = 0; i < raw.length;) {
        const byte = () => raw.charCodeAt(i++),
          word = () => byte() + 256 * byte();
        const x = word(),
          y = word(),
          n = word();
        if (!n || x + n > p.width || y >= p.height || i + 4 * n > raw.length)
          throw Error("Linha inválida");
        let j = 4 * (x + y * p.width);
        for (let k = 0; k < 4 * n; k++) out[j++] = byte();
      }
    }
    c.putImageData(data, 0, 0);
    if (p.background) {
      c.save();
      c.globalCompositeOperation = "destination-over";
      c.fillStyle = p.background;
      c.fillRect(0, 0, p.width, p.height);
      c.restore();
    }
    return { chains: [] };
  };
});
