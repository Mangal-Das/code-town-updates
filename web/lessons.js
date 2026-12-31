/* Interactive visuals for strings, NumPy, AI ideas and neural network maths.
   Each lesson draws its controls on the left and its picture on the right. */
(function () {
  'use strict';
  const esc = s => Town.esc(s);
  const f2 = x => (Math.round(x * 100) / 100).toFixed(2);
  const f1 = x => (Math.round(x * 10) / 10).toString();
  const sig = z => 1 / (1 + Math.exp(-z));

  function split(el, left, right) {
    el.innerHTML = `<div class="split"><div class="card">${left}</div><div class="stagecard">${right}</div></div>`;
    return [el.querySelector('.card'), el.querySelector('.stagecard')];
  }
  function svgSized(svg, draw) {
    const ro = new ResizeObserver(() => draw(svg.clientWidth || 400, svg.clientHeight || 340));
    ro.observe(svg);
    return () => draw(svg.clientWidth || 400, svg.clientHeight || 340);
  }
  const C = { ink: 'var(--ink)', soft: 'var(--soft)', coral: '#ff5d5d', teal: 'var(--teal)', sun: '#ffcf3f', blue: 'var(--blue)', line: 'var(--line)', good: 'var(--good)', bad: 'var(--bad)' };
  function slider(id, label, min, max, step, val) {
    return `<div class="ctl"><label for="${id}"><span>${label}</span><output id="${id}-o">${val}</output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`;
  }
  function bindSliders(root, ids, cb) {
    ids.forEach(id => {
      const s = root.querySelector('#' + id);
      s.addEventListener('input', () => { root.querySelector('#' + id + '-o').textContent = s.value; cb(); });
    });
    return id => +root.querySelector('#' + id).value;
  }
  function setSlider(root, id, v) { const s = root.querySelector('#' + id); s.value = v; root.querySelector('#' + id + '-o').textContent = s.value; }
  function axes(w, h, pad, xr, yr) {
    const sx = x => pad + (x - xr[0]) / (xr[1] - xr[0]) * (w - 2 * pad);
    const sy = y => h - pad - (y - yr[0]) / (yr[1] - yr[0]) * (h - 2 * pad);
    return { sx, sy };
  }
  function pathOf(fn, x0, x1, sx, sy, n) { let d = ''; for (let i = 0; i <= (n || 120); i++) { const x = x0 + (x1 - x0) * i / (n || 120); d += (i ? 'L' : 'M') + sx(x).toFixed(1) + ' ' + sy(fn(x)).toFixed(1); } return d; }

  // ---------- strings: beads and scissors ----------
  function strings(el) {
    const [l, r] = split(el, `<h3>Snip the beads</h3>
      <p>A string is a row of letter beads on a thread. Each bead has a number from the left, starting at 0, and a negative number from the right, starting at -1. Slicing with <code>word[start:stop:step]</code> snips from <b>start</b> up to, but not including, <b>stop</b>.</p>
      <div class="ctl"><label for="s-word">Word</label><input class="plain" id="s-word" value="python town" maxlength="16"></div>
      ${slider('s-a', 'start', -11, 11, 1, 1)}<label class="row note"><input type="checkbox" id="s-ab"> leave start blank</label>
      ${slider('s-b', 'stop', -11, 11, 1, 4)}<label class="row note"><input type="checkbox" id="s-bb"> leave stop blank</label>
      ${slider('s-c', 'step', -3, 3, 1, 1)}
      <div class="math" id="s-code"></div>
      <div class="row"><button class="btn" data-p="0:3">first three</button><button class="btn" data-p="-3:">last three</button><button class="btn" data-p="::-1">backwards</button><button class="btn" data-p="::2">every other</button></div>`,
      `<svg class="vis" id="s-svg" role="img" aria-label="Letter beads with scissors"></svg>`);
    const svg = r.querySelector('svg');
    const g = id => l.querySelector('#' + id);
    function sliceIdx(len, lo, hi, st) {
      let start, stop;
      if (st > 0) { start = lo === null ? 0 : (lo < 0 ? Math.max(0, lo + len) : Math.min(lo, len)); stop = hi === null ? len : (hi < 0 ? Math.max(0, hi + len) : Math.min(hi, len)); }
      else { start = lo === null ? len - 1 : (lo < 0 ? Math.max(-1, lo + len) : Math.min(lo, len - 1)); stop = hi === null ? -1 : (hi < 0 ? Math.max(-1, hi + len) : Math.min(hi, len - 1)); }
      const o = []; if (st > 0) for (let i = start; i < stop; i += st) o.push(i); else for (let i = start; i > stop; i += st) o.push(i);
      return { o, start, stop };
    }
    const draw = svgSized(svg, (w, h) => {
      const word = g('s-word').value || ' ';
      const n = word.length;
      ['s-a', 's-b'].forEach(id => { g(id).min = -n; g(id).max = n; });
      let st = +g('s-c').value; if (st === 0) st = 1;
      const lo = g('s-ab').checked ? null : +g('s-a').value, hi = g('s-bb').checked ? null : +g('s-b').value;
      const { o, start, stop } = sliceIdx(n, lo, hi, st);
      const res = o.map(i => word[i]).join('');
      g('s-code').textContent = `word = '${word}'\nword[${lo === null ? '' : lo}:${hi === null ? '' : hi}${st !== 1 ? ':' + st : ''}]\n→ '${res}'`;
      const bw = Math.min(46, (w - 30) / n), cx = i => 15 + bw * (i + 0.5), y = h * 0.32;
      let s = `<line x1="5" y1="${y}" x2="${w - 5}" y2="${y}" stroke="${C.ink}" stroke-width="2"/>`;
      for (let i = 0; i < n; i++) {
        const pick = o.includes(i);
        const col = ['#ff5d5d', '#0f9488', '#2f6fe0'][i % 3];
        s += `<g opacity="${pick ? 1 : 0.35}"><circle cx="${cx(i)}" cy="${y}" r="${bw * 0.42}" fill="${word[i] === ' ' ? '#9aa3c0' : col}"/><text x="${cx(i)}" y="${y + 5}" text-anchor="middle" font-size="${Math.max(11, bw * 0.4)}" font-weight="800" fill="#fff" font-family="JetBrains Mono,monospace">${esc(word[i] === ' ' ? '·' : word[i])}</text></g>
        <text x="${cx(i)}" y="${y - bw * 0.6}" text-anchor="middle" font-size="12" fill="${C.soft}" font-weight="700">${i}</text>
        <text x="${cx(i)}" y="${y + bw * 0.75}" text-anchor="middle" font-size="12" fill="${C.soft}" font-weight="700">${i - n}</text>`;
      }
      const cut = k => { const x = 15 + bw * k; return `<g transform="translate(${x} ${y - bw * 1.1})"><path d="M0 0v${bw * 2.2}" stroke="${C.coral}" stroke-width="2" stroke-dasharray="4 3"/><circle cx="-7" cy="-10" r="6" fill="none" stroke="${C.ink}" stroke-width="2.5"/><circle cx="7" cy="-10" r="6" fill="none" stroke="${C.ink}" stroke-width="2.5"/><path d="M-3 -5L4 10M3 -5L-4 10" stroke="${C.ink}" stroke-width="2.5"/></g>`; };
      if (st > 0) { s += cut(Math.max(0, start)); s += cut(Math.max(start, stop)); }
      const ry = h * 0.72;
      s += `<text x="15" y="${ry - 34}" font-size="15" font-weight="800" fill="${C.ink}">The snipped piece:</text>`;
      o.forEach((i, k) => {
        const col = ['#ff5d5d', '#0f9488', '#2f6fe0'][i % 3];
        s += `<circle cx="${cx(k)}" cy="${ry}" r="${bw * 0.42}" fill="${word[i] === ' ' ? '#9aa3c0' : col}"/><text x="${cx(k)}" y="${ry + 5}" text-anchor="middle" font-size="${Math.max(11, bw * 0.4)}" font-weight="800" fill="#fff" font-family="JetBrains Mono,monospace">${esc(word[i] === ' ' ? '·' : word[i])}</text>`;
      });
      if (!o.length) s += `<text x="15" y="${ry}" font-size="15" fill="${C.soft}">empty string ''</text>`;
      svg.innerHTML = s;
    });
    ['s-word', 's-a', 's-b', 's-c', 's-ab', 's-bb'].forEach(id => g(id).addEventListener('input', () => { if (g(id).type === 'range') l.querySelector('#' + id + '-o').textContent = g(id).value; draw(); }));
    l.querySelectorAll('[data-p]').forEach(b => b.onclick = () => {
      const [a, bb, c] = b.dataset.p.split(':');
      g('s-ab').checked = a === ''; g('s-bb').checked = bb === '';
      if (a !== '') setSlider(l, 's-a', a); if (bb !== '') setSlider(l, 's-b', bb);
      setSlider(l, 's-c', c || 1); draw();
    });
  }

  // ---------- NumPy egg tray ----------
  function numpy(el) {
    const base = [[72, 91, 45, 60], [88, 34, 79, 95], [51, 67, 83, 40]];
    let A = base.map(r => r.slice());
    const OPS = {
      axis: { code: "marks.shape  # (3, 4)\n# axis 0 runs down the rows\n# axis 1 runs across the columns", say: 'Axis 0 points down, from row to row. Axis 1 points across, from column to column. When you choose an axis, that is the direction NumPy squashes or sorts along.' },
      sum0: { code: 'marks.sum(axis=0)', say: 'Squash downwards along axis 0: each column adds up into one egg. You get one total per column (per subject).' },
      sum1: { code: 'marks.sum(axis=1)', say: 'Squash across along axis 1: each row adds up into one egg. You get one total per row (per student).' },
      sort1: { code: 'np.sort(marks, axis=1)', say: 'Sort along axis 1: each row is sorted on its own, left to right. Eggs only slide sideways.' },
      sort0: { code: 'np.sort(marks, axis=0)', say: 'Sort along axis 0: each column is sorted on its own, top to bottom. Eggs only slide up and down. Rows get mixed, so a row is no longer one student.' },
      arg: { code: 'np.argsort(marks[0])', say: 'argsort does not move the eggs. It tells you the order of positions that would sort them. The answer is a list of old position numbers, smallest egg first.' },
      part: { code: 'np.partition(marks[0], 1)', say: 'partition with kth=1 only promises that the egg at position 1 is the one that would be there after a full sort. Smaller ones go left, bigger ones go right, in any order. It is faster than a full sort.' },
      lex: { code: "section = np.array(['B','A','B','A'])\nmarks0 = marks[0]\norder = np.lexsort((marks0, section))", say: 'lexsort sorts by the LAST key first (section), and uses the earlier key (marks) to break ties. Like sorting a register by class, then by marks inside each class.' },
    };
    const [l, r] = split(el, `<h3>The egg tray</h3>
      <p>A 2D NumPy array is an egg tray: <b>marks</b> has 3 rows (students) and 4 columns (subjects). Pick a move to see what it does to the tray.</p>
      <div class="chips">${Object.keys(OPS).map(k => `<button class="pill" data-op="${k}">${{ axis: 'Show the axes', sum0: 'sum axis=0', sum1: 'sum axis=1', sort1: 'sort axis=1', sort0: 'sort axis=0', arg: 'argsort', part: 'partition', lex: 'lexsort' }[k]}</button>`).join('')}</div>
      <div class="math" id="n-code"></div><p id="n-say"></p><div class="math" id="n-out"></div>
      <button class="btn" id="n-shuffle">New marks</button>`,
      `<svg class="vis" id="n-svg" role="img" aria-label="Egg tray of numbers"></svg>`);
    const svg = r.querySelector('svg');
    let op = 'axis', t0 = 0;
    const out = l.querySelector('#n-out');
    const draw = svgSized(svg, (w, h) => {
      const R = A.length, Cn = A[0].length;
      const cell = Math.min((w - 110) / (Cn + 1.2), (h - 120) / (R + 1.5), 70);
      const ox = 56, oy = 76;
      const pos = A.map((row, i) => row.map((v, j) => ({ v, i, j, x: ox + j * cell, y: oy + i * cell })));
      let res = '';
      let extra = '';
      let lab = [];
      if (op === 'sort1') { pos.forEach(row => { const s = row.map(e => e.v).sort((a, b) => a - b); row.forEach(e => { e.x = ox + s.indexOf(e.v) * cell; s[s.indexOf(e.v)] = null; }); }); res = A.map(r => '[' + r.slice().sort((a, b) => a - b).join(', ') + ']').join('\n'); }
      if (op === 'sort0') { for (let j = 0; j < Cn; j++) { const col = A.map(r => r[j]).sort((a, b) => a - b); pos.forEach(row => { const e = row[j]; const k = col.indexOf(e.v); col[k] = null; e.y = oy + k * cell; }); } res = A[0].map((_, j) => A.map(r => r[j]).sort((a, b) => a - b)).reduce((acc, col) => { col.forEach((v, i) => { (acc[i] = acc[i] || []).push(v); }); return acc; }, []).map(r => '[' + r.join(', ') + ']').join('\n'); }
      if (op === 'sum0') { const s = A[0].map((_, j) => A.reduce((a, r) => a + r[j], 0)); res = '[' + s.join(', ') + ']'; s.forEach((v, j) => { extra += `<g><ellipse cx="${ox + j * cell + cell / 2}" cy="${oy + R * cell + cell * 0.6}" rx="${cell * 0.42}" ry="${cell * 0.38}" fill="${C.sun}"/><text x="${ox + j * cell + cell / 2}" y="${oy + R * cell + cell * 0.6 + 5}" text-anchor="middle" font-weight="800" font-size="${cell * 0.26}" fill="#1b2340">${v}</text></g><path d="M${ox + j * cell + cell / 2} ${oy - 6}v${R * cell}" stroke="${C.coral}" stroke-width="3" marker-end="url(#ah)" opacity=".7"/>`; }); }
      if (op === 'sum1') { const s = A.map(r => r.reduce((a, b) => a + b, 0)); res = '[' + s.join(', ') + ']'; s.forEach((v, i) => { extra += `<g><ellipse cx="${ox + Cn * cell + cell * 0.7}" cy="${oy + i * cell + cell / 2}" rx="${cell * 0.45}" ry="${cell * 0.38}" fill="${C.sun}"/><text x="${ox + Cn * cell + cell * 0.7}" y="${oy + i * cell + cell / 2 + 5}" text-anchor="middle" font-weight="800" font-size="${cell * 0.26}" fill="#1b2340">${v}</text></g><path d="M${ox - 6} ${oy + i * cell + cell / 2}h${Cn * cell}" stroke="${C.coral}" stroke-width="3" marker-end="url(#ah)" opacity=".7"/>`; }); }
      if (op === 'arg' || op === 'part' || op === 'lex') {
        const row = A[0].map((v, j) => ({ v, j }));
        let order;
        if (op === 'arg') order = row.slice().sort((a, b) => a.v - b.v).map(e => e.j);
        if (op === 'lex') { const sec = ['B', 'A', 'B', 'A']; order = row.slice().sort((a, b) => sec[a.j] === sec[b.j] ? a.v - b.v : (sec[a.j] < sec[b.j] ? -1 : 1)).map(e => e.j); lab = sec; }
        if (op === 'part') {
          const sorted = row.slice().sort((a, b) => a.v - b.v);
          const kth = sorted[1];
          const left = row.filter(e => e.v < kth.v), right = row.filter(e => e.v > kth.v || (e.v === kth.v && e !== kth));
          order = [...left.map(e => e.j), kth.j, ...right.map(e => e.j)];
          extra += `<path d="M${ox + 2 * cell} ${oy - 20}v${cell + 30}" stroke="${C.coral}" stroke-width="3" stroke-dasharray="6 4"/><text x="${ox + 1.5 * cell}" y="${oy - 26}" text-anchor="middle" font-weight="800" font-size="13" fill="${C.coral}">kth</text>`;
        }
        order.forEach((j, k) => { pos[0][j].x = ox + k * cell; pos[0][j].tag = j; });
        res = op === 'part' ? '[' + order.map(j => A[0][j]).join(', ') + ']' : '[' + order.join(', ') + ']   ← old positions in sorted order';
        for (let i = 1; i < R; i++) pos[i].forEach(e => { e.dim = true; });
      }
      out.textContent = res ? '→ ' + res : '';
      let s = `<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.coral}"/></marker></defs>`;
      s += `<rect x="${ox - 10}" y="${oy - 10}" width="${Cn * cell + 20}" height="${R * cell + 20}" rx="14" fill="#c7b9a0"/>`;
      if (op === 'axis') {
        s += `<path d="M${ox - 28} ${oy}v${R * cell}" stroke="${C.coral}" stroke-width="5" marker-end="url(#ah)"/><text x="${ox - 34}" y="${oy - 14}" font-weight="800" fill="${C.coral}" font-size="14">axis 0</text>`;
        s += `<path d="M${ox} ${oy - 28}h${Cn * cell}" stroke="${C.coral}" stroke-width="5" marker-end="url(#ah)"/><text x="${ox + Cn * cell / 2}" y="${oy - 38}" text-anchor="middle" font-weight="800" fill="${C.coral}" font-size="14">axis 1</text>`;
      }
      pos.flat().forEach(e => {
        s += `<g style="transition:transform .7s;transform:translate(${e.x}px,${e.y}px)" opacity="${e.dim ? 0.3 : 1}"><ellipse cx="${cell / 2}" cy="${cell / 2}" rx="${cell * 0.4}" ry="${cell * 0.45}" fill="#fff8ec" stroke="#b9a787"/><text x="${cell / 2}" y="${cell / 2 + 5}" text-anchor="middle" font-weight="800" font-size="${cell * 0.28}" fill="#3a2b14" font-family="JetBrains Mono,monospace">${e.v}</text>${e.tag !== undefined ? `<text x="${cell / 2}" y="${cell * 0.98}" text-anchor="middle" font-weight="800" font-size="11" fill="${C.coral}">was ${e.tag}${lab.length ? ' ' + lab[e.tag] : ''}</text>` : ''}</g>`;
      });
      for (let i = 0; i < R; i++) s += `<text x="${ox - 18}" y="${oy + i * cell + cell / 2 + 4}" text-anchor="end" font-size="12" fill="${C.soft}" font-weight="700">${op === 'axis' ? '' : 'row ' + i}</text>`;
      svg.innerHTML = s + extra;
      void t0;
    });
    const setOp = k => {
      op = k;
      l.querySelectorAll('[data-op]').forEach(b => b.classList.toggle('on', b.dataset.op === k));
      l.querySelector('#n-code').textContent = OPS[k].code;
      l.querySelector('#n-say').textContent = OPS[k].say;
      draw();
    };
    l.querySelectorAll('[data-op]').forEach(b => b.onclick = () => setOp(b.dataset.op));
    l.querySelector('#n-shuffle').onclick = () => { A = A.map(r => r.map(() => 30 + Math.floor(Math.random() * 70))); draw(); };
    setOp('axis');
  }

  // argsort mission: put students in order
  function argsortMission(el) {
    const names = ['Asha', 'Ben', 'Chen', 'Dia', 'Eli'];
    let marks = [78, 92, 65, 88, 71];
    let picked = [];
    el.innerHTML = `<div class="mission"><h3>Mission: sort the students by marks</h3><div>Be <code>np.argsort</code>. Tap the students from the lowest marks to the highest. Your taps build the list of positions that argsort would return.</div><div class="row" id="am-row"></div><div class="math" id="am-out"></div><div class="row"><button class="btn" id="am-reset">Start again</button><span class="res" id="am-res"></span></div></div>`;
    const row = el.querySelector('#am-row'), outEl = el.querySelector('#am-out'), res = el.querySelector('#am-res');
    function draw() {
      row.innerHTML = names.map((n, i) => `<button class="pill${picked.includes(i) ? ' on' : ''}" data-i="${i}" ${picked.includes(i) ? 'disabled' : ''}>${i}: ${n} · ${marks[i]}</button>`).join('');
      outEl.textContent = `marks = np.array([${marks.join(', ')}])\nnp.argsort(marks) → [${picked.join(', ')}${picked.length < 5 ? ', ...' : ''}]`;
      row.querySelectorAll('button').forEach(b => b.onclick = () => {
        picked.push(+b.dataset.i);
        if (picked.length === 5) {
          const right = marks.map((m, i) => i).sort((a, b) => marks[a] - marks[b]);
          const ok = right.every((x, i) => x === picked[i]);
          res.className = 'res ' + (ok ? 'ok' : 'no');
          res.textContent = ok ? 'Mission complete! You computed argsort by hand.' : `Not quite. argsort gives [${right.join(', ')}].`;
        }
        draw();
      });
    }
    el.querySelector('#am-reset').onclick = () => { picked = []; res.textContent = ''; marks = marks.map(() => 40 + Math.floor(Math.random() * 60)); draw(); };
    draw();
  }

  // ---------- matrix multiplication ----------
  function matmul(el) {
    let A = [[2, 3, 1], [0, 1, 4]], B = [[1, 2], [4, 0], [0, 3]];
    let k = -1, timer = null;
    const [l, r] = split(el, `<h3>Row meets column</h3>
      <p>To fill one cell of the answer, a row of A slides over and meets a column of B. Their numbers multiply in pairs, and the products pour into the cell as one sum.</p>
      <p>A is 2 × 3 and B is 3 × 2, so the answer is 2 × 2. The middle numbers must match: each row of A has 3 numbers and each column of B has 3 numbers.</p>
      <div class="row"><button class="btn go" id="m-step">Fill the next cell</button><button class="btn" id="m-play">Play all</button><button class="btn" id="m-new">New numbers</button></div>
      <div class="math" id="m-math">Press "Fill the next cell".</div><div class="math">C = A @ B   # or np.dot(A, B)</div>`,
      `<svg class="vis" role="img" aria-label="Matrix multiplication"></svg>`);
    const svg = r.querySelector('svg');
    const draw = svgSized(svg, (w, h) => {
      const cs = Math.min(w / 8, (h - 90) / 5.4, 56);
      const ax = 10, bx = ax + cs * 3.6, by = 26, ay = by + cs * 3 + 34, cx = bx, cy = ay;
      const ci = k >= 0 ? Math.floor(k / 2) : -1, cj = k >= 0 ? k % 2 : -1;
      const cell = (x, y, v, hi, fill) => `<rect x="${x}" y="${y}" width="${cs - 4}" height="${cs - 4}" rx="8" fill="${fill || (hi ? '#ffcf3f' : 'var(--bg)')}" stroke="var(--ink)" stroke-width="2"/><text x="${x + cs / 2 - 2}" y="${y + cs / 2 + 4}" text-anchor="middle" font-weight="800" font-size="${cs * 0.34}" fill="${hi ? '#1b2340' : 'var(--ink)'}" font-family="JetBrains Mono,monospace">${v}</text>`;
      let s = `<text x="${ax}" y="${ay - 8}" font-weight="800" fill="var(--ink)">A</text><text x="${bx}" y="${by - 8}" font-weight="800" fill="var(--ink)">B</text><text x="${cx}" y="${cy + cs * 2 + 18}" font-weight="800" fill="var(--ink)">C = A @ B</text>`;
      A.forEach((row, i) => row.forEach((v, j) => { s += cell(ax + j * cs, ay + i * cs, v, i === ci); }));
      B.forEach((row, i) => row.forEach((v, j) => { s += cell(bx + j * cs, by + i * cs, v, j === cj); }));
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const idx = i * 2 + j;
        const v = idx <= k ? A[i].reduce((a, x, t) => a + x * B[t][j], 0) : '';
        s += cell(cx + j * cs, cy + i * cs, v, idx === k, idx === k ? '#ffcf3f' : (idx < k ? 'light-dark(#d8f6e8,#123d2c)' : 'var(--panel2)'));
      }
      if (k >= 0) {
        const tx = cx + cj * cs + cs / 2, ty = cy + ci * cs;
        s += `<path d="M${ax + 3 * cs} ${ay + ci * cs + cs / 2} Q ${tx - cs} ${ay + ci * cs + cs / 2} ${tx - 4} ${ty + cs / 2}" stroke="#ff5d5d" stroke-width="3" fill="none" stroke-dasharray="6 4"/><path d="M${bx + cj * cs + cs / 2} ${by + 3 * cs} L ${tx} ${ty + 4}" stroke="#ff5d5d" stroke-width="3" fill="none" stroke-dasharray="6 4"/>`;
        const prods = A[ci].map((x, t) => `${x}×${B[t][cj]}`);
        s += `<text x="${10}" y="${h - 16}" font-weight="800" font-size="${Math.min(18, w / 26)}" fill="var(--ink)" font-family="JetBrains Mono,monospace">C[${ci}][${cj}] = ${prods.join(' + ')} = ${A[ci].reduce((a, x, t) => a + x * B[t][cj], 0)}</text>`;
      }
      svg.innerHTML = s;
    });
    const math = l.querySelector('#m-math');
    function step() {
      k = (k + 1) % 4;
      const i = Math.floor(k / 2), j = k % 2;
      math.textContent = `Row ${i} of A: [${A[i].join(', ')}]\nColumn ${j} of B: [${B.map(r => r[j]).join(', ')}]\n` + A[i].map((x, t) => `${x}×${B[t][j]} = ${x * B[t][j]}`).join('\n') + `\nPour together: ${A[i].map((x, t) => x * B[t][j]).join(' + ')} = ${A[i].reduce((a, x, t) => a + x * B[t][j], 0)}`;
      draw();
    }
    l.querySelector('#m-step').onclick = () => { clearInterval(timer); step(); };
    l.querySelector('#m-play').onclick = () => { clearInterval(timer); k = -1; step(); let n = 1; timer = setInterval(() => { if (n++ >= 4) { clearInterval(timer); return; } step(); }, 1600); };
    l.querySelector('#m-new').onclick = () => { clearInterval(timer); const rn = () => Math.floor(Math.random() * 6); A = A.map(r => r.map(rn)); B = B.map(r => r.map(rn)); k = -1; math.textContent = 'New numbers. Press "Fill the next cell".'; draw(); };
  }

  // ---------- activation gate ----------
  function activation(el) {
    const FN = {
      step: { f: z => z >= 0 ? 1 : 0, name: 'Step', say: 'A strict gate: closed below 0, fully open at 0 or more.' },
      relu: { f: z => Math.max(0, z), name: 'ReLU', say: 'Closed for negative signals. For positive ones, it lets the whole signal through. Most modern networks use this.' },
      sigmoid: { f: sig, name: 'Sigmoid', say: 'A soft gate that opens smoothly from 0 to 1. Good for "how likely" answers.' },
      tanh: { f: Math.tanh, name: 'tanh', say: 'Like sigmoid, but from -1 to 1, so it can say "strongly no" as well as "strongly yes".' },
    };
    let fn = 'relu';
    const [l, r] = split(el, `<h3>The gate</h3>
      <p>After a neuron adds up its inputs, the activation function decides how much signal goes through, like a gate that only opens once the push is strong enough.</p>
      <div class="chips">${Object.keys(FN).map(k => `<button class="pill" data-fn="${k}">${FN[k].name}</button>`).join('')}</div>
      ${slider('a-z', 'signal z', -5, 5, 0.1, 1.5)}
      <div class="math" id="a-math"></div><p id="a-say"></p>
      <p class="note">Without a gate, a stack of layers is just one big straight line. Gates let networks learn curves.</p>`,
      `<svg class="vis" role="img" aria-label="Activation function and gate"></svg>`);
    const svg = r.querySelector('svg');
    const get = bindSliders(l, ['a-z'], () => draw());
    const draw = svgSized(svg, (w, h) => {
      const z = get('a-z'), F = FN[fn].f, y = F(z);
      const yr = fn === 'relu' ? [-1, 5] : fn === 'tanh' ? [-1.2, 1.2] : [-0.2, 1.2];
      const pw = w * 0.62;
      const { sx, sy } = axes(pw, h, 30, [-5, 5], yr);
      let s = `<line x1="${sx(-5)}" y1="${sy(0)}" x2="${sx(5)}" y2="${sy(0)}" stroke="var(--line)" stroke-width="2"/><line x1="${sx(0)}" y1="${sy(yr[0])}" x2="${sx(0)}" y2="${sy(yr[1])}" stroke="var(--line)" stroke-width="2"/>`;
      s += `<path d="${pathOf(F, -5, 5, sx, sy, 200)}" stroke="#ff5d5d" stroke-width="4" fill="none"/>`;
      s += `<line x1="${sx(z)}" y1="${sy(0)}" x2="${sx(z)}" y2="${sy(y)}" stroke="var(--teal)" stroke-dasharray="5 4" stroke-width="2"/><circle cx="${sx(z)}" cy="${sy(y)}" r="9" fill="#ffcf3f" stroke="var(--ink)" stroke-width="2"/>`;
      s += `<text x="${sx(-5)}" y="${20}" font-weight="800" fill="var(--ink)">${FN[fn].name}(z)</text>`;
      const open = fn === 'relu' ? Math.min(1, y / 5) : fn === 'tanh' ? (y + 1) / 2 : y;
      const gx = pw + 10, gw = w - pw - 20, gh = h * 0.55, gy = h * 0.2;
      s += `<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="10" fill="var(--panel2)" stroke="var(--ink)" stroke-width="2"/>`;
      s += `<rect x="${gx + 6}" y="${gy + 6}" width="${(gw - 12) / 2 * (1 - open)}" height="${gh - 12}" fill="#7d86a6"/><rect x="${gx + gw - 6 - (gw - 12) / 2 * (1 - open)}" y="${gy + 6}" width="${(gw - 12) / 2 * (1 - open)}" height="${gh - 12}" fill="#7d86a6"/>`;
      const bw = Math.max(2, 22 * open);
      s += `<rect x="${gx + gw / 2 - bw / 2}" y="${gy + gh}" width="${bw}" height="${h - gy - gh - 10}" fill="var(--teal)" opacity="${0.3 + open * 0.7}"/>`;
      s += `<text x="${gx + gw / 2}" y="${gy - 8}" text-anchor="middle" font-weight="800" fill="var(--ink)" font-size="13">gate ${Math.round(open * 100)}% open</text>`;
      svg.innerHTML = s;
      l.querySelector('#a-math').textContent = `z = ${f2(z)}\n${FN[fn].name}(z) = ${f2(y)}`;
      l.querySelector('#a-say').textContent = FN[fn].say;
    });
    l.querySelectorAll('[data-fn]').forEach(b => b.onclick = () => { fn = b.dataset.fn; l.querySelectorAll('[data-fn]').forEach(x => x.classList.toggle('on', x === b)); draw(); });
    l.querySelector('[data-fn=relu]').classList.add('on');
  }

  // ---------- overfitting ----------
  function solve(M, v) {
    const n = v.length;
    const a = M.map((r, i) => [...r, v[i]]);
    for (let c = 0; c < n; c++) {
      let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r;
      [a[c], a[p]] = [a[p], a[c]];
      if (Math.abs(a[c][c]) < 1e-12) a[c][c] = 1e-12;
      for (let r = 0; r < n; r++) if (r !== c) { const f = a[r][c] / a[c][c]; for (let k = c; k <= n; k++) a[r][k] -= f * a[c][k]; }
    }
    return a.map((r, i) => r[n] / r[i]);
  }
  function polyfit(xs, ys, deg) {
    const n = deg + 1;
    const M = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => xs.reduce((s, x) => s + Math.pow(x, i + j), 0)));
    const v = Array.from({ length: n }, (_, i) => xs.reduce((s, x, k) => s + ys[k] * Math.pow(x, i), 0));
    for (let i = 0; i < n; i++) M[i][i] += 1e-9;
    const c = solve(M, v);
    return x => c.reduce((s, ci, i) => s + ci * Math.pow(x, i), 0);
  }
  function overfit(el) {
    const truth = x => 0.6 * x + 0.35 * Math.sin(3 * x);
    const noise = (i, s) => (Math.sin(i * 12.9898 + s * 78.233) * 43758.5453 % 1) * 0.5;
    const train = Array.from({ length: 8 }, (_, i) => { const x = -1 + i * 2 / 7; return [x, truth(x) + noise(i, 1) - 0.1]; });
    const test = Array.from({ length: 8 }, (_, i) => { const x = -0.9 + i * 1.85 / 7; return [x, truth(x) + noise(i, 2) - 0.1]; });
    const [l, r] = split(el, `<h3>The student who memorised last year's paper</h3>
      <p>The filled dots are <b>last year's paper</b>, the questions the model studied. The hollow dots are <b>this year's paper</b>, new questions it has never seen. Turn up how hard the model memorises.</p>
      ${slider('o-d', 'how much it memorises (curve wiggliness)', 1, 7, 1, 1)}
      <div class="bars" id="o-bars"></div><p id="o-say" class="big"></p>
      <p class="note">This is overfitting: perfect on old questions, poor on new ones. Real models fight it with more data, simpler models and checking on held-back questions.</p>`,
      `<svg class="vis" role="img" aria-label="Curve fitting train and test points"></svg>`);
    const svg = r.querySelector('svg');
    const get = bindSliders(l, ['o-d'], () => draw());
    const draw = svgSized(svg, (w, h) => {
      const d = get('o-d');
      const p = polyfit(train.map(a => a[0]), train.map(a => a[1]), d);
      const { sx, sy } = axes(w, h, 30, [-1.1, 1.1], [-1.4, 1.4]);
      const err = pts => Math.sqrt(pts.reduce((s, [x, y]) => s + (p(x) - y) ** 2, 0) / pts.length);
      const e1 = err(train), e2 = err(test);
      let s = `<path d="${pathOf(x => Math.max(-3, Math.min(3, p(x))), -1.05, 1.05, sx, sy, 300)}" stroke="#ff5d5d" stroke-width="4" fill="none"/>`;
      train.forEach(([x, y]) => { s += `<circle cx="${sx(x)}" cy="${sy(y)}" r="7" fill="var(--teal)"/>`; });
      test.forEach(([x, y]) => { s += `<circle cx="${sx(x)}" cy="${sy(y)}" r="7" fill="none" stroke="var(--blue)" stroke-width="3"/>`; });
      s += `<text x="12" y="20" font-weight="800" fill="var(--teal)">● last year's paper</text><text x="12" y="40" font-weight="800" fill="var(--blue)">○ this year's paper</text>`;
      svg.innerHTML = s;
      const mx = 0.6;
      l.querySelector('#o-bars').innerHTML = `<div class="barrow"><span>Old paper error</span><div class="bar t"><i style="width:${Math.min(100, e1 / mx * 100)}%"></i></div><span>${f2(e1)}</span></div><div class="barrow"><span>New paper error</span><div class="bar"><i style="width:${Math.min(100, e2 / mx * 100)}%"></i></div><span>${f2(e2)}</span></div>`;
      l.querySelector('#o-say').textContent = d === 1 ? 'Too simple: it barely studied, so both papers go so-so.' : d <= 3 ? 'Just right: it learned the idea, so new questions go well too.' : d <= 5 ? 'Starting to cram: old paper better, new paper slipping.' : 'Memorised: old paper almost perfect, new paper a mess.';
    });
  }

  // ---------- tokens ----------
  function tokens(el) {
    const [l, r] = split(el, `<h3>Chopping a sentence into tiles</h3>
      <p>A language model can't read letters. First a tokenizer chops your text into pieces, often whole common words and parts of rarer words, and gives each piece a number from its dictionary. The model only ever sees the numbers.</p>
      <textarea class="plain" id="t-in" rows="3">My students are learning unbelievably quickly!</textarea>
      <div class="math" id="t-math"></div>
      <p class="note">These numbers are made up for the picture. Real tokenizers learn their pieces from huge amounts of text, so common words stay whole and rare words get split.</p>`,
      `<div class="tiles" id="t-tiles"></div>`);
    const COMMON = new Set('the a an is are was were be to of and in on at it i you he she they we for with this that my your our as by from not but or so can will just do did has have had me him her them his its what when where who how why all any some more most very like up out if then than there here go get got one two three cat mat sat dog ran'.split(' '));
    const SUF = ['ingly', 'ably', 'ibly', 'ing', 'tion', 'ness', 'ment', 'able', 'ly', 'ed', 'er', 'est', 's'];
    const PRE = ['un', 're', 'pre', 'dis'];
    function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) % 50000 + 200; }
    function tokenize(t) {
      const out = [];
      (t.match(/\s?[A-Za-z]+|\s?\d+|\s?[^\sA-Za-z\d]|\s+$/g) || []).forEach(raw => {
        const sp = raw.startsWith(' ') ? ' ' : '';
        let w = raw.trim();
        if (!w) return;
        if (!/^[A-Za-z]+$/.test(w) || COMMON.has(w.toLowerCase()) || w.length <= 5) { out.push(sp + w); return; }
        const parts = [];
        const pre = PRE.find(p => w.toLowerCase().startsWith(p) && w.length > p.length + 3);
        if (pre) { parts.push(w.slice(0, pre.length)); w = w.slice(pre.length); }
        const suf = SUF.find(s => w.toLowerCase().endsWith(s) && w.length > s.length + 2);
        let stem = suf ? w.slice(0, -suf.length) : w;
        while (stem.length > 6) { parts.push(stem.slice(0, 4)); stem = stem.slice(4); }
        parts.push(stem);
        if (suf) parts.push(w.slice(-suf.length));
        parts.forEach((p, i) => out.push((i === 0 ? sp : '') + p));
      });
      return out;
    }
    const tin = l.querySelector('#t-in'), tiles = r.querySelector('#t-tiles');
    function draw() {
      const toks = tokenize(tin.value);
      tiles.innerHTML = toks.map((t, i) => `<div class="tok" style="animation-delay:${i * 60}ms"><b>${esc(t.replace(/ /g, '·'))}</b><small>${hash(t)}</small></div>`).join('');
      l.querySelector('#t-math').textContent = `${tin.value.length} letters → ${toks.length} tokens\nThe model sees: [${toks.map(hash).join(', ')}]`;
    }
    tin.addEventListener('input', draw);
    draw();
  }

  // ---------- attention ----------
  function attention(el) {
    const DEF = 'The cat sat on the mat because it was tired';
    const HAND = { it: { cat: 5, mat: 2.4, tired: 1.6, sat: 1 }, tired: { it: 3.2, cat: 2.6, was: 1.6 }, sat: { cat: 3.4, mat: 2.2, on: 2 }, mat: { the: 2.5, on: 2.6, sat: 2 }, cat: { the: 3, sat: 2.4, it: 2 }, because: { tired: 2.5, sat: 2 } };
    let sel = 7;
    const [l, r] = split(el, `<h3>Spotlights between words</h3>
      <p>In attention, every word shines a spotlight on the other words that help explain it. Tap a word to see its spotlights. Brighter beams mean a stronger link, and the strengths always add up to 1.</p>
      <input class="plain" id="at-in" value="${DEF}">
      <div class="bars" id="at-bars"></div>
      <p class="note">In the starting sentence, "it" looks mostly at "cat", because the cat is the one that was tired. A real model learns these strengths from data. Here they are set by hand to show the idea.</p>`,
      `<svg class="vis" role="img" aria-label="Attention beams between words"></svg>`);
    const svg = r.querySelector('svg'), inp = l.querySelector('#at-in');
    function weights(words, i) {
      const me = words[i].toLowerCase();
      const hand = inp.value.trim() === DEF ? HAND[me] : null;
      const sc = words.map((w, j) => {
        if (hand) return j === i ? 0.8 : (hand[w.toLowerCase()] || 0.2);
        let h = 0; for (const c of me + '|' + w.toLowerCase()) h = (h * 31 + c.charCodeAt(0)) % 997;
        return (j === i ? 1 : 0) + (h % 100) / 50 - Math.abs(i - j) * 0.25;
      });
      const m = Math.max(...sc), ex = sc.map(s => Math.exp(s - m)), tot = ex.reduce((a, b) => a + b, 0);
      return ex.map(e => e / tot);
    }
    const draw = svgSized(svg, (w, h) => {
      const words = inp.value.trim().split(/\s+/).filter(Boolean).slice(0, 14);
      if (sel >= words.length) sel = 0;
      const W = weights(words, sel);
      const rows = w < 520 ? 2 : 1;
      const per = Math.ceil(words.length / rows);
      const pos = words.map((_, j) => ({ x: 14 + ((j % per) + 0.5) * (w - 28) / per, y: rows === 1 ? h * 0.7 : (j < per ? h * 0.45 : h * 0.82) }));
      let s = '';
      words.forEach((_, j) => {
        if (j === sel) return;
        const a = pos[sel], b = pos[j];
        const top = Math.min(a.y, b.y) - 40 - Math.abs(a.x - b.x) * 0.25;
        s += `<path d="M${a.x} ${a.y - 18} Q ${(a.x + b.x) / 2} ${top} ${b.x} ${b.y - 18}" stroke="#ffcf3f" stroke-width="${2 + W[j] * 30}" fill="none" opacity="${0.15 + W[j] * 1.6}" stroke-linecap="round"/>`;
      });
      words.forEach((wd, j) => {
        const p = pos[j];
        const fs = Math.min(17, (w - 28) / per / Math.max(3, wd.length) * 1.6);
        s += `<g data-j="${j}" style="cursor:pointer"><rect x="${p.x - (w - 28) / per / 2 + 3}" y="${p.y - 16}" width="${(w - 28) / per - 6}" height="34" rx="9" fill="${j === sel ? '#ff5d5d' : 'var(--bg)'}" stroke="var(--ink)" stroke-width="2"/><text x="${p.x}" y="${p.y + 6}" text-anchor="middle" font-weight="800" font-size="${fs}" fill="${j === sel ? '#fff' : 'var(--ink)'}">${esc(wd)}</text><text x="${p.x}" y="${p.y + 34}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--soft)">${j === sel ? 'looking' : f2(W[j])}</text></g>`;
      });
      svg.innerHTML = s;
      svg.querySelectorAll('[data-j]').forEach(g => g.addEventListener('click', () => { sel = +g.dataset.j; draw(); }));
      const order = words.map((wd, j) => [wd, W[j], j]).filter(x => x[2] !== sel).sort((a, b) => b[1] - a[1]).slice(0, 5);
      l.querySelector('#at-bars').innerHTML = `<b>"${esc(words[sel])}" looks at:</b>` + order.map(([wd, v]) => `<div class="barrow"><span>${esc(wd)}</span><div class="bar"><i style="width:${v * 100}%"></i></div><span>${f2(v)}</span></div>`).join('');
    });
    inp.addEventListener('input', () => draw());
  }

  // ---------- gradient descent ----------
  function gradient(el) {
    const f = x => 0.5 * x * x, df = x => x;
    let x = 3.6, trail = [], timer = null;
    const [l, r] = split(el, `<h3>A ball rolling into a valley</h3>
      <p>The curve is the <b>loss</b>: how wrong the model is. Learning means getting to the bottom. At each step the ball checks the slope under it and moves downhill by <b>learning rate × slope</b>.</p>
      ${slider('g-lr', 'learning rate (step size)', 0.05, 2.2, 0.05, 0.3)}
      <div class="row"><button class="btn go" id="g-step">One step</button><button class="btn" id="g-play">Roll</button><button class="btn" id="g-reset">Put the ball back</button></div>
      <div class="math" id="g-math"></div>
      <div class="card" style="background:var(--hi)"><b>Physics bridge.</b> Think of the loss as the ball's potential energy. Friction makes a real ball lose energy and settle at the lowest point, which is what training does to the loss. A learning rate that is too big is like kicking the ball so hard it flies past the bottom and up the other side. Above 2.0 here, each kick is bigger than the last, so it bounces right out of the valley.</div>`,
      `<svg class="vis" role="img" aria-label="Ball rolling down a loss curve"></svg>`);
    const svg = r.querySelector('svg');
    const get = bindSliders(l, ['g-lr'], () => { });
    const math = l.querySelector('#g-math');
    const draw = svgSized(svg, (w, h) => {
      const { sx, sy } = axes(w, h, 26, [-5, 5], [-0.5, 12.5]);
      let s = `<path d="${pathOf(f, -5, 5, sx, sy)}L${sx(5)} ${h}L${sx(-5)} ${h}z" fill="light-dark(#dff3e4,#132a22)"/><path d="${pathOf(f, -5, 5, sx, sy)}" stroke="var(--ink)" stroke-width="3" fill="none"/>`;
      trail.forEach((t, i) => { s += `<circle cx="${sx(t)}" cy="${sy(Math.min(12.4, f(t)))}" r="5" fill="#ff5d5d" opacity="${0.2 + 0.6 * i / Math.max(1, trail.length)}"/>`; });
      const out = Math.abs(x) > 5;
      const bx = Math.max(-5, Math.min(5, x));
      const by = out ? 12.5 : f(x);
      s += `<circle cx="${sx(bx)}" cy="${sy(by) - 13}" r="13" fill="#ffcf3f" stroke="var(--ink)" stroke-width="3"/>`;
      if (!out) { const sl = df(x); s += `<line x1="${sx(x - 1)}" y1="${sy(f(x) - sl)}" x2="${sx(x + 1)}" y2="${sy(f(x) + sl)}" stroke="var(--teal)" stroke-width="3" stroke-dasharray="6 4"/>`; }
      else s += `<text x="${w / 2}" y="40" text-anchor="middle" font-weight="800" font-size="20" fill="#ff5d5d">The ball bounced out of the valley!</text>`;
      s += `<text x="${sx(0)}" y="${sy(0) + 20}" text-anchor="middle" font-weight="800" fill="var(--good)">lowest loss</text>`;
      svg.innerHTML = s;
    });
    function step() {
      const lr = get('g-lr');
      if (Math.abs(x) > 50) return false;
      const sl = df(x), nx = x - lr * sl;
      math.textContent = `x = ${f2(x)}   loss = ${f2(f(x))}\nslope here = ${f2(sl)}\nnew x = ${f2(x)} − ${lr} × ${f2(sl)} = ${f2(nx)}`;
      trail.push(x); if (trail.length > 25) trail.shift();
      x = nx; draw();
      return Math.abs(sl) > 0.005 && Math.abs(x) <= 6;
    }
    l.querySelector('#g-step').onclick = () => { clearInterval(timer); step(); };
    l.querySelector('#g-play').onclick = () => { clearInterval(timer); timer = setInterval(() => { if (!step()) clearInterval(timer); }, 380); };
    l.querySelector('#g-reset').onclick = () => { clearInterval(timer); x = 3.6; trail = []; math.textContent = 'Ball is back at x = 3.6.'; draw(); };
    math.textContent = 'Ball starts at x = 3.6. Try a learning rate of 0.3, then 1.5, then 2.1.';
  }

  // ---------- tiny model on your own data ----------
  function tinyModel(el) {
    let data = [[1, 35], [2, 48], [3, 52], [4, 63], [5, 70], [6, 82], [7, 85]];
    let wgt = 0, b = 0, hist = [], timer = null;
    const [l, r] = split(el, `<h3>Train a tiny model on your own data</h3>
      <p>Each row is a student: hours studied and marks. The model is a straight line, <code>marks = w × hours + b</code>. Press Train and watch the line bend towards the dots as w and b get better. Change the numbers to use your own class.</p>
      <div class="scroll"><table class="data"><thead><tr><th>Hours</th><th>Marks</th><th></th></tr></thead><tbody id="tm-body"></tbody></table></div>
      <div class="row"><button class="btn" id="tm-add">Add a student</button><button class="btn go" id="tm-train">Train</button><button class="btn" id="tm-reset">Forget everything</button></div>
      <div class="math" id="tm-math"></div>
      <div class="ctl"><label for="tm-q">Predict marks for this many hours</label><input class="plain" type="number" id="tm-q" value="8" step="0.5"></div><div class="big" id="tm-pred"></div>`,
      `<svg class="vis" role="img" aria-label="Line fitting the data points"></svg>`);
    const svg = r.querySelector('svg'), body = l.querySelector('#tm-body');
    function table() {
      body.innerHTML = data.map(([hh, m], i) => `<tr><td><input type="number" step="0.5" value="${hh}" data-r="${i}" data-c="0" aria-label="Hours for student ${i + 1}"></td><td><input type="number" value="${m}" data-r="${i}" data-c="1" aria-label="Marks for student ${i + 1}"></td><td><button class="iconbtn" data-del="${i}" aria-label="Remove student ${i + 1}">×</button></td></tr>`).join('');
      body.querySelectorAll('input').forEach(inp => inp.addEventListener('input', () => { data[+inp.dataset.r][+inp.dataset.c] = +inp.value || 0; draw(); }));
      body.querySelectorAll('[data-del]').forEach(bt => bt.onclick = () => { if (data.length > 2) { data.splice(+bt.dataset.del, 1); table(); draw(); } });
    }
    const loss = () => data.reduce((s, [x, y]) => s + (wgt * x + b - y) ** 2, 0) / data.length;
    const draw = svgSized(svg, (w, h) => {
      const xs = data.map(d => d[0]), ys = data.map(d => d[1]);
      const xr = [0, Math.max(10, ...xs) + 1], yr = [0, Math.max(100, ...ys) + 5];
      const { sx, sy } = axes(w, h * 0.72, 34, xr, yr);
      let s = `<line x1="${sx(0)}" y1="${sy(0)}" x2="${sx(xr[1])}" y2="${sy(0)}" stroke="var(--line)" stroke-width="2"/><line x1="${sx(0)}" y1="${sy(0)}" x2="${sx(0)}" y2="${sy(yr[1])}" stroke="var(--line)" stroke-width="2"/><text x="${sx(xr[1]) - 4}" y="${sy(0) + 22}" text-anchor="end" font-size="12" font-weight="700" fill="var(--soft)">hours studied</text><text x="${sx(0) + 6}" y="${sy(yr[1]) + 4}" font-size="12" font-weight="700" fill="var(--soft)">marks</text>`;
      data.forEach(([x, y]) => { s += `<line x1="${sx(x)}" y1="${sy(y)}" x2="${sx(x)}" y2="${sy(wgt * x + b)}" stroke="#ff5d5d" stroke-width="2" opacity=".5"/><circle cx="${sx(x)}" cy="${sy(y)}" r="7" fill="var(--teal)"/>`; });
      s += `<line x1="${sx(0)}" y1="${sy(b)}" x2="${sx(xr[1])}" y2="${sy(wgt * xr[1] + b)}" stroke="#ff5d5d" stroke-width="4"/>`;
      // loss history
      const top = h * 0.76, lh = h * 0.2;
      s += `<text x="34" y="${top + 4}" font-size="12" font-weight="800" fill="var(--soft)">loss while training</text>`;
      if (hist.length > 1) { const mx = Math.max(...hist); s += `<path d="${hist.map((v, i) => (i ? 'L' : 'M') + (34 + i / (hist.length - 1) * (w - 68)).toFixed(1) + ' ' + (top + 10 + lh - v / mx * lh).toFixed(1)).join('')}" stroke="var(--blue)" stroke-width="3" fill="none"/>`; }
      svg.innerHTML = s;
      l.querySelector('#tm-math').textContent = `w = ${f2(wgt)}   b = ${f2(b)}\nloss (average squared miss) = ${f1(loss())}`;
      const q = +l.querySelector('#tm-q').value || 0;
      l.querySelector('#tm-pred').textContent = `Predicted: ${f1(wgt * q + b)} marks`;
    });
    function train() {
      clearInterval(timer);
      let it = 0;
      const xm = Math.max(...data.map(d => d[0])) || 1;
      timer = setInterval(() => {
        for (let k = 0; k < 20; k++) {
          let gw = 0, gb = 0;
          data.forEach(([x, y]) => { const e = wgt * x + b - y; gw += 2 * e * x / data.length; gb += 2 * e / data.length; });
          wgt -= 0.5 / (xm * xm) * gw; b -= 0.08 * gb;
        }
        hist.push(loss()); if (hist.length > 200) hist.shift();
        draw();
        if (++it > 120) clearInterval(timer);
      }, 40);
    }
    l.querySelector('#tm-train').onclick = train;
    l.querySelector('#tm-reset').onclick = () => { clearInterval(timer); wgt = 0; b = 0; hist = []; draw(); };
    l.querySelector('#tm-add').onclick = () => { data.push([data.length + 1, 60]); table(); draw(); };
    l.querySelector('#tm-q').addEventListener('input', () => draw());
    table();
  }

  // ---------- neuron as a recipe ----------
  function neuron(el) {
    const [l, r] = split(el, `<h3>One neuron is a recipe</h3>
      <p>The <b>inputs</b> are ingredients. The <b>weights</b> say how much of each to add. The <b>bias</b> is a pinch of salt added whatever happens. Then the <b>activation</b> is the taste test that decides the final answer.</p>
      ${[1, 2, 3].map(i => slider('nx' + i, 'ingredient x' + i, -5, 5, 0.5, [3, 4, 2][i - 1]) + slider('nw' + i, 'weight w' + i, -2, 2, 0.1, [0.5, 0.2, 0][i - 1])).join('')}
      ${slider('nb', 'bias b (pinch of salt)', -5, 5, 0.1, 1)}
      <div class="chips"><button class="pill on" data-act="none">no taste test</button><button class="pill" data-act="relu">ReLU</button><button class="pill" data-act="sigmoid">sigmoid</button></div>
      <div class="math" id="n-math"></div>
      <div class="math">z = x1*w1 + x2*w2 + x3*w3 + b   # in plain Python</div>`,
      `<svg class="vis" role="img" aria-label="Neuron as a recipe"></svg>`);
    let act = 'none';
    const ids = ['nx1', 'nx2', 'nx3', 'nw1', 'nw2', 'nw3', 'nb'];
    const get = bindSliders(l, ids, () => draw());
    const svg = r.querySelector('svg');
    const draw = svgSized(svg, (w, h) => {
      const x = [1, 2, 3].map(i => get('nx' + i)), wt = [1, 2, 3].map(i => get('nw' + i)), b = get('nb');
      const z = x.reduce((s, xi, i) => s + xi * wt[i], 0) + b;
      const out = act === 'relu' ? Math.max(0, z) : act === 'sigmoid' ? sig(z) : z;
      const fmt = v => (v < 0 ? '(' + v + ')' : String(v));
      l.querySelector('#n-math').textContent = `${x.map((xi, i) => `${fmt(wt[i])}×${fmt(xi)}`).join(' + ')} + ${fmt(b)}\n= ${x.map((xi, i) => f2(xi * wt[i])).join(' + ')} + ${f2(b)}\n= ${f2(z)}` + (act !== 'none' ? `\n${act}(${f2(z)}) = ${f2(out)}` : '');
      const jarX = w * 0.12, potX = w * 0.55, potY = h * 0.52;
      let s = '';
      x.forEach((xi, i) => {
        const y = h * (0.18 + i * 0.3);
        const thick = 2 + Math.abs(wt[i]) * 8;
        s += `<path d="M${jarX + 30} ${y} C ${w * 0.35} ${y}, ${w * 0.35} ${potY - 20}, ${potX - 40} ${potY - 20}" stroke="${wt[i] >= 0 ? '#0f9488' : '#d12f3a'}" stroke-width="${thick}" fill="none" opacity="${wt[i] === 0 ? 0.15 : 0.85}"/>`;
        s += `<rect x="${jarX - 26}" y="${y - 26}" width="56" height="52" rx="10" fill="#ffcf3f" stroke="var(--ink)" stroke-width="2"/><text x="${jarX + 2}" y="${y - 2}" text-anchor="middle" font-weight="800" font-size="13" fill="#1b2340">x${i + 1}</text><text x="${jarX + 2}" y="${y + 16}" text-anchor="middle" font-weight="800" font-size="15" fill="#1b2340">${xi}</text>`;
        s += `<text x="${w * 0.33}" y="${y + (i === 1 ? -8 : i === 0 ? 18 : -14)}" text-anchor="middle" font-weight="800" font-size="13" fill="var(--ink)">×${wt[i]}</text>`;
      });
      s += `<path d="M${potX - 50} ${potY - 26} h100 l-12 70 h-76 z" fill="#7d86a6" stroke="var(--ink)" stroke-width="2"/><text x="${potX}" y="${potY + 14}" text-anchor="middle" font-weight="800" font-size="16" fill="#fff">z = ${f2(z)}</text><text x="${potX}" y="${potY - 34}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--soft)">+ salt ${b}</text>`;
      const tx = w * 0.86;
      s += `<path d="M${potX + 44} ${potY} H ${tx - 30}" stroke="var(--ink)" stroke-width="3" marker-end="url(#na)"/><defs><marker id="na" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--ink)"/></marker></defs>`;
      s += `<circle cx="${tx}" cy="${potY}" r="${Math.min(46, w * 0.09)}" fill="${out > 0 ? '#ff5d5d' : '#9aa3c0'}" stroke="var(--ink)" stroke-width="2"/><text x="${tx}" y="${potY + 6}" text-anchor="middle" font-weight="800" font-size="16" fill="#fff">${f2(out)}</text><text x="${tx}" y="${potY + 64}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--soft)">${act === 'none' ? 'answer' : 'after taste test'}</text>`;
      svg.innerHTML = s;
    });
    l.querySelectorAll('[data-act]').forEach(bt => bt.onclick = () => { act = bt.dataset.act; l.querySelectorAll('[data-act]').forEach(x => x.classList.toggle('on', x === bt)); draw(); });
  }

  // ---------- loss score + slope arrow ----------
  function lossPage(el, withSlope) {
    const X = 2, T = 8;
    const L = w => (w * X - T) ** 2, dL = w => 2 * (w * X - T) * X;
    const [l, r] = split(el, withSlope ? `<h3>The slope arrow</h3>
      <p>The derivative tells you two things at once: which way is downhill, and how steep it is. The arrow on the curve shows both. A long arrow means a steep slope, so a small change in w makes a big change in the loss.</p>
      ${slider('lw', 'weight w', -1, 7, 0.05, 1)}
      <div class="math" id="l-math"></div>
      <div class="math" id="l-nudge"></div>
      <p class="note">The nudge test: move w by a tiny 0.01, and the loss changes by about slope × 0.01. That is what the derivative means.</p>` : `<h3>Loss is a score</h3>
      <p>The neuron predicts <code>prediction = w × x</code> with x = ${X}. The right answer is ${T}. The loss is how far off it is, squared, so it is never negative and big misses count a lot. Drag the weight and try to get the score down to 0.</p>
      ${slider('lw', 'weight w', -1, 7, 0.05, 1)}
      <div class="math" id="l-math"></div>
      <div class="row"><button class="btn go" id="l-train">Let the computer move the slider</button></div>
      <p class="note">The Train button does exactly your slider work: look at the slope, nudge w downhill, repeat. A real network does this for millions of weights at once.</p>`,
      `<svg class="vis" role="img" aria-label="Loss curve against weight"></svg>`);
    const svg = r.querySelector('svg');
    const get = bindSliders(l, ['lw'], () => draw());
    const draw = svgSized(svg, (w, h) => {
      const wv = get('lw'), lv = L(wv), d = dL(wv);
      const { sx, sy } = axes(w, h * (withSlope ? 1 : 0.68), 30, [-1, 7], [-3, 82]);
      let s = `<path d="${pathOf(L, -1, 7, sx, sy)}" stroke="var(--ink)" stroke-width="3" fill="none"/><text x="${sx(4)}" y="${sy(0) + 22}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--good)">best w = 4</text>`;
      s += `<circle cx="${sx(wv)}" cy="${sy(lv)}" r="10" fill="#ffcf3f" stroke="var(--ink)" stroke-width="3"/>`;
      if (withSlope) {
        const dir = d > 0 ? -1 : 1, len = Math.min(1.6, Math.abs(d) / 12, 14 / Math.max(0.01, Math.abs(d)));
        const x2 = wv + dir * len;
        s += `<defs><marker id="sa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff5d5d"/></marker></defs>`;
        s += `<line x1="${sx(wv - 1.2)}" y1="${sy(lv - d * 1.2)}" x2="${sx(wv + 1.2)}" y2="${sy(lv + d * 1.2)}" stroke="var(--teal)" stroke-width="2" stroke-dasharray="6 4"/>`;
        if (Math.abs(d) > 0.05) s += `<line x1="${sx(wv)}" y1="${sy(lv)}" x2="${sx(x2)}" y2="${sy(lv + d * (x2 - wv))}" stroke="#ff5d5d" stroke-width="6" marker-end="url(#sa)"/>`;
        l.querySelector('#l-math').textContent = `loss = (w×${X} − ${T})² = ${f2(lv)}\nslope = 2 × (w×${X} − ${T}) × ${X} = ${f2(d)}\n${Math.abs(d) < 0.05 ? 'Flat: you are at the bottom.' : d > 0 ? 'Slope is positive, so downhill is to the LEFT: make w smaller.' : 'Slope is negative, so downhill is to the RIGHT: make w bigger.'}`;
        l.querySelector('#l-nudge').textContent = `w → w + 0.01\nloss changes by ${f2(L(wv + 0.01) - lv)}   (slope × 0.01 = ${f2(d * 0.01)})`;
      } else {
        const pred = wv * X;
        const mh = h * 0.24, my = h * 0.72;
        s += `<text x="20" y="${my + 20}" font-weight="800" fill="var(--soft)" font-size="13">SCORE (lower is better)</text><text x="20" y="${my + 64}" font-weight="800" font-size="${Math.min(48, w / 9)}" fill="${lv < 0.5 ? 'var(--good)' : '#ff5d5d'}">${f2(lv)}</text>`;
        s += `<rect x="${w * 0.45}" y="${my + 14}" width="${w * 0.5}" height="22" rx="11" fill="var(--panel2)"/><rect x="${w * 0.45}" y="${my + 14}" width="${w * 0.5 * Math.min(1, lv / 81)}" height="22" rx="11" fill="#ff5d5d"/><text x="${w * 0.45}" y="${my + 60}" font-size="13" font-weight="700" fill="var(--ink)">prediction ${f2(pred)} vs answer ${T}</text>`;
        void mh;
        l.querySelector('#l-math').textContent = `prediction = ${f2(wv)} × ${X} = ${f2(pred)}\nmiss = ${f2(pred)} − ${T} = ${f2(pred - T)}\nloss = (${f2(pred - T)})² = ${f2(lv)}`;
      }
      svg.innerHTML = s;
    });
    const tb = l.querySelector('#l-train');
    if (tb) tb.onclick = () => {
      let n = 0;
      const t = setInterval(() => {
        const wv = get('lw');
        const nw = wv - 0.05 * dL(wv);
        setSlider(l, 'lw', Math.round(nw * 1000) / 1000);
        draw();
        if (++n > 30 || Math.abs(dL(nw)) < 0.01) clearInterval(t);
      }, 160);
    };
  }

  // ---------- chain rule gears ----------
  function gears(el) {
    let ang = 0, timer = null;
    const [l, r] = split(el, `<h3>Chain rule as gears</h3>
      <p>Turn gear A and the others turn too. If B turns 2 times for each turn of A, and C turns 3 times for each turn of B, then C turns 2 × 3 = 6 times for each turn of A. Multiplying the ratios along the chain is the chain rule.</p>
      ${slider('g1', 'B turns per turn of A (dB/dA)', 0.5, 4, 0.5, 2)}
      ${slider('g2', 'C turns per turn of B (dC/dB)', 0.5, 4, 0.5, 3)}
      <div class="row"><button class="btn go" id="g-turn">Turn gear A</button><button class="btn" id="g-stop">Stop</button></div>
      <div class="math" id="g-math"></div>
      <div class="math">u = 2 * x      # gear B\ny = 3 * u      # gear C\n# dy/dx = (dy/du) * (du/dx) = 3 * 2 = 6</div>
      <p class="note">In a network, the loss depends on the output, which depends on a hidden neuron, which depends on a weight. Backpropagation multiplies the ratios along that chain.</p>`,
      `<svg class="vis" role="img" aria-label="Three gears in a chain"></svg>`);
    const svg = r.querySelector('svg');
    const get = bindSliders(l, ['g1', 'g2'], () => draw());
    function gear(cx, cy, rr, a, col, label, turns) {
      const teeth = Math.max(8, Math.round(rr / 6));
      let d = '';
      for (let i = 0; i < teeth * 2; i++) { const t = i / (teeth * 2) * Math.PI * 2; const R = i % 2 ? rr : rr + 8; d += (i ? 'L' : 'M') + (cx + R * Math.cos(t)).toFixed(1) + ' ' + (cy + R * Math.sin(t)).toFixed(1); }
      return `<g transform="rotate(${a} ${cx} ${cy})"><path d="${d}z" fill="${col}" stroke="var(--ink)" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="${rr * 0.25}" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${cx + rr * 0.8}" y2="${cy}" stroke="#fff" stroke-width="5"/></g><text x="${cx}" y="${cy + rr + 28}" text-anchor="middle" font-weight="800" fill="var(--ink)" font-size="14">${label}</text><text x="${cx}" y="${cy + rr + 46}" text-anchor="middle" font-weight="700" fill="var(--soft)" font-size="12">${turns}</text>`;
    }
    const draw = svgSized(svg, (w, h) => {
      const r1 = get('g1'), r2 = get('g2');
      const RA = Math.min(w / 6.5, h / 3.6), RB = RA / Math.sqrt(r1), RC = RB / Math.sqrt(r2);
      const cy = h * 0.42, ax = RA + 14, bx = ax + RA + RB + 8, cx = bx + RB + RC + 8;
      const turnsA = ang / 360;
      svg.innerHTML = gear(ax, cy, RA, ang, '#ffcf3f', 'gear A (x)', f2(turnsA) + ' turns') + gear(bx, cy, RB, -ang * r1, '#0f9488', 'gear B (u)', f2(turnsA * r1) + ' turns') + gear(cx, cy, RC, ang * r1 * r2, '#ff5d5d', 'gear C (y)', f2(turnsA * r1 * r2) + ' turns');
      l.querySelector('#g-math').textContent = `dC/dA = dC/dB × dB/dA\n      = ${r2} × ${r1} = ${f2(r1 * r2)}\nA has turned ${f2(turnsA)}, so C has turned ${f2(turnsA)} × ${f2(r1 * r2)} = ${f2(turnsA * r1 * r2)}`;
    });
    l.querySelector('#g-turn').onclick = () => { clearInterval(timer); timer = setInterval(() => { ang += 3; draw(); if (ang % 360 === 0) clearInterval(timer); }, 30); };
    l.querySelector('#g-stop').onclick = () => clearInterval(timer);
  }

  // ---------- backpropagation ----------
  function backprop(el) {
    const init = () => ({ w: [[0.8, -0.4], [0.3, 0.9]], b: [0.1, -0.2], v: [0.7, -0.5], c: 0.2 });
    let P = init(), G = null, hist = [], timer = null, phase = 'forward';
    const x = [1, 2], T = 1;
    const [l, r] = split(el, `<h3>Passing the blame backwards</h3>
      <p>Two inputs go into two hidden neurons (sigmoid gates), then into one output. The target answer is <b>${T}</b>. After the forward pass, the error starts at the output and travels backwards. Each weight gets its share of the blame, shown in red or green. That share is its <b>gradient</b>.</p>
      <div class="row"><button class="btn" id="b-fwd">1. Forward pass</button><button class="btn go" id="b-back">2. Pass the blame back</button><button class="btn" id="b-upd">3. Fix each weight a little</button></div>
      <div class="row"><button class="btn teal" id="b-train">Train 200 times</button><button class="btn" id="b-reset">Start again</button></div>
      <div class="math" id="b-math"></div>
      <p class="note">Red blame means "this weight pushed the answer too high, make it smaller". Green means "make it bigger". Fixing means new w = w − 0.5 × blame.</p>`,
      `<svg class="vis" role="img" aria-label="Small neural network with blame numbers"></svg>`);
    const svg = r.querySelector('svg');
    function forward() {
      const z = [0, 1].map(j => x[0] * P.w[0][j] + x[1] * P.w[1][j] + P.b[j]);
      const hh = z.map(sig);
      const y = hh[0] * P.v[0] + hh[1] * P.v[1] + P.c;
      return { z, h: hh, y, L: (y - T) ** 2 };
    }
    function backward(F) {
      const dy = 2 * (F.y - T);
      const dv = F.h.map(hh => dy * hh), dc = dy;
      const dh = P.v.map(v => dy * v);
      const dz = dh.map((d, j) => d * F.h[j] * (1 - F.h[j]));
      const dw = [[x[0] * dz[0], x[0] * dz[1]], [x[1] * dz[0], x[1] * dz[1]]];
      return { dy, dv, dc, dh, dz, dw, db: dz };
    }
    function update(g) {
      const lr = 0.5;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) P.w[i][j] -= lr * g.dw[i][j];
      P.b = P.b.map((bb, j) => bb - lr * g.db[j]); P.v = P.v.map((v, j) => v - lr * g.dv[j]); P.c -= lr * g.dc;
    }
    const draw = svgSized(svg, (w, h) => {
      const F = forward();
      const hp = h * 0.78;
      const X = [w * 0.1, w * 0.47, w * 0.85], Y = { in: [hp * 0.3, hp * 0.75], hid: [hp * 0.25, hp * 0.8], out: [hp * 0.52] };
      const col = g => g === null ? 'var(--line)' : (g > 0 ? '#d12f3a' : '#11895a');
      let s = '';
      const edge = (x1, y1, x2, y2, wt, g, lab, t) => {
        t = t || 0.42;
        const mx = x1 + (x2 - x1) * t, my = y1 + (y2 - y1) * t;
        return `<g style="cursor:help"><title>${lab} = ${f2(wt)}${g === null ? '' : ', blame (gradient) = ' + f2(g)}</title><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col(g)}" stroke-width="${g === null ? 3 : 2 + Math.min(10, Math.abs(g) * 18)}" opacity=".8"/><rect x="${mx - 34}" y="${my - 11}" width="68" height="${g === null ? 20 : 34}" rx="6" fill="var(--bg)" stroke="var(--line)"/><text x="${mx}" y="${my + 3}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ink)" font-family="JetBrains Mono,monospace">${lab}=${f2(wt)}</text>${g === null ? '' : `<text x="${mx}" y="${my + 18}" text-anchor="middle" font-size="11" font-weight="800" fill="${col(g)}" font-family="JetBrains Mono,monospace">blame ${f2(g)}</text>`}</g>`;
      };
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) s += edge(X[0], Y.in[i], X[1], Y.hid[j], P.w[i][j], G ? G.dw[i][j] : null, `w${i + 1}${j + 1}`, i === j ? 0.45 : (i === 0 ? 0.24 : 0.7));
      for (let j = 0; j < 2; j++) s += edge(X[1], Y.hid[j], X[2], Y.out[0], P.v[j], G ? G.dv[j] : null, `v${j + 1}`);
      const node = (cx, cy, top, bot, fill) => `<g style="cursor:help"><title>${bot}: ${top}</title><circle cx="${cx}" cy="${cy}" r="${Math.min(34, w * 0.07)}" fill="${fill}" stroke="var(--ink)" stroke-width="2"/><text x="${cx}" y="${cy + 5}" text-anchor="middle" font-weight="800" font-size="14" fill="#1b2340">${top}</text><text x="${cx}" y="${cy + Math.min(34, w * 0.07) + 16}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--soft)">${bot}</text></g>`;
      s += node(X[0], Y.in[0], x[0], 'x1', '#ffcf3f') + node(X[0], Y.in[1], x[1], 'x2', '#ffcf3f');
      s += node(X[1], Y.hid[0], f2(F.h[0]), 'h1 = σ(' + f2(F.z[0]) + ')', '#8fe3d9') + node(X[1], Y.hid[1], f2(F.h[1]), 'h2 = σ(' + f2(F.z[1]) + ')', '#8fe3d9');
      s += node(X[2], Y.out[0], f2(F.y), 'output (target ' + T + ')', '#ffb3b3');
      if (hist.length > 1) { const mx = Math.max(...hist); s += `<text x="10" y="${hp + 14}" font-size="12" font-weight="800" fill="var(--soft)">loss</text><path d="${hist.map((v, i) => (i ? 'L' : 'M') + (40 + i / (hist.length - 1) * (w - 60)).toFixed(1) + ' ' + (hp + 8 + (h - hp - 14) * (1 - v / mx)).toFixed(1)).join('')}" stroke="var(--blue)" stroke-width="3" fill="none"/>`; }
      svg.innerHTML = s;
      let m = `Forward: output = ${f2(F.h[0])}×${f2(P.v[0])} + ${f2(F.h[1])}×${f2(P.v[1])} + ${f2(P.c)} = ${f2(F.y)}\nLoss = (${f2(F.y)} − ${T})² = ${f2(F.L)}`;
      if (G) m += `\nBlame at output = 2×(${f2(F.y)} − ${T}) = ${f2(G.dy)}\nBlame for v1 = ${f2(G.dy)} × h1 ${f2(F.h[0])} = ${f2(G.dv[0])}\nBlame for w11 = ${f2(G.dy)} × v1 × σ'(z1) × x1 = ${f2(G.dw[0][0])}`;
      l.querySelector('#b-math').textContent = m;
      void phase;
    });
    l.querySelector('#b-fwd').onclick = () => { G = null; phase = 'forward'; draw(); };
    l.querySelector('#b-back').onclick = () => { G = backward(forward()); phase = 'back'; draw(); };
    l.querySelector('#b-upd').onclick = () => { if (!G) G = backward(forward()); update(G); hist.push(forward().L); G = null; draw(); };
    l.querySelector('#b-train').onclick = () => {
      clearInterval(timer); let n = 0;
      timer = setInterval(() => { for (let k = 0; k < 5; k++) { update(backward(forward())); hist.push(forward().L); } G = backward(forward()); draw(); if ((n += 5) >= 200) clearInterval(timer); }, 50);
    };
    l.querySelector('#b-reset').onclick = () => { clearInterval(timer); P = init(); G = null; hist = []; draw(); };
  }

  window.Lessons = { strings, numpy, argsortMission, matmul, activation, overfit, tokens, attention, gradient, tinyModel, neuron, loss: el => lossPage(el, false), slope: el => lossPage(el, true), gears, backprop };
})();
