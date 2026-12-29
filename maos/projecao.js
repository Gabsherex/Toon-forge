// Profundidade local ortográfica. As duas mãos compartilham o rasterizador.
Forge.hands3D = (() => {
  const { sin, cos, sqrt, hypot, min, max, PI, round, abs } = Math,
    rad = PI / 180;
  const W = 600,
    H = 600,
    surface = document.createElement("canvas");
  surface.width = W;
  surface.height = H;
  const ctx = surface.getContext("2d"),
    image = ctx.createImageData(W, H),
    depth = new Float32Array(W * H),
    id = new Uint8Array(W * H);
  let scale, yaw, ox, oy;
  function start(degrees, zoom, x, y) {
    yaw = degrees * rad;
    scale = zoom;
    ox = x;
    oy = y;
    id.fill(0);
    depth.fill(-10000);
  }
  function project([x, y, z]) {
    return [
      ox + scale * (x * cos(yaw) + z * sin(yaw)),
      oy + y * scale,
      scale * (z * cos(yaw) - x * sin(yaw)),
    ];
  }
  function dot(p, r, k) {
    const [x, y, z] = project(p);
    r *= scale;
    for (let j = max(0, Math.ceil(y - r)); j <= min(H - 1, y + r); j++) {
      let b = j - y,
        h = r * r - b * b,
        q = sqrt(h);
      for (let i = max(0, Math.ceil(x - q)); i <= min(W - 1, x + q); i++) {
        const a = i - x,
          d = sqrt(max(0, h - a * a)),
          n = j * W + i;
        if (z + d > depth[n]) {
          depth[n] = z + d;
          id[n] = k;
        }
      }
    }
  }

  function tube(a, b, r, s, k = 1) {
    // Máximo de profundidade ao longo de uma cápsula de raio variável.
    const [x, y, z] = project(a),
      [X, Y, Z] = project(b);
    const dx = X - x,
      dy = Y - y,
      dz = Z - z,
      R = r * scale,
      S = s * scale,
      dr = S - R;
    const h = dx * dx + dy * dy - dr * dr;
    if (h < 0.001) {
      dot(a, r, k);
      dot(b, s, k);
      return;
    }
    const q = dz / sqrt(h * (h + dz * dz));
    const from = max(0, Math.ceil(min(x - R, X - S))),
      to = min(W - 1, max(x + R, X + S));
    for (
      let j = max(0, Math.ceil(min(y - R, Y - S)));
      j <= min(H - 1, max(y + R, Y + S));
      j++
    ) {
      const py = j - y;
      for (let i = from; i <= to; i++) {
        const px = i - x,
          base = R * R - px * px - py * py,
          u = (px * dx + py * dy + R * dr) / h;
        const top = base + h * u * u;
        if (top < 0) continue;
        const v = min(1, max(0, u + q * sqrt(top))),
          d = top - h * (v - u) * (v - u);
        if (d < 0) continue;
        const zz = z + v * dz + sqrt(d),
          n = j * W + i;
        if (zz > depth[n]) {
          depth[n] = zz;
          id[n] = k;
        }
      }
    }
  }
  const skin = [247, 203, 178],
    ink = [75, 44, 46],
    shadow = [239, 169, 136],
    nail = [255, 224, 204],
    gold = [255, 202, 73];
  function paint(c, w) {
    const bytes = image.data,
      w2 = round(w * 0.7),
      offsets = [
        w,
        -w,
        w * W,
        -w * W,
        w2 * (W + 1),
        -w2 * (W + 1),
        w2 * (W - 1),
        -w2 * (W - 1),
      ];
    for (let i = 0; i < id.length; i++) {
      const k = id[i];
      bytes[i * 4 + 3] = k ? 255 : 0;
      if (!k) continue;
      const z = depth[i];
      let line = false;
      for (const d of offsets) {
        const other = id[i + d];
        if (
          !other ||
          (other !== 2 && z - depth[i + d] > w * (scale > 3 ? 7 : 4.8)) ||
          (k === 2 && other !== 2)
        ) {
          line = true;
          break;
        }
      }
      if (!line && k >= 4) {
        const l = round(w * 0.42);
        for (const d of [l, -l, l * W, -l * W]) {
          const m = id[i + d];
          if (m >= 4 && k !== m && (scale < 3 || (i / W - oy) / scale > -19)) {
            line = true;
            break;
          }
        }
      }
      const slope =
        depth[i - 3] - depth[i + 3] + depth[i - 3 * W] - depth[i + 3 * W];
      const color = line
        ? ink
        : k === 2
          ? gold
          : k === 3
            ? nail
            : slope > 9
              ? shadow
              : skin;
      for (let j = 0; j < 3; j++) bytes[i * 4 + j] = color[j];
    }
    // Retirar fragmentos de linha menores que a espessura do traço.
    for (let i = 0; i < id.length; i++) {
      if (id[i] === 0 || bytes[i * 4] !== ink[0]) continue;
      let count = 0;
      for (let j = i - 2 * W; j <= i + 2 * W; j += W)
        for (let d = -2; d <= 2; d++)
          if (id[j + d] && bytes[(j + d) * 4] === ink[0]) count++;
      if (count < 9) bytes[i * 4 + 1] = 0;
    }
    for (let i = 0; i < id.length; i++)
      if (id[i] && bytes[i * 4 + 1] === 0) {
        const rgb = id[i] === 2 ? gold : skin;
        for (let j = 0; j < 3; j++) bytes[i * 4 + j] = rgb[j];
      }
    ctx.putImageData(image, 0, 0);
    c.save();
    c.imageSmoothingQuality = "high";
    c.drawImage(surface, -ox / scale, -oy / scale, W / scale, H / scale);
    c.restore();
  }
  function blend(a, b, t) {
    return a.map((v, i) => v + t * (b[i] - v));
  }
  function chain(points, widths, part = 1) {
    for (let j = 1; j < points.length; j++)
      tube(points[j - 1], points[j], widths[j - 1], widths[j], part);
  }
  function unha(a, b, normal, r) {
    const offset = (t) => blend(a, b, t).map((v, i) => v + normal[i] * r * 0.6);
    tube(offset(0.55), offset(0.94), r * 0.52, r * 0.54, 3);
  }
  // Extensão do punho na tangente do antebraço. Corte sob o tecido.
  function wrist(point, arm, r, unit) {
    const [x, y, z] = project(point),
      dx = cos(arm),
      dy = sin(arm);
    const length = unit * scale * 13;
    r *= scale;
    for (let j = round(y - length - r); j < y + length + r; j++)
      for (let i = round(x - length - r); i < x + length + r; i++) {
        const u = (x - i) * dx + (y - j) * dy,
          v = (y - j) * dx - (x - i) * dy;
        if (u > length || u < 0 || abs(v) > r) continue;
        const n = j * W + i,
          top = z + sqrt(r * r - v * v);
        if (top > depth[n]) {
          id[n] = 1;
          depth[n] = top;
        }
      }
  }
  function free(c, deg, pose, arm,tipo) {
    if(perfil(tipo))return variante(c,deg,pose,arm,tipo);
    start(deg, 1.88, 300, 489);
    const [, , , , thumb, v, pinch] = pose;
    tube([0, 0, 0], [0, -49, 0], 31, 38);
    wrist([0, 0, 0], arm, 31, 1 / 0.305);
    for (let i = -4; i <= 4; i++) {
      tube(
        [i * 5, -37 - abs(i) * 3, 0],
        [i * 10.6, -91 + abs(i) * 1.6, 0],
        25,
        25 - abs(i) * 0.85,
      );
    }
    for (let i = 0; i < 4; i++) {
      const root = [
          [-46, -87, 0],
          [-16, -98, 0],
          [15, -101, 0],
          [46, -94, 0],
        ][i],
        r = [14.4, 15.9, 16.4, 15.6][i];
      const bend = pose[i],
        fan = ([-18, -6, 5, 15][i] + [0, 0, -18, 2][i] * v) * (1 - bend) * rad;
      let p = root,
        angle = 0;
      const path = [p];
      for (let j = 0; j < 3; j++) {
        const length = [78, 98, 108, 96][i] * [0.43, 0.32, 0.25][j];
        angle = rad * ([5, 11, 19][j] + bend * [73, 151, 217][j]);
        p = [
          p[0] + sin(fan * (1.18 - 0.28 * j)) * length * cos(angle),
          p[1] - cos(fan) * length * cos(angle),
          p[2] + sin(angle) * length,
        ];
        if (i === 3)
          p = blend(
            p,
            [
              [36, -135, -9],
              [10, -161, -4],
              [-15, -151, 0],
            ][j],
            pinch,
          );
        path.push(p);
      }
      chain(path, [r * 1.04, r, r * 0.94, r * 0.9], 4 + i);
      unha(path[2], path[3], [0, -sin(angle), -cos(angle)], r * 0.87);
    }
    const thumbPath = [
      [32, -35, 6],
      [56, -57, 20],
      [85, -73, 28],
      [110, -81, 33],
    ].map((p, i) =>
      blend(
        blend(
          p,
          [
            [29, -37, 11],
            [52, -59, 46],
            [28, -75, 80],
            [-3, -82, 83],
          ][i],
          thumb,
        ),
        [
          [32, -37, 10],
          [73, -68, 32],
          [72, -106, 47],
          [48, -139, 50],
        ][i],
        pinch,
      ),
    );
    chain(thumbPath, [26, 21, 18, 16]);
    unha(
      thumbPath[2],
      thumbPath[3],
      blend(
        blend([0.25, 0.55, -0.8], [0.15, 0.15, 0.95], thumb),
        [0.45, -0.2, 0.86],
        pinch,
      ),
      16,
    );
    paint(c, 8);
    // As dobras pertencem à face palmar.
    if (cos(yaw) > 0.25) {
      c.save();
      c.globalAlpha =
        min(1, (cos(yaw) - 0.25) * 1.6) * (1 - thumb) * (1 - pinch);
      c.scale(cos(yaw), 1);
      c.translate(22 * Math.tan(yaw), 0);
      c.lineWidth = 5;
      c.strokeStyle = "#b36551";
      c.lineCap = "round";
      c.stroke(new Path2D("M26 -71 Q9 -66 9 -44 M-37 -86 Q-23 -89 -9 -83"));
      c.restore();
    }
  }
  function cane(c, deg, arm,tipo) {
    start(deg, 5.65, 297, 380);
    // A cabeça de metal permanece no eixo da haste.
    const r = 23.25 * scale;
    for (let j = round(oy - 22 * scale); j < oy + 6 * scale; j++) {
      const y = ((j - oy) / scale + 8) / 13.75;
      for (let i = round(ox - r); i < ox + r; i++) {
        const top = 1 - y * y - ((i - ox) / r) ** 2;
        if (top > 0) {
          id[j * W + i] = 2;
          depth[j * W + i] = r * sqrt(top);
        }
      }
    }
    if(perfil(tipo))return apoio(c,tipo,arm);
    tube([-28, -32, 0], [-14, -30, 0], 10.4, 11);
    wrist([-28, -32, 0], arm, 10.4, 1);
    for (let i = -3; i <= 3; i++)
      tube([-17, -29, i * 2.3], [11 - abs(i), -26, i * 3.35], 9.3, 8.2);
    chain(
      [
        [-21, -27, -3],
        [-25, -17, -11],
        [-20, -6, -14],
        [-15, -4, -13],
      ],
      [8, 7, 6, 5.4],
    );
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 11.5,
        dy = [-3, 1, 0, -5][i],
        z = [16, 23, 23, 16][i];
      const path = [
        [x * 0.82 - 1, -26, 5],
        [x, -23, z - 4],
        [x + 1, -14, z + 2],
        [x, -5 + dy, z + 3],
      ];
      chain(path, [6.35, 6.25, 6.1, 5.7], 4 + i);
      unha(path[2], path[3], [0, 0, 1], 5.4);
    }
    paint(c, 10);
  }
  /* ANATOMIA */
 return {free,cane,perfis,perfil,estrutura};
})();
