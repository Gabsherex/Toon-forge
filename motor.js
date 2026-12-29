// Toon Forge 3. Coordenadas locais em pixels, ângulos em graus, tempo em quadros.
globalThis.Forge = (() => {
  const rad = Math.PI / 180,
    tau = Math.PI * 2,
    { sin, cos } = Math;
  const clamp = (x) => Math.min(1, Math.max(0, x));
  function sample(keys, f, prop, base = 0) {
    const entries = (keys || [])
      .filter((k) => k[prop] != null)
      .sort((a, b) => a.f - b.f);
    if (!entries.length) return base;
    let right = entries.findIndex((k) => k.f > f);
    if (right < 0) return entries.at(-1)[prop];
    if (!right) return entries[0][prop];
    const a = entries[right - 1],
      b = entries[right],
      x = (f - a.f) / (b.f - a.f);
    return (
      a[prop] +
      (b[prop] - a[prop]) * (a.hold ? 0 : a.linear ? x : x * x * (3 - 2 * x))
    );
  }
  const pathCache = new Map();
  function paint(ctx, shapes, colors = {}) {
    for (const [svg, fill, stroke, w = 2] of shapes || []) {
      if (!pathCache.has(svg)) pathCache.set(svg, new Path2D(svg));
      const path = pathCache.get(svg);
      if (fill) {
        ctx.fillStyle = colors[fill] || fill;
        ctx.fill(path);
      }
      if (stroke) {
        ctx.strokeStyle = colors[stroke] || stroke;
        ctx.lineWidth = w;
        ctx.stroke(path);
      }
    }
  }
  function pose(actor, f, project, stack = new Set()) {
    if (stack.has(actor)) throw Error("Ciclo de perseguição");
    stack.add(actor);
    let x = actor.x,
      y = actor.y,
      scale = actor.scale || 1,
      turn = 1,
      tilt = 0,
      stretch = 1,
      lift = 0,
      walk = 0,
      swing = 0,
      air = 0,
      spring = 0,
      reach = 0,
      speech = 0,
      expression = actor.expression;
    for (const clip of actor.clips || []) {
      let n = (f - (clip.start || 0)) * (clip.speed || 1),
        length = clip.length || project.frames;
      if (n < 0 || (!clip.repeat && n >= length)) continue;
      let t = (n % length) / length,
        cycle = t * tau,
        w = clip.weight ?? 1,
        e = clip.elasticity ?? 1;
      const distance = clip.distance || 0,
        angle = (clip.direction || 0) * rad;
      x += distance * t * cos(angle);
      y += distance * t * sin(angle);
      switch (clip.move) {
        case "parado":
          stretch += 0.018 * w * sin(cycle);
          spring += 4 * w * sin(cycle - 0.4);
          break;
        case "andar":
        case "correr": {
          const run = clip.move === "correr";
          walk += w * sin(cycle) * (run ? 47 : 29);
          swing += w * sin(cycle) * (run ? 55 : 26);
          lift += w * (1 + cos(2 * cycle)) * (run ? 6 : 2);
          tilt += run ? 9 : 2;
          spring += w * sin(2 * cycle - 0.6) * 9;
          break;
        }
        case "pular": {
          const u = clamp((t - 0.19) / 0.58),
            arc = 4 * u * (1 - u);
          const anticipation = sin(Math.PI * clamp(t / 0.19)),
            land = sin(Math.PI * clamp((t - 0.77) / 0.17));
          const height = clip.height ?? 130;
          lift += height * arc * w;
          air += arc * w;
          stretch +=
            e *
            w *
            (0.075 * sin(3 * Math.PI * u) - 0.15 * anticipation - 0.16 * land);
          spring +=
            e *
            w *
            (18 * sin(tau * (u - 0.08)) * arc + 14 * (land - anticipation));
          tilt += w * (6 * anticipation - 4 * arc + 5 * land);
          break;
        }
        case "cair":
          tilt += w * 86 * clamp(t * 1.4) ** 2;
          break;
        case "virar":
          turn *=
            (t < 0.5 ? 1 : -1) * Math.max(0.18, Math.abs(cos(Math.PI * t)));
          break;
        case "pegar":
          reach += w * sin(Math.PI * t);
          break;
        case "falar":
          speech += w * Math.abs(sin(4 * cycle));
          break;
        case "expressao":
          expression = clip.value;
          break;
      }
    }
    if (actor.follow) {
      const target = project.actors.find((item) => item.id === actor.follow.id);
      if (!target) throw Error("Alvo ausente");
      const pt = pose(target, f, project, stack),
        angle = (actor.follow.direction ?? 0) * rad;
      const spacing = sample(
        actor.follow.keys,
        f,
        "distance",
        actor.follow.distance ?? 100,
      );
      x = pt.x - spacing * cos(angle);
      y = pt.y - spacing * sin(angle);
    }
    const key = actor.keys || [];
    x += sample(key, f, "x");
    y += sample(key, f, "y");
    scale *=
      sample(key, f, "scale", 1) * (1 + (project.depth || 0) * (y - actor.y));
    const root = new DOMMatrix()
      .translate(x, y - lift)
      .rotate(tilt + sample(key, f, "angle"))
      .scale((scale * turn) / stretch, scale * stretch);
    const bones = new Map(),
      parts = project.characters[actor.model].parts;
    for (const part of parts) {
      const { id, parent, role, side = 1 } = part,
        keys = actor.poses?.[id],
        offsetX = sample(keys, f, "x"),
        offsetY = sample(keys, f, "y");
      let a = (part.angle || 0) + sample(keys, f, "angle"),
        sx = sample(keys, f, "sx", 1),
        sy = sample(keys, f, "sy", 1);
      if (role === "leg") a += side * (walk - 24 * air);
      if (role === "shin") a += Math.max(0, side * walk) * 0.85 + air * 39;
      if (role === "arm")
        a += side * (-(part.spread ?? 108) * air + swing) - 75 * reach;
      if (role === "head") a += spring * 0.23;
      if (role === "ear") a += spring * side;
      if (role === "mouth") sy *= 1 + speech * 0.65;
      const base = parent ? bones.get(parent).matrix : root;
      const pivot = base.translate(part.x + offsetX, part.y + offsetY);
      const matrix = pivot.rotate(a).scale(sx, sy);
      bones.set(id, {
        matrix,
        pivot,
        base,
        part,
        a,
        sx,
        sy,
        offsetX,
        offsetY,
        expression,
      });
    }
    return { bones, root, x, y, scale, lift };
  }
  function check(p) {
    for (const k of ["width", "height", "fps", "frames"])
      if (!Number.isInteger(p[k]) || p[k] < 1)
        throw Error("Configuração inválida " + k);
    if (!p.actors?.length) throw Error("Faltam atores");
    const ids = new Set();
    for (const a of p.actors) {
      if (ids.has(a.id)) throw Error("Ator duplicado " + a.id);
      ids.add(a.id);
      const model = p.characters[a.model],
        known = new Set();
      if (!model?.parts?.length) throw Error("Modelo ausente " + a.model);
      for (const part of model.parts) {
        if (known.has(part.id) || (part.parent && !known.has(part.parent)))
          throw Error("Hierarquia inválida " + part.id);
        known.add(part.id);
      }
      for (const id of [
        ...(model.required || []),
        ...Object.keys(a.poses || {}),
      ])
        if (!known.has(id)) throw Error("Peça ausente " + id);
      for (const clip of a.clips || [])
        if (!moves.includes(clip.move))
          throw Error("Movimento desconhecido " + clip.move);
    }
    return p;
  }
  function scenery(ctx, layers, f) {
    for (const layer of layers || []) {
      const dx = sample(layer.keys, f, "x") + (layer.speed || 0) * f;
      const repeat = layer.repeat || 0;
      ctx.save();
      ctx.translate(repeat ? dx % repeat : dx, sample(layer.keys, f, "y"));
      paint(ctx, layer.shapes);
      if (repeat) {
        ctx.translate(repeat, 0);
        paint(ctx, layer.shapes);
        ctx.translate(repeat, 0);
        paint(ctx, layer.shapes);
        ctx.translate(-3 * repeat, 0);
        paint(ctx, layer.shapes);
        ctx.translate(-repeat, 0);
        paint(ctx, layer.shapes);
      }
      ctx.restore();
    }
  }
  function draw(canvas, p, f) {
    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.resetTransform();
    ctx.clearRect(0, 0, p.width, p.height);
    ctx.fillStyle = p.background || "#faf5df";
    ctx.fillRect(0, 0, p.width, p.height);
    ctx.lineCap = ctx.lineJoin = "round";
    const zoom = sample(p.camera, f, "zoom", 1);
    ctx.translate(
      p.width / 2 + sample(p.camera, f, "x"),
      p.height / 2 + sample(p.camera, f, "y"),
    );
    ctx.rotate(rad * sample(p.camera, f, "angle"));
    ctx.scale(zoom, zoom);
    ctx.translate(-p.width / 2, -p.height / 2);
    const camera = ctx.getTransform(),
      states = new Map();
    scenery(ctx, p.layers, f);
    for (const a of p.actors) {
      const st = pose(a, f, p),
        model = p.characters[a.model];
      states.set(a.id, st);
      ctx.setTransform(camera);
      if (model.shadow) {
        ctx.fillStyle = p.shadow || "#38284226";
        ctx.beginPath();
        ctx.ellipse(
          st.x,
          st.y,
          (model.shadow * st.scale) / (1 + st.lift / 250),
          7 * st.scale,
          0,
          0,
          tau,
        );
        ctx.fill();
      }
      for (const b of [...st.bones.values()].sort(
        (u, v) => u.part.z - v.part.z,
      )) {
        ctx.setTransform(camera.multiply(b.matrix));
        paint(
          ctx,
          b.part.expressions?.[b.expression] || b.part.shapes,
          model.colors,
        );
      }
    }
    ctx.setTransform(camera);
    scenery(ctx, p.foreground, f);
    ctx.restore();
    return { camera, states };
  }
  const moves = [
    "parado",
    "andar",
    "pular",
    "correr",
    "cair",
    "virar",
    "pegar",
    "falar",
    "expressao",
  ];
  function createScene(options) {
    const p = {
      width: 960,
      height: 540,
      fps: 25,
      frames: 100,
      characters: {},
      actors: [],
      ...options,
    };
    if (options.duration && !options.frames)
      p.frames = Math.round(options.duration * p.fps);
    return {
      project: p,
      character(id, model = id, attrs = {}) {
        const a = {
          id,
          model,
          x: p.width / 2,
          y: p.height * 0.8,
          clips: [],
          ...attrs,
        };
        p.actors.push(a);
        return {
          actor: a,
          follow(other, params = {}) {
            a.follow = { id: other.actor.id, ...params };
            return this;
          },
          key(f, part, attrs) {
            a.poses ??= {};
            (a.poses[part] ??= []).push({ f, ...attrs });
            return this;
          },
          play(move, settings = {}) {
            a.clips.push({ move, ...settings });
            return this;
          },
          expression(value, start) {
            return this.play("expressao", { value, start });
          },
        };
      },
      render(canvas, f) {
        check(p);
        canvas.width = p.width;
        canvas.height = p.height;
        return draw(canvas, p, f);
      },
      validate() {
        return validate(p);
      },
      export() {
        return Forge.exportMP4(p);
      },
    };
  }
  function validate(p) {
    check(p);
    const issues = [],
      warn = (a, id, f, reason) =>
        issues.push({ ator: a.id, peca: id, quadro: f, motivo: reason });
    for (const a of p.actors) {
      const states = Array.from({ length: p.frames }, (_, i) => pose(a, i, p));
      for (const part of p.characters[a.model].parts) {
        const id = part.id,
          seq = states.map((st) => st.bones.get(id));
        const path = seq.map((b) =>
          b.matrix.transformPoint(new DOMPoint(...(part.tip || [0, 0]))),
        );
        const dist = (u, v) => Math.hypot(u.x - v.x, u.y - v.y);
        const diffs = path.slice(1).map((v, i) => dist(v, path[i]));
        if (
          p.loop &&
          dist(path.at(-1), path[0]) > Math.max(3, 1.6 * Math.max(...diffs))
        )
          warn(a, id, 0, "Emenda do loop");
        seq.forEach((b, f) => {
          if (
            !part.joint &&
            !(part.expressions?.[b.expression] || part.shapes)?.length
          )
            warn(a, id, f, "Peça sem desenho");
          if (Math.abs(Math.abs(b.sx * b.sy) - 1) > 0.32)
            warn(a, id, f, "Volume");
          if (
            part.parent &&
            Math.hypot(b.offsetX, b.offsetY) > (part.tolerance ?? 6)
          )
            warn(a, id, f, "Articulação deslocada");
          if (
            f &&
            f < seq.length - 1 &&
            dist(path[f - 1], path[f + 1]) <
              0.7 * Math.min(diffs[f - 1], diffs[f]) &&
            Math.min(diffs[f - 1], diffs[f]) > (part.jitter || 14)
          )
            warn(a, id, f, "Tremor");
          if (
            f &&
            a.contacts?.[id]?.some(([from, to]) => from < f && f <= to) &&
            Math.hypot(
              path[f].x - path[f - 1].x - (p.groundSpeed || 0),
              path[f].y - path[f - 1].y,
            ) > 2
          )
            warn(a, id, f, "Pé escorregando");
          if (a.silhouette?.includes(f) && part.tip && part.parent) {
            const parent = states[f].bones.get(part.parent),
              pt = parent.matrix.inverse().transformPoint(path[f]);
            const ctx = document.createElement("canvas").getContext("2d");
            if (
              parent.part.shapes?.some(
                ([svg, fill]) =>
                  fill && ctx.isPointInPath(new Path2D(svg), pt.x, pt.y),
              )
            )
              warn(a, id, f, "Extremidade dentro do corpo");
          }
        });
      }
    }
    return issues;
  }
  return { createScene, draw, check, validate, pose, sample, moves, paint };
})();
Forge.adapters = new Map();
Forge.load = function (canvas, p) {
  canvas.width = p.width;
  canvas.height = p.height;
  if (p.adapter) {
    if (!Forge.adapters.has(p.adapter)) throw Error("Adaptador indisponível: " + p.adapter);
    return Forge.adapters.get(p.adapter)(canvas, p);
  }
  Forge.check(p);
  return (f) => Forge.draw(canvas, p, f);
};
