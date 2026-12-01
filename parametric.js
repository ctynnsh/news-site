// 参数化图形：所有线条都不是画好的图片，而是用几个"参数"（今天的日期、
// 新闻条数、中国/国际的比例）代进公式里实时算出来的。参数一变，图形就变。

const Param = (() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 把一段文字变成一个固定的数字（同样的文字永远得到同样的数字）
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // 用这个数字当种子，生成一串可重复的"随机"数
  function rng(seed) {
    let s = seed || 1;
    return () => {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }

  /* ---------------- 首屏的流动线场 ---------------- */
  const field = {
    params: { seed: 1, count: 10, china: 0.5 },
    canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
    mouse: { x: -9999, y: -9999, tx: -9999, ty: -9999, power: 0 },
    t0: performance.now(), running: false, visible: true,
  };

  function setParams(p) {
    Object.assign(field.params, p);
    const r = rng(field.params.seed);
    // 由种子决定的几个形状系数
    field.k = {
      f1: 0.0016 + r() * 0.0016,
      f2: 0.004 + r() * 0.004,
      twist: 0.6 + field.params.china * 2.2,
      amp: 0.45 + Math.min(field.params.count, 12) / 12 * 0.55,
      phase: r() * Math.PI * 2,
    };
    if (!field.running) drawFrame(performance.now());
  }

  function resize() {
    const c = field.canvas;
    const rect = c.getBoundingClientRect();
    field.dpr = Math.min(window.devicePixelRatio || 1, 2);
    field.w = rect.width;
    field.h = rect.height;
    c.width = Math.round(rect.width * field.dpr);
    c.height = Math.round(rect.height * field.dpr);
    field.ctx.setTransform(field.dpr, 0, 0, field.dpr, 0, 0);
    if (!field.running) drawFrame(performance.now());
  }

  function drawFrame(now) {
    const { ctx, w, h, k, mouse } = field;
    if (!ctx || !k) return;
    const t = reduceMotion ? 4 : (now - field.t0) / 1000;

    // 鼠标位置平滑跟随
    mouse.x += (mouse.tx - mouse.x) * 0.08;
    mouse.y += (mouse.ty - mouse.y) * 0.08;

    ctx.clearRect(0, 0, w, h);

    const lines = w < 640 ? 46 : 78;
    const step = w < 640 ? 8 : 6;
    const top = h * 0.08, span = h * 0.86;
    const baseAmp = h * 0.16 * k.amp;
    const r2 = Math.pow(Math.min(w, h) * 0.22, 2);

    for (let i = 0; i < lines; i++) {
      const u = i / (lines - 1);              // 0 → 1，第几条线
      const y0 = top + u * span;
      // 中间的线起伏大，靠边的线安静
      const env = Math.sin(u * Math.PI);
      const gold = u > 0.18 && u < 0.82 && i % 3 !== 0;

      ctx.beginPath();
      for (let x = -step; x <= w + step; x += step) {
        const nx = x / w;
        let y = y0
          + Math.sin(x * k.f1 + t * 0.35 + u * k.twist * Math.PI + k.phase) * baseAmp * env
          + Math.sin(x * k.f2 - t * 0.6 + u * 9.0) * baseAmp * 0.18 * env
          + Math.sin(nx * 3.1 + t * 0.22 + u * 4.0) * baseAmp * 0.35 * (1 - env * 0.5);

        // 鼠标附近的线被"推开"
        const dx = x - mouse.x, dy = y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2 * 4) {
          const f = Math.exp(-d2 / r2) * mouse.power;
          y += Math.tanh(dy / 26) * f * 52;
        }
        if (x === -step) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      const a = 0.08 + env * 0.42;
      ctx.strokeStyle = gold
        ? `rgba(216,178,92,${a.toFixed(3)})`
        : `rgba(244,241,234,${(a * 0.45).toFixed(3)})`;
      ctx.lineWidth = gold && i % 7 === 0 ? 1.2 : 0.7;
      ctx.stroke();
    }

    // 控制点：几颗沿曲线游走的小方块，像参数化软件里的节点
    const nodes = 6;
    const rr = rng(field.params.seed + 7);
    for (let n = 0; n < nodes; n++) {
      const u = 0.25 + rr() * 0.5;
      const x = ((rr() + t * 0.012 * (n % 2 ? 1 : -1)) % 1 + 1) % 1 * w;
      const env = Math.sin(u * Math.PI);
      const y = top + u * span
        + Math.sin(x * k.f1 + t * 0.35 + u * k.twist * Math.PI + k.phase) * baseAmp * env
        + Math.sin(x * k.f2 - t * 0.6 + u * 9.0) * baseAmp * 0.18 * env
        + Math.sin((x / w) * 3.1 + t * 0.22 + u * 4.0) * baseAmp * 0.35 * (1 - env * 0.5);
      ctx.strokeStyle = "rgba(216,178,92,.9)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 3.5, y - 3.5, 7, 7);
      ctx.fillStyle = "rgba(244,241,234,.45)";
      ctx.font = "10px Inter, sans-serif";
      ctx.fillText(`P${n + 1} ${x.toFixed(0)},${y.toFixed(0)}`, x + 8, y - 6);
    }

    field.lastT = t;
  }

  function loop(now) {
    if (!field.running) return;
    if (field.visible) {
      field.mouse.power += ((field.mouse.tx > -999 ? 1 : 0) - field.mouse.power) * 0.06;
      drawFrame(now);
      if (field.onTick) field.onTick(field.lastT);
    }
    requestAnimationFrame(loop);
  }

  function initField(canvas, onTick) {
    field.canvas = canvas;
    field.ctx = canvas.getContext("2d");
    field.onTick = onTick;
    setParams({});
    resize();
    window.addEventListener("resize", resize);

    const host = canvas.parentElement;
    host.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      field.mouse.tx = e.clientX - r.left;
      field.mouse.ty = e.clientY - r.top;
      if (field.mouse.x < -999) { field.mouse.x = field.mouse.tx; field.mouse.y = field.mouse.ty; }
    });
    host.addEventListener("pointerleave", () => { field.mouse.tx = -9999; field.mouse.ty = -9999; });

    // 首屏滚出视野就暂停，省电
    new IntersectionObserver(([en]) => { field.visible = en.isIntersecting; }).observe(canvas);

    if (!reduceMotion) {
      field.running = true;
      requestAnimationFrame(loop);
    }
  }

  /* ---------------- 每条新闻的小图形（玫瑰线） ---------------- */
  // r(θ) = R · (0.62 + a·sin(kθ + φ) + b·sin(mθ))，k、m、a、b、φ 都由标题算出来
  function glyphPath(seedStr, size = 48, rings = 4) {
    const r = rng(hash(seedStr));
    const k = 3 + Math.floor(r() * 6);
    const m = 7 + Math.floor(r() * 9);
    const a = 0.14 + r() * 0.16;
    const b = 0.04 + r() * 0.08;
    const phi = r() * Math.PI * 2;
    const c = size / 2;
    const paths = [];
    for (let ring = 0; ring < rings; ring++) {
      const R = c * (0.92 - ring * 0.17);
      const twist = ring * 0.35;
      let d = "";
      const steps = 180;
      for (let s = 0; s <= steps; s++) {
        const th = (s / steps) * Math.PI * 2;
        const rad = R * (0.62 + a * Math.sin(k * th + phi + twist) + b * Math.sin(m * th));
        const x = c + rad * Math.cos(th);
        const y = c + rad * Math.sin(th);
        d += (s === 0 ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2);
      }
      paths.push(d + "Z");
    }
    return { paths, k, m };
  }

  function glyphSVG(seedStr, size = 48, rings = 4) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${size} ${size}`);
    svg.setAttribute("class", "glyph");
    svg.setAttribute("aria-hidden", "true");
    const g = glyphPath(seedStr, size, rings);
    g.paths.forEach((d, idx) => {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      p.setAttribute("pathLength", "1");
      p.style.setProperty("--ring", idx);
      svg.appendChild(p);
    });
    return { svg, k: g.k, m: g.m };
  }

  return { hash, rng, initField, setParams, glyphSVG, reduceMotion };
})();
