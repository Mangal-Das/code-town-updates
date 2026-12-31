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
  };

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
      <div class="sstage"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(st.title)}"></svg></div>
      <div class="ssay" aria-live="polite"></div>
      <div class="sctl"><button class="btn" data-s="back" aria-label="Back">◂ Back</button><button class="btn go" data-s="next">Next ▸</button><button class="btn" data-s="auto">▶ Play all</button><button class="btn" data-s="replay">↺ Replay</button><label class="pill sslow"><input type="checkbox" data-s="slow"> Slower</label><span class="sdots">${st.steps.map((_, k) => `<button class="sdotb" data-k="${k}" aria-label="Step ${k + 1}"></button>`).join('')}</span></div>
      <div class="sturn" hidden><div class="ssliders">${(st.sliders || []).map(sl => `<label class="sslider"><span>${esc(sl.label)} <b data-v="${sl.k}"></b></span><input type="range" min="${sl.min}" max="${sl.max}" step="${sl.step}" data-k="${sl.k}"></label>`).join('')}${id === 'tinymodel' ? '<button class="btn go" data-s="train">Train again</button>' : ''}${id === 'gradient' ? '<button class="btn go" data-s="roll">Roll again</button>' : ''}${id === 'backprop' ? '<button class="btn go" data-s="rounds">Run the rounds</button>' : ''}${id === 'chain' ? '<button class="btn go" data-s="spin">Turn the pedal</button>' : ''}</div><div class="sformula"><div class="tlbl">The formula behind what you just saw</div><div class="sfm">${st.formula}</div></div></div></div>`;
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
      const finish = () => { if (step.turn) { cur.turn = 1; cur.turnOp = 1; syncSliders(); draw(); } if (playing && k < st.steps.length - 1) autoT = setTimeout(() => show(k + 1, true), 1800 + step.say.length * 28); else if (playing) setPlaying(false); };
      if (!animate) { cur = Object.assign({}, snaps[k]); draw(); finish(); return; }
      if (k > 0) cur = Object.assign({}, snaps[k - 1]);
      tween(target, step.dur, () => { if (step.then) tween(Object.assign({}, cur, step.then.p), step.then.dur, finish); else finish(); });
    }
    function setPlaying(v) { playing = v; el.querySelector('[data-s=auto]').textContent = v ? '❚❚ Pause' : '▶ Play all'; if (!v) clearTimeout(autoT); }
    el.querySelector('[data-s=next]').onclick = () => { setPlaying(false); show(i + 1, true); };
    el.querySelector('[data-s=back]').onclick = () => { setPlaying(false); cancelAnimationFrame(raf); show(i - 1, false); };
    el.querySelector('[data-s=replay]').onclick = () => { setPlaying(false); cur = Object.assign({}, st.start); show(0, true); };
    el.querySelector('[data-s=auto]').onclick = () => { if (playing) { setPlaying(false); return; } setPlaying(true); if (i >= st.steps.length - 1) { cur = Object.assign({}, st.start); show(0, true); } else show(i + 1, true); };
    el.querySelector('[data-s=slow]').onchange = e => { slow = e.target.checked; };
    el.querySelectorAll('.sdotb').forEach(d => d.onclick = () => { setPlaying(false); cancelAnimationFrame(raf); show(+d.dataset.k, false); });
    el.querySelectorAll('.sslider input').forEach(r => r.addEventListener('input', () => { cancelAnimationFrame(raf); cur[r.dataset.k] = +r.value; el.querySelector(`[data-v="${r.dataset.k}"]`).textContent = f(+r.value, 2); draw(); }));
    const replayKey = (key, from, to, dur) => { const b = el.querySelector(`[data-s=${key}]`); if (b) b.onclick = () => { cur[from.k] = from.v; tween(Object.assign({}, cur, to), dur, syncSliders); }; };
    replayKey('train', { k: 'it', v: 0 }, { it: 300 }, 6000);
    replayKey('roll', { k: 'k', v: 0 }, { k: 8 }, 5000);
    replayKey('rounds', { k: 'round', v: 0 }, { round: 25 }, 5000);
    replayKey('spin', { k: 'th', v: 0 }, { th: 360 }, 3000);
    cur = Object.assign({}, st.start); draw();
    show(0, true);
    return { show, stop: () => { cancelAnimationFrame(raf); clearTimeout(autoT); } };
  }

  window.Stories = { STORIES, mount };
})();
