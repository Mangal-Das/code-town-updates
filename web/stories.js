/* Code Town: maths as stories you watch. Each idea starts with an everyday situation and tiny numbers,
   then moves smoothly step by step so you can see it happen, then lets you poke at it with sliders,
   and only at the end shows the formula. Original stories and pictures. */
(function () {
  'use strict';
  const W = 560, H = 340;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const f = (v, d) => (Math.abs(v) >= 100 ? v.toFixed(d === undefined ? 0 : d) : (+v.toFixed(d === undefined ? 2 : d)).toString());
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- drawing helpers, in the app's own colours ----------
  const S = {
    axes(x0, x1, y0, y1, o) {
      o = o || {};
      const L = o.left || 56, R = o.right || 24, T = o.top || 24, B = o.bottom || 44;
      const X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => H - B - (v - y0) / (y1 - y0) * (H - T - B);
      let s = '';
      const xs = o.xticks || [], ys = o.yticks || [];
      xs.forEach(v => { s += `<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${H - B}" class="sgrid"/><text x="${X(v)}" y="${H - B + 18}" class="stick" text-anchor="middle">${v}</text>`; });
      ys.forEach(v => { s += `<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" class="sgrid"/><text x="${L - 8}" y="${Y(v) + 4}" class="stick" text-anchor="end">${v}</text>`; });
      s += `<line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" class="saxis"/><line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" class="saxis"/>`;
      if (o.xl) s += `<text x="${(L + W - R) / 2}" y="${H - 8}" class="slabel" text-anchor="middle">${esc(o.xl)}</text>`;
      if (o.yl) s += `<text x="14" y="${(T + H - B) / 2}" class="slabel" text-anchor="middle" transform="rotate(-90 14 ${(T + H - B) / 2})">${esc(o.yl)}</text>`;
      return { X, Y, s, L, R, T, B, kx: (W - L - R) / (x1 - x0), ky: (H - T - B) / (y1 - y0) };
    },
    path(pts, cls, op) { return pts.length > 1 ? `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('')}" class="${cls}" style="opacity:${op === undefined ? 1 : op}"/>` : ''; },
    curve(fn, x0, x1, A, cls, op, n) { const pts = []; for (let i = 0; i <= (n || 100); i++) { const x = x0 + (x1 - x0) * i / (n || 100); pts.push([A.X(x), A.Y(fn(x))]); } return S.path(pts, cls, op); },
    dot(x, y, r, cls, op) { return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" class="${cls}" style="opacity:${op === undefined ? 1 : op}"/>`; },
    text(x, y, t, cls, anchor, op) { return `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${cls || 'stxt'}" text-anchor="${anchor || 'middle'}" style="opacity:${op === undefined ? 1 : op}">${esc(t)}</text>`; },
    arrow(x1, y1, x2, y2, cls, op) { return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${cls}" marker-end="url(#sarr-${cls})" style="opacity:${op === undefined ? 1 : op}"/>`; },
    defs: `<defs>${['sarr', 'sgood', 'sbad', 'sblue'].map(c => `<marker id="sarr-${c}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="m-${c}"/></marker>`).join('')}</defs>`,
    badge(x, y, label, value, cls, op) { return `<g style="opacity:${op === undefined ? 1 : op}"><rect x="${x}" y="${y}" width="150" height="46" rx="12" class="sbadge ${cls || ''}"/><text x="${x + 12}" y="${y + 18}" class="sblab">${esc(label)}</text><text x="${x + 12}" y="${y + 38}" class="sbval">${esc(value)}</text></g>`; },
  };

  // ---------- the stories ----------
  const STORIES = {
    // Mean squared error
    loss: (() => {
      const xs = [18, 24, 30, 36], ys = [20, 34, 41, 60];
      const best = (() => { const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n; let sxy = 0, sxx = 0; xs.forEach((x, i) => { sxy += (x - mx) * (ys[i] - my); sxx += (x - mx) ** 2; }); const w = sxy / sxx; return { w, b: my - w * mx }; })();
      return {
        title: 'How wrong is a guess? The ice-cream stall',
        start: { pts: 0, L: 0, w: 0.5, b: 25, G: 0, Sq: 0, P: 0, M: 0 },
        steps: [
          { say: 'A small ice-cream stall writes down the temperature and how many cones it sold on four days. Hotter days, more cones.', p: { pts: 1 } },
          { say: 'The owner makes a guess, a straight line: cones = 0.5 × temperature + 25. On a 30° day it guesses 40 cones.', p: { L: 1 } },
          { say: 'How wrong is the guess? For each day, measure the gap between what really sold and what the line said.', p: { G: 1 } },
          { say: 'Some gaps point up, some down. Square each gap: now every miss counts as positive, and a big miss counts much more than a small one. Each square is drawn with that area.', p: { Sq: 1 } },
          { say: 'Pile the squares up and find their average size. That one number is the mean squared error. Smaller means a better guess.', p: { P: 1, M: 1 } },
          { say: 'Now move the line closer to the dots. Watch the squares shrink and the error fall.', p: { w: best.w, b: best.b, P: 0 }, dur: 2600 },
          { say: 'Your turn. Drag the sliders and try to make the squares as small as you can.', p: { P: 0 }, turn: true },
        ],
        sliders: [{ k: 'w', label: 'slope', min: 0, max: 3, step: 0.05 }, { k: 'b', label: 'height', min: -40, max: 40, step: 1 }],
        formula: 'mean squared error = <span class="sfr"><span>(gap₁)² + (gap₂)² + … + (gapₙ)²</span><span>n</span></span><br><small>where each gap = guess − real value. In Python: <code>sum((g - r) ** 2 for g, r in zip(guess, real)) / n</code></small>',
        draw(p) {
          const A = S.axes(10, 40, 0, 80, { xticks: [10, 20, 30, 40], yticks: [0, 20, 40, 60, 80], xl: 'temperature (°C)', yl: 'cones sold' });
          let s = S.defs + A.s, sq = [], mse = 0;
          const lineY = x => p.w * x + p.b;
          if (p.L > 0) s += S.path([[A.X(10), A.Y(lineY(10))], [A.X(40), A.Y(lineY(40))]], 'sline', p.L);
          xs.forEach((x, i) => {
            const gy = lineY(x), gap = ys[i] - gy, side = Math.abs(gap) * A.ky;
            mse += gap * gap;
            if (p.G > 0) s += `<line x1="${A.X(x)}" y1="${A.Y(gy)}" x2="${A.X(x)}" y2="${A.Y(gy + gap * p.G)}" class="sgap" style="opacity:${p.G}"/>`;
            // the square sits beside its gap on the plot, and slides into a pile at the right when P grows
            const ox = A.X(x), oy = Math.min(A.Y(gy), A.Y(ys[i]));
            const px = 360 + i * 0, py = 40;
            sq.push({ ox, oy, side, px, py, i, gap });
          });
          mse /= xs.length;
          if (p.Sq > 0) {
            // each square sits on its gap; in the pile they line up in a row at the top, then an average-sized square appears
            let rowX = 76; const avgSide = Math.sqrt(mse) * A.ky;
            sq.forEach(q => {
              const sd = q.side * p.Sq, tx = rowX, ty = 34; rowX += q.side + 10;
              const x = q.ox + (tx - q.ox) * p.P, y = q.oy + (ty - q.oy) * p.P;
              s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${sd.toFixed(1)}" height="${sd.toFixed(1)}" class="ssq" style="opacity:${0.3 + 0.45 * p.Sq}"/>`;
              if (p.P > 0.6 && q.side > 14) s += S.text(x + sd / 2, y + sd / 2 + 5, f(q.gap * q.gap, 0), 'stxt', 'middle', (p.P - 0.6) / 0.4);
            });
            if (p.P > 0.6) { const ax = rowX + 30; s += S.text(rowX + 10, 34 + avgSide / 2 + 5, '→', 'stxt', 'middle', (p.P - 0.6) / 0.4) + `<rect x="${ax}" y="34" width="${avgSide.toFixed(1)}" height="${avgSide.toFixed(1)}" class="ssq savg" style="opacity:${(p.P - 0.6) / 0.4}"/>` + S.text(ax + avgSide / 2, 34 + avgSide + 16, 'average square', 'stick', 'middle', (p.P - 0.6) / 0.4); }
          }
          if (p.pts > 0) xs.forEach((x, i) => { s += S.dot(A.X(x), A.Y(ys[i]), 7, 'sdot', p.pts); });
          if (p.M > 0 || p.turn) s += S.badge(W - 180, H - 110, 'mean squared error', f(mse, 1), 'sbad', Math.max(p.M, p.turnOp || 0));
          return s;
        },
      };
    })(),

    // Derivatives: steepness right here
    slope: {
      title: 'How steep is the road right here? Derivatives',
      start: { x: 4, h: 3, dotOp: 0, tri: 0, sec: 0, tan: 0, val: 0 },
      steps: [
        { say: 'You are cycling up a road shaped like this hill. The height is x × x ÷ 10. Right where you are, at x = 4, how steep is it?', p: { dotOp: 1 } },
        { say: 'Look a little way ahead. Go 3 steps along (the run) and see how much higher the road gets (the rise).', p: { tri: 1 } },
        { say: 'Steepness is rise ÷ run. The straight line through the two points has exactly that slope.', p: { sec: 1 } },
        { say: 'But the road curves, so that line is only a rough answer. Bring the second point closer and closer.', p: { h: 0.02 }, dur: 3200 },
        { say: 'When the step is tiny, the line just touches the road. Its slope is the steepness right here. That is the derivative.', p: { tan: 1, val: 1, sec: 0 } },
        { say: 'Ride along the hill. Near the bottom the road is flat, so the slope is 0. Higher up it gets steeper.', p: { x: 0.5 }, dur: 2200, then: { p: { x: 7 }, dur: 2600 } },
        { say: 'Your turn. Move along the road, and change the size of the step.', p: { h: 1 }, turn: true },
      ],
      sliders: [{ k: 'x', label: 'where you are (x)', min: 0, max: 8, step: 0.1 }, { k: 'h', label: 'step ahead (h)', min: 0.01, max: 3, step: 0.01 }],
      formula: 'slope ≈ <span class="sfr"><span>f(x + h) − f(x)</span><span>h</span></span> &nbsp;and as h gets tiny, for f(x) = x²⁄10 the slope is <b>x ⁄ 5</b><br><small>In Python: <code>slope = (f(x + h) - f(x)) / h</code> with a tiny h like 0.001</small>',
      draw(p) {
        const fn = x => x * x / 10;
        const A = S.axes(0, 10, 0, 10, { xticks: [0, 2, 4, 6, 8, 10], yticks: [0, 2, 4, 6, 8, 10], xl: 'x (along the road)', yl: 'height' });
        let s = S.defs + A.s + `<path d="M${A.X(0)} ${A.Y(0)} ${Array.from({ length: 101 }, (_, i) => { const x = i / 10; return 'L' + A.X(x).toFixed(1) + ' ' + A.Y(fn(x)).toFixed(1); }).join(' ')} L${A.X(10)} ${A.Y(0)} Z" class="shill"/>` + S.curve(fn, 0, 10, A, 'scurve');
        const x = p.x, h = p.h, x2 = Math.min(10, x + h), rise = fn(x2) - fn(x), m = rise / (x2 - x || 1e-9);
        if (p.tri > 0) {
          s += `<line x1="${A.X(x)}" y1="${A.Y(fn(x))}" x2="${A.X(x2)}" y2="${A.Y(fn(x))}" class="srun" style="opacity:${p.tri}"/><line x1="${A.X(x2)}" y1="${A.Y(fn(x))}" x2="${A.X(x2)}" y2="${A.Y(fn(x2))}" class="srise" style="opacity:${p.tri}"/>`;
          if (h > 0.4) s += S.text((A.X(x) + A.X(x2)) / 2, A.Y(fn(x)) + 16, `run ${f(x2 - x)}`, 'stxt sgoodt', 'middle', p.tri) + S.text(A.X(x2) + 8, (A.Y(fn(x)) + A.Y(fn(x2))) / 2, `rise ${f(rise)}`, 'stxt sbadt', 'start', p.tri);
          s += S.dot(A.X(x2), A.Y(fn(x2)), 6, 'sdot2', p.tri);
        }
        if (p.sec > 0) { const lx0 = x - 2, lx1 = x + 4; s += S.path([[A.X(lx0), A.Y(fn(x) + m * (lx0 - x))], [A.X(lx1), A.Y(fn(x) + m * (lx1 - x))]], 'sline', p.sec); }
        if (p.tan > 0) { const t = x / 5, lx0 = x - 2.5, lx1 = x + 2.5; s += S.path([[A.X(lx0), A.Y(fn(x) + t * (lx0 - x))], [A.X(lx1), A.Y(fn(x) + t * (lx1 - x))]], 'stan', p.tan); }
        s += S.dot(A.X(x), A.Y(fn(x)), 9, 'sdot', p.dotOp);
        s += S.badge(70, 30, 'rise ÷ run', f(m, 3), 'sblue', Math.max(p.sec, p.tri) > 0 ? Math.max(p.sec, p.tri) : 0);
        if (p.val > 0) s += S.badge(230, 30, 'slope right here', f(x / 5, 3), 'sgood', p.val);
        return s;
      },
    },

    // Gradient descent
    gradient: (() => {
      const L = w => (w - 3) * (w - 3) / 2 + 0.5, dL = w => w - 3;
      const roll = (w, lr, n) => { const t = [w]; for (let i = 0; i < n; i++) { w = w - lr * dL(w); t.push(w); } return t; };
      return {
        title: 'Finding the bottom of the valley in fog: gradient descent',
        start: { w: -1, arrow: 0, trail: 0, lr: 0.6, k: 0, ballOp: 0, flat: 0 },
        steps: [
          { say: 'You are on a hillside at night, in thick fog, and you want to reach the lowest point of the valley. The curve is how high the ground is: that is the loss.', p: { ballOp: 1 } },
          { say: 'You can\'t see the bottom, but you can feel which way the ground tilts under your feet. Here it slopes down to the right, steeply.', p: { arrow: 1 } },
          { say: 'So take one step downhill. Steep ground means a bigger step: step = learning rate × slope.', p: { k: 1, trail: 1 }, dur: 1600 },
          { say: 'Feel the slope again, and step again. Keep going.', p: { k: 8 }, dur: 5200 },
          { say: 'Near the bottom the ground is almost flat, so each step is tiny. The ball settles at the lowest point. That is gradient descent.', p: { flat: 1 } },
          { say: 'Careful: with too big a learning rate you jump right over the valley and bounce from side to side.', p: { lr: 1.8, k: 0, flat: 0 }, dur: 600, then: { p: { k: 8 }, dur: 5200 } },
          { say: 'Your turn. Pick where to start and how big each step is.', p: { lr: 0.6, w: -1, k: 8 }, turn: true },
        ],
        sliders: [{ k: 'w', label: 'start', min: -2, max: 8, step: 0.1 }, { k: 'lr', label: 'learning rate', min: 0.05, max: 2.1, step: 0.05 }],
        formula: 'new w = w − learning rate × slope<br><small>Here the loss is (w − 3)² ⁄ 2 + 0.5, so the slope is w − 3. In Python: <code>w = w - lr * grad</code>, repeated in a loop.</small>',
        draw(p) {
          const A = S.axes(-2, 8, 0, 14, { xticks: [-2, 0, 2, 4, 6, 8], yticks: [0, 4, 8, 12], xl: 'w (where you stand)', yl: 'loss (height)' });
          let s = S.defs + A.s + S.curve(L, -2, 8, A, 'scurve');
          const tr = roll(p.w, p.lr, 12), kk = Math.min(12, p.k), i0 = Math.floor(kk), fr = kk - i0;
          const pos = i0 >= 12 ? tr[12] : tr[i0] + (tr[i0 + 1] - tr[i0]) * ease(fr);
          if (p.trail > 0) for (let i = 0; i <= Math.min(i0, 12); i++) { const w = Math.max(-2, Math.min(8, tr[i])); s += S.dot(A.X(w), A.Y(L(w)) - 10, 4, 'strail', p.trail); if (i > 0) { const a = Math.max(-2, Math.min(8, tr[i - 1])); s += `<path d="M${A.X(a)} ${A.Y(L(a)) - 10} Q${(A.X(a) + A.X(w)) / 2} ${Math.min(A.Y(L(a)), A.Y(L(w))) - 40} ${A.X(w)} ${A.Y(L(w)) - 10}" class="shop" style="opacity:${p.trail}"/>`; } }
          const w = Math.max(-2, Math.min(8, pos)), sl = dL(w);
          if (p.arrow > 0) { const dx = Math.max(-1.6, Math.min(1.6, -sl * 0.4)); s += S.path([[A.X(w - 1), A.Y(L(w) - sl)], [A.X(w + 1), A.Y(L(w) + sl)]], 'stan', p.arrow * 0.8) + S.arrow(A.X(w), A.Y(L(w)) - 34, A.X(w + dx), A.Y(L(w)) - 34, 'sgood', p.arrow); }
          s += S.dot(A.X(w), A.Y(L(w)) - 10, 11, 'sball', p.ballOp);
          s += S.badge(70, 26, 'slope under your feet', f(sl, 2), 'sblue', p.arrow) + S.badge(230, 26, 'learning rate', f(p.lr, 2), '', p.arrow) + S.badge(390, 26, 'steps taken', String(i0), 'sgood', p.trail);
          return s;
        },
      };
    })(),

    // Fit a line
    tinymodel: (() => {
      const xs = [1, 2, 3, 4, 5], ys = [42, 51, 60, 72, 79], n = xs.length;
      const grads = (w, b) => { let dw = 0, db = 0, mse = 0; xs.forEach((x, i) => { const e = w * x + b - ys[i]; dw += 2 * e * x; db += 2 * e; mse += e * e; }); return { dw: dw / n, db: db / n, mse: mse / n }; };
      const train = (w, b, lr, k) => { const path = [[w, b]]; for (let i = 0; i < k; i++) { const g = grads(w, b); w -= lr * g.dw; b -= lr * g.db; path.push([w, b]); } return path; };
      const P = train(0, 0, 0.05, 300);
      return {
        title: 'A line that learns: hours studied and marks',
        start: { pts: 0, L: 0, it: 0, sticks: 0, push: 0, curve: 0, lr: 0.05 },
        steps: [
          { say: 'Five students wrote down how many hours they studied and the marks they got. We want a line that predicts marks from hours.', p: { pts: 1 } },
          { say: 'Start with a lazy line that predicts 0 marks for everyone. It is very wrong.', p: { L: 1 } },
          { say: 'Draw each mistake: how far each student is from the line. All of them are above it.', p: { sticks: 1 } },
          { say: 'Every mistake pulls on the line. Points above pull it up. Add up the pulls to see how to turn the line (its slope w) and lift it (its height b).', p: { push: 1 } },
          { say: 'Move w and b a small step in the direction of the pull, and measure again. Again, and again: watch the line swing into place and the error fall.', p: { it: 300, curve: 1 }, dur: 7000 },
          { say: 'After 300 small steps the line fits: about 9.5 more marks for each extra hour, starting from about 32. Nobody told it the answer; it learned from the mistakes.', p: {} },
          { say: 'Your turn. Change the learning rate and press Train again, or drag the line yourself.', p: {}, turn: true },
        ],
        sliders: [{ k: 'lr', label: 'learning rate', min: 0.005, max: 0.08, step: 0.005 }, { k: 'it', label: 'steps of training', min: 0, max: 300, step: 1 }],
        formula: 'dw = <span class="sfr"><span>2</span><span>n</span></span> Σ (guess − mark) × hours &nbsp;&nbsp; db = <span class="sfr"><span>2</span><span>n</span></span> Σ (guess − mark)<br>w ← w − lr × dw &nbsp;&nbsp; b ← b − lr × db<br><small>The same rule as the ball in the valley, with two knobs instead of one.</small>',
        draw(p) {
          const path = p.lr === 0.05 ? P : train(0, 0, p.lr, 300);
          const k = Math.max(0, Math.min(300, p.it)), i0 = Math.floor(k), fr = k - i0, a = path[i0], bb = path[Math.min(300, i0 + 1)];
          const w = a[0] + (bb[0] - a[0]) * fr, b = a[1] + (bb[1] - a[1]) * fr, g = grads(w, b);
          const A = S.axes(0, 6, 0, 100, { xticks: [0, 1, 2, 3, 4, 5, 6], yticks: [0, 20, 40, 60, 80, 100], xl: 'hours studied', yl: 'marks', right: 190 });
          let s = S.defs + A.s;
          const clampY = v => Math.max(-5, Math.min(105, v));
          if (p.L > 0) s += S.path([[A.X(0), A.Y(clampY(b))], [A.X(6), A.Y(clampY(w * 6 + b))]], 'sline', p.L);
          if (p.sticks > 0) xs.forEach((x, i) => { s += `<line x1="${A.X(x)}" y1="${A.Y(ys[i])}" x2="${A.X(x)}" y2="${A.Y(clampY(w * x + b))}" class="sgap" style="opacity:${p.sticks}"/>`; });
          if (p.pts > 0) xs.forEach((x, i) => { s += S.dot(A.X(x), A.Y(ys[i]), 7, 'sdot', p.pts); });
          // the two knobs, with the pull on each
          const kx = W - 160;
          s += S.badge(kx, 26, 'slope w', f(w, 2), 'sblue', p.L) + S.badge(kx, 80, 'height b', f(b, 2), 'sblue', p.L);
          if (p.push > 0) s += S.text(kx + 75, 140, `pull on w: ${f(-g.dw, 1)}`, 'stxt sgoodt', 'middle', p.push) + S.text(kx + 75, 158, `pull on b: ${f(-g.db, 1)}`, 'stxt sgoodt', 'middle', p.push);
          s += S.badge(kx, 172, 'mean squared error', f(g.mse, 1), 'sbad', p.sticks);
          if (p.curve > 0) {
            const lx = kx, ly = 300, lw = 150, lh = 70, m0 = grads(0, 0).mse;
            const pts = []; for (let i = 0; i <= i0; i += Math.max(1, Math.floor(i0 / 60))) { const q = grads(path[i][0], path[i][1]).mse; pts.push([lx + i / 300 * lw, ly - Math.sqrt(q / m0) * lh]); }
            s += `<rect x="${lx}" y="${ly - lh}" width="${lw}" height="${lh}" class="sbox" style="opacity:${p.curve}"/>` + S.path(pts, 'sloss', p.curve) + S.text(lx + lw / 2, ly + 16, 'error while learning', 'stick', 'middle', p.curve);
          }
          return s;
        },
      };
    })(),

    // Chain rule
    chain: {
      title: 'Gears passing on their turns: the chain rule',
      start: { th: 0, r1: 2, r2: 3, op: 0, c1: 0, c2: 0, mul: 0 },
      steps: [
        { say: 'Three gears touch in a row: the pedal x, a middle gear u, and the wheel y. Turn one and the next one turns too.', p: { op: 1 } },
        { say: 'The middle gear is half the size of the pedal, so it turns 2 times for every turn of the pedal. That rate is du/dx = 2.', p: { th: 180, c1: 1 }, dur: 3000 },
        { say: 'The wheel is a third the size of the middle gear, so it turns 3 times for every turn of u. That rate is dy/du = 3.', p: { th: 360, c2: 1 }, dur: 3000 },
        { say: 'So one turn of the pedal makes 2 turns of u, and each of those makes 3 turns of the wheel: 2 × 3 = 6. Rates along a chain multiply.', p: { mul: 1, th: 540 }, dur: 3000 },
        { say: 'Swap in a smaller middle gear with rate 4. Now the wheel turns 4 × 3 = 12 times. Each link\'s rate matters.', p: { r1: 4, th: 720 }, dur: 3200 },
        { say: 'Your turn. Change each gear\'s rate and watch the total.', p: { r1: 2 }, turn: true, spin: true },
      ],
      sliders: [{ k: 'r1', label: 'du/dx (middle gear)', min: 0.5, max: 4, step: 0.5 }, { k: 'r2', label: 'dy/du (wheel)', min: 0.5, max: 4, step: 0.5 }],
      formula: '<span class="sfr"><span>dy</span><span>dx</span></span> = <span class="sfr"><span>dy</span><span>du</span></span> × <span class="sfr"><span>du</span><span>dx</span></span><br><small>Backpropagation is this rule used again and again, from the loss back to each weight.</small>',
      draw(p) {
        const R0 = 70, R1 = R0 / p.r1, R2 = R1 / p.r2;
        const cy = 170, x0 = 110, x1 = x0 + R0 + R1 + 8, x2 = x1 + R1 + R2 + 8;
        const gear = (cx, r, ang, cls, label, turns) => {
          const n = Math.max(6, Math.round(r / 5)); let t = '';
          for (let i = 0; i < n; i++) { const a = i / n * 360 + ang; t += `<rect x="${(cx - 4).toFixed(1)}" y="${(cy - r - 7).toFixed(1)}" width="8" height="10" rx="2" transform="rotate(${a.toFixed(1)} ${cx} ${cy})" class="${cls}"/>`; }
          return `<g style="opacity:${p.op}">${t}<circle cx="${cx}" cy="${cy}" r="${r}" class="${cls}"/><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * 0.8}" transform="rotate(${ang.toFixed(1)} ${cx} ${cy})" class="sspoke"/><circle cx="${cx}" cy="${cy}" r="${Math.max(3, r * 0.15)}" class="shub"/></g>` + S.text(cx, cy + Math.max(r, 20) + 34, label, 'slabel', 'middle', p.op) + S.text(cx, cy + Math.max(r, 20) + 52, `${f(turns, 2)} turns`, 'stick', 'middle', p.op);
        };
        const t0 = p.th, t1 = -p.th * p.r1, t2 = p.th * p.r1 * p.r2;
        let s = S.defs + gear(x0, R0, t0, 'sg1', 'pedal x', t0 / 360) + gear(x1, R1, t1, 'sg2', 'middle u', Math.abs(t1) / 360) + gear(x2, R2, t2, 'sg3', 'wheel y', t2 / 360);
        s += S.badge(40, 20, 'du/dx', f(p.r1, 2), 'sblue', p.c1) + S.badge(200, 20, 'dy/du', f(p.r2, 2), 'sgood', p.c2) + S.badge(360, 20, 'dy/dx = product', `${f(p.r1, 2)} × ${f(p.r2, 2)} = ${f(p.r1 * p.r2, 2)}`, 'sbad', p.mul);
        return s;
      },
    },

    // One neuron
    neuron: {
      title: 'Should you take an umbrella? One neuron',
      start: { x1: 0.8, x2: 0.3, w1: 1.5, w2: 2.5, b: -1.5, op: 0, wOp: 0, flow: 0, sum: 0, gate: 0 },
      steps: [
        { say: 'Before you leave home, you check two clues: how cloudy the sky looks (0.8 out of 1) and the forecast\'s chance of rain (0.3).', p: { op: 1 } },
        { say: 'You trust the clues differently. The forecast counts more for you, so its weight is 2.5. The sky\'s weight is 1.5. Thicker lines mean more trust.', p: { wOp: 1 } },
        { say: 'Each clue is multiplied by its weight on the way in: 0.8 × 1.5 = 1.2 and 0.3 × 2.5 = 0.75.', p: { flow: 1 }, dur: 2400 },
        { say: 'Add them up, plus a bias of −1.5: how much you dislike carrying an umbrella. The total z = 1.2 + 0.75 − 1.5 = 0.45.', p: { sum: 1 } },
        { say: 'Finally a gate squashes z into a chance between 0 and 1. A positive z means more than half: take the umbrella.', p: { gate: 1 } },
        { say: 'Your turn. Change the clues, the trust and the bias, and watch the decision.', p: {}, turn: true },
      ],
      sliders: [{ k: 'x1', label: 'cloudy sky', min: 0, max: 1, step: 0.05 }, { k: 'x2', label: 'rain forecast', min: 0, max: 1, step: 0.05 }, { k: 'w1', label: 'trust in sky (w1)', min: -3, max: 3, step: 0.1 }, { k: 'w2', label: 'trust in forecast (w2)', min: -3, max: 3, step: 0.1 }, { k: 'b', label: 'bias b', min: -3, max: 3, step: 0.1 }],
      formula: 'z = w₁x₁ + w₂x₂ + b &nbsp;&nbsp; chance = σ(z) = <span class="sfr"><span>1</span><span>1 + e<sup>−z</sup></span></span><br><small>A neural network is many of these, each passing its answer on to the next.</small>',
      draw(p) {
        const z = p.x1 * p.w1 + p.x2 * p.w2 + p.b, sg = 1 / (1 + Math.exp(-z));
        const n1 = [80, 100], n2 = [80, 240], sm = [300, 170], gt = [430, 170];
        let s = S.defs;
        const edge = (a, wv, xv, lbl) => {
          const th = 2 + Math.abs(wv) * 3;
          let e = `<line x1="${a[0] + 30}" y1="${a[1]}" x2="${sm[0] - 34}" y2="${sm[1]}" class="${wv < 0 ? 'snegw' : 'sposw'}" style="stroke-width:${th};opacity:${0.25 + 0.75 * p.wOp}"/>`;
          e += S.text((a[0] + sm[0]) / 2, (a[1] + sm[1]) / 2 - 12, `× ${f(wv, 2)}`, 'slabel', 'middle', p.wOp);
          if (p.flow > 0) { const t = Math.min(0.78, p.flow), x = a[0] + 30 + (sm[0] - 34 - a[0] - 30) * t, y = a[1] + (sm[1] - a[1]) * t; e += S.dot(x, y, 8, 'spulse', 1) + S.text(x, y + (a[1] < sm[1] ? -14 : 26), '= ' + f(xv * wv, 2), 'stxt sbadt', 'middle', 1); }
          return e;
        };
        s += edge(n1, p.w1, p.x1) + edge(n2, p.w2, p.x2);
        s += `<line x1="${sm[0] + 34}" y1="${sm[1]}" x2="${gt[0] - 30}" y2="${gt[1]}" class="sline" style="opacity:${p.sum}"/>`;
        s += S.dot(n1[0], n1[1], 30, 'sin', p.op) + S.text(n1[0], n1[1] + 5, f(p.x1, 2), 'snum', 'middle', p.op) + S.text(n1[0], n1[1] - 40, 'cloudy sky', 'slabel', 'middle', p.op);
        s += S.dot(n2[0], n2[1], 30, 'sin', p.op) + S.text(n2[0], n2[1] + 5, f(p.x2, 2), 'snum', 'middle', p.op) + S.text(n2[0], n2[1] + 50, 'rain forecast', 'slabel', 'middle', p.op);
        s += S.dot(sm[0], sm[1], 34, 'ssum', p.op) + S.text(sm[0], sm[1] + 5, 'Σ + b', 'snum', 'middle', p.op) + S.text(sm[0] + 62, sm[1] - 14, p.sum > 0 ? `z = ${f(z, 2)}` : '', 'snum', 'middle', p.sum) + S.text(sm[0], sm[1] + 56, `bias ${f(p.b, 2)}`, 'slabel', 'middle', p.wOp);
        // the gate: a small sigmoid curve with your z on it
        if (p.gate > 0) {
          const gx = gt[0] - 26, gy = gt[1] - 50, gw = 110, gh = 90;
          let c = ''; for (let i = 0; i <= 40; i++) { const zz = -6 + 12 * i / 40; c += (i ? 'L' : 'M') + (gx + gw * i / 40).toFixed(1) + ' ' + (gy + gh - gh / (1 + Math.exp(-zz))).toFixed(1); }
          const zc = Math.max(-6, Math.min(6, z));
          s += `<g style="opacity:${p.gate}"><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="10" class="sbox"/><path d="${c}" class="scurve"/>${S.dot(gx + gw * (zc + 6) / 12, gy + gh - gh * sg, 7, 'sball')}</g>`;
          s += S.badge(gt[0] - 40, gt[1] + 56, 'chance to take umbrella', `${Math.round(sg * 100)}%  ${sg >= 0.5 ? '☂ take it' : 'leave it'}`, sg >= 0.5 ? 'sgood' : 'sbad', p.gate);
        }
        return s;
      },
    },

    // Backpropagation
    backprop: (() => {
      const run = (x, t, w, b, lr, k) => { const out = []; for (let i = 0; i <= k; i++) { const z = w * x + b, loss = (z - t) ** 2, dz = 2 * (z - t), dw = dz * x, db = dz; out.push({ w, b, z, loss, dz, dw, db }); w -= lr * dw; b -= lr * db; } return out; };
      return {
        title: 'Passing the blame back: backpropagation',
        start: { x: 2, t: 4, w: 2, b: 2, lr: 0.05, op: 0, fwd: 0, blame: 0, back: 0, round: 0, upd: 0 },
        steps: [
          { say: 'A tiny machine: it takes x = 2, multiplies by a weight w = 2, adds b = 2, and gives z. We wanted the answer 4.', p: { op: 1 } },
          { say: 'Forward pass: the numbers flow from left to right. z = 2 × 2 + 2 = 6, and the loss is (6 − 4)² = 4.', p: { fwd: 1 }, dur: 2200 },
          { say: 'The loss says: z is 2 too big. Its blame on z is 2 × (6 − 4) = 4. Positive blame means z should go down.', p: { blame: 1 } },
          { say: 'Now pass the blame backwards. b was simply added, so it gets the same blame, 4. w was multiplied by x = 2, so its blame is 4 × 2 = 8. That is the chain rule.', p: { back: 1 }, dur: 2200 },
          { say: 'Each knob moves a little against its blame: w goes down by 0.05 × 8 and b by 0.05 × 4. Run it again and the loss is smaller.', p: { upd: 1, round: 1 }, dur: 1600 },
          { say: 'Repeat: forward, blame, backward, nudge. Round after round the loss shrinks towards 0.', p: { round: 25 }, dur: 6000 },
          { say: 'Your turn. Change the input, the target and the starting knobs, then watch the rounds.', p: {}, turn: true },
        ],
        sliders: [{ k: 'x', label: 'input x', min: -3, max: 3, step: 0.5 }, { k: 't', label: 'target', min: -5, max: 8, step: 0.5 }, { k: 'w', label: 'start w', min: -3, max: 4, step: 0.5 }, { k: 'round', label: 'rounds', min: 0, max: 25, step: 1 }],
        formula: 'blame on z: <span class="sfr"><span>∂loss</span><span>∂z</span></span> = 2(z − target) &nbsp;&nbsp; <span class="sfr"><span>∂loss</span><span>∂w</span></span> = <span class="sfr"><span>∂loss</span><span>∂z</span></span> × x &nbsp;&nbsp; <span class="sfr"><span>∂loss</span><span>∂b</span></span> = <span class="sfr"><span>∂loss</span><span>∂z</span></span> × 1<br>w ← w − lr × ∂loss⁄∂w',
        draw(p) {
          const hist = run(p.x, p.t, p.w, p.b, p.lr, 25), r = Math.max(0, Math.min(25, p.round)), i0 = Math.floor(r), fr = r - i0;
          const A = hist[i0], B = hist[Math.min(25, i0 + 1)], mix = k => A[k] + (B[k] - A[k]) * fr;
          const v = { w: mix('w'), b: mix('b'), z: mix('z'), loss: mix('loss'), dz: mix('dz'), dw: mix('dw'), db: mix('db') };
          const box = (cx, cy, title, val, cls, op) => `<g style="opacity:${op}"><rect x="${cx - 52}" y="${cy - 28}" width="104" height="56" rx="14" class="snode ${cls}"/>${S.text(cx, cy - 6, title, 'slabel')}${S.text(cx, cy + 16, val, 'snum')}</g>`;
          const nx = [70, 90], nw = [70, 170], nb = [70, 260], mul = [230, 130], add = [340, 175], ls = [480, 175];
          let s = S.defs;
          const ln = (a, b2, op) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b2[0]}" y2="${b2[1]}" class="sline" style="opacity:${op}"/>`;
          s += ln(nx, mul, p.op) + ln(nw, mul, p.op) + ln(mul, add, p.op) + ln(nb, add, p.op) + ln(add, ls, p.op);
          if (p.fwd > 0 && p.fwd < 1) { const t = p.fwd; [[nx, mul], [nw, mul]].forEach(([a, b2]) => { s += S.dot(a[0] + (b2[0] - a[0]) * Math.min(1, t * 2), a[1] + (b2[1] - a[1]) * Math.min(1, t * 2), 7, 'spulse'); }); if (t > 0.5) s += S.dot(mul[0] + (ls[0] - mul[0]) * (t - 0.5) * 2, mul[1] + (ls[1] - mul[1]) * (t - 0.5) * 2, 7, 'spulse'); }
          if (p.back > 0 && p.back < 1) { const t = p.back; [[add, nb], [mul, nw]].forEach(([a, b2]) => { s += S.dot(a[0] + (b2[0] - a[0]) * t, a[1] + (b2[1] - a[1]) * t, 8, 'sblame'); }); }
          s += box(nx[0], nx[1], 'x', f(p.x, 2), '', p.op) + box(nw[0], nw[1], 'w', f(v.w, 2), 'sknob', p.op) + box(nb[0], nb[1], 'b', f(v.b, 2), 'sknob', p.op);
          s += box(mul[0], mul[1], '× (w·x)', p.fwd > 0.5 ? f(v.w * p.x, 2) : '', '', p.op) + box(add[0], add[1], '+ b → z', p.fwd >= 1 ? f(v.z, 2) : '', '', p.op) + box(ls[0], ls[1], 'loss', p.fwd >= 1 ? f(v.loss, 3) : '', 'slossn', p.op);
          s += S.text(ls[0], ls[1] + 46, `target ${f(p.t, 2)}`, 'slabel', 'middle', p.op);
          if (p.blame > 0) s += S.text(add[0], add[1] - 40, `blame ${f(v.dz, 2)}`, 'stxt sbadt', 'middle', p.blame);
          if (p.back >= 1) s += S.text(nw[0] + 64, nw[1] + 4, `blame ${f(v.dw, 2)}`, 'stxt sbadt', 'start') + S.text(nb[0] + 64, nb[1] + 4, `blame ${f(v.db, 2)}`, 'stxt sbadt', 'start');
          if (p.upd > 0) {
            const bx = 380, by = 250, bw = 150, bh = 70, m0 = hist[0].loss || 1;
            let bars = ''; for (let i = 0; i <= i0; i++) { const hgt = Math.sqrt(hist[i].loss / m0) * bh; bars += `<rect x="${bx + i * (bw / 26)}" y="${by + bh - hgt}" width="${bw / 26 - 1}" height="${hgt}" class="sbar"/>`; }
            s += `<g style="opacity:${p.upd}"><rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="8" class="sbox"/>${bars}${S.text(bx + bw / 2, by + bh + 16, `loss each round · round ${i0}`, 'stick')}</g>`;
          }
          return s;
        },
      };
    })(),
    // Activation functions
    activation: {
      title: 'Doors and dimmers: activation functions',
      start: { z: -3, op: 0, relu: 0, sig: 0, rd: 0, sd: 0, stack: 0 },
      steps: [
        { say: 'A neuron adds up its inputs into a number z. Before it passes z on, it sends it through a gate. Here are some z values, from −3 to 3.', p: { op: 1 } },
        { say: 'The first gate, ReLU, is like a one-way door. Negative numbers are stopped at 0. Positive numbers walk straight through.', p: { relu: 1, rd: 1 } },
        { say: 'Watch a value slide from −3 up to 3. Below 0 the output stays flat at 0. Above 0 it rises with z.', p: { z: 3 }, dur: 4200 },
        { say: 'The second gate, sigmoid, is like a dimmer switch. Very negative means almost off, very positive means almost fully on, and 0 means half.', p: { sig: 1, sd: 1, z: -3 }, dur: 1400, then: { p: { z: 3 }, dur: 4200 } },
        { say: 'Why bother? Without a gate, stacking two straight lines just gives another straight line. With a gate in between, the line can bend, and bends let a network learn shapes.', p: { stack: 1 } },
        { say: 'Your turn. Move z and see what each gate gives out.', p: { z: 1, stack: 0 }, turn: true },
      ],
      sliders: [{ k: 'z', label: 'z going in', min: -4, max: 4, step: 0.1 }],
      formula: 'ReLU(z) = max(0, z) &nbsp;&nbsp; sigmoid(z) = <span class="sfr"><span>1</span><span>1 + e<sup>−z</sup></span></span><br><small>In Python: <code>max(0, z)</code> and <code>1 / (1 + 2.71828 ** (-z))</code></small>',
      draw(p) {
        const A = S.axes(-4, 4, -0.5, 4, { xticks: [-4, -2, 0, 2, 4], yticks: [0, 1, 2, 3, 4], xl: 'z going in', yl: 'what comes out', right: 190 });
        let s = S.defs + A.s;
        const relu = z => Math.max(0, z), sg = z => 1 / (1 + Math.exp(-z));
        if (p.stack > 0) {
          s += S.curve(z => 0.4 * z + 1.2, -4, 4, A, 'sline', p.stack * 0.9) + S.text(A.X(-3.6), A.Y(-0.3), 'straight + straight = straight', 'stxt sbadt', 'start', p.stack);
          s += S.curve(z => relu(z - 1) * 1.3 + relu(-z - 1) * 0.8 + 0.2, -4, 4, A, 'stan', p.stack) + S.text(A.X(-3.6), A.Y(3.8), 'with a gate: it bends', 'stxt sgoodt', 'start', p.stack);
        } else {
          if (p.relu > 0) s += S.curve(relu, -4, 4, A, 'scurve', p.relu);
          if (p.sig > 0) s += S.curve(z => sg(z) * 1, -4, 4, A, 'stan', p.sig);
          if (p.rd > 0) s += S.dot(A.X(p.z), A.Y(relu(p.z)), 9, 'sdot', p.rd);
          if (p.sd > 0) s += S.dot(A.X(p.z), A.Y(sg(p.z)), 9, 'sball', p.sd);
          s += `<line x1="${A.X(p.z)}" y1="${A.T}" x2="${A.X(p.z)}" y2="${H - A.B}" class="sgap" style="opacity:${p.op * 0.6}"/>`;
        }
        const kx = W - 170;
        s += S.badge(kx, 30, 'z going in', f(p.z, 2), '', p.op) + S.badge(kx, 90, 'ReLU gives', f(relu(p.z), 2), 'sblue', p.relu) + S.badge(kx, 150, 'sigmoid gives', f(sg(p.z), 3), 'sgood', p.sig);
        return s;
      },
    },

    // Matrix multiplication
    matmul: {
      title: 'Two families go shopping: matrix multiplication',
      start: { op: 0, c: 0, cells: 0, rowhl: 0 },
      steps: [
        { say: 'Two families make a shopping list. Family 1 wants 1 mango and 2 bread. Family 2 wants 3 mango and 4 bread. That table is A.', p: { op: 1 } },
        { say: 'Two shops have prices. Shop 1: mango 5, bread 7. Shop 2: mango 6, bread 8. That table is B, with one column for each shop.', p: { rowhl: 1 } },
        { say: 'What does family 1 pay at shop 1? Walk along their row and down the shop\'s column: 1 × 5 + 2 × 7 = 19.', p: { cells: 1, c: 0 }, dur: 2400 },
        { say: 'Do the same for every family and every shop. Each answer is one row of A meeting one column of B.', p: { c: 3, cells: 4 }, dur: 6000 },
        { say: 'The whole bill table C is A times B. A neural network layer is exactly this: inputs times weights, every row with every column.', p: {} },
        { say: 'Your turn. Pick which family and which shop to look at.', p: {}, turn: true },
      ],
      sliders: [{ k: 'c', label: 'which cell (0 to 3)', min: 0, max: 3, step: 1 }],
      formula: 'C[i][j] = A[i][0] × B[0][j] + A[i][1] × B[1][j] + …<br><small>Three loops in Python: i for the row of A, j for the column of B, k to walk along them.</small>',
      draw(p) {
        const A = [[1, 2], [3, 4]], B = [[5, 6], [7, 8]], C = [[19, 22], [43, 50]];
        const c = Math.max(0, Math.min(3, Math.round(p.c))), ci = Math.floor(c / 2), cj = c % 2;
        const cell = (x, y, v, on, op) => `<g style="opacity:${op}"><rect x="${x}" y="${y}" width="58" height="46" rx="10" class="snode ${on === 2 ? 'sknob' : ''}" style="${on ? 'fill:var(--hi)' : ''}"/>${S.text(x + 29, y + 30, String(v), 'snum')}</g>`;
        let s = S.defs;
        s += S.text(137, 40, 'A: what each family buys', 'slabel', 'middle', p.op) + S.text(105, 70, 'mango', 'stick', 'middle', p.op) + S.text(169, 70, 'bread', 'stick', 'middle', p.op);
        A.forEach((r, i) => { s += S.text(70, 108 + i * 54, `family ${i + 1}`, 'stick', 'end', p.op); r.forEach((v, k) => { s += cell(76 + k * 64, 80 + i * 54, v, p.cells > 0 && i === ci ? 1 : 0, p.op); }); });
        s += S.text(220, 135, '×', 'snum', 'middle', p.op);
        s += S.text(320, 40, 'B: prices', 'slabel', 'middle', Math.max(p.rowhl, 0)) + S.text(287, 70, 'shop 1', 'stick', 'middle', p.rowhl) + S.text(351, 70, 'shop 2', 'stick', 'middle', p.rowhl);
        B.forEach((r, k) => { s += S.text(250, 108 + k * 54, k ? 'bread' : 'mango', 'stick', 'end', p.rowhl); r.forEach((v, j) => { s += cell(258 + j * 64, 80 + k * 54, v, p.cells > 0 && j === cj ? 1 : 0, p.rowhl); }); });
        s += S.text(410, 135, '=', 'snum', 'middle', p.cells > 0 ? 1 : 0);
        const shown = Math.floor(p.cells);
        C.forEach((r, i) => r.forEach((v, j) => { const idx = i * 2 + j; s += cell(430 + j * 64, 80 + i * 54, idx < shown || (idx === c && p.cells > 0) ? v : '', idx === c && p.cells > 0 ? 2 : 0, p.cells > 0 ? 1 : 0); }));
        if (p.cells > 0) s += S.text(W / 2, 250, `family ${ci + 1} at shop ${cj + 1}: ${A[ci][0]} × ${B[0][cj]} + ${A[ci][1]} × ${B[1][cj]} = ${C[ci][cj]}`, 'snum', 'middle', 1) + S.text(W / 2, 280, 'one row of A meets one column of B', 'slabel', 'middle', 1);
        return s;
      },
    },

    // A small network
    network: {
      title: 'Two helpers and a judge: a small network',
      start: { op: 0, l1: 0, relu: 0, l2: 0, x1: 1, x2: 0.5 },
      steps: [
        { say: 'Two numbers come in: x₁ = 1 and x₂ = 0.5. Instead of one neuron, we give them to two helper neurons, side by side. That middle column is the hidden layer.', p: { op: 1 } },
        { say: 'Each helper has its own weights. Helper 1 works out 0.4 × 1 − 0.6 × 0.5 + 0.1 = 0.2. Helper 2 works out 0.7 × 1 + 0.2 × 0.5 = 0.8.', p: { l1: 1 }, dur: 2600 },
        { say: 'Each helper passes its answer through a ReLU door. Both are positive here, so both go through. A negative one would be shut to 0.', p: { relu: 1 } },
        { say: 'The judge at the end mixes the helpers: 0.2 × 1.5 + 0.8 × (−0.8) + 0.2 = −0.14. That is the network\'s answer.', p: { l2: 1 }, dur: 2600 },
        { say: 'Training a network means nudging every one of these weights with backpropagation, so the judge\'s answer gets closer to the right one.', p: {} },
        { say: 'Your turn. Change the two inputs and watch the helpers switch on and off.', p: {}, turn: true },
      ],
      sliders: [{ k: 'x1', label: 'input x₁', min: -2, max: 2, step: 0.1 }, { k: 'x2', label: 'input x₂', min: -2, max: 2, step: 0.1 }],
      formula: 'hidden = ReLU(W₁ · x + b₁) &nbsp;&nbsp; out = w₂ · hidden + b₂<br><small>Each layer is a matrix multiplication, a bias, and a gate.</small>',
      draw(p) {
        const W1 = [[0.4, -0.6], [0.7, 0.2]], b1 = [0.1, 0], w2 = [1.5, -0.8], b2 = 0.2, x = [p.x1, p.x2];
        const zs = W1.map((r, h) => r[0] * x[0] + r[1] * x[1] + b1[h]), hs = zs.map(z => Math.max(0, z)), out = hs[0] * w2[0] + hs[1] * w2[1] + b2;
        const inP = [[80, 110], [80, 230]], hP = [[270, 100], [270, 240]], oP = [460, 170];
        let s = S.defs;
        const edge = (a, b, w, op, prog) => { let e = `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${w < 0 ? 'snegw' : 'sposw'}" style="stroke-width:${2 + Math.abs(w) * 4};opacity:${0.2 + 0.7 * op}"/>`; if (prog > 0 && prog < 1) e += S.dot(a[0] + (b[0] - a[0]) * prog, a[1] + (b[1] - a[1]) * prog, 7, 'spulse'); return e; };
        hP.forEach((hp, h) => inP.forEach((ip, q) => { s += edge(ip, hp, W1[h][q], p.op, p.l1); }));
        hP.forEach((hp, h) => { s += edge(hp, oP, w2[h], p.op, p.l2); });
        inP.forEach((ip, q) => { s += S.dot(ip[0], ip[1], 28, 'sin', p.op) + S.text(ip[0], ip[1] + 5, f(x[q], 2), 'snum', 'middle', p.op); });
        hP.forEach((hp, h) => { const off = p.relu > 0 && hs[h] <= 0; s += S.dot(hp[0], hp[1], 30, off ? 'snode' : 'ssum', p.op) + S.text(hp[0], hp[1] + 5, p.l1 >= 1 ? f(p.relu > 0 ? hs[h] : zs[h], 2) : '', 'snum', 'middle', 1); if (p.relu > 0) s += S.text(hp[0], hp[1] + 50, off ? 'door shut' : 'door open', off ? 'stxt sbadt' : 'stxt sgoodt', 'middle', p.relu); });
        s += S.dot(oP[0], oP[1], 32, 'ssq', p.op) + S.text(oP[0], oP[1] + 5, p.l2 >= 1 ? f(out, 2) : '', 'snum', 'middle', 1);
        s += S.text(80, 300, 'inputs', 'slabel', 'middle', p.op) + S.text(270, 310, 'hidden layer', 'slabel', 'middle', p.op) + S.text(460, 230, 'output', 'slabel', 'middle', p.op);
        return s;
      },
    },

    // Softmax
    softmax: {
      title: 'From scores to chances: softmax',
      start: { a: 2, b2: 1, c: 0.1, op: 0, e: 0, n: 0 },
      steps: [
        { say: 'A model looks at a photo and gives each animal a score: cat 2, dog 1, bird 0.1. Bigger means more likely, but these are not chances yet.', p: { op: 1 } },
        { say: 'First, raise e (about 2.718) to the power of each score. Every bar becomes positive, and the biggest score pulls further ahead.', p: { e: 1 }, dur: 2400 },
        { say: 'Stack the bars and see the total: about 11.1.', p: { n: 0.5 }, dur: 1800 },
        { say: 'Now divide each bar by the total. The bars shrink into shares that add up to exactly 1: about 66% cat, 24% dog, 10% bird.', p: { n: 1 }, dur: 2400 },
        { say: 'Your turn. Change the scores. Notice that only the differences between scores matter.', p: {}, turn: true },
      ],
      sliders: [{ k: 'a', label: 'cat score', min: -2, max: 4, step: 0.1 }, { k: 'b2', label: 'dog score', min: -2, max: 4, step: 0.1 }, { k: 'c', label: 'bird score', min: -2, max: 4, step: 0.1 }],
      formula: 'chance of i = <span class="sfr"><span>e<sup>score i</sup></span><span>e<sup>score 1</sup> + e<sup>score 2</sup> + …</span></span><br><small>In Python: <code>exps = [2.71828 ** s for s in scores]</code>, then divide each by <code>sum(exps)</code>.</small>',
      draw(p) {
        const names = ['cat', 'dog', 'bird'], sc = [p.a, p.b2, p.c], ex = sc.map(v => Math.exp(v)), tot = ex.reduce((x, y) => x + y, 0), pr = ex.map(v => v / tot);
        const base = 270, unit = p.n >= 1 ? 200 : 200 / Math.max(...ex.map((v, i) => sc[i] + (v - sc[i]) * p.e).map(Math.abs), 1);
        let s = S.defs + `<line x1="40" y1="${base}" x2="330" y2="${base}" class="saxis"/>`;
        names.forEach((nm, i) => {
          const raw = sc[i] + (ex[i] - sc[i]) * p.e, val = p.n > 0.5 ? raw + (pr[i] - raw) * ((p.n - 0.5) * 2) : raw;
          const scaleK = p.n > 0.5 ? (200 / Math.max(...ex)) + (200 - 200 / Math.max(...ex)) * ((p.n - 0.5) * 2) : unit;
          const h = Math.abs(val) * scaleK, x = 60 + i * 95, y = val >= 0 ? base - h : base;
          s += `<rect x="${x}" y="${y.toFixed(1)}" width="60" height="${h.toFixed(1)}" rx="8" class="${['sg1', 'sg2', 'sg3'][i]}" style="opacity:${p.op}"/>`;
          s += S.text(x + 30, base + 20, nm, 'slabel', 'middle', p.op) + S.text(x + 30, Math.min(y, base) - 8, p.n >= 1 ? `${Math.round(pr[i] * 100)}%` : f(val, 2), 'snum', 'middle', p.op);
        });
        if (p.n > 0) {
          let y = base; const k = 200 / tot;
          s += S.text(430, 40, p.n >= 1 ? 'shares of 1' : `total ${f(tot, 1)}`, 'slabel', 'middle', 1);
          ex.forEach((v, i) => { const h = v * k; y -= h; s += `<rect x="400" y="${y.toFixed(1)}" width="60" height="${h.toFixed(1)}" class="${['sg1', 'sg2', 'sg3'][i]}" style="opacity:${Math.min(1, p.n * 2)}"/>`; });
          s += S.text(430, base + 20, p.n >= 1 ? '= 1' : 'stacked', 'slabel', 'middle', 1);
        }
        return s;
      },
    },

    // Cross-entropy
    crossentropy: {
      title: 'How surprised were you? Cross-entropy',
      start: { pc: 0.7, op: 0, curve: 0, show: 0 },
      steps: [
        { say: 'The photo really is a cat. The model said: 70% cat. We want a loss that is small when the model is sure and right, and big when it is sure and wrong.', p: { op: 1 } },
        { say: 'Measure surprise. Take only the chance given to the right answer, and work out minus its log. For 70%, the surprise is about 0.36. Not very surprised.', p: { show: 1 } },
        { say: 'Now suppose the model gave the cat only 10%. Watch the surprise climb.', p: { pc: 0.1 }, dur: 3000 },
        { say: 'Here is the whole curve. Near 100% the loss is almost 0. As the chance falls towards 0, the loss shoots up. Being confidently wrong is punished hard.', p: { curve: 1, pc: 0.97 }, dur: 3400 },
        { say: 'Your turn. Slide the chance the model gives to the right answer.', p: { pc: 0.5 }, turn: true },
      ],
      sliders: [{ k: 'pc', label: 'chance for the right answer', min: 0.01, max: 1, step: 0.01 }],
      formula: 'loss = − log(chance given to the right answer)<br><small>In Python: <code>import math</code>, then <code>loss = -math.log(probs[right])</code></small>',
      draw(p) {
        const A = S.axes(0, 1, 0, 5, { xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 1, 2, 3, 4, 5], xl: 'chance given to the right answer', yl: 'loss (surprise)', right: 190 });
        const L = q => Math.min(5, -Math.log(Math.max(q, 0.0067)));
        let s = S.defs + A.s;
        if (p.curve > 0) s += S.curve(L, 0.0067, 1, A, 'scurve', p.curve, 160);
        const q = Math.max(0.01, Math.min(1, p.pc));
        // the model's three bars: cat gets q, the rest split the remainder
        const kx = W - 170, bars = [q, (1 - q) * 0.67, (1 - q) * 0.33];
        ['cat', 'dog', 'bird'].forEach((nm, i) => { const h = bars[i] * 90; s += `<rect x="${kx + 10 + i * 48}" y="${(140 - h).toFixed(1)}" width="38" height="${h.toFixed(1)}" rx="6" class="${['sg1', 'sg2', 'sg3'][i]}" style="opacity:${p.op}"/>` + S.text(kx + 29 + i * 48, 158, nm, 'stick', 'middle', p.op) + S.text(kx + 29 + i * 48, 132 - h, `${Math.round(bars[i] * 100)}%`, 'stick', 'middle', p.op); });
        s += S.text(kx + 75, 36, 'the model says', 'slabel', 'middle', p.op);
        if (p.show > 0) { s += S.dot(A.X(q), A.Y(L(q)), 10, 'sball', p.show) + `<line x1="${A.X(q)}" y1="${A.Y(L(q))}" x2="${A.X(q)}" y2="${H - A.B}" class="sgap" style="opacity:${p.show}"/>`; s += S.badge(kx, 190, 'surprise (loss)', f(-Math.log(q), 3), 'sbad', p.show); }
        return s;
      },
    },

    // A training loop
    trainloop: {
      title: 'Practice rounds: a full training loop',
      start: { ep: 0, op: 0, curve: 0, err: 0 },
      steps: [
        { say: 'Six students: how many hours they studied, and whether they passed. Red failed, green passed. We want a curve that gives the chance of passing.', p: { op: 1 } },
        { say: 'We start knowing nothing: w = 0 and b = 0. The curve is flat at 50% for everyone.', p: { curve: 1 } },
        { say: 'One round of practice: for each student, guess, see how wrong the guess was, and nudge w and b a little. That is one epoch.', p: { ep: 1, err: 1 }, dur: 1800 },
        { say: 'Now many rounds. Watch the curve tilt and sharpen, and the total error fall round after round.', p: { ep: 150 }, dur: 7000 },
        { say: 'After 150 rounds the curve says: under about 3.5 hours, likely fail. Over it, likely pass. Forward, loss, backward, nudge, repeated: that is every training loop, even for huge models.', p: {} },
        { say: 'Your turn. Choose how many rounds of training to look at.', p: {}, turn: true },
      ],
      sliders: [{ k: 'ep', label: 'rounds of training', min: 0, max: 150, step: 1 }],
      formula: 'for each round: for each example: p = σ(w·x + b), &nbsp; w ← w − lr·(p − y)·x, &nbsp; b ← b − lr·(p − y)<br><small>(p − y) is the blame from cross-entropy, passed back through the sigmoid.</small>',
      draw(p) {
        if (!STORIES.trainloop._h) { const X = [1, 2, 3, 4, 5, 6], Y = [0, 0, 0, 1, 1, 1]; let w = 0, b = 0; const h = [[w, b, 3]]; for (let e = 0; e < 150; e++) { let t = 0; X.forEach((x, i) => { const q = 1 / (1 + Math.exp(-(w * x + b))); w -= 0.5 * (q - Y[i]) * x; b -= 0.5 * (q - Y[i]); t += Math.abs(q - Y[i]); }); h.push([w, b, t]); } STORIES.trainloop._h = h; }
        const hist = STORIES.trainloop._h, e = Math.max(0, Math.min(150, p.ep)), i0 = Math.floor(e), fr = e - i0, a = hist[i0], bb = hist[Math.min(150, i0 + 1)];
        const w = a[0] + (bb[0] - a[0]) * fr, b = a[1] + (bb[1] - a[1]) * fr;
        const A = S.axes(0, 7, -0.05, 1.05, { xticks: [0, 1, 2, 3, 4, 5, 6, 7], yticks: [0, 0.5, 1], xl: 'hours studied', yl: 'chance to pass', right: 190 });
        let s = S.defs + A.s;
        if (p.curve > 0) s += S.curve(x => 1 / (1 + Math.exp(-(w * x + b))), 0, 7, A, 'scurve', p.curve);
        [1, 2, 3, 4, 5, 6].forEach((x, i) => { s += S.dot(A.X(x), A.Y(i < 3 ? 0 : 1), 9, i < 3 ? 'ssq' : 'ssum', p.op); });
        const kx = W - 170;
        s += S.badge(kx, 26, 'rounds done', String(i0), 'sgood', p.curve) + S.badge(kx, 80, 'w, b', `${f(w, 2)}, ${f(b, 2)}`, 'sblue', p.curve);
        if (p.err > 0) { const lx = kx, ly = 250, lw = 150, lh = 90, pts = []; for (let q = 0; q <= i0; q += Math.max(1, Math.floor(i0 / 50))) pts.push([lx + q / 150 * lw, ly - hist[q][2] / 3 * lh]); s += `<rect x="${lx}" y="${ly - lh}" width="${lw}" height="${lh}" class="sbox" style="opacity:${p.err}"/>` + S.path(pts, 'sloss', p.err) + S.text(lx + lw / 2, ly + 16, 'total error each round', 'stick', 'middle', p.err); }
        return s;
      },
    },
  };

  // ---------- spoken narration: warmer and simpler than the words on screen ----------
  const VOICE = {
    loss: [
      "Let's start with a little ice-cream stall. On four days, the owner wrote down two things. How hot the day was. And how many cones were sold. Look at the dots. As the days get hotter, more cones are sold.",
      "Now the owner makes a guess. A simple straight line. On a thirty degree day, the line says, about forty cones. It's only a guess. So let's find out how good it is.",
      "For each day, we look at the gap. The gap is the distance between what really happened, the dot, and what the line said. Some gaps are small. Some are big.",
      "Here's a clever trick. We turn each gap into a square. A gap of two becomes a little square of four. A gap of seventeen becomes a big square, two hundred and eighty nine. So now every miss counts as positive. And big misses count much, much more.",
      "Now we line up all the squares, and ask, what is their average size? That yellow square is the average. That one number is called the mean squared error. The smaller it is, the better our guess.",
      "Watch what happens when the line moves closer to the dots. The gaps get smaller. The squares shrink. And the error falls. This is what learning means for a machine. Make this number small.",
      "Now it's your turn. Take your time. Move the sliders, and see if you can make the squares as small as possible. When you're ready, the formula is just below."
    ],
    slope: [
      "Imagine you're riding a bicycle up a curved road. At the bottom it's flat. Higher up, it gets steeper and steeper. You are at the blue dot. The question is simple. How steep is the road, right here?",
      "Let's look a little way ahead. We go three steps along the road. That's the run. And we see how much higher we got. That's the rise.",
      "Steepness is just rise divided by run. And this straight line, through both points, has exactly that steepness.",
      "But the road is curved. So the straight line is only a rough answer. Let's bring the second point closer. Closer. And closer still. Watch the line slowly turn.",
      "When the step becomes tiny, the line just touches the road at one point. Its steepness is the steepness right here. That number has a special name. The derivative.",
      "Now let's ride along the hill. Near the bottom, the road is flat, and the slope is almost zero. As we climb, the slope gets bigger. The derivative changes as we move.",
      "Your turn now. Move along the road with the first slider. And change the size of the step with the second one. Notice how a smaller step gives a better answer."
    ],
    gradient: [
      "Picture yourself on a hillside, at night, in thick fog. You can't see anything. But you want to reach the lowest point of the valley. The blue curve is the ground. In machine learning, this ground is the loss. Lower is better.",
      "You can't see the bottom. But you can feel the ground under your feet. Here it tilts down to the right, quite steeply. So you know which way to go.",
      "So you take one step downhill. And here's the idea. When the ground is steep, take a bigger step. When it's gentle, take a smaller step. The step is the learning rate, times the slope.",
      "Feel the slope again. Take another step. And again. Watch the ball hop down the valley, one step at a time.",
      "See how the steps get tiny near the bottom? That's because the ground is almost flat there. The ball settles at the lowest point. This is gradient descent. It's how machines learn.",
      "But be careful. If the learning rate is too big, you jump right over the valley. You land on the other side, and bounce back and forth. Too big a step can stop you from learning.",
      "Now you try. Choose where to start, and how big each step is. Then press roll again, and watch what happens. Try a tiny rate, and a very big one."
    ],
    tinymodel: [
      "Five students wrote down two things. How many hours they studied. And the marks they got. We want a line that can predict marks, from hours.",
      "We start with a very lazy line. It predicts zero marks for everyone. Of course, it's very wrong.",
      "Let's draw each mistake. It's the distance from each student to the line. Right now, every student is far above it.",
      "Every mistake pulls on the line. Students above the line pull it up. If we add up all the pulls, we learn two things. How to turn the line, that's w. And how to lift it, that's b.",
      "So we move w and b a tiny bit, in the direction of the pull. Then we measure the mistakes again. And again. And again. Watch the line swing into place. And watch the error curve fall.",
      "After three hundred small steps, the line fits. About nine and a half more marks for every extra hour of study. Nobody told it this answer. It learned it, from its own mistakes.",
      "Now it's your turn. Change the learning rate, and press train again. See how a small rate learns slowly, and a big rate can go wrong."
    ],
    chain: [
      "Here are three gears, touching in a row. A big pedal gear. A middle gear. And a small wheel. When you turn one, the next one turns too.",
      "The middle gear is half the size of the pedal. So for every one turn of the pedal, the middle gear turns two times. We write this rate as d u by d x, equals two.",
      "The wheel is one third the size of the middle gear. So it turns three times, for every turn of the middle gear. That rate is d y by d u, equals three.",
      "So, one turn of the pedal makes two turns of the middle gear. And each of those makes three turns of the wheel. Two times three. Six turns. Rates along a chain multiply. That's the chain rule.",
      "Let's swap in a smaller middle gear, with a rate of four. Now the wheel turns four times three. Twelve times. Every link in the chain matters.",
      "Your turn. Change each gear's rate, and press turn the pedal. Watch how the total is always the two rates, multiplied."
    ],
    neuron: [
      "Before you leave home, you check two clues. How cloudy the sky looks. Point eight out of one. And the forecast's chance of rain. Point three.",
      "But you don't trust both clues the same. You trust the forecast more, so its weight is two and a half. The sky's weight is one and a half. Thicker lines mean more trust.",
      "Each clue travels along its line, and gets multiplied by its weight. Point eight times one and a half, is one point two. Point three times two and a half, is point seven five.",
      "Now we add them together. And we add one more number, the bias. It's minus one and a half. Think of it as how much you dislike carrying an umbrella. The total, called z, is point four five.",
      "Last, a gate squashes z into a chance between zero and one. Because z is positive, the chance is more than half. Sixty one percent. So, take the umbrella. That's one neuron.",
      "Now you play. Change the clues, the trust, and the bias. Watch how the decision changes. A neural network is just many of these, working together."
    ],
    backprop: [
      "Here is a tiny machine. It takes an input, x equals two. It multiplies by a weight, w equals two. Then adds b, which is also two. We wanted the answer to be four.",
      "First, the forward pass. The numbers flow from left to right. Two times two is four. Plus two is six. But we wanted four. So the loss, six minus four, squared, is four.",
      "Now the loss looks back and says, z, you are two too big. Its blame on z is two times two. Four. Positive blame means z should go down.",
      "Now we pass that blame backwards. b was simply added, so it gets the same blame. Four. But w was multiplied by x, which is two. So w's blame is four times two. Eight. This is the chain rule, at work.",
      "Each knob moves a little, against its blame. w goes down a bit. b goes down a bit. Run it again, and the loss is already smaller.",
      "Now we repeat. Forward. Blame. Backward. Nudge. Round after round. Watch the loss bars shrink, closer and closer to zero. This is how neural networks learn.",
      "Now it's your turn. Change the input, the target, and the starting weight. Then run the rounds, and watch the machine learn."
    ],
    activation: [
      "When a neuron adds up its inputs, it gets a number. We call it z. But before passing z on, the neuron sends it through a gate. Here are some values of z, from minus three, to three.",
      "The first gate is called ReLU. Think of it as a one-way door. If a number is negative, the door stays shut, and out comes zero. If it's positive, it walks straight through.",
      "Let's watch a value slide from minus three, up to three. See how the output stays flat at zero. Then, once z passes zero, it rises.",
      "The second gate is called sigmoid. Think of a dimmer switch for a light. Very negative, and the light is almost off. Very positive, and it's almost fully on. And right at zero, it's exactly half.",
      "Why do we need gates at all? Here's the secret. If you stack straight lines on straight lines, you only ever get another straight line. But put a gate in between, and the line can bend. Bends are what let a network learn interesting shapes.",
      "Now it's your turn. Move z, and see what each gate gives you."
    ],
    matmul: [
      "Two families are making a shopping list. Family one wants one mango and two loaves of bread. Family two wants three mangoes and four loaves. We'll call this table A.",
      "Now, two shops have different prices. At shop one, a mango costs five, and bread costs seven. At shop two, a mango is six, and bread is eight. This is table B. One column for each shop.",
      "So, how much does family one pay at shop one? We walk along the family's row, and down the shop's column, multiplying as we go. One times five, plus two times seven. Nineteen.",
      "Now we do the same for every family, at every shop. Each answer is just one row of A, meeting one column of B.",
      "And that whole bill table, C, is A times B. This is matrix multiplication. A layer in a neural network does exactly this. Inputs times weights. Every row, with every column.",
      "Your turn. Pick a cell, and see which family and which shop it belongs to."
    ],
    network: [
      "Two numbers come in. One, and point five. This time, instead of one neuron, we pass them to two helper neurons, side by side. That middle column is called the hidden layer.",
      "Each helper has its own weights. Helper one works out its answer. Point two. Helper two works out its answer. Point eight. Same inputs, different weights, different answers.",
      "Next, each helper's answer goes through a ReLU door. Both answers are positive here, so both doors open. If one were negative, its door would shut, and it would send zero.",
      "Finally, a judge at the end mixes the two helpers, with its own weights, and adds a bias. The final answer is minus point one four. That is the network's answer.",
      "To train this network, we would use backpropagation, to nudge every single weight, a little at a time, until the judge's answer gets closer to the right one.",
      "Now you try. Change the two inputs, and watch the helpers switch on and off."
    ],
    softmax: [
      "A model looks at a photo, and gives each animal a score. Cat, two. Dog, one. Bird, point one. A bigger score means more likely. But these are not chances yet. They don't add up to one.",
      "So first, we raise the number e, about two point seven, to the power of each score. Watch. Every bar becomes positive. And the biggest score pulls even further ahead.",
      "Now let's stack all the bars together, and see the total. It's about eleven.",
      "Finally, we divide each bar by that total. The bars shrink into shares, and together they add up to exactly one. About sixty six percent cat. Twenty four percent dog. And ten percent bird. That's softmax.",
      "Your turn. Change the scores. Here's something to notice. Only the differences between the scores really matter."
    ],
    crossentropy: [
      "The photo really is a cat. And the model said, seventy percent cat. We want a loss, a score for how wrong the model was. Small when it's sure and right. Big when it's sure and wrong.",
      "Here's the idea. Measure surprise. We look only at the chance the model gave to the right answer, and take minus its log. For seventy percent, the surprise is about point three six. Not very surprised.",
      "Now, imagine the model gave the cat only ten percent. Watch the surprise climb.",
      "Here is the whole curve. When the chance is close to one hundred percent, the loss is almost zero. But as the chance drops towards zero, the loss shoots up. Being confidently wrong is punished hard. This is called cross-entropy.",
      "Your turn. Slide the chance the model gives to the right answer, and watch the surprise."
    ],
    trainloop: [
      "Here are six students. We know how many hours they studied, and whether they passed. Red means failed. Green means passed. We want a curve that tells us the chance of passing.",
      "We start knowing nothing at all. w is zero, and b is zero. So the curve is flat. It says fifty percent, for everyone.",
      "Now, one round of practice. For each student, we make a guess, we see how wrong it was, and we nudge w and b, just a little. One full round like this is called an epoch.",
      "Now let's do many rounds. Watch the curve tilt, and get sharper. And watch the total error fall, round after round.",
      "After one hundred and fifty rounds, the curve has learned. Under about three and a half hours, likely fail. Over that, likely pass. Forward, loss, backward, nudge. Again and again. That is every training loop, even for the biggest models in the world.",
      "Your turn. Choose how many rounds of training you want to look at."
    ]
  };

  const Voice = (() => {
    const ok = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
    const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };
    const RATES = [['Very slow', 0.7], ['Slow', 0.82], ['Gentle', 0.92], ['Normal', 1]];
    const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|princess|deranged|hysterical|grandma|grandpa|eddy|flo\b|reed|rocko|sandy|shelley/i;
    // women's voices on Mac, Windows, Chrome and phones; Indian English ones first, since they sound most familiar here
    const FEMALE = /\b(isha|veena|neerja|heera|kajal|samantha|ava|allison|susan|zoe|victoria|karen|moira|tessa|serena|kate|fiona|nicky|joelle|martha|catherine|stephanie|aria|jenny|sonia|libby|natasha|clara|emma|michelle|zira|hazel|female)\b/i;
    const MALE = /\b(alex|daniel|rishi|tom|oliver|aaron|arthur|evan|nathan|gordon|lee|david|mark|george|guy|ryan|prabhat|ravi|james|william|thomas|male)\b/i;
    const near = r => RATES.map(x => x[1]).reduce((a, b) => (Math.abs(b - r) < Math.abs(a - r) ? b : a));
    const v = { ok, on: LS.get('ct-voice') !== 'off', rate: near(+(LS.get('ct-voice-rate') || 0.82)), name: LS.get('ct-voice-name') || '', token: 0, RATES };
    v.list = () => ok ? speechSynthesis.getVoices().filter(x => /^en([-_]|$)/i.test(x.lang) && !NOVELTY.test(x.name)) : [];
    v.natural = x => /premium|enhanced|natural|neural|online/i.test(x.name);
    v.female = x => FEMALE.test(x.name) && !/\bmale\b/i.test(x.name);
    v.male = x => MALE.test(x.name) && !v.female(x);
    v.score = x => (/premium/i.test(x.name) ? 9 : /enhanced|natural|neural|online/i.test(x.name) ? 7 : 0) + (v.female(x) ? 6 : 0) - (v.male(x) ? 8 : 0) + (/en[-_]in/i.test(x.lang) && v.natural(x) ? 3 : /en[-_](gb|us|au|ie|in)/i.test(x.lang) ? 1 : 0) + (/\b(samantha|ava|allison|zoe)\b/i.test(x.name) ? 1 : 0) + (x.localService ? 1 : 0);
    v.pick = () => { const L = v.list(); return L.find(x => x.name === v.name) || L.slice().sort((a, b) => v.score(b) - v.score(a))[0] || null; };
    v.save = () => { LS.set('ct-voice', v.on ? 'on' : 'off'); LS.set('ct-voice-rate', String(v.rate)); LS.set('ct-voice-name', v.name); };
    v.stop = () => { v.token++; if (ok) speechSynthesis.cancel(); };
    // Speak sentence by sentence, with a calm pause after each one, then call done.
    v.speak = (text, done) => {
      v.stop();
      const my = v.token;
      if (!ok || !v.on || !text) { setTimeout(() => { if (my === v.token) done && done(false); }, 0); return; }
      const parts = (text.match(/[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/g) || [text]).map(s => s.trim()).filter(Boolean);
      const voice = v.pick();
      let n = 0;
      const next = () => {
        if (my !== v.token) return;
        if (n >= parts.length) { done && done(true); return; }
        const u = new SpeechSynthesisUtterance(parts[n++]);
        if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-GB';
        u.rate = v.rate; u.pitch = 1; u.volume = 1;
        let fired = false;
        // pause like a person: a little longer after a question, shorter after a short phrase, never exactly the same twice
        const end = u.text.trim().slice(-1), base = end === '?' ? 720 : end === '!' ? 600 : u.text.length < 40 ? 420 : 560;
        const after = () => { if (fired) return; fired = true; clearTimeout(guard); setTimeout(next, Math.round((base + Math.random() * 120 - 60) / Math.sqrt(v.rate))); };
        // if the browser never reports the end, move on after a fair guess of the time it needs
        const guard = setTimeout(after, (u.text.length * 85) / v.rate + 2500);
        u.onend = after; u.onerror = after;
        speechSynthesis.speak(u);
      };
      setTimeout(next, 80);
    };
    if (ok) { window.addEventListener('hashchange', v.stop); window.addEventListener('pagehide', v.stop); }
    return v;
  })();

  // ---------- the player ----------
  function snapshots(st) {
    const out = []; let p = Object.assign({}, st.start);
    st.steps.forEach(step => { p = Object.assign({}, p, step.p || {}); if (step.then) p = Object.assign({}, p, step.then.p); out.push(Object.assign({}, p)); });
    return out;
  }
  function mount(el, id) {
    const st = STORIES[id];
    if (!st) return null;
    const snaps = snapshots(st);
    let cur = Object.assign({}, st.start), i = -1, raf = 0, playing = false, slow = false, autoT = 0;
    el.innerHTML = `<div class="story"><div class="sthead"><b>${esc(st.title)}</b><span class="sstep"></span></div>
      <div class="sstage"><svg viewBox="${st.viewBox ? [st.viewBox.x, st.viewBox.y, st.viewBox.w, st.viewBox.h].map(v => v.toFixed(1)).join(' ') : `0 0 ${W} ${H}`}" role="img" aria-label="${esc(st.title)}"></svg></div>
      <div class="ssay" aria-live="polite"></div>
      <div class="sctl"><button class="btn" data-s="back" aria-label="Back">◂ Back</button><button class="btn go" data-s="next">Next ▸</button><button class="btn" data-s="auto">▶ Play all</button><button class="btn" data-s="replay">↺ Replay</button><label class="pill sslow"><input type="checkbox" data-s="slow"> Slower</label>${Voice.ok ? `<button class="btn svbtn" data-s="voice" aria-pressed="${Voice.on}">${Voice.on ? '🔊 Voice on' : '🔇 Voice off'}</button><label class="pill svsel">Voice speed <select data-s="rate">${Voice.RATES.map(([t, r]) => `<option value="${r}"${r === Voice.rate ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label class="pill svsel svname">Voice <select data-s="vname"></select></label><button class="link svhelpb" data-s="vhelp" hidden>Get a more natural voice</button>` : ''}<span class="sdots">${st.steps.map((_, k) => `<button class="sdotb" data-k="${k}" aria-label="Step ${k + 1}"></button>`).join('')}</span></div>
      <div class="svhelp" hidden><b>A more natural woman's voice, free from Apple</b><ol><li>Open <b>System Settings</b> on your Mac, then <b>Accessibility</b>.</li><li>Open <b>Spoken Content</b> (on the newest macOS it may be called <b>Read &amp; Speak</b>).</li><li>Next to <b>System voice</b>, click the <b>i</b> or <b>Manage Voices…</b> button.</li><li>Download a woman's voice marked <b>Premium</b> or <b>Enhanced</b>, such as <b>Ava (Premium)</b> or <b>Zoe (Premium)</b> under English (United States), or an Enhanced voice under <b>English (India)</b> if your Mac offers one. Premium sounds the most real.</li><li>When the download finishes, quit Code Town and open it again. It picks the new voice by itself.</li></ol></div><div class="sturn" hidden><div class="ssliders">${(st.sliders || []).map(sl => `<label class="sslider"><span>${esc(sl.label)} <b data-v="${sl.k}"></b></span><input type="range" min="${sl.min}" max="${sl.max}" step="${sl.step}" data-k="${sl.k}"></label>`).join('')}${id === 'tinymodel' ? '<button class="btn go" data-s="train">Train again</button>' : ''}${id === 'gradient' ? '<button class="btn go" data-s="roll">Roll again</button>' : ''}${id === 'backprop' ? '<button class="btn go" data-s="rounds">Run the rounds</button>' : ''}${id === 'chain' ? '<button class="btn go" data-s="spin">Turn the pedal</button>' : ''}</div><div class="sformula"><div class="tlbl">The formula behind what you just saw</div><div class="sfm">${st.formula}</div></div></div></div>`;
    const svg = el.querySelector('svg'), say = el.querySelector('.ssay'), stepLbl = el.querySelector('.sstep'), turn = el.querySelector('.sturn');
    const draw = () => { svg.innerHTML = st.draw(cur); };
    const lerp = (a, b, t) => { const o = {}; for (const k in b) o[k] = (typeof a[k] === 'number' && typeof b[k] === 'number') ? a[k] + (b[k] - a[k]) * t : (t < 0.5 && a[k] !== undefined ? a[k] : b[k]); return o; };
    function tween(to, dur, done) {
      cancelAnimationFrame(raf);
      const from = Object.assign({}, cur), t0 = performance.now(), D = (dur || 1100) * (slow ? 1.8 : 1);
      const tick = now => { const t = Math.min(1, (now - t0) / D); cur = lerp(from, to, ease(t)); draw(); if (t < 1) raf = requestAnimationFrame(tick); else { cur = Object.assign({}, to); draw(); done && done(); } };
      raf = requestAnimationFrame(tick);
    }
    function syncSliders() { el.querySelectorAll('.sslider input').forEach(r => { r.value = cur[r.dataset.k]; el.querySelector(`[data-v="${r.dataset.k}"]`).textContent = f(+cur[r.dataset.k], 2); }); }
    function show(k, animate) {
      clearTimeout(autoT);
      if (k < 0 || k >= st.steps.length) return;
      i = k;
      const step = st.steps[k];
      say.innerHTML = esc(step.say);
      stepLbl.textContent = `Step ${k + 1} of ${st.steps.length}`;
      el.querySelectorAll('.sdotb').forEach((d, q) => d.classList.toggle('on', q === k));
      el.querySelector('[data-s=back]').disabled = k === 0;
      el.querySelector('[data-s=next]').disabled = k === st.steps.length - 1;
      turn.hidden = !step.turn;
      const target = Object.assign({}, k ? snaps[k - 1] : st.start, step.p || {});
      // move on only when both the animation and the voice have finished
      let waiting = 2, spoke = false;
      const both = () => { if (--waiting > 0 || i !== k) return; if (playing && k < st.steps.length - 1) autoT = setTimeout(() => show(k + 1, true), spoke ? 900 : 1800 + step.say.length * 28); else if (playing) setPlaying(false); };
      const finish = () => { if (step.turn) { cur.turn = 1; cur.turnOp = 1; syncSliders(); draw(); } both(); };
      const lines = VOICE[id];
      Voice.speak(lines && lines[k] ? lines[k] : step.say, ok => { spoke = ok; both(); });
      if (!animate) { cur = Object.assign({}, snaps[k]); draw(); finish(); return; }
      if (k > 0) cur = Object.assign({}, snaps[k - 1]);
      tween(target, step.dur, () => { if (step.then) tween(Object.assign({}, cur, step.then.p), step.then.dur, finish); else finish(); });
    }
    function setPlaying(v) { playing = v; el.querySelector('[data-s=auto]').textContent = v ? '❚❚ Pause' : '▶ Play all'; if (!v) clearTimeout(autoT); }
    const pauseBtn = () => { setPlaying(false); Voice.stop(); };
    el.querySelector('[data-s=next]').onclick = () => { setPlaying(false); show(i + 1, true); };
    el.querySelector('[data-s=back]').onclick = () => { setPlaying(false); cancelAnimationFrame(raf); show(i - 1, false); };
    el.querySelector('[data-s=replay]').onclick = () => { setPlaying(false); cur = Object.assign({}, st.start); show(0, true); };
    el.querySelector('[data-s=auto]').onclick = () => { if (playing) { pauseBtn(); return; } setPlaying(true); if (i >= st.steps.length - 1) { cur = Object.assign({}, st.start); show(0, true); } else show(i + 1, true); };
    el.querySelector('[data-s=slow]').onchange = e => { slow = e.target.checked; };
    if (Voice.ok) {
      const vb = el.querySelector('[data-s=voice]'), rs = el.querySelector('[data-s=rate]'), ns = el.querySelector('[data-s=vname]');
      const fill = () => { const L = Voice.list().sort((a, b) => Voice.score(b) - Voice.score(a)), p = Voice.pick(); ns.innerHTML = L.map(x => `<option value="${esc(x.name)}"${p && x.name === p.name ? ' selected' : ''}>${esc(x.name.replace(/^(Microsoft|Google)\s+/, '').replace(/\s*\((Premium|Enhanced)\)/i, ''))}${Voice.natural(x) ? ' ✦ natural' : ''}${Voice.female(x) ? ', woman' : Voice.male(x) ? ', man' : ''} (${esc(x.lang)})</option>`).join(''); ns.closest('label').hidden = L.length < 2; el.querySelector('[data-s=vhelp]').hidden = !!(p && Voice.natural(p)); };
      fill(); speechSynthesis.addEventListener('voiceschanged', fill);
      const sayAgain = () => { if (i >= 0) { const lines = VOICE[id]; Voice.speak(lines && lines[i] ? lines[i] : st.steps[i].say, () => { }); } };
      vb.onclick = () => { Voice.on = !Voice.on; Voice.save(); vb.setAttribute('aria-pressed', Voice.on); vb.textContent = Voice.on ? '🔊 Voice on' : '🔇 Voice off'; if (Voice.on) sayAgain(); else Voice.stop(); };
      rs.onchange = () => { Voice.rate = +rs.value; Voice.save(); if (Voice.on) sayAgain(); };
      el.querySelector('[data-s=vhelp]').onclick = () => { const h = el.querySelector('.svhelp'); h.hidden = !h.hidden; };
      ns.onchange = () => { Voice.name = ns.value; Voice.save(); if (Voice.on) sayAgain(); };
    }
    el.querySelectorAll('.sdotb').forEach(d => d.onclick = () => { setPlaying(false); cancelAnimationFrame(raf); show(+d.dataset.k, false); });
    el.querySelectorAll('.sslider input').forEach(r => r.addEventListener('input', () => { cancelAnimationFrame(raf); cur[r.dataset.k] = +r.value; el.querySelector(`[data-v="${r.dataset.k}"]`).textContent = f(+r.value, 2); draw(); }));
    const replayKey = (key, from, to, dur) => { const b = el.querySelector(`[data-s=${key}]`); if (b) b.onclick = () => { cur[from.k] = from.v; tween(Object.assign({}, cur, to), dur, syncSliders); }; };
    replayKey('train', { k: 'it', v: 0 }, { it: 300 }, 6000);
    replayKey('roll', { k: 'k', v: 0 }, { k: 8 }, 5000);
    replayKey('rounds', { k: 'round', v: 0 }, { round: 25 }, 5000);
    replayKey('spin', { k: 'th', v: 0 }, { th: 360 }, 3000);
    cur = Object.assign({}, st.start); draw();
    show(0, true);
    return { show, stop: () => { cancelAnimationFrame(raf); clearTimeout(autoT); setPlaying(false); Voice.stop(); } };
  }

  window.Stories = { STORIES, VOICE, Voice, mount };
})();
