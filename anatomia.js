// Desenho anatômico em coordenadas locais, com um único perímetro por membro.
Forge.anatomia = (() => {
  const { sin, cos, atan2, hypot, PI, abs, min, max } = Math,
    rad = PI / 180,
    turn = 2 * PI;
  const add = (p, a, r) => [p[0] + cos(a) * r, p[1] + sin(a) * r];
  const direction = (a, b) => atan2(b[1] - a[1], b[0] - a[0]);
  const distance = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
  function solve(a, b, l, m, side) {
    const phi = direction(a, b),
      d = max(abs(l - m) + 0.001, min(l + m - 0.001, distance(a, b)));
    const x = (d * d + l * l - m * m) / (2 * d);
    return [
      a,
      add(
        add(a, phi, x),
        phi + (side * PI) / 2,
        Math.sqrt(max(0, l * l - x * x)),
      ),
      add(a, phi, d),
    ];
  }
  function envelope(points, widths) {
    const p = new Path2D();
    function edge([a, b, c], [r, s, t], start) {
      const u = direction(a, b),
        v = direction(b, c),
        bend = atan2(sin(v - u), cos(v - u)),
        n = u + PI / 2,
        m = v + PI / 2;
      const ab = distance(a, b),
        bc = distance(b, c);
      const squeeze = min(
        0.7 * min(ab, bc),
        s * Math.tan(max(0, bend) / 2) + s * 0.21 * max(0, bend),
      );
      const outer = add(add(b, n, s), u, -squeeze),
        inner = add(add(b, m, s), v, squeeze);
      if (start) p.moveTo(...add(a, n, r));
      p.bezierCurveTo(
        ...add(add(a, n, r * 1.08), u, (ab - squeeze) * 0.37),
        ...add(outer, u, -(ab - squeeze) * 0.32),
        ...outer,
      );
      if (bend > 0) {
        const corner = add(
          b,
          n + bend / 2,
          min(s / Math.cos(bend / 2), hypot(s, squeeze)),
        );
        p.quadraticCurveTo(...corner, ...inner);
      } else if (bend < 0) p.arc(...b, s, n, m, true);
      p.bezierCurveTo(
        ...add(add(inner, m, s * 0.15), v, (bc - squeeze) * 0.31),
        ...add(add(c, m, t * 0.94), v, -(bc - squeeze) * 0.33),
        ...add(c, m, t),
      );
      p.arc(...c, t, m, m - PI, true);
    }
    edge(points, widths, true);
    edge([...points].reverse(), [...widths].reverse(), false);
    p.closePath();
    return p;
  }
  function group(c, x, y, a, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    fn();
    c.restore();
  }
  const ink = "#33253a",
    ivory = "#fff2d5";
  function shape(c, d, fill, stroke = ink, w = 3) {
    const p = typeof d === "string" ? new Path2D(d) : d;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke(p);
    }
  }
  function oval(c, x, y, w, h, fill, a = 0) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, w, h, a, 0, turn);
    c.fill();
  }
  function hand(c, position, angle, r, col, stroke = ink) {
    group(c, ...position, angle - PI / 2, () => {
      c.scale(r / 10, r / 10);
      shape(
        c,
        "M-9 -3 Q-17 6 -12 17 Q-8 24 -2 21 Q6 26 10 19 Q17 18 15 10 Q13 1 8 -4",
        col,
        stroke,
        2,
      );
      shape(
        c,
        "M-2 21 Q-5 18 -4 15 M10 19 Q7 17 7 13 M-12 7 Q-3 0 4 5 Q6 10 -3 12",
        null,
        stroke,
        1.6,
      );
    });
  }
  function foot(c, point, angle, r, col, stroke = ink, shoe = false) {
    group(c, ...point, angle, () => {
      c.scale(r / 10, r / 10);
      if (shoe) {
        shape(
          c,
          "M-12 -9 Q-18 3 -14 13 Q1 17 31 13 Q38 3 24 0 Q14 0 10 -9Z",
          col,
          stroke,
          2.3,
        );
        shape(c, "M-14 9 Q6 13 32 8 L31 14 Q7 18 -14 14Z", ivory, stroke, 1.6);
        shape(c, "M9 -4l-5 4 M16 -2l-5 4", null, ivory, 2);
      } else {
        shape(
          c,
          "M-9 -5 Q-17 14 -9 16 Q1 15 17 17 Q39 19 35 10 Q34 6 22 6 Q12 3 9 -3",
          col,
          stroke,
          1.75,
        );
        shape(c, "M27 6 Q30 7 29 11", null, stroke, 1.25);
      }
    });
  }
  function limb(c, pts, radii, color, w = 3, stroke = ink) {
    const surface = envelope(pts, radii);
    shape(c, surface, color, stroke, w);
    return surface;
  }
  function study(c, p, f) {
    const u = (1 - cos((turn * f) / p.frames)) / 2,
      leg = p.kind === "joelho",
      lift = p.kind === "ombro";
    const a = Forge.sample(p.keys, f, "angle", p.flex * u);
    const alpha = (leg ? 85 - u * 68 : lift ? 72 - u * 127 : 96 + u * 21) * rad;
    const beta = alpha + (leg ? a : -a) * rad;
    const root = leg ? [377, 123] : lift ? [322, 316] : [351, 119];
    const mid = add(root, alpha, p.lengths[0]),
      end = add(mid, beta, p.lengths[1]),
      pts = [root, mid, end];
    const body = new Path2D(
      leg
        ? "M289 61 C340 28 411 59 406 124 Q402 170 342 158 Q276 152 289 61Z"
        : lift
          ? "M170 517 Q201 410 174 327 Q179 268 232 266 L237 220 L292 220 Q283 260 321 271 Q377 287 348 367 Q317 437 336 517Z"
          : "M162 64 Q217 95 251 69 Q290 46 351 79 Q395 91 384 147 Q349 182 310 138 L186 157Z",
    );
    const surface = envelope(pts, p.radii);
    for (const path of [body, surface]) shape(c, path, null, ink, 6);
    for (const path of [body, surface]) shape(c, path, p.color, null);
    if (leg) foot(c, end, beta - PI / 2, p.radii[2], p.color);
    else
      hand(
        c,
        end,
        beta + 0.12 * sin((turn * f) / p.frames),
        p.radii[2],
        p.color,
      );
    return { chains: [pts], angle: a };
  }
  const styles = {
    andar: ["Caminhada", 106, 146, 36, 0, 1, 0],
    quicar: ["Passo duplo", 96, 138, 46, 8, 1.1, 0],
    desfilar: ["Desfile", 112, 143, 69, -9, 1.12, 0],
    arrastar: ["Arrastado", 65, 132, 10, 22, 0.46, 0],
    esgueirar: ["Espreita", 105, 121, 68, 23, 0.75, 0],
    correr: ["Corrida", 148, 124, 81, 27, 1.12, 0.17],
    saltar: ["Salto", 84, 122, 65, 14, 1, 0.26],
    disparar: ["Disparada", 183, 111, 88, 47, 1.25, 0.27],
    pontas: ["Na ponta dos pés", 64, 159, 29, 12, 0.52, 0],
    saltitar: ["Saltito", 106, 137, 62, -5, 1, 0.14],
  };
  const clamp = (x) => min(1, max(0, x));
  function acting(p, f) {
    const t = (turn * f) / p.frames;
    const pulse = (center, width) => {
      const u = clamp(1 - abs(t - center) / width);
      return u * u * (3 - 2 * u);
    };
    const look = clamp(1.45 * pulse(2.3, 1.27));
    const gust = p.wind * (0.38 + 0.5 * pulse(4.53, 1.1) + 0.18 * sin(3 * t));
    return {
      t,
      look,
      gust,
      blink: max(pulse(1.36, 0.14), pulse(3.13, 0.15), pulse(4.69, 0.21)),
      smile: pulse(2.51, 0.92),
      tilt:
        0.15 * gust -
        0.14 * look -
        0.16 * pulse(0.77, 0.65) +
        0.1 * pulse(5.18, 0.43),
    };
  }
  function park(c, p, f) {
    const t = f / p.frames,
      w = p.width,
      h = p.ground;
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#bce3df");
    sky.addColorStop(1, "#fff3cf");
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    oval(c, 998, 126, 71, 71, "#fff7da");
    for (let i = -1; i <= 4; i++) {
      const x = (i - t) * 475;
      group(c, x, h, 0, () => {
        shape(
          c,
          "M-4 0V-130 Q117 -347 306 -194 Q411 -143 479 -130 V0Z",
          "#afd3b5",
          null,
        );
      });
    }
    for (let i = -1; i <= 5; i++) {
      group(c, (i - 2 * t) * 530, h - 24, 0, () => {
        shape(
          c,
          "M-5 0V-85 Q85 -187 148 -113 Q244 -263 377 -74 Q461 -147 535 -85V0Z",
          "#77b8a0",
          null,
        );
        shape(
          c,
          "M-5 0V-43Q50 -92 107 -52 Q178 -112 228 -51 Q331 -149 425 -44Q465 -93 535 -43V0Z",
          "#529888",
          null,
        );
        for (let j = 0; j < 8; j++)
          oval(c, 65 * j, -24 - 17 * sin(j * 4), 5, 10, "#9fc878", j);
      });
    }
    c.fillStyle = "#d4d98e";
    c.fillRect(0, h - 27, w, 34);
    c.fillStyle = "#f5dfb6";
    c.fillRect(0, h - 5, w, p.height - h + 5);
    for (let i = 0; i < 15; i++) {
      const x = w + 80 - ((t * 2 + i * 0.317) % 1) * (w + 160);
      const y = 60 + ((i * 113) % 480) + 38 * sin(turn * t * 3 + i);
      group(c, x, y, turn * t * 4 + i, () =>
        shape(
          c,
          "M-16 0 Q-4 -13 16 0Q-3 14 -16 0",
          i % 2 ? "#e7a547" : "#85ab51",
          null,
        ),
      );
    }
  }
  function gait(p, f) {
    const style = p.style,
      cycle = p.period,
      phase = (turn * f) / cycle,
      wave = sin(phase);
    const [, step, base, lift, lean, swing, flight] = styles[style];
    const stride = step * p.pace;
    const hop = style === "saltar",
      tip = style === "pontas",
      fast = ["disparar", "correr"].includes(style);
    const airborne = flight
      ? max(
          0,
          1 -
            (abs((((f / cycle) * 2 + (fast ? 0.5 : 0)) % 1) - 0.5) / flight) **
              2,
        )
      : 0;
    let bounce = 6 * sin(2 * phase) - 4 * (1 - cos(2 * phase));
    if (style === "quicar") bounce = 12 * sin(4 * phase) - 5;
    if (style === "desfilar") bounce = 11 * sin(2 * phase + 0.6);
    if (style === "arrastar") bounce = 3 * sin(2 * phase);
    if (style === "esgueirar")
      bounce = 22 * cos(2 * phase) + 4 * sin(4 * phase);
    if (fast) bounce = -11 * cos(2 * phase) - 17 * airborne;
    if (style === "saltitar") bounce = 11 * cos(2 * phase) - 23 * airborne;
    if (hop) bounce = 22 * cos(2 * phase - 0.4) - 57 * airborne;
    const hip = [0, -base + bounce * p.bounce];
    const legs = [],
      arms = [];
    const act = p.wind ? acting(p, f) : null;
    const torsoAngle =
      (act?.tilt || 0) +
      (act ? 0.065 * sin(phase - 0.6) : 0) +
      rad * (lean + 3 * sin(2 * phase) + (hop ? 13 * cos(2 * phase) : 0));
    const chest = add(hip, torsoAngle - PI / 2, 77);
    for (const side of [1, -1]) {
      const t = (f / cycle + (side === 1 ? 0 : 0.5)) % 1,
        v = max(0, t * 2 - 1),
        air = sin(PI * v) ** 2;
      let x = stride * (0.5 - 2 * t + 2 * v * v * (3 - 2 * v));
      let a =
        -0.18 * max(0, 1 - min(t, 1 - t) * 10) +
        0.35 * max(0, 1 - abs(t - 0.5) * 10) +
        0.47 * air -
        0.2 * sin(turn * v);
      let height = lift * air;
      if (style === "arrastar") a = 0.09 * air;
      if (style === "desfilar" || style === "esgueirar") {
        x += air * 25;
        a -= 0.62 * air;
      }
      if (tip) a = 0.62 + 0.19 * air;
      if (fast) {
        x += air * 28 * sin(turn * (v - 0.58));
        height += (style === "disparar" ? 47 : 39) * airborne;
        a += 0.54 * air;
      }
      if (style === "saltitar") {
        height += 30 * airborne;
        x += air * 17;
      }
      if (hop) {
        let q = (t * 2) % 1;
        x = stride * (-q + clamp((q - 0.24) / 0.52)) + side * 10;
        height = airborne * 102;
        a = 0.45 * airborne;
      }
      const y = -16 * cos(a) - height - (a < 0 ? -14 * sin(a) : 31 * sin(a));
      const leg = solve(hip, [x, y], ...p.leg, -1);
      legs.push({
        pts: leg,
        a,
        stance: !hop && t >= 0.1 && t <= 0.4 && !height && !tip,
        target: [x, y],
        t,
      });
      const shoulder = [
        chest[0] -
          side * (11 * cos(phase) + (act ? 10 * act.look + 4 * sin(phase) : 0)),
        chest[1] + 5 * side * wave,
      ];
      const arc = side * cos(phase),
        lag = side * cos(phase - 0.54);
      let upper = 47 * swing * arc + 11,
        lower = 63 * swing * lag - 28;
      if (fast) {
        upper = 12 + 69 * arc;
        lower = -58 + 64 * lag;
      }
      if (style === "esgueirar" || tip) {
        upper = 21 + 19 * arc;
        lower = -75 + 24 * lag;
      }
      if (hop) {
        upper = 20 + 68 * cos(2 * phase - 0.3);
        lower = upper - 26;
      }
      if (style === "arrastar") lower = 17 * lag - 7;
      if (act) {
        upper += 8 * sin(phase - 0.4) * side;
        lower -= 12 * act.look + 7 * act.gust;
      }
      const elbow = add(shoulder, PI / 2 + rad * upper, p.arm[0]);
      const forearm = PI / 2 + rad * lower;
      arms.push({
        pts: [shoulder, elbow, add(elbow, forearm, p.arm[1])],
        wrist: forearm - 0.32 * side * sin(phase - 0.61),
      });
    }
    return { hip, legs, arms, phase, chest, torsoAngle, airborne };
  }
  function face(c, p, phase, view, act) {
    const { hair, cap, skin, shirt } = p.palette,
      light = "#ffb348";
    const front = view === "frente",
      back = view === "costas" || view === "costas34",
      three = view === "tres";
    const turnHead = three ? 1 : front ? 0 : 0.95 * max(0, -sin(phase));
    const yaw = act?.look || 0;
    const eye = act
      ? 43 - 49 * yaw
      : front
        ? 0
        : three
          ? 20
          : 43 - 6 * turnHead;
    group(
      c,
      -47,
      -16,
      (act ? 0.13 : 0.22) * sin(2 * phase - 0.65) + (act?.gust || 0) * 0.16,
      () => {
        if (act) {
          const wave = 17 * sin(phase * 2 - 1.8) + 15 * sin(7 * act.t);
          const tip =
            19 * sin(phase * 2 - 3) + 13 * sin(7 * act.t - 1.1) - 12 * act.gust;
          shape(
            c,
            `M0 4 C-49 -38 -74 ${32 + wave} -138 ${4 + tip} Q-128 ${23 + tip} -109 ${29 + tip} L-121 ${36 + tip} Q-75 ${75 + wave} -31 36 Q-9 18 0 23Z`,
            hair,
          );
          shape(
            c,
            `M-106 ${24 + tip} Q-75 ${39 + wave} -38 10 Q-65 ${54 + wave} -106 ${24 + tip}`,
            "#f38b4a",
            null,
          );
          oval(c, -9, 12, 7, 17, shirt, 0.4);
          return;
        }
        shape(
          c,
          "M0 4 C-49 -38 -64 28 -120 5 Q-110 28 -93 30 L-106 36 Q-70 70 -31 36 Q-9 18 0 23Z",
          hair,
        );
        shape(c, "M-94 23 Q-61 34 -38 10 Q-56 40 -94 23", "#f38b4a", null);
        oval(c, -9, 12, 7, 17, shirt, 0.4);
      },
    );
    shape(
      c,
      "M-68 -10 C-71 -97 61 -86 65 -12 Q65 0 70 13 C82 62 -25 76 -57 39 Q-72 23 -68 -10Z",
      skin,
    );
    if (!front && !back) {
      const x = act ? 62 - 41 * yaw : three ? 22 : 62 - 7 * turnHead;
      group(c, x, 4, 0, () => {
        shape(c, "M-3 -7 Q26 3 16 12 Q11 16 -4 14", skin);
      });
    }
    shape(
      c,
      back
        ? "M-68 2 Q-83 -74 4 -72 Q85 -67 68 15 Q67 60 16 64 L17 54 Q-5 72 -43 55 L-34 52Q-63 46 -68 2Z"
        : front
          ? "M-68 14Q-77 -72 1 -69Q79 -61 65 11L48 -20Q34 -3 5 -14L10 -21Q-18 -4 -52 -12L-58 19Z"
          : "M-61 36 C-94 -32 -42 -91 28 -66 Q60 -55 62 -23 Q39 -7 11 -14 L21 -24 Q-2 -10 -25 -14 Q-19 17 -44 29L-48 19Z",
      hair,
    );
    if (!back) {
      const x = front ? -62 : act ? -25 - 22 * yaw : three ? -43 : -25;
      group(c, x, 13, 0, () => {
        shape(c, "M10 -8 C-15 -33 -29 14 -4 15Q6 17 9 9", skin);
        shape(c, "M-10 5 Q-7 -9 2 -1", null, ink, 2);
        oval(c, -1, 15, 4, 5, light);
      });
      for (const u of front
        ? [-23, 23]
        : three
          ? [-4, 49]
          : yaw > 0.57
            ? [eye, 64 - 15 * yaw]
            : [eye]) {
        c.save();
        c.translate(u, 3);
        const reveal = u === eye || !act ? 1 : clamp((yaw - 0.57) / 0.43);
        c.scale(reveal, reveal * (1 - 0.96 * (act?.blink || 0)));
        c.translate(-u, -3);
        if (!act && phase > 4.39 && phase < 4.68)
          shape(c, "M" + (u - 6) + " 4q6 6 13 0", null, ink, 3);
        else {
          oval(c, u, 3, 5.3, 10, ink);
          oval(c, u + 1, 0, 1.8, 2.8, "white");
        }
        c.restore();
        c.save();
        c.translate(u, -11 - 5 * (act?.smile || 0));
        c.scale(reveal, 1);
        c.translate(-u, 11);
        shape(c, "M" + (u - 9) + " -11q8 -6 15 -2", null, ink, 2.6);
        c.restore();
      }
      const r = front ? -34 : act ? 17 - 36 * yaw : three ? -18 : 17;
      oval(c, r, 22, 15, 8, "#f58a66", -0.16);
      for (let j = 0; j < 3; j++)
        oval(c, r + 7 * j - 7, 20 + 3 * (j % 2), 1.4, 1.5, "#a34139");
      const mouth = front ? 0 : act ? 45 - 25 * yaw : three ? 21 : 45;
      if (act) {
        const open = act.smile * 17;
        shape(
          c,
          `M${mouth - 12} 31q11 13 24 -2 q-10 ${15 + open} -24 2Z`,
          ink,
          ink,
          2.5,
        );
      } else shape(c, "M" + (mouth - 12) + " 31q11 13 24 -2", null, ink, 3);
    }
    group(c, 0, -46, 0.04 * sin(phase * 2 - 1), () => {
      shape(
        c,
        "M-73 27 Q-90 2 -59 -18 C-33 -40 18 -42 48 -19 Q68 -3 59 9 Q-14 -2 -73 27Z",
        cap,
      );
      shape(c, "M-21 -32 Q-25 -51 -8 -42 L-7 -32Z", cap);
      shape(c, "M-48 6Q-25 -2 3 -6", null, "#58bbb0", 4);
      c.save();
      if (act) c.translate(-31 * yaw, 0);
      if (!back)
        shape(
          c,
          front
            ? "M-59 12Q0 -12 61 10 Q30 25 -59 12Z"
            : "M-9 7Q44 -8 85 5Q110 20 39 15Z",
          "#124957",
        );
      c.restore();
      shape(
        c,

        "M-45 -8L-40 -1L-31 -3L-37 4L-35 13L-43 8L-50 13L-49 4L-56 -1L-47 -1Z",
        light,
        null,
      );
    });
  }
  function figure(c, p, f, view = "perfil") {
    const state = gait(p, f),
      { hip, legs, arms, phase, chest, torsoAngle } = state;
    const { shirt, skin, cap, shoe } = p.palette;
    function leg(i) {
      let { pts, a } = legs[i];
      limb(c, pts, p.legRadii, i ? "#354461" : cap);
      foot(c, pts[2], a, 10, i ? "#ab4038" : shoe, ink, true);
    }
    function arm(i) {
      const { pts, wrist } = arms[i],
        col = i ? "#ce6233" : shirt;
      hand(c, pts[2], wrist, 10, skin);
      const surface = limb(c, pts, p.armRadii, col);
      group(c, ...pts[2], direction(pts[1], pts[2]) - PI / 2, () => {
        shape(c, "M-13 -9Q0 -6 13 -9L13 1Q0 6 -13 1Z", ivory, ink, 2);
      });
      if (!i) {
        c.save();
        c.beginPath();
        c.arc(...pts[0], 21, 0, turn);
        c.clip();
        shape(c, surface, col, col, 3.5);
        c.restore();
      }
    }
    const act = p.wind ? acting(p, f) : null;
    arm(1);
    leg(1);
    leg(0);
    group(c, ...hip, torsoAngle, () => {
      shape(c, "M-31 -13 Q-41 16 -9 20 Q29 22 33 -14Z", cap, null);
      shape(
        c,
        "M-17 -99 C-48 -88 -26 -52 -46 -14 Q-10 4 41 -12 C31 -36 48 -81 14 -96Z",
        shirt,
      );
      if (act) {
        const seam = 24 - 22 * act.look + 6 * cos(phase);
        shape(c, `M${seam} -79q7 32 -2 61`, null, "#d87430", 2);
        for (let y of [-64, -43]) oval(c, seam + 2, y, 3, 3, ivory);
      }
      shape(c, "M-43 -23Q-3 -7 39 -21", null, "#ffe29a", 4);
      shape(c, "M-14 -114V-86H15V-114", skin);
      group(
        c,
        -16,
        -86,
        0.15 * sin(2 * phase - 0.9) +
          (act ? act.gust * 0.64 + 0.14 * sin(7 * act.t) : 0),
        () => {
          shape(c, "M8 -4Q-43 -13 -83 26L-61 26L-66 39Q-22 10 8 13Z", shoe);
          shape(c, "M-51 12L-44 23", null, ivory, 4);
        },
      );
      shape(c, "M-28 -99Q0 -106 32 -97L32 -80Q19 -72 -27 -79Z", shoe);
    });
    arm(0);
    group(
      c,
      chest[0] + 6 + (act ? 23 * sin(torsoAngle) : 0),
      chest[1] - 62,
      (act?.tilt || 0) * 0.68 + 0.088 * sin(phase) + torsoAngle * 0.46,
      () => face(c, p, phase, view, act),
    );
    return state;
  }
  const periods = [24, 24, 32, 48, 48, 16, 48, 12, 24, 32];
  function panel(c, p, f) {
    const moves = Object.keys(styles),
      grid = p.kind === "painel";
    const cols = grid ? 5 : 3,
      w = p.width / cols;
    for (let i = 0; i < (grid ? 10 : 3); i++) {
      const style = moves[i],
        period = periods[i],
        y = grid ? 400 * Math.floor(i / cols) : 0;
      group(c, w * (i % cols), y, 0, () => {
        c.beginPath();
        c.rect(0, 0, w, grid ? 400 : 620);
        c.clip();
        c.fillStyle = "#e6dcc8";
        c.fillRect(0, 0, 1, 620);
        c.fillRect(0, 0, w, 1);
        c.fillStyle = "#14676b";
        c.font = "bold 21px sans-serif";
        c.fillText(
          String(i + 1).padStart(2, "0") +
            "   " +
            (grid ? styles[style][0] : p.studies[i].name),
          24,
          39,
        );
        if (!grid) {
          group(c, 240 - 355 * 0.86, 60, 0, () => {
            c.scale(0.86, 0.86);
            study(c, p.studies[i], f % 72);
          });
          return;
        }
        group(c, style === "disparar" ? 124 : 160, 356, 0, () => {
          c.scale(0.65, 0.65);
          c.fillStyle = "#dbd0bc";
          c.fillRect(-320, 0, 640, 3);
          const step = styles[style][1];
          for (let j = -5; j < 7; j++)
            oval(
              c,
              step * (j - (2 * (f % period)) / period),
              12,
              8,
              2,
              "#b8ab94",
            );
          oval(c, 0, 0, 91, 7, "#49303529");
          figure(c, { ...p, period, style }, f % period);
        });
      });
    }
    return { chains: [] };
  }
  function audit(p) {
    const issues = [];
    if (p.kind === "estudos") return p.studies.flatMap(audit);
    if (p.kind === "painel")
      return Object.keys(styles).flatMap((style, i) =>
        audit({ ...p, style, period: periods[i], kind: "perfil" }),
      );
    if (p.kind !== "perfil") {
      for (let f = 0; f < p.frames; f++) {
        const a = Forge.sample(
          p.keys,
          f,
          "angle",
          (p.flex * (1 - cos((turn * f) / p.frames))) / 2,
        );
        if (!(a >= 0 && a <= 150))
          issues.push({ f, erro: "Flexão fora da faixa" });
      }
      return issues;
    }
    const speed = (2 * p.pace * styles[p.style][1]) / p.period;
    let last;
    for (let f = 0; f <= p.frames; f++) {
      const s = gait(p, f);
      for (const [i, b] of [...s.legs, ...s.arms].entries()) {
        const [a, m, e] = b.pts,
          [l, r] = i < 2 ? p.leg : p.arm;
        if (!(abs(distance(a, m) - l) < 0.01 && abs(distance(m, e) - r) < 0.01))
          issues.push({ f, erro: "Comprimento", i });
        if (
          b.stance &&
          last?.legs[i].stance &&
          abs(e[0] - last.legs[i].pts[2][0] + speed) > 0.05
        )
          issues.push({ f, erro: "Deslizamento", i });
        if (b.target && distance(e, b.target) > 0.1)
          issues.push({ f, erro: "Alcance", style: p.style, i });
      }
      last = s;
    }
    if (p.loop && p.frames % p.period)
      issues.push({ erro: "Ciclo incompleto" });
    return issues;
  }
  function draw(c, p, f) {
    c.resetTransform();
    c.lineCap = c.lineJoin = "round";
    c.fillStyle = p.background;
    c.fillRect(0, 0, p.width, p.height);
    if (["painel", "estudos"].includes(p.kind)) return panel(c, p, f);
    if (p.kind !== "perfil") return study(c, p, f);
    let state;
    const scale = p.size,
      ground = p.ground,
      speed = (2 * p.pace * styles[p.style][1]) / p.period;
    const offset = (speed * f) % (2 * p.pace * styles[p.style][1]);
    if (p.wind) park(c, p, f);
    c.fillStyle = p.wind ? "#f5dfb6" : "#e4ddc8";
    c.fillRect(0, ground, p.width, 4);
    for (let i = -6; i <= 6; i++)
      oval(
        c,
        p.width / 2 + scale * (i * 2 * p.pace * styles[p.style][1] - offset),
        ground + 15,
        11,
        2,
        "#bdb298",
      );
    group(c, p.width / 2, ground, 0, () => {
      c.scale(scale, scale);
      oval(c, 0, 0, 95, 8, "#49303529");
      state = figure(c, p, f);
    });
    return {
      ...state,
      chains: [...state.arms, ...state.legs].map((b) =>
        b.pts.map(([x, y]) => [p.width / 2 + x * scale, ground + y * scale]),
      ),
      speed,
    };
  }
  Forge.adapters.set(
    "anatomia",
    (canvas, p) => (f) => draw(canvas.getContext("2d"), p, f),
  );
  return {
    audit,
    periods,
    draw,
    figure,
    face,
    gait,
    solve,
    envelope,
    limb,
    styles,
    study,
  };
})();
