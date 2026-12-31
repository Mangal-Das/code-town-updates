/* Code Town: AI lessons you code yourself, in plain Python with no libraries.
   Each lesson has a goal, the names it looks for, an example behind a button, and a picture
   that draws what your own code has worked out, at whatever step the timeline is on.
   To add a lesson: add an entry to LESSONS and a line to PATH (in order). */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isNum = v => typeof v === 'number' && isFinite(v);
  const isNums = v => Array.isArray(v) && v.length > 0 && v.every(isNum);
  const isGrid = v => Array.isArray(v) && v.length > 0 && v.every(r => isNums(r));
  function f(v, d) {
    if (!isNum(v)) return String(v);
    if (Number.isInteger(v)) return String(v);
    const a = Math.abs(v);
    return String(+v.toFixed(d !== undefined ? d : a >= 100 ? 1 : a >= 1 ? 3 : 4));
  }
  const near = (a, b, tol) => isNum(a) && isNum(b) && Math.abs(a - b) <= (tol || 1e-6) * Math.max(1, Math.abs(b));

  // ---- small drawing helpers (SVG in the app's own colours, so light and dark both work) ----
  const S = (name, extra) => `style="${name}${extra ? ';' + extra : ''}"`;
  function frame(w, h, body) { return `<svg class="psvg" viewBox="0 0 ${w} ${h}" role="img">${body}</svg>`; }
  function scale(d0, d1, r0, r1) { const k = (r1 - r0) / ((d1 - d0) || 1); return v => r0 + (v - d0) * k; }
  function axesBox(W, H, P, xr, yr, labels) {
    const X = scale(xr[0], xr[1], P, W - P / 2), Y = scale(yr[0], yr[1], H - P, P / 2);
    let s = `<line x1="${P}" y1="${H - P}" x2="${W - P / 2}" y2="${H - P}" ${S('stroke:var(--line)', 'stroke-width:2')}/><line x1="${P}" y1="${P / 2}" x2="${P}" y2="${H - P}" ${S('stroke:var(--line)', 'stroke-width:2')}/>`;
    if (labels) s += `<text x="${W - P / 2}" y="${H - P + 18}" text-anchor="end" class="pt">${esc(labels[0])}</text><text x="${P - 6}" y="${P / 2 + 4}" text-anchor="end" class="pt">${esc(labels[1])}</text>`;
    return { X, Y, s };
  }
  function line(pts, style) { return pts.length > 1 ? `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')}" fill="none" ${S(style)}/>` : ''; }
  function dot(x, y, r, style, tip) { return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" ${S(style)}>${tip ? `<title>${esc(tip)}</title>` : ''}</circle>`; }
  function txt(x, y, t, cls, anchor) { return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls || 'pt'}" text-anchor="${anchor || 'middle'}">${esc(t)}</text>`; }
  function range(a, b) { const lo = Math.min(...a, b === undefined ? Infinity : b), hi = Math.max(...a, b === undefined ? -Infinity : b); return lo === hi ? [lo - 1, hi + 1] : [lo - (hi - lo) * 0.08, hi + (hi - lo) * 0.08]; }
  function mini(values, label) {
    if (!isNums(values) || values.length < 2) return '';
    const W = 300, H = 90, P = 26, r = range(values);
    const a = axesBox(W, H, P, [0, values.length - 1], [Math.min(0, r[0]), r[1]]);
    return `<div class="pmini"><b>${esc(label)}</b>${frame(W, H, a.s + line(values.map((v, i) => [a.X(i), a.Y(v)]), 'stroke:var(--coral);stroke-width:2.5') + txt(W - P / 2, H - P + 16, `${values.length} values, last ${f(values[values.length - 1])}`, 'pt', 'end'))}</div>`;
  }

  // The checklist of names the lesson looks for: ticks appear as your code makes them.
  function need(g, names) {
    return `<div class="pneed">${names.map(n => `<span class="${g[n] !== undefined ? 'have' : ''}">${g[n] !== undefined ? '✓' : '○'} <code>${esc(n)}</code></span>`).join('')}</div>`;
  }
  function verdict(ok, text) { return `<div class="pverdict ${ok === true ? 'ok' : ok === false ? 'no' : ''}">${text}</div>`; }
  function done(id) { try { const d = JSON.parse(localStorage.getItem('ct-ai-done') || '{}'); if (!d[id]) { d[id] = 1; localStorage.setItem('ct-ai-done', JSON.stringify(d)); } } catch (e) { /* ignore */ } }
  function empty(names, hint) { return `<div class="pempty">${hint}</div>`; }

  // ---------------- the lessons ----------------
  const LESSONS = {
    loss: {
      goal: 'With predicted = [70, 80, 90] and actual = [72, 85, 88], find each error, square it, and average the squares into mse',
      need: ['predicted', 'actual', 'mse'],
      example: "predicted = [70, 80, 90]\nactual = [72, 85, 88]\nerrors = []\nfor i in range(len(actual)):\n    errors.append(predicted[i] - actual[i])\nsquares = [e * e for e in errors]\nmse = sum(squares) / len(squares)\nprint(mse)",
      draw(g) {
        const P = isNums(g.predicted) ? g.predicted : null, A = isNums(g.actual) ? g.actual : null;
        if (!P || !A) return empty(this.need, 'Make two lists, <code>predicted</code> and <code>actual</code>. Each pair becomes a dot and a gap here.');
        const n = Math.min(P.length, A.length), W = 420, H = 230, pad = 40;
        const errs = [...Array(n).keys()].map(i => P[i] - A[i]);
        const sq = errs.map(e => e * e), maxSq = Math.max(...sq, 1), true_mse = sq.reduce((a, b) => a + b, 0) / n;
        const yr = range([...P.slice(0, n), ...A.slice(0, n)]);
        const Y = scale(yr[0], yr[1], 150, 20), cw = (W - pad) / n;
        let s = '';
        for (let i = 0; i < n; i++) {
          const cx = pad + cw * i + cw / 2, side = Math.max(4, Math.sqrt(sq[i] / maxSq) * Math.min(cw - 16, 64));
          s += `<line x1="${cx}" y1="${Y(A[i])}" x2="${cx}" y2="${Y(P[i])}" ${S('stroke:var(--coral)', 'stroke-width:3;stroke-dasharray:4 3')}/>`;
          s += dot(cx, Y(A[i]), 7, 'fill:var(--good)', `actual ${A[i]}`) + dot(cx, Y(P[i]), 7, 'fill:var(--blue)', `predicted ${P[i]}`);
          s += `<rect x="${(cx - side / 2).toFixed(1)}" y="${(212 - side).toFixed(1)}" width="${side.toFixed(1)}" height="${side.toFixed(1)}" rx="3" ${S('fill:var(--coral)', 'opacity:.75')}><title>error ${f(errs[i])} squared = ${f(sq[i])}</title></rect>`;
          s += txt(cx, 226, `${f(errs[i])}² = ${f(sq[i])}`, 'pt');
        }
        const leg = `<div class="plegend"><span><i style="background:var(--blue)"></i>predicted</span><span><i style="background:var(--good)"></i>actual</span><span><i style="background:var(--coral)"></i>error squared, as a square</span></div>`;
        let v;
        if (g.mse === undefined) v = verdict(null, `Now average the squares into <code>mse</code>. On paper: (${sq.map(x => f(x)).join(' + ')}) ÷ ${n}`);
        else if (near(g.mse, true_mse, 1e-4)) { v = verdict(true, `<code>mse</code> = ${f(g.mse)}. That's the average size of the red squares: how wrong the guesses are.`); done('loss'); }
        else v = verdict(false, `<code>mse</code> is ${f(g.mse)}, but the squares average to ${f(true_mse)}. Check you squared before averaging.`);
        return need(g, this.need) + leg + frame(W, H + 6, s) + v;
      },
    },

    slope: {
      goal: 'Write f(x) that returns x * x. Pick x = 3 and a tiny step h = 0.001, then slope = (f(x + h) - f(x)) / h',
      need: ['x', 'h', 'slope'],
      example: "def f(x):\n    return x * x\n\nx = 3\nh = 0.001\nrise = f(x + h) - f(x)\nslope = rise / h\nprint(slope)",
      draw(g) {
        if (!isNum(g.x)) return empty(this.need, 'Make a number <code>x</code>. A dot appears on the curve y = x × x.');
        const x = g.x, W = 420, H = 260, P = 36, lo = Math.min(-4, x - 2), hi = Math.max(4, x + 2);
        const a = axesBox(W, H, P, [lo, hi], [-2, hi * hi], ['x', 'y']);
        const curve = []; for (let i = 0; i <= 80; i++) { const t = lo + (hi - lo) * i / 80; curve.push([a.X(t), a.Y(t * t)]); }
        let s = a.s + line(curve, 'stroke:var(--blue);stroke-width:3') + dot(a.X(x), a.Y(x * x), 7, 'fill:var(--ink)', `x = ${f(x)}, y = ${f(x * x)}`);
        let v;
        if (isNum(g.slope)) {
          const m = g.slope, dx = (hi - lo) / 4;
          s += line([[a.X(x - dx), a.Y(x * x - m * dx)], [a.X(x + dx), a.Y(x * x + m * dx)]], 'stroke:var(--coral);stroke-width:3');
          // rise over run triangle, drawn big so you can see it
          const run = (hi - lo) / 8;
          s += line([[a.X(x), a.Y(x * x)], [a.X(x + run), a.Y(x * x)], [a.X(x + run), a.Y(x * x + m * run)]], 'stroke:var(--good);stroke-width:2;stroke-dasharray:5 3');
          s += txt(a.X(x + run) + 6, (a.Y(x * x) + a.Y(x * x + m * run)) / 2, `rise ÷ run = ${f(m)}`, 'pt', 'start');
          if (near(m, 2 * x, 0.01)) { v = verdict(true, `Your slope is ${f(m)}, and 2 × x = ${f(2 * x)}. The red line just touches the curve. Change <code>x</code> and watch it tilt.`); done('slope'); }
          else v = verdict(false, `Your slope is ${f(m)}. For x × x the slope at x = ${f(x)} should be close to ${f(2 * x)}. Is <code>h</code> tiny?`);
        } else v = verdict(null, 'Now work out <code>slope</code>: how much f goes up, divided by the tiny step <code>h</code>.');
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },

    chain: {
      goal: 'x = 2, u = 2 * x and y = 3 * u. Write du_dx and dy_du, then dy_dx = dy_du * du_dx. Check it by nudging x by 0.001',
      need: ['du_dx', 'dy_du', 'dy_dx'],
      example: "x = 2\nu = 2 * x\ny = 3 * u\ndu_dx = 2\ndy_du = 3\ndy_dx = dy_du * du_dx\n\n# check by nudging x a tiny bit\nh = 0.001\ny2 = 3 * (2 * (x + h))\nnudge = (y2 - y) / h\nprint(dy_dx, nudge)",
      draw(g) {
        const W = 440, H = 200;
        const gear = (cx, r, label, value, col) => {
          let teeth = ''; const n = Math.max(8, Math.round(r / 4));
          for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; teeth += `<rect x="${(cx - 4).toFixed(1)}" y="${(90 - r - 7).toFixed(1)}" width="8" height="10" rx="2" transform="rotate(${(t * 180 / Math.PI).toFixed(1)} ${cx} 90)" ${S('fill:' + col)}/>`; }
          return `<g class="pgear">${teeth}<circle cx="${cx}" cy="90" r="${r}" ${S('fill:' + col)}/><circle cx="${cx}" cy="90" r="${r * 0.35}" ${S('fill:var(--bg)')}/></g>` + txt(cx, 90 + r + 26, label, 'pt pb') + (value !== undefined ? txt(cx, 90 + r + 42, `= ${f(value)}`, 'pt') : '');
        };
        let s = gear(70, 26, 'x', g.x, 'var(--teal)') + gear(200, 34, 'u', g.u, 'var(--blue)') + gear(345, 44, 'y', g.y, 'var(--coral)');
        if (g.du_dx !== undefined) s += txt(135, 30, `du_dx = ${f(g.du_dx)}`, 'pt pb');
        if (g.dy_du !== undefined) s += txt(272, 30, `dy_du = ${f(g.dy_du)}`, 'pt pb');
        let v;
        if (isNum(g.dy_dx)) {
          const ok = isNum(g.du_dx) && isNum(g.dy_du) && near(g.dy_dx, g.du_dx * g.dy_du);
          const nudgeOk = isNum(g.nudge) && near(g.nudge, g.dy_dx, 0.01);
          if (ok && (g.nudge === undefined || nudgeOk)) { v = verdict(true, `Turn x once and y turns ${f(g.dy_dx)} times: ${f(g.dy_du)} × ${f(g.du_dx)}.${isNum(g.nudge) ? ` Your nudge test agrees: ${f(g.nudge)}.` : ' Now check it by nudging x.'}`); done('chain'); }
          else if (!ok) v = verdict(false, `<code>dy_dx</code> is ${f(g.dy_dx)}. The chain rule says multiply: dy_du × du_dx.`);
          else v = verdict(false, `The nudge gave ${f(g.nudge)}, but dy_dx is ${f(g.dy_dx)}. One of the rates is off.`);
        } else v = verdict(null, 'Each gear turns the next one. Write how fast u turns for x (<code>du_dx</code>) and y for u (<code>dy_du</code>), then multiply.');
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },

    gradient: {
      goal: 'The loss is (w - 3) ** 2. Start w = 0 and lr = 0.1, keep a list path = [w], and loop 20 times: grad = 2 * (w - 3), w = w - lr * grad, then add w to path',
      need: ['w', 'lr', 'path'],
      example: "w = 0.0\nlr = 0.1\npath = [w]\nfor step in range(20):\n    grad = 2 * (w - 3)\n    w = w - lr * grad\n    path.append(w)\nprint(w)",
      draw(g) {
        if (!isNum(g.w)) return empty(this.need, 'Make <code>w</code>, the ball\'s place in the valley. The valley is the loss (w - 3) ** 2.');
        const pts = isNums(g.path) ? g.path : [g.w];
        const lo = Math.min(-1, ...pts) - 0.5, hi = Math.max(7, ...pts) + 0.5, L = w => (w - 3) * (w - 3);
        const W = 420, H = 250, P = 34, a = axesBox(W, H, P, [lo, hi], [-1, Math.max(L(lo), L(hi))], ['w', 'loss']);
        const curve = []; for (let i = 0; i <= 80; i++) { const t = lo + (hi - lo) * i / 80; curve.push([a.X(t), a.Y(L(t))]); }
        let s = a.s + line(curve, 'stroke:var(--blue);stroke-width:3');
        s += line(pts.map(p => [a.X(p), a.Y(L(p)) - 8]), 'stroke:var(--sun);stroke-width:2;stroke-dasharray:3 3');
        pts.forEach((p, i) => { s += dot(a.X(p), a.Y(L(p)) - 8, 4, 'fill:var(--sun);opacity:.85', `step ${i}: w = ${f(p)}`); });
        s += dot(a.X(g.w), a.Y(L(g.w)) - 10, 10, 'fill:var(--coral);stroke:var(--ink);stroke-width:2', `w = ${f(g.w)}`);
        if (isNum(g.grad)) s += `<line x1="${a.X(g.w)}" y1="${a.Y(L(g.w)) - 30}" x2="${a.X(g.w) - Math.max(-60, Math.min(60, g.grad * 10))}" y2="${a.Y(L(g.w)) - 30}" ${S('stroke:var(--good)', 'stroke-width:3')} marker-end="url(#parr)"/>`;
        const defs = '<defs><marker id="parr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--good)"/></marker></defs>';
        let v;
        if (Math.abs(g.w - 3) < 0.05) { v = verdict(true, `The ball rolled to the bottom: w = ${f(g.w)} after ${pts.length - 1} steps. Try lr = 0.9 or 1.1 and watch what changes.`); done('gradient'); }
        else if (pts.length > 1 && Math.abs(pts[pts.length - 1] - 3) > Math.abs(pts[0] - 3)) v = verdict(false, `The ball is rolling away from the bottom (w = ${f(g.w)}). The step lr is too big, or the minus sign is missing.`);
        else v = verdict(null, `w = ${f(g.w)}. Drag the timeline to watch the ball roll${pts.length > 1 ? '' : ', or loop to take steps'}.`);
        return need(g, this.need) + frame(W, H, defs + s) + v;
      },
    },

    tinymodel: {
      goal: 'hours = [1, 2, 3, 4] and marks = [50, 60, 70, 80]. Fit marks = w * hours + b: start w = 0, b = 0, lr = 0.08, and loop 150 times, moving w and b against their gradients. Keep each loss in a list losses',
      need: ['hours', 'marks', 'w', 'b', 'losses'],
      maxSteps: 12000,
      example: "hours = [1, 2, 3, 4]\nmarks = [50, 60, 70, 80]\nw = 0.0\nb = 0.0\nlr = 0.08\nlosses = []\nn = len(hours)\nfor step in range(150):\n    dw = 0\n    db = 0\n    total = 0\n    for i in range(n):\n        err = w * hours[i] + b - marks[i]\n        total = total + err * err\n        dw = dw + 2 * err * hours[i]\n        db = db + 2 * err\n    w = w - lr * dw / n\n    b = b - lr * db / n\n    losses.append(total / n)\nprint(w, b)",
      draw(g) {
        const X = isNums(g.hours) ? g.hours : null, Yv = isNums(g.marks) ? g.marks : null;
        if (!X || !Yv) return empty(this.need, 'Make the data first: <code>hours</code> and <code>marks</code>. Each student becomes a dot.');
        const W = 420, H = 240, P = 36, n = Math.min(X.length, Yv.length);
        const xr = range(X, 0), yr = range(Yv, 0), a = axesBox(W, H, P, xr, yr, ['hours', 'marks']);
        let s = a.s;
        for (let i = 0; i < n; i++) s += dot(a.X(X[i]), a.Y(Yv[i]), 6, 'fill:var(--blue)', `${X[i]} hours, ${Yv[i]} marks`);
        let v = verdict(null, 'Now make <code>w</code> and <code>b</code>. Your line w × hours + b appears in red.');
        if (isNum(g.w) && isNum(g.b)) {
          s += line([[a.X(xr[0]), a.Y(g.w * xr[0] + g.b)], [a.X(xr[1]), a.Y(g.w * xr[1] + g.b)]], 'stroke:var(--coral);stroke-width:3');
          for (let i = 0; i < n; i++) s += `<line x1="${a.X(X[i])}" y1="${a.Y(Yv[i])}" x2="${a.X(X[i])}" y2="${a.Y(g.w * X[i] + g.b)}" ${S('stroke:var(--coral)', 'stroke-dasharray:3 3')}/>`;
          let mse = 0; for (let i = 0; i < n; i++) mse += (g.w * X[i] + g.b - Yv[i]) ** 2; mse /= n;
          if (mse < 4) { v = verdict(true, `Your line: marks = ${f(g.w, 2)} × hours + ${f(g.b, 2)}, loss ${f(mse, 2)}. Your model guesses ${f(g.w * 5 + g.b, 1)} marks for 5 hours.`); done('tinymodel'); }
          else v = verdict(null, `Line now: marks = ${f(g.w, 2)} × hours + ${f(g.b, 2)}, loss ${f(mse, 1)}. Drag the timeline to watch it learn.`);
        }
        return need(g, this.need) + frame(W, H, s) + mini(g.losses, 'Loss as it trains') + v;
      },
    },

    backprop: {
      goal: 'x = 2, target = 4, w = 0.5, b = 1. Loop 30 times: forward z = w * x + b and loss = (z - target) ** 2, then pass the blame back: dloss_dz, dloss_dw, dloss_db, and update w and b with lr = 0.05',
      need: ['z', 'loss', 'dloss_dz', 'dloss_dw', 'dloss_db'],
      example: "x = 2\ntarget = 4\nw = 0.5\nb = 1.0\nlr = 0.05\nlosses = []\nfor step in range(30):\n    # forward\n    z = w * x + b\n    loss = (z - target) ** 2\n    losses.append(loss)\n    # backward: pass the blame back\n    dloss_dz = 2 * (z - target)\n    dloss_dw = dloss_dz * x\n    dloss_db = dloss_dz * 1\n    # update\n    w = w - lr * dloss_dw\n    b = b - lr * dloss_db\nprint(w, b, loss)",
      draw(g) {
        const W = 460, H = 230;
        const node = (x, y, label, val, grad, col) => `<g><rect x="${x - 40}" y="${y - 22}" width="80" height="44" rx="12" ${S('fill:var(--panel2);stroke:' + col, 'stroke-width:2.5')}/>${txt(x, y - 3, label, 'pt pb')}${txt(x, y + 14, val !== undefined ? f(val) : '?', 'pt')}${grad !== undefined ? txt(x, y - 30, `blame ${f(grad)}`, 'pt pbad') : ''}</g>`;
        const edge = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${S('stroke:var(--line)', 'stroke-width:3')}/>`;
        let s = edge(80, 50, 210, 115) + edge(80, 115, 210, 115) + edge(80, 180, 210, 115) + edge(250, 115, 340, 115) + edge(380, 115, 420, 115);
        s += node(60, 50, 'w', g.w, g.dloss_dw, 'var(--teal)') + node(60, 115, 'x', g.x, undefined, 'var(--line)') + node(60, 180, 'b', g.b, g.dloss_db, 'var(--teal)');
        s += node(230, 115, 'z = w·x + b', g.z, g.dloss_dz, 'var(--blue)') + node(380, 115, 'loss', g.loss, undefined, 'var(--coral)');
        s += txt(380, 160, isNum(g.target) ? `target ${f(g.target)}` : '', 'pt');
        s += txt(230, 210, 'blue: forward values   red: blame passed back', 'pt');
        let v;
        const forward = isNum(g.z) && isNum(g.loss), back = isNum(g.dloss_dz) && isNum(g.dloss_dw) && isNum(g.dloss_db);
        if (!forward) v = verdict(null, 'Start with the forward pass: <code>z</code>, then <code>loss</code>.');
        else if (!back) v = verdict(null, 'Now go backwards: how much does the loss blame z (<code>dloss_dz</code>), then w and b?');
        else if (isNum(g.x) && !near(g.dloss_dw, g.dloss_dz * g.x, 1e-6)) v = verdict(false, `<code>dloss_dw</code> should be dloss_dz × x = ${f(g.dloss_dz * g.x)} (chain rule), but it is ${f(g.dloss_dw)}.`);
        else if (g.loss < 0.01) { v = verdict(true, `Trained: loss ${f(g.loss)}, z = ${f(g.z)} for target ${f(g.target)}. Drag the timeline back to watch the blame shrink.`); done('backprop'); }
        else v = verdict(null, `loss ${f(g.loss)}. Use the blame to nudge w and b, and repeat in a loop.`);
        return need(g, this.need) + frame(W, H, s) + mini(g.losses, 'Loss as it trains') + v;
      },
    },

    neuron: {
      goal: 'Inputs x1 = 0.8 and x2 = 0.2, weights w1 = 0.6 and w2 = -0.4, bias b = 0.1. Work out z = x1 * w1 + x2 * w2 + b, then out = max(0, z)',
      need: ['x1', 'x2', 'w1', 'w2', 'b', 'z', 'out'],
      example: "x1 = 0.8\nx2 = 0.2\nw1 = 0.6\nw2 = -0.4\nb = 0.1\nz = x1 * w1 + x2 * w2 + b\nout = max(0, z)\nprint(z, out)",
      draw(g) {
        const W = 440, H = 220;
        const wEdge = (y, wv) => { const w = isNum(wv) ? wv : 0; return `<line x1="90" y1="${y}" x2="240" y2="110" ${S('stroke:' + (w < 0 ? 'var(--bad)' : 'var(--good)'), `stroke-width:${(1.5 + Math.abs(w) * 8).toFixed(1)};opacity:${isNum(wv) ? 0.85 : 0.25}`)}/>` + txt(165, (y + 110) / 2 - 8, isNum(wv) ? `× ${f(wv)}` : '× ?', 'pt pb'); };
        let s = wEdge(55, g.w1) + wEdge(165, g.w2);
        s += `<line x1="280" y1="110" x2="330" y2="110" ${S('stroke:var(--line)', 'stroke-width:3')}/><line x1="370" y1="110" x2="410" y2="110" ${S('stroke:var(--line)', 'stroke-width:3')}/>`;
        s += dot(70, 55, 22, 'fill:var(--teal)') + txt(70, 52, 'x1', 'pt pw') + txt(70, 66, isNum(g.x1) ? f(g.x1) : '?', 'pt pw');
        s += dot(70, 165, 22, 'fill:var(--teal)') + txt(70, 162, 'x2', 'pt pw') + txt(70, 176, isNum(g.x2) ? f(g.x2) : '?', 'pt pw');
        s += dot(260, 110, 28, 'fill:var(--blue)') + txt(260, 106, 'Σ + b', 'pt pw') + txt(260, 122, isNum(g.z) ? f(g.z) : '?', 'pt pw') + txt(260, 160, isNum(g.b) ? `bias ${f(g.b)}` : 'bias ?', 'pt');
        const open = isNum(g.z) && g.z > 0;
        s += `<rect x="330" y="88" width="40" height="44" rx="8" ${S('fill:' + (open ? 'var(--good)' : 'var(--line)'))}/>` + txt(350, 115, 'gate', 'pt pw') + txt(350, 150, isNum(g.z) ? (open ? 'open: z > 0' : 'shut: z ≤ 0') : '', 'pt');
        s += dot(420, 110, 18, 'fill:var(--coral)') + txt(420, 114, isNum(g.out) ? f(g.out) : '?', 'pt pw') + txt(420, 145, 'out', 'pt pb');
        let v;
        const zTrue = [g.x1, g.w1, g.x2, g.w2, g.b].every(isNum) ? g.x1 * g.w1 + g.x2 * g.w2 + g.b : undefined;
        if (!isNum(g.z)) v = verdict(null, 'Multiply each input by its weight, add them up and add the bias: that\'s <code>z</code>.');
        else if (zTrue !== undefined && !near(g.z, zTrue, 1e-6)) v = verdict(false, `<code>z</code> is ${f(g.z)}, but the recipe gives ${f(zTrue)}.`);
        else if (!isNum(g.out)) v = verdict(null, 'Now pass z through the gate: <code>out = max(0, z)</code>.');
        else if (near(g.out, Math.max(0, g.z), 1e-9)) { v = verdict(true, `z = ${f(g.z)}, so the gate ${open ? 'lets it through' : 'stays shut'}: out = ${f(g.out)}. Make w2 big and negative and watch the gate shut.`); done('neuron'); }
        else v = verdict(false, `<code>out</code> should be max(0, z) = ${f(Math.max(0, g.z))}.`);
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },

    activation: {
      goal: 'Write relu(z), and sigmoid(z) = 1 / (1 + 2.71828 ** (-z)). Make zs = [-3, -2, -1, 0, 1, 2, 3], then outs = [relu(z) for z in zs] and squash = [sigmoid(z) for z in zs]',
      need: ['zs', 'outs', 'squash'],
      example: "def relu(z):\n    if z > 0:\n        return z\n    return 0\n\ndef sigmoid(z):\n    return 1 / (1 + 2.71828 ** (-z))\n\nzs = [-3, -2, -1, 0, 1, 2, 3]\nouts = [relu(z) for z in zs]\nsquash = [sigmoid(z) for z in zs]\nprint(outs)\nprint(squash)",
      draw(g) {
        if (!isNums(g.zs)) return empty(this.need, 'Make a list <code>zs</code> of numbers going into the gate.');
        const zs = g.zs, sets = [['outs', 'var(--coral)'], ['squash', 'var(--blue)']].filter(([k]) => isNums(g[k]));
        const all = sets.flatMap(([k]) => g[k]);
        const W = 420, H = 240, P = 34, a = axesBox(W, H, P, range(zs), range(all.length ? all : [0, 1], 0), ['z in', 'out']);
        let s = a.s;
        sets.forEach(([k, col]) => { const ys = g[k], n = Math.min(zs.length, ys.length); const pts = [...Array(n).keys()].map(i => [a.X(zs[i]), a.Y(ys[i])]); s += line(pts, `stroke:${col};stroke-width:3`); pts.forEach((p, i) => { s += dot(p[0], p[1], 5, `fill:${col}`, `${k}: z = ${zs[i]} gives ${f(ys[i])}`); }); });
        const leg = `<div class="plegend">${sets.map(([k, col]) => `<span><i style="background:${col}"></i><code>${k}</code></span>`).join('')}</div>`;
        let v;
        const reluOk = isNums(g.outs) && g.outs.every((o, i) => near(o, Math.max(0, zs[i]), 1e-6));
        const sigOk = isNums(g.squash) && g.squash.every((o, i) => near(o, 1 / (1 + 2.71828 ** -zs[i]), 1e-3));
        if (reluOk && sigOk) { v = verdict(true, 'ReLU shuts below 0 and lets the rest straight through. Sigmoid squashes everything between 0 and 1.'); done('activation'); }
        else if (!sets.length) v = verdict(null, 'Now push each z through your gate into <code>outs</code>.');
        else v = verdict(null, reluOk ? 'ReLU looks right. Now <code>squash</code> with sigmoid.' : 'Check <code>outs</code>: ReLU gives 0 for negatives and z itself otherwise.');
        return need(g, this.need) + leg + frame(W, H, s) + v;
      },
    },

    matmul: {
      goal: 'A = [[1, 2], [3, 4]] and B = [[5, 6], [7, 8]]. Start C as [[0, 0], [0, 0]] and fill C[i][j] with row i of A times column j of B, added up, using loops i, j and k',
      need: ['A', 'B', 'C'],
      example: "A = [[1, 2],\n     [3, 4]]\nB = [[5, 6],\n     [7, 8]]\nC = [[0, 0],\n     [0, 0]]\nfor i in range(2):\n    for j in range(2):\n        total = 0\n        for k in range(2):\n            total = total + A[i][k] * B[k][j]\n        C[i][j] = total\nprint(C)",
      draw(g) {
        if (!isGrid(g.A) || !isGrid(g.B)) return empty(this.need, 'Make two grids, <code>A</code> and <code>B</code>, as lists of rows.');
        const A = g.A, B = g.B, i = g.i, j = g.j, k = g.k;
        const grid = (M, ox, oy, name, hi) => { let s = txt(ox + M[0].length * 22, oy - 8, name, 'pt pb'); M.forEach((r, ri) => r.forEach((v, ci) => { const on = hi(ri, ci); s += `<rect x="${ox + ci * 44}" y="${oy + ri * 40}" width="40" height="36" rx="7" ${S('fill:' + (on === 2 ? 'var(--sun)' : on ? 'var(--hi)' : 'var(--panel2)'), 'stroke:var(--line)')}/>` + txt(ox + ci * 44 + 20, oy + ri * 40 + 23, f(v), 'pt pb'); })); return s; };
        let s = grid(A, 20, 40, 'A', (r, c) => (r === i ? (c === k ? 2 : 1) : 0)) + txt(20 + A[0].length * 44 + 14, 80, '×', 'pt pb');
        s += grid(B, 20 + A[0].length * 44 + 30, 40, 'B', (r, c) => (c === j ? (r === k ? 2 : 1) : 0));
        const ox = 20 + (A[0].length + B[0].length) * 44 + 54;
        s += txt(ox - 14, 80, '=', 'pt pb');
        const want = A.map(r => B[0].map((_, c) => r.reduce((t, v, q) => t + v * (B[q] ? B[q][c] : 0), 0)));
        if (isGrid(g.C)) s += grid(g.C, ox, 40, 'C', (r, c) => (r === i && c === j ? 2 : 0));
        const W = ox + (isGrid(g.C) ? g.C[0].length * 44 : 90) + 10, H = 40 + Math.max(A.length, B.length) * 40 + 40;
        if (isNum(i) && isNum(j)) s += txt(W / 2, H - 6, `Now: row ${i} of A meets column ${j} of B${isNum(g.total) ? `, running total ${f(g.total)}` : ''}`, 'pt');
        let v;
        if (!isGrid(g.C)) v = verdict(null, 'Make <code>C</code> full of zeros, then fill it cell by cell.');
        else if (JSON.stringify(g.C) === JSON.stringify(want)) { v = verdict(true, `C = ${esc(JSON.stringify(g.C))}. Each cell is one row times one column. A neural network layer does exactly this.`); done('matmul'); }
        else v = verdict(null, 'Drag the timeline to watch each row meet each column. The yellow cells are being multiplied.');
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },

    network: {
      goal: 'A small network: x = [1.0, 0.5], two hidden neurons with weights W1 = [[0.4, -0.6], [0.7, 0.2]] and biases b1 = [0.1, 0.0], then one output with w2 = [1.5, -0.8] and b2 = 0.2. Make hidden (after ReLU) and out',
      need: ['x', 'W1', 'hidden', 'w2', 'out'],
      example: "x = [1.0, 0.5]\nW1 = [[0.4, -0.6],\n      [0.7, 0.2]]\nb1 = [0.1, 0.0]\nhidden = []\nfor j in range(2):\n    z = W1[j][0] * x[0] + W1[j][1] * x[1] + b1[j]\n    hidden.append(max(0, z))\nw2 = [1.5, -0.8]\nb2 = 0.2\nout = hidden[0] * w2[0] + hidden[1] * w2[1] + b2\nprint(hidden, out)",
      draw(g) {
        const W = 440, H = 230, xs = isNums(g.x) ? g.x : [undefined, undefined], hid = isNums(g.hidden) ? g.hidden : [];
        const xY = xs.map((_, q) => 60 + q * (110 / Math.max(1, xs.length - 1))), nh = isGrid(g.W1) ? g.W1.length : 2, hY = [...Array(nh).keys()].map(q => 50 + q * (130 / Math.max(1, nh - 1)));
        let s = '';
        const edge = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${S('stroke:' + (isNum(w) ? (w < 0 ? 'var(--bad)' : 'var(--good)') : 'var(--line)'), `stroke-width:${(1.5 + (isNum(w) ? Math.abs(w) * 5 : 0)).toFixed(1)};opacity:.8`)}><title>weight ${isNum(w) ? f(w) : '?'}</title></line>`;
        hY.forEach((hy, h) => xY.forEach((xy, q) => { s += edge(80, xy, 220, hy, isGrid(g.W1) ? g.W1[h][q] : undefined); }));
        hY.forEach((hy, h) => { s += edge(240, hy, 370, 115, isNums(g.w2) ? g.w2[h] : undefined); });
        xY.forEach((xy, q) => { s += dot(70, xy, 20, 'fill:var(--teal)') + txt(70, xy + 5, isNum(xs[q]) ? f(xs[q]) : '?', 'pt pw'); });
        hY.forEach((hy, h) => { const val = hid[h]; s += dot(230, hy, 22, `fill:${isNum(val) ? (val > 0 ? 'var(--blue)' : 'var(--line)') : 'var(--panel2)'}`) + txt(230, hy + 5, isNum(val) ? f(val) : '?', 'pt pw'); });
        s += dot(380, 115, 24, 'fill:var(--coral)') + txt(380, 120, isNum(g.out) ? f(g.out) : '?', 'pt pw');
        s += txt(70, 215, 'inputs', 'pt') + txt(230, 215, 'hidden layer', 'pt') + txt(380, 215, 'output', 'pt');
        let v;
        let want;
        if (isNums(g.x) && isGrid(g.W1) && isNums(g.b1)) want = g.W1.map((r, h) => Math.max(0, r.reduce((t, w, q) => t + w * g.x[q], 0) + g.b1[h]));
        if (!hid.length) v = verdict(null, 'Work out each hidden neuron like the one-neuron lesson: weights times inputs, plus bias, through ReLU. Keep them in <code>hidden</code>.');
        else if (want && !want.every((w, h) => near(hid[h], w, 1e-6))) v = verdict(false, `<code>hidden</code> should be [${want.map(w => f(w)).join(', ')}].`);
        else if (!isNum(g.out)) v = verdict(null, 'Now mix the hidden values with <code>w2</code> and add <code>b2</code> to get <code>out</code>.');
        else { v = verdict(true, `Your network turned [${xs.map(x => f(x)).join(', ')}] into ${f(g.out)}. Training means nudging every weight with backprop until out matches a target.`); done('network'); }
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },

    softmax: {
      goal: 'scores = [2.0, 1.0, 0.1] for cat, dog and bird. Make exps (2.71828 to the power of each score), total (their sum), and probs (each exp divided by total)',
      need: ['scores', 'exps', 'total', 'probs'],
      example: "scores = [2.0, 1.0, 0.1]\nexps = [2.71828 ** s for s in scores]\ntotal = sum(exps)\nprobs = [e / total for e in exps]\nprint(probs)",
      draw(g) {
        if (!isNums(g.scores)) return empty(this.need, 'Make the list <code>scores</code>: one raw score for each answer.');
        const sc = g.scores, n = sc.length, W = 420, H = 230;
        const cols = [['scores', sc, 'var(--line)'], ['exps', isNums(g.exps) ? g.exps : null, 'var(--sun)'], ['probs', isNums(g.probs) ? g.probs : null, 'var(--blue)']];
        let s = '';
        const gw = (W - 20) / 3;
        cols.forEach(([name, vals, col], c) => {
          const ox = 10 + c * gw;
          s += txt(ox + gw / 2, 18, name, 'pt pb');
          if (!vals) { s += txt(ox + gw / 2, 120, '?', 'pt'); return; }
          const mx = Math.max(...vals.map(v => Math.abs(v)), 1e-9), bw = Math.min(30, (gw - 20) / vals.length - 6);
          vals.forEach((v, q) => { const h = Math.abs(v) / mx * 150, x = ox + 10 + q * (bw + 6); s += `<rect x="${x.toFixed(1)}" y="${(190 - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="4" ${S('fill:' + col)}><title>${name}[${q}] = ${f(v)}</title></rect>` + txt(x + bw / 2, 206, f(v, 2), 'pt'); });
        });
        let v;
        const want = sc.map(x => 2.71828 ** x), tot = want.reduce((a, b) => a + b, 0);
        if (!isNums(g.exps)) v = verdict(null, 'Turn each score into 2.71828 to that power, in <code>exps</code>. Every one becomes positive.');
        else if (!isNum(g.total)) v = verdict(null, 'Add the exps up into <code>total</code>.');
        else if (!isNums(g.probs)) v = verdict(null, 'Divide each exp by the total, in <code>probs</code>.');
        else if (g.probs.length === n && g.probs.every((p, q) => near(p, want[q] / tot, 1e-3))) { v = verdict(true, `probs add up to ${f(g.probs.reduce((a, b) => a + b, 0), 3)}. The biggest score got the biggest share: ${f(g.probs[0] * 100, 1)}%.`); done('softmax'); }
        else v = verdict(false, `probs should be about [${want.map(e => f(e / tot, 3)).join(', ')}].`);
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },

    crossentropy: {
      goal: 'import math. probs = [0.7, 0.2, 0.1] and the right answer is right = 0. Make loss = minus the natural log of the chance given to the right answer. Then make losses, the loss for each chance in chances = [0.9, 0.5, 0.1, 0.01]',
      need: ['probs', 'right', 'loss', 'losses'],
      example: "import math\nprobs = [0.7, 0.2, 0.1]\nright = 0\nloss = -math.log(probs[right])\nchances = [0.9, 0.5, 0.1, 0.01]\nlosses = [-math.log(p) for p in chances]\nprint(loss, losses)",
      draw(g) {
        const W = 420, H = 230, P = 36, a = axesBox(W, H, P, [0, 1], [0, 5], ['chance for the right answer', 'loss']);
        let s = a.s, pts = [];
        for (let q = 1; q <= 100; q++) { const p = q / 100; pts.push([a.X(p), a.Y(Math.min(5, -Math.log(p)))]); }
        s += line(pts, 'stroke:var(--line);stroke-width:2;stroke-dasharray:5 4');
        if (isNums(g.chances) && isNums(g.losses)) g.chances.forEach((p, q) => { if (isNum(g.losses[q])) s += dot(a.X(p), a.Y(Math.min(5, g.losses[q])), 6, 'fill:var(--coral)', `chance ${p} gives loss ${f(g.losses[q])}`); });
        if (isNums(g.probs) && isNum(g.right) && g.probs[g.right] !== undefined && isNum(g.loss)) s += dot(a.X(g.probs[g.right]), a.Y(Math.min(5, g.loss)), 8, 'fill:var(--blue)', `your loss ${f(g.loss)}`);
        let v;
        if (!isNums(g.probs) || !isNum(g.right)) return empty(this.need, 'Make <code>probs</code>, the model\'s chances, and <code>right</code>, the position of the right answer.');
        const want = -Math.log(g.probs[g.right]);
        if (!isNum(g.loss)) v = verdict(null, 'Find the chance the model gave the right answer, and take minus its log, into <code>loss</code>.');
        else if (!near(g.loss, want, 1e-4)) v = verdict(false, `<code>loss</code> should be ${f(want)}: minus the log of ${f(g.probs[g.right])}.`);
        else if (!isNums(g.losses)) v = verdict(null, `loss = ${f(g.loss)}. Now make <code>losses</code> for each chance in <code>chances</code> and watch the curve.`);
        else { v = verdict(true, 'Sure and right costs almost nothing. Sure and wrong costs a lot. That is cross-entropy.'); done('crossentropy'); }
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },

    trainloop: {
      goal: 'hours = [1, 2, 3, 4, 5, 6] and passed = [0, 0, 0, 1, 1, 1]. Start w = 0, b = 0, lr = 0.5. Loop 150 times over every student: p = 1 / (1 + 2.71828 ** (-(w * x + b))), then move w by lr × (p − y) × x and b by lr × (p − y), downhill. Keep each round\'s total error in errors',
      need: ['hours', 'passed', 'w', 'b', 'errors'],
      maxSteps: 40000,
      example: "hours = [1, 2, 3, 4, 5, 6]\npassed = [0, 0, 0, 1, 1, 1]\nw = 0.0\nb = 0.0\nlr = 0.5\nerrors = []\nfor epoch in range(150):\n    total = 0\n    for i in range(len(hours)):\n        x = hours[i]\n        y = passed[i]\n        p = 1 / (1 + 2.71828 ** (-(w * x + b)))\n        w = w - lr * (p - y) * x\n        b = b - lr * (p - y)\n        total = total + abs(p - y)\n    errors.append(total)\nprint(w, b)",
      draw(g) {
        const X = isNums(g.hours) ? g.hours : null, Y = isNums(g.passed) ? g.passed : null;
        if (!X || !Y) return empty(this.need, 'Make the data: <code>hours</code> and <code>passed</code> (1 for pass, 0 for fail).');
        const W = 420, H = 230, P = 36, a = axesBox(W, H, P, range(X, 0), [-0.1, 1.1], ['hours', 'chance to pass']);
        let s = a.s, v = verdict(null, 'Make <code>w</code> and <code>b</code>. Your chance curve appears in blue.');
        X.forEach((x, i) => { s += dot(a.X(x), a.Y(Y[i]), 7, `fill:${Y[i] ? 'var(--good)' : 'var(--bad)'}`, `${x} hours: ${Y[i] ? 'passed' : 'failed'}`); });
        if (isNum(g.w) && isNum(g.b)) {
          const r = range(X, 0), pts = [];
          for (let q = 0; q <= 80; q++) { const x = r[0] + (r[1] - r[0]) * q / 80; pts.push([a.X(x), a.Y(1 / (1 + Math.exp(-(g.w * x + g.b))))]); }
          s += line(pts, 'stroke:var(--blue);stroke-width:3');
          const ok = X.every((x, i) => (1 / (1 + Math.exp(-(g.w * x + g.b))) >= 0.5) === (Y[i] === 1));
          if (ok && Math.abs(g.w) > 1) { v = verdict(true, `Your model now says pass from about ${f(-g.b / g.w, 1)} hours. It learned that from the data, round after round.`); done('trainloop'); }
          else v = verdict(null, `w = ${f(g.w, 2)}, b = ${f(g.b, 2)}. Drag the timeline to watch the curve sharpen.`);
        }
        return need(g, this.need) + frame(W, H, s) + mini(g.errors, 'Total error each round') + v;
      },
    },

    overfit: {
      goal: 'Training points xs = [1, 2, 3, 4], ys = [3, 5, 7, 9]. Make memory, a dictionary from each x to its y, and a rule y = w * x + b with w and b. Then try both on new_x = 6',
      need: ['xs', 'ys', 'memory', 'w', 'b', 'new_x'],
      example: "xs = [1, 2, 3, 4]\nys = [3, 5, 7, 9]\nmemory = {}\nfor i in range(len(xs)):\n    memory[xs[i]] = ys[i]\n\n# a rule that fits the pattern\nw = 2\nb = 1\n\nnew_x = 6\nmemory_guess = memory.get(new_x, 0)\nrule_guess = w * new_x + b\nprint(memory_guess, rule_guess)",
      draw(g) {
        if (!isNums(g.xs) || !isNums(g.ys)) return empty(this.need, 'Make the training points <code>xs</code> and <code>ys</code>, like last year\'s exam paper.');
        const xs = g.xs, ys = g.ys, nx = isNum(g.new_x) ? g.new_x : undefined, mem = g.memory && typeof g.memory === 'object' && !Array.isArray(g.memory) ? g.memory : null;
        const rule = isNum(g.w) && isNum(g.b) ? x => g.w * x + g.b : null;
        const allX = [...xs, ...(nx !== undefined ? [nx] : [])], memGuess = x => (mem && mem[x] !== undefined ? mem[x] : 0);
        const allY = [...ys, 0, ...(rule && nx !== undefined ? [rule(nx)] : [])];
        const W = 420, H = 240, P = 34, a = axesBox(W, H, P, range(allX, 0), range(allY, 0), ['x', 'y']);
        let s = a.s;
        if (rule) { const r = range(allX, 0); s += line([[a.X(r[0]), a.Y(rule(r[0]))], [a.X(r[1]), a.Y(rule(r[1]))]], 'stroke:var(--coral);stroke-width:3'); }
        xs.forEach((x, i) => { s += dot(a.X(x), a.Y(ys[i]), 6, 'fill:var(--blue)', `training point ${x}, ${ys[i]}`); });
        if (mem) xs.forEach(x => { s += `<rect x="${a.X(x) - 5}" y="${a.Y(memGuess(x)) - 5}" width="10" height="10" ${S('fill:none;stroke:var(--teal)', 'stroke-width:2.5')}/>`; });
        let v = verdict(null, 'Fill <code>memory</code> and the rule, then pick a <code>new_x</code> it has never seen.');
        if (nx !== undefined) {
          s += `<line x1="${a.X(nx)}" y1="${P / 2}" x2="${a.X(nx)}" y2="${H - P}" ${S('stroke:var(--line)', 'stroke-dasharray:4 4')}/>` + txt(a.X(nx), P / 2 + 2, 'new', 'pt');
          if (mem) s += `<rect x="${a.X(nx) - 6}" y="${a.Y(memGuess(nx)) - 6}" width="12" height="12" ${S('fill:var(--teal)')}><title>memory guesses ${memGuess(nx)}</title></rect>`;
          if (rule) s += dot(a.X(nx), a.Y(rule(nx)), 7, 'fill:var(--coral)', `rule guesses ${f(rule(nx))}`);
          if (mem && rule) {
            const trainMem = xs.every((x, i) => memGuess(x) === ys[i]), trainRule = xs.every((x, i) => near(rule(x), ys[i], 1e-6));
            v = verdict(trainMem && trainRule ? true : null, `On the training points: memory ${trainMem ? 'is perfect' : 'misses some'}, the rule ${trainRule ? 'is perfect' : 'misses some'}. On new x = ${f(nx)}: memory says ${f(memGuess(nx))}, the rule says ${f(rule(nx))}. Memorising only works on the paper you saw.`);
            if (trainMem && trainRule) done('overfit');
          }
        }
        const leg = `<div class="plegend"><span><i style="background:var(--blue)"></i>training</span><span><i style="background:var(--teal)"></i>memory</span><span><i style="background:var(--coral)"></i>rule</span></div>`;
        return need(g, this.need) + leg + frame(W, H, s) + v;
      },
    },

    tokens: {
      goal: "sentence = 'the cat sat on the mat'. Split it into words, give each new word the next number in a dictionary vocab, and make ids, the list of numbers",
      need: ['words', 'vocab', 'ids'],
      example: "sentence = 'the cat sat on the mat'\nwords = sentence.split()\nvocab = {}\nids = []\nfor word in words:\n    if word not in vocab:\n        vocab[word] = len(vocab)\n    ids.append(vocab[word])\nprint(vocab)\nprint(ids)",
      draw(g) {
        const words = Array.isArray(g.words) ? g.words.map(String) : (typeof g.sentence === 'string' ? g.sentence.split(/\s+/).filter(Boolean) : null);
        if (!words) return empty(this.need, 'Make a <code>sentence</code>, then <code>words = sentence.split()</code>. Each word becomes a tile.');
        const vocab = g.vocab && typeof g.vocab === 'object' && !Array.isArray(g.vocab) ? g.vocab : {};
        const ids = isNums(g.ids) ? g.ids : [];
        const hue = n => `hsl(${(n * 67) % 360} 70% 55%)`;
        const tiles = words.map((w, i) => { const id = ids[i] !== undefined ? ids[i] : vocab[w]; return `<span class="ptile" style="${id !== undefined ? `background:${hue(id)};color:#fff` : ''}"><b>${esc(w)}</b><small>${id !== undefined ? esc(id) : '?'}</small></span>`; }).join('');
        const table = Object.keys(vocab).length ? `<div class="pvocab">${Object.entries(vocab).map(([w, n]) => `<span><i style="background:${hue(+n)}"></i><code>${esc(w)}</code> → ${esc(n)}</span>`).join('')}</div>` : '';
        let v;
        const want = []; const vv = {}; words.forEach(w => { if (!(w in vv)) vv[w] = Object.keys(vv).length; want.push(vv[w]); });
        if (!ids.length) v = verdict(null, 'Give each new word a number in <code>vocab</code>, and keep each word\'s number in <code>ids</code>.');
        else if (JSON.stringify(ids) === JSON.stringify(want)) { v = verdict(true, `The model never sees words, only ids: ${esc(JSON.stringify(ids))}. "the" got the same number both times.`); done('tokens'); }
        else v = verdict(null, `ids is ${esc(JSON.stringify(ids))}. A repeated word should get the number it already has.`);
        return need(g, this.need) + `<div class="ptiles">${tiles}</div>` + table + v;
      },
    },

    attention: {
      goal: "words = ['the', 'cat', 'sat'] and scores = [1.0, 3.0, 2.0], how much 'sat' looks at each word. Turn the scores into weights that add up to 1 with softmax: powers = [e ** s for s in scores] with e = 2.71828, then divide each by their total",
      need: ['words', 'scores', 'weights'],
      example: "words = ['the', 'cat', 'sat']\nscores = [1.0, 3.0, 2.0]\ne = 2.71828\npowers = [e ** s for s in scores]\ntotal = sum(powers)\nweights = [p / total for p in powers]\nprint(weights)",
      draw(g) {
        if (!Array.isArray(g.words)) return empty(this.need, 'Make a list of <code>words</code>. The last word will look back at all of them.');
        const words = g.words.map(String), n = words.length, wts = isNums(g.weights) ? g.weights : null, sc = isNums(g.scores) ? g.scores : null;
        const W = 440, H = 210, gap = (W - 60) / Math.max(1, n - 1), X = i => 30 + i * gap, q = n - 1;
        let s = '';
        words.forEach((w, i) => {
          const wt = wts ? wts[i] : undefined;
          if (wt !== undefined) s += `<path d="M${X(q)} 150 Q${(X(q) + X(i)) / 2} ${150 - 60 - Math.abs(q - i) * 20} ${X(i)} 150" fill="none" ${S('stroke:var(--sun)', `stroke-width:${(2 + wt * 22).toFixed(1)};opacity:${(0.35 + wt * 0.65).toFixed(2)}`)}><title>${esc(words[q])} looks at ${esc(w)}: ${f(wt)}</title></path>`;
          s += `<rect x="${X(i) - 30}" y="152" width="60" height="30" rx="8" ${S('fill:' + (i === q ? 'var(--coral)' : 'var(--blue)'))}/>` + txt(X(i), 172, w, 'pt pw');
          s += txt(X(i), 200, wt !== undefined ? `${Math.round(wt * 100)}%` : sc ? `score ${f(sc[i])}` : '', 'pt pb');
        });
        let v;
        if (!wts) v = verdict(null, 'Turn <code>scores</code> into <code>weights</code>: raise e to each score, then divide by the total so they add up to 1.');
        else {
          const sum = wts.reduce((a, b) => a + b, 0);
          const want = sc ? (() => { const p = sc.map(x => 2.71828 ** x), t = p.reduce((a, b) => a + b, 0); return p.map(x => x / t); })() : null;
          if (near(sum, 1, 1e-3) && (!want || want.every((w, i) => near(wts[i], w, 1e-3)))) { v = verdict(true, `The weights add up to 1. '${esc(words[q])}' looks hardest at '${esc(words[wts.indexOf(Math.max(...wts))])}'. A bigger score gets a much bigger share.`); done('attention'); }
          else v = verdict(false, `The weights add up to ${f(sum)}. Divide each power by the total of all the powers.`);
        }
        return need(g, this.need) + frame(W, H, s) + v;
      },
    },
  };

  // The order of the daily lessons in the learn-to-build-ai channel. Add new steps here as lessons come.
  const PATH = [
    { id: 'npc', stage: 'Lessons 2 and 3 · Dec 30 and 31', note: 'The official NumPy guide, part by part, with questions to code' },
    { id: 'loss', stage: 'Lesson 3 · Dec 31', note: 'Mean squared error, from the end of the NumPy guide' },
    { id: 'slope', stage: 'Lesson 4 · Jan 1', note: 'Maths in plain Python starts: derivatives' },
    { id: 'chain', stage: 'Maths week', note: 'The chain rule, by hand and in code' },
    { id: 'gradient', stage: 'Linear regression', note: 'A gradient descent loop' },
    { id: 'tinymodel', stage: 'Linear regression', note: 'Linear regression on hours and marks, all your own code' },
    { id: 'backprop', stage: 'Your gradient tracker', note: 'Pass the blame backwards' },
    { id: 'neuron', stage: 'Neurons and layers', note: 'Inputs times weights, plus a bias, through a gate' },
    { id: 'activation', stage: 'Neurons and layers', note: 'ReLU and sigmoid gates' },
    { id: 'matmul', stage: 'Neurons and layers', note: 'A layer is a matrix multiplication' },
    { id: 'network', stage: 'Neurons and layers', note: 'Two hidden neurons feeding one output' },
    { id: 'softmax', stage: 'Classifying', note: 'Turn scores into chances that add up to 1' },
    { id: 'crossentropy', stage: 'Classifying', note: 'How surprised the model is by the right answer' },
    { id: 'trainloop', stage: 'Classifying', note: 'A full training loop for pass or fail' },
  ];

  function doneSet() { try { return JSON.parse(localStorage.getItem('ct-ai-done') || '{}'); } catch (e) { return {}; } }
  function picture(id) {
    const L = LESSONS[id];
    return { draw(el, g, ctx) {
      const gg = ctx.empty ? {} : g;
      let h = L.draw.call(L, gg, ctx);
      if (h.indexOf('pneed') < 0) h = need(gg, L.need) + h;
      el.innerHTML = `<div class="pic">${h}</div>`;
    } };
  }

  const api = { LESSONS, PATH, picture, doneSet };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.CodeLessons = api;
})();
