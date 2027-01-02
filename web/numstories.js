/* Code Town: NumPy course stories. Each NumPy function gets a short animated story you can step
   through, replay, scrub and hear. Stories are built from scenes: cells, students (bars), labels and
   frames around arrays, which glide from one step to the next. Original pictures and words. */
(function () {
  'use strict';
  if (!window.Stories) return;
  const U = 48;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));

  // ---------- scenes ----------
  function Scene() {
    const items = {}, frames = [];
    const S = {
      put(id, o) { items[id] = Object.assign({ op: 1 }, items[id] || {}, o); return S; },
      del(...ids) { ids.flat().forEach(id => { if (typeof id === 'string' && id.endsWith('*')) Object.keys(items).filter(k => k.startsWith(id.slice(0, -1))).forEach(k => delete items[k]); else delete items[id]; }); return S; },
      set(ids, o) { ids.forEach(id => { if (items[id]) Object.assign(items[id], o); }); return S; },
      has: id => !!items[id],
      get: id => items[id],
      ids: pre => Object.keys(items).filter(k => k.startsWith(pre)),
      // students standing in a line: heights become bars
      line(pre, vals, x0, base, o) { o = o || {}; vals.forEach((v, i) => S.put(pre + i, Object.assign({ k: 'bar', x: x0 + i * 1.2, y: base, hu: o.scale ? o.scale(v) : (v - 120) / 14, v, sub: o.idx === false ? '' : String(i), tone: o.tone || '' }, o.each ? o.each(v, i) : {}))); return S; },
      // a row of cells
      row(pre, vals, x0, y, o) { o = o || {}; vals.forEach((v, i) => S.put(pre + i, Object.assign({ k: 'cell', x: x0 + i * (o.gap || 1.1), y, v: String(v), tone: o.tone || '', sub: o.idx ? String(i) : '' }, o.each ? o.each(v, i) : {}))); return S; },
      // a grid of cells, ids pre+r+'_'+c
      grid(pre, rows, x0, y0, o) { o = o || {}; rows.forEach((r, ri) => r.forEach((v, ci) => S.put(`${pre}${ri}_${ci}`, Object.assign({ k: 'cell', x: x0 + ci * 1.1, y: y0 + ri * 1.1, v: String(v), tone: o.tone || '' }, o.each ? o.each(v, ri, ci) : {})))); return S; },
      text(id, t, x, y, o) { return S.put(id, Object.assign({ k: 'text', t, x, y, cls: 'ntx', anchor: 'start' }, o || {})); },
      code(id, t, x, y, o) { return S.text(id, t, x, y, Object.assign({ cls: 'ncode' }, o || {})); },
      box(id, x, y, w, h, o) { return S.put(id, Object.assign({ k: 'box', x, y, w, h, label: '' }, o || {})); },
      arrow(id, x1, y1, x2, y2, o) { return S.put(id, Object.assign({ k: 'arrow', x: x1, y: y1, x2, y2, label: '' }, o || {})); },
      snap(say, voice, extra) { frames.push(Object.assign({ say, voice: voice || say, items: clone(items) }, extra || {})); return S; },
      frames,
    };
    return S;
  }

  function bounds(frames) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    frames.forEach(fr => Object.values(fr.items).forEach(it => {
      let a = it.x, b = it.y, c = it.x + (it.w || 1), d = it.y + (it.h || 1);
      if (it.k === 'bar') { b = it.y - it.hu - 0.7; c = it.x + 1; d = it.y + 0.8; }
      if (it.k === 'text') { const len = String(it.t).length * (it.cls === 'nbig' ? 0.34 : 0.27); a = it.anchor === 'middle' ? it.x - len / 2 : it.anchor === 'end' ? it.x - len : it.x; c = a + len; b = it.y - 0.5; d = it.y + 0.3; }
      if (it.k === 'poly') { a = Math.min(...it.pts.map(p => p[0])); c = Math.max(...it.pts.map(p => p[0])); b = Math.min(...it.pts.map(p => p[1])); d = Math.max(...it.pts.map(p => p[1])); }
      if (it.k === 'dot') { a = it.x - 0.3; c = it.x + 0.3; b = it.y - 0.3; d = it.y + 0.3; }
      if (it.k === 'arrow') { a = Math.min(it.x, it.x2); c = Math.max(it.x, it.x2); b = Math.min(it.y, it.y2) - 0.4; d = Math.max(it.y, it.y2) + 0.4; }
      if (it.k === 'cell') { if (it.tag) b -= 0.45; if (it.sub) d += 0.45; }
      x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d);
    }));
    return { x: (x0 - 0.4) * U, y: (y0 - 0.4) * U, w: (x1 - x0 + 0.8) * U, h: (y1 - y0 + 0.8) * U };
  }

  function drawItem(it, op) {
    if (op <= 0.01) return '';
    const X = it.x * U, Y = it.y * U, st = `style="opacity:${op.toFixed(3)}"`;
    if (it.k === 'cell') {
      const w = (it.w || 1) * U - 6, h = (it.h || 1) * U - 6, len = String(it.v).length, fs = len > 4 ? Math.min(17, (w - 8) / (len * 0.62)) : 0;
      return `<g class="ncell ${it.tone || ''}" ${st}><rect x="${(X + 3).toFixed(1)}" y="${(Y + 3).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="9"/><text x="${(X + 3 + w / 2).toFixed(1)}" y="${(Y + 3 + h / 2 + 6).toFixed(1)}" text-anchor="middle"${fs ? ` style="font-size:${fs.toFixed(1)}px"` : ''}>${esc(it.v)}</text>${it.tag ? `<text x="${(X + 3 + w / 2).toFixed(1)}" y="${(Y - 4).toFixed(1)}" text-anchor="middle" class="ntag">${esc(it.tag)}</text>` : ''}${it.sub ? `<text x="${(X + 3 + w / 2).toFixed(1)}" y="${(Y + h + 20).toFixed(1)}" text-anchor="middle" class="nsub">${esc(it.sub)}</text>` : ''}</g>`;
    }
    if (it.k === 'bar') {
      const w = U * 0.9, h = it.hu * U, x = X + (U - w) / 2;
      return `<g class="nbar ${it.tone || ''}" ${st}><rect x="${x.toFixed(1)}" y="${(Y - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="10"/><circle cx="${(X + U / 2).toFixed(1)}" cy="${(Y - h - 12).toFixed(1)}" r="10" class="nhead"/><text x="${(X + U / 2).toFixed(1)}" y="${(Y - h + 20).toFixed(1)}" text-anchor="middle" class="nbv">${esc(it.v)}</text>${it.sub ? `<text x="${(X + U / 2).toFixed(1)}" y="${(Y + 20).toFixed(1)}" text-anchor="middle" class="nsub">${esc(it.sub)}</text>` : ''}${it.tag ? `<g class="ntagb"><rect x="${(X + U / 2 - 14).toFixed(1)}" y="${(Y - h / 2 - 11).toFixed(1)}" width="28" height="22" rx="11"/><text x="${(X + U / 2).toFixed(1)}" y="${(Y - h / 2 + 5).toFixed(1)}" text-anchor="middle">${esc(it.tag)}</text></g>` : ''}</g>`;
    }
    if (it.k === 'text') return `<text x="${X.toFixed(1)}" y="${Y.toFixed(1)}" text-anchor="${it.anchor || 'start'}" class="${it.cls || 'ntx'}" ${st}>${esc(it.t)}</text>`;
    if (it.k === 'box') return `<g class="nbox ${it.tone || ''}" ${st}><rect x="${(X - 4).toFixed(1)}" y="${(Y - 4).toFixed(1)}" width="${(it.w * U + 8).toFixed(1)}" height="${(it.h * U + 8).toFixed(1)}" rx="12"/>${it.label ? `<text x="${(X - 10).toFixed(1)}" y="${(Y + it.h * U / 2 + 6).toFixed(1)}" text-anchor="end">${esc(it.label)}</text>` : ''}</g>`;
    if (it.k === 'dot') return `<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="${((it.r || 0.16) * U).toFixed(1)}" class="ndot ${it.tone || ''}" ${st}/>`;
    if (it.k === 'poly') return `<polyline points="${it.pts.map(([a, b]) => (a * U).toFixed(1) + ',' + (b * U).toFixed(1)).join(' ')}" class="npoly ${it.tone || ''}" ${st}/>`;
    if (it.k === 'arrow') { const x2 = it.x2 * U, y2 = it.y2 * U; return `<g class="narrow ${it.tone || ''}" ${st}><line x1="${X.toFixed(1)}" y1="${Y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" marker-end="url(#narr)"/>${it.label ? `<text x="${((X + x2) / 2 + (it.lx || 0) * U).toFixed(1)}" y="${((Y + y2) / 2 + (it.ly === undefined ? -0.25 : it.ly) * U).toFixed(1)}" text-anchor="middle">${esc(it.label)}</text>` : ''}</g>`; }
    return '';
  }
  const NUMK = ['x', 'y', 'w', 'h', 'hu', 'x2', 'y2', 'op'];
  function render(frames, f) {
    const n = frames.length, i0 = Math.max(0, Math.min(n - 1, Math.floor(f))), t = Math.max(0, Math.min(1, f - i0)), A = frames[i0].items, B = (frames[i0 + 1] || frames[i0]).items;
    const ids = [...new Set([...Object.keys(A), ...Object.keys(B)])];
    // texts and arrows drawn last so they sit on top
    const order = id => { const it = A[id] || B[id]; return it.k === 'box' ? 0 : it.k === 'bar' || it.k === 'cell' ? 1 : 2; };
    ids.sort((a, b) => order(a) - order(b));
    let s = '';
    ids.forEach(id => {
      const a = A[id], b = B[id];
      if (a && b) { const it = Object.assign({}, t < 0.5 ? a : b); NUMK.forEach(k => { if (typeof a[k] === 'number' && typeof b[k] === 'number') it[k] = a[k] + (b[k] - a[k]) * t; }); if (a.pts && b.pts && a.pts.length === b.pts.length) it.pts = a.pts.map((p, i) => [p[0] + (b.pts[i][0] - p[0]) * t, p[1] + (b.pts[i][1] - p[1]) * t]); const op = a.op + (b.op - a.op) * t; s += drawItem(it, op); }
      else if (a) s += drawItem(a, a.op * (1 - t));
      else s += drawItem(b, b.op * t);
    });
    return s;
  }
  // turn a scene into a story for the player
  function story(id, title, S, formula) {
    const frames = S.frames, bb = bounds(frames);
    const steps = frames.map((fr, k) => ({ say: fr.say, p: { f: k }, dur: fr.dur || 1500, turn: k === frames.length - 1 }));
    Stories.STORIES[id] = {
      title, start: { f: 0 }, steps, formula,
      sliders: [{ k: 'f', label: 'move through the steps', min: 0, max: frames.length - 1, step: 0.01 }],
      viewBox: bb,
      draw(p) { return `<defs><marker id="narr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="narrh"/></marker></defs>` + render(frames, p.f); },
    };
    Stories.VOICE[id] = frames.map(fr => fr.voice);
  }
  const NUMPY = {};

  // ================= Part 5: adding, removing and sorting =================
  const H = [152, 140, 165, 148, 158];
  const order = vals => vals.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  // np.sort and a.sort()
  (() => {
    const S = Scene(), srt = order(H);
    S.text('la', 'a', -0.9, 3.3, { cls: 'nbig' }).line('a', H, 0, 4);
    H.forEach((v, i) => S.put('c' + i, { k: 'bar', x: i * 1.2, y: 4, hu: (v - 120) / 14, v, sub: '', op: 0, tone: 'blue' }));
    S.snap('Five students stand in a line. Their heights, in cm, are the array a.', "Here are five students, standing in a line. Their heights, in centimetres, are kept in an array called a.");
    H.forEach((v, i) => S.put('c' + i, { y: 8.4, op: 1 }));
    S.text('lb', 'np.sort(a)', -0.2, 9.6, { cls: 'ncode', op: 1 });
    S.snap('np.sort(a) first makes a copy of the whole line.', "When you write n p dot sort of a, NumPy first makes a copy of the whole line. A brand new line, just below.");
    srt.forEach((orig, pos) => S.put('c' + orig, { x: pos * 1.2, sub: String(pos) }));
    S.snap('Then it arranges the copy from shortest to tallest. Line a has not moved at all.', "Then it arranges the copy, from the shortest student to the tallest. Look at the top line. Line a has not moved at all.");
    S.put('lb', { t: 'b = np.sort(a)   a new array' }).text('lu', 'a is unchanged', 6.3, 3.3, { cls: 'ngood' });
    S.snap('So b = np.sort(a) gives you a new, sorted array, and a stays as it was.', "So, b equals n p dot sort of a, gives you a new sorted array. And a stays exactly as it was.");
    S.del('c*', 'lb', 'lu');
    S.code('ls', 'a.sort()', 6.3, 3.3);
    S.snap('a.sort() is different.', "Now let's try a dot sort. This one is different.");
    srt.forEach((orig, pos) => S.put('a' + orig, { x: pos * 1.2, sub: String(pos), tone: 'teal' }));
    S.snap('There is no copy. The students in a itself move into order.', "There is no copy this time. The students in line a themselves move into order. a is now sorted.");
    S.put('ls', { t: 'a.sort()  gives back None' });
    S.snap('a.sort() changes a and gives back None, so b = a.sort() would make b None.', "One thing to remember. a dot sort changes a, and gives back nothing, which Python calls None. So if you write b equals a dot sort, b will be None. Use n p dot sort when you want to keep the original.");
    // sorting a grid
    S.del('a*', 'la', 'ls');
    S.grid('g', [[3, 1], [2, 5]], 0, 1).text('lg', 'grid', -0.3, 0.6, { cls: 'nbig', anchor: 'end' });
    S.snap('A grid can be sorted too. Here is grid = [[3, 1], [2, 5]].', "A grid can be sorted too. Here is a small grid. Three and one on top. Two and five below.");
    S.arrow('ax0', 2.5, 1, 2.5, 3.2, { label: 'axis=0', lx: 0.8, ly: 0 });
    S.put('g0_0', { y: 2.1, tone: 'hi' }).put('g1_0', { y: 1, tone: 'hi' }).put('g0_1', { tone: 'blue' }).put('g1_1', { tone: 'blue' });
    S.code('lgc', 'np.sort(grid, axis=0)', 0, 4.2);
    S.snap('With axis=0, each column is sorted on its own, top to bottom.', "With axis equals zero, NumPy sorts each column on its own, from top to bottom. The first column becomes two, three. The second column, one, five, is already in order.");
    S.del('ax0').arrow('ax1', 0, 3.2, 2.2, 3.2, { label: 'axis=-1, the default' });
    S.put('g0_0', { y: 1, tone: '' }).put('g1_0', { y: 2.1, tone: '' }).put('g0_1', { tone: '' }).put('g1_1', { tone: '' });
    S.put('g0_0', { x: 1.1, tone: 'hi' }).put('g0_1', { x: 0, tone: 'hi' });
    S.put('lgc', { t: 'np.sort(grid)' });
    S.snap('With the default axis=-1, each row is sorted on its own, left to right.', "Without an axis, NumPy uses the last axis. So each row is sorted on its own, left to right. Three, one becomes one, three.");
    S.snap('Your turn. Drag the slider to move through the steps again, then try it in the Try it box below.', "Now it's your turn. Drag the slider to move through the steps again at your own pace. Then try it yourself in the Try it box below.");
    story('np-sort', 'Sorting a line of students: np.sort and a.sort()', S, '<code>np.sort(a)</code> gives a <b>new</b> sorted array. <code>a.sort()</code> sorts <b>a itself</b> and gives back None.<br><small>For a grid: <code>axis=0</code> sorts each column, the default <code>axis=-1</code> sorts each row.</small>');
  })();

  // np.argsort
  (() => {
    const S = Scene(), srt = order(H);
    S.text('la', 'a', -0.9, 3.3, { cls: 'nbig' }).line('a', H, 0, 4, { each: (v, i) => ({ tag: String(i) }) });
    S.snap('Each student wears a tag with their spot in line a: 0 to 4.', "Each student wears a little tag, with their spot in line a. Zero, one, two, three, four.");
    srt.forEach((orig, pos) => S.put('a' + orig, { x: pos * 1.2, sub: '' }));
    S.snap('Imagine them lining up by height. Each keeps their tag.', "Now imagine them lining up by height, shortest first. Each student keeps their tag.");
    srt.forEach((orig, pos) => S.put('r' + pos, { k: 'cell', x: pos * 1.2, y: 5.3, v: String(orig), tone: 'hi' }));
    S.code('lr', 'np.argsort(a)', -0.2, 7);
    S.snap('Read the tags from left to right: 1, 3, 0, 4, 2. That list is np.argsort(a).', "Now read the tags from left to right. One, three, zero, four, two. That list is n p dot arg sort of a. It tells you which student would stand first, second, and so on.");
    H.forEach((v, i) => S.put('a' + i, { x: i * 1.2, sub: String(i) }));
    S.snap('But argsort moves nobody. Line a is still in its old order.', "But here's the thing. Arg sort does not move anybody. Line a is still in its old order. You only get the list of tags.");
    srt.forEach((orig, pos) => S.put('s' + pos, { k: 'cell', x: pos * 1.2, y: 8.2, v: String(H[orig]), tone: 'good' }));
    S.code('ls', 'a[np.argsort(a)]', -0.2, 9.9);
    S.snap('Use the tags to pick students in that order: a[np.argsort(a)] gives the sorted heights.', "Now use those tags to pick students in that order. a, with the arg sort list inside the brackets, gives the heights sorted. One forty, one forty eight, one fifty two, and so on.");
    S.snap('Your turn. Drag the slider, then try it below.', "Your turn. Drag the slider to replay any part, then try it yourself below.");
    story('np-argsort', 'Who would stand where? np.argsort', S, '<code>np.argsort(a)</code> gives the <b>positions</b> that would sort a, and moves nothing.<br><small><code>a[np.argsort(a)]</code> is the same as <code>np.sort(a)</code>.</small>');
  })();

  // np.lexsort
  (() => {
    const S = Scene();
    const D = [['Asha', 10, 78], ['Ben', 9, 85], ['Chen', 10, 92], ['Dia', 9, 70], ['Eli', 10, 65]];
    const rowAt = (i, r, tone) => { const y = 1 + r * 1.1; S.put('i' + i, { k: 'cell', x: 0, y, v: String(i), tone: 'ghost' }).put('n' + i, { k: 'cell', x: 1.2, y, w: 2, v: D[i][0], tone }).put('c' + i, { k: 'cell', x: 3.3, y, v: String(D[i][1]), tone }).put('m' + i, { k: 'cell', x: 4.4, y, v: String(D[i][2]), tone }); };
    S.text('h0', 'spot', 0.5, 0.75, { cls: 'nsmall', anchor: 'middle' }).text('h1', 'name', 2.2, 0.75, { cls: 'nsmall', anchor: 'middle' }).text('h2', 'class', 3.8, 0.75, { cls: 'nsmall', anchor: 'middle' }).text('h3', 'marks', 4.9, 0.75, { cls: 'nsmall', anchor: 'middle' });
    D.forEach((_, i) => rowAt(i, i, ''));
    S.snap('Five students with their class and marks. We want them by class, and inside each class by marks.', "Here are five students, with their spot in the list, their class, and their marks. We want them in order of class. And inside each class, in order of marks.");
    const byClass = [1, 3, 0, 2, 4];
    byClass.forEach((i, r) => rowAt(i, r, D[i][1] === 9 ? 'blue' : 'teal'));
    S.snap('First split them by class. Class 9 comes first, then class 10.', "First, split them by class. Everyone in class nine comes first. Then everyone in class ten.");
    const fin = [3, 1, 4, 0, 2];
    fin.forEach((i, r) => rowAt(i, r, D[i][1] === 9 ? 'blue' : 'teal'));
    S.snap('Then, inside each class, sort by marks.', "Then, inside each class, sort by marks. In class nine, seventy comes before eighty five. In class ten, sixty five, seventy eight, ninety two.");
    fin.forEach((i, r) => S.put('i' + i, { tone: 'hi' }));
    S.code('lc', 'np.lexsort((marks, cls))  →  [3 1 4 0 2]', 0, 7.1);
    S.snap('Read the spots from top to bottom: 3, 1, 4, 0, 2. That is what lexsort gives back.', "Now read the spot numbers, from top to bottom. Three, one, four, zero, two. That list is what lex sort gives back.");
    S.text('lk', 'the main key (class) is written LAST', 0, 8.1, { cls: 'nbad' });
    S.snap('Notice: the main key, class, is written last. The tie-breaker, marks, comes first.', "Notice something that feels backwards. The main key, class, is written last. The tie breaker, marks, is written first. Lex sort sorts by the last key first.");
    S.snap('Your turn. Drag the slider, then try it below.', "Your turn. Drag the slider to see it again, then try it below with your own names.");
    story('np-lexsort', 'Sort by class, then by marks: np.lexsort', S, '<code>np.lexsort((tie_breaker, main_key))</code> gives the positions that sort by the <b>last</b> key first, and use the earlier keys to break ties.');
  })();

  // np.searchsorted
  (() => {
    const S = Scene(), A = [140, 148, 152, 158, 165];
    S.text('la', 'a (sorted)', -0.2, 0.2, { cls: 'nsmall' }).line('a', A, 0, 4);
    S.put('n', { k: 'bar', x: 7.2, y: 4, hu: (150 - 120) / 14, v: 150, tone: 'hi', sub: 'new' });
    S.snap('Line a is already sorted. A new student, 150 cm tall, arrives.', "Line a is already sorted, from shortest to tallest. Now a new student arrives. They are one hundred and fifty centimetres tall.");
    S.put('a0', { tone: 'good' }).put('a1', { tone: 'good' }).text('cnt', '2 students are shorter', 0, 5.6, { cls: 'ngood' });
    S.snap('Where should they stand? Count how many students are shorter: 2.', "Where should they stand, to keep the line in order? Just count how many students are shorter than them. One, two. Two students.");
    [2, 3, 4].forEach(i => S.put('a' + i, { x: (i + 1) * 1.2 }));
    S.put('n', { x: 2 * 1.2, sub: 'spot 2' });
    S.code('lc', 'np.searchsorted(a, 150)  →  2', 0, 6.7);
    S.snap('So the new student belongs at spot 2. searchsorted gives back that spot number.', "So the new student belongs at spot two. That number, two, is what search sorted gives back. It only tells you the spot. It does not change a.");
    A.forEach((_, i) => S.put('a' + i, { x: i * 1.2, tone: '' }));
    S.del('n', 'cnt', 'lc');
    const NV = [170, 145, 160];
    NV.forEach((v, j) => S.put('v' + j, { k: 'bar', x: 7.2 + j * 1.2, y: 4, hu: (v - 120) / 14, v, tone: 'hi', sub: '' }));
    S.code('lc', 'np.searchsorted(a, [170, 145, 160])', 0, 6.7);
    S.snap('Several new students at once. Their list does not have to be sorted, but line a must be.', "Now several new students arrive at once. One seventy, one forty five, and one sixty. Their list does not need to be sorted. But line a must be sorted.");
    const ans = NV.map(v => A.filter(x => x < v).length);
    NV.forEach((v, j) => {
      A.forEach((x, i) => S.put('a' + i, { tone: x < v ? 'good' : '' }));
      S.put('v' + j, { tone: 'blue' });
      S.put('r' + j, { k: 'cell', x: 7.2 + j * 1.2, y: 4.75, v: String(ans[j]), tone: 'good' });
      S.snap(`${v} cm: ${ans[j]} students are shorter, so spot ${ans[j]}.`, `Take them one at a time. ${v} centimetres. ${ans[j] === 1 ? 'One student is' : ans[j] + ' students are'} shorter. So spot ${ans[j]}.`);
      S.put('v' + j, { tone: 'hi' });
    });
    A.forEach((_, i) => S.put('a' + i, { tone: '' }));
    S.put('lc', { t: 'np.searchsorted(a, [170, 145, 160])  →  [5 1 4]' });
    S.snap('The answers come back in the same order as the new students: [5, 1, 4].', "The answers come back in the same order as the new students. Five, one, four.");
    S.del('v*', 'r*', 'lc');
    S.put('n', { k: 'bar', x: 7.2, y: 4, hu: (152 - 120) / 14, v: 152, tone: 'hi', sub: 'new' });
    S.put('a2', { tone: 'blue' });
    S.snap('What if the new student is 152 cm, exactly as tall as someone already there?', "What if the new student is one hundred and fifty two, exactly as tall as someone already in the line?");
    [2, 3, 4].forEach(i => S.put('a' + i, { x: (i + 1) * 1.2 }));
    S.put('n', { x: 2.4, sub: 'left: 2' }).code('lc', "side='left' (default)  →  2", 0, 6.7);
    S.snap("side='left', the default, puts them before the equal student: spot 2.", "With side equals left, which is the default, they stand just before the equal student. Spot two.");
    S.put('a2', { x: 2.4 }).put('a3', { x: 4.8 }).put('a4', { x: 6 }).put('n', { x: 3.6, sub: 'right: 3' }).put('lc', { t: "side='right'  →  3" });
    S.snap("side='right' puts them after the equal student: spot 3.", "With side equals right, they stand just after the equal student. Spot three.");
    S.snap('Your turn. Drag the slider, then try it below.', "Your turn. Drag the slider to go through it again, then try it yourself below.");
    story('np-searchsorted', 'Where does the new student stand? np.searchsorted', S, '<code>np.searchsorted(a, v)</code> = how many values in sorted <code>a</code> are smaller than <code>v</code>: the spot where v would go.<br><small><code>side="right"</code> counts equal values as smaller too.</small>');
  })();

  // np.partition
  (() => {
    const S = Scene(), A = [165, 140, 158, 148, 152, 170, 145];
    S.text('la', 'a', -0.9, 3.3, { cls: 'nbig' }).line('a', A, 0, 4);
    S.snap('A teacher calls out to a line of seven students.', "A teacher calls out to a line of seven students.");
    S.put('a3', { tone: 'hi' }).text('lt', '"The 3rd shortest: stand at spot 2!"', 0, -0.3, { cls: 'ntx' });
    S.snap('"The 3rd shortest student, stand at spot 2. Shorter ones anywhere to the left, taller ones anywhere to the right."', "The teacher says: the third shortest student, please stand at spot two. Everyone shorter, go anywhere to the left. Everyone taller, anywhere to the right. The third shortest is one forty eight.");
    const R1 = [145, 140, 148, 165, 152, 170, 158];
    const place = R => R.forEach((v, pos) => { const i = A.indexOf(v); S.put('a' + i, { x: pos * 1.2, sub: String(pos), tone: v < 148 ? 'good' : v > 148 ? 'blue' : 'hi' }); });
    place(R1);
    S.code('lc', 'np.partition(a, 2)', 0, 5.6);
    S.snap('148 goes to spot 2. The shorter two are on its left and the taller four on its right, in no special order.', "One forty eight goes to spot two. The two shorter students are on its left. The four taller ones are on its right. Inside each side, there is no special order.");
    const R2 = [140, 145, 148, 158, 170, 152, 165];
    place(R2);
    S.snap('This order is just as correct. Only spot 2 is promised. Each side can be in any order.', "Look, this order is just as correct. Only spot two is promised. Each side can be in any order. So NumPy may show you either one.");
    S.text('lf', 'faster than a full sort when you only need the smallest few', 0, 6.6, { cls: 'nsmall' });
    S.snap('That is why partition is faster than sorting everything when you only need the smallest few.', "And that's why partition is quicker than sorting the whole line, when all you need are the smallest few.");
    S.snap('Your turn. Drag the slider, then try it below.', "Your turn. Drag the slider to watch it again, then try it below.");
    story('np-partition', 'Only one spot is promised: np.partition', S, '<code>np.partition(a, k)</code>: the value that would be at spot <code>k</code> in a full sort goes to spot k. Smaller values go left and larger go right, <b>in any order</b>.');
  })();

  // np.concatenate
  (() => {
    const S = Scene();
    S.row('a', [1, 2, 3], 0, 1, { tone: 'teal' }).row('b', [4, 5], 4.6, 1, { tone: 'blue' }).text('la', 'a', 1.6, 0.55, { cls: 'nsmall', anchor: 'middle' }).text('lb', 'b', 5.15, 0.55, { cls: 'nsmall', anchor: 'middle' });
    S.snap('Two 1D arrays: a = [1, 2, 3] and b = [4, 5].', "Here are two one dimensional arrays. a is one, two, three. b is four, five.");
    S.put('b0', { x: 3.3 }).put('b1', { x: 4.4 }).del('lb').put('la', { t: 'np.concatenate((a, b))', x: 0, anchor: 'start', cls: 'ncode' });
    S.snap('np.concatenate((a, b)) joins them end to end into one new array.', "n p dot concatenate, with a and b inside, joins them end to end. One new array: one, two, three, four, five. Note the double brackets: the arrays go in as one group.");
    S.del('a*', 'b*', 'la');
    S.grid('x', [[1, 2], [3, 4]], 0, 1, { tone: 'teal' }).grid('y', [[5, 6]], 4, 1, { tone: 'blue' });
    S.text('lx', 'x: 2 rows, 2 columns', 0, 0.55, { cls: 'nsmall' }).text('ly', 'y: 1 row, 2 columns', 4, 0.55, { cls: 'nsmall' });
    S.snap('Now two grids: x has 2 rows and 2 columns, y has 1 row and 2 columns.', "Now two grids. x has two rows and two columns. y has one row and two columns.");
    S.put('y0_0', { x: 0, y: 3.2 }).put('y0_1', { x: 1.1, y: 3.2 }).del('ly').code('lc', 'np.concatenate((x, y), axis=0)', 0, 4.9).arrow('ar', 2.6, 1, 2.6, 4.2, { label: 'axis=0: more rows', lx: 1.6, ly: 0 });
    S.snap('axis=0 stacks them top to bottom, adding rows. The columns must match: 2 and 2.', "With axis equals zero, NumPy stacks them top to bottom, adding rows. For this to work, the number of columns must match. Two and two. They do.");
    S.del('y*', 'lc', 'ar');
    S.grid('z', [[7], [8]], 4, 1, { tone: 'blue' }).put('ly', { k: 'text', t: 'z: 2 rows, 1 column', x: 4, y: 0.55, cls: 'nsmall', anchor: 'start', op: 1 });
    S.snap('A new grid z has 2 rows and 1 column.', "Here's another grid, z. It has two rows and one column.");
    S.put('z0_0', { x: 2.2 }).put('z1_0', { x: 2.2 }).del('ly').code('lc', 'np.concatenate((x, z), axis=1)', 0, 3.7).arrow('ar', 0, 3.25, 3.3, 3.25, { label: 'axis=1: more columns', ly: 0.55 });
    S.snap('axis=1 puts them side by side, adding columns. Now the rows must match: 2 and 2.', "With axis equals one, they go side by side, adding columns. Now it's the rows that must match. Two and two again.");
    S.del('z*', 'lc', 'ar');
    S.grid('w', [[5, 6, 7]], 4, 1, { tone: 'bad' }).put('ly', { k: 'text', t: 'w: 1 row, 3 columns', x: 4, y: 0.55, cls: 'nsmall', anchor: 'start', op: 1 });
    S.snap('What about w, with 1 row and 3 columns, joined with axis=0?', "And what if we try w, one row with three columns, joined to x with axis equals zero?");
    S.put('w0_0', { x: 0, y: 3.2 }).put('w0_1', { x: 1.1, y: 3.2 }).put('w0_2', { x: 2.2, y: 3.2 }).del('ly').text('le', 'ValueError: 2 columns and 3 columns do not match', 0, 4.9, { cls: 'nbad' });
    S.snap('Error. Joining along axis 0 needs the same number of columns, and 2 is not 3.', "It doesn't fit. Joining along axis zero needs the same number of columns, and two is not three. So NumPy gives a value error.");
    S.put('le', { t: 'only the direction you join along may differ', cls: 'ntx' });
    S.snap('The rule: only the direction you join along may be a different size. Every other direction must match.', "So here's the rule to remember. Only the direction you are joining along may be a different size. Every other direction must match.");
    S.snap('Your turn. Drag the slider, then try it below.', "Your turn. Drag the slider to watch any part again, then try it below.");
    story('np-concatenate', 'Joining arrays: np.concatenate', S, '<code>np.concatenate((a, b), axis=k)</code> joins arrays along axis k. Only the size along axis k may differ; every other size must match.');
  })();

  // removing values
  (() => {
    const S = Scene();
    S.row('a', [1, 2, 3, 4], 0, 1, { idx: true, tone: 'teal' }).text('la', 'a', -0.5, 1.65, { cls: 'nbig', anchor: 'end' });
    S.snap('a = [1, 2, 3, 4]. NumPy arrays have no remove method, but there are two easy ways.', "Here is a, with one, two, three, four. NumPy arrays can't shrink in place, but there are two easy ways to leave values out.");
    S.put('a1', { tone: 'bad' }).code('lc', 'np.delete(a, 1)', 0, 4.6);
    S.snap('np.delete(a, 1) leaves out whatever is at spot 1.', "The first way. n p dot delete, a, one. It leaves out whatever is at spot one. That's the two.");
    S.put('a1', { y: 0, op: 0 }).put('a2', { x: 1.1 }).put('a3', { x: 2.2 }).put('lc', { t: 'np.delete(a, 1)  →  [1 3 4]' });
    S.snap('You get a new array without it: [1, 3, 4]. a itself is unchanged.', "You get a new array, one, three, four. And a itself is unchanged.");
    S.put('a1', { y: 1, op: 1, tone: 'teal' }).put('a2', { x: 2.2 }).put('a3', { x: 3.3 });
    S.put('lc', { t: 'a != 3  →  [True True False True]' });
    ['T', 'T', 'F', 'T'].forEach((t, i) => S.put('m' + i, { k: 'cell', x: i * 1.1, y: 2.75, v: t === 'T' ? 'True' : 'False', tone: t === 'T' ? 'good' : 'bad', w: 1 }));
    S.snap('The second way: ask a question of every value. a != 3 gives True where the value is not 3.', "The second way is to ask a question of every value. a is not equal to three. That gives true, true, false, true.");
    S.put('a2', { tone: 'bad', y: 0, op: 0 }).put('m2', { op: 0.4 }).put('lc', { t: 'a[a != 3]  →  [1 2 4]' });
    S.put('a3', { x: 2.2 });
    S.snap('a[a != 3] keeps only the values where the answer was True: [1, 2, 4].', "Now put that question inside the brackets. a, of a not equal to three, keeps only the values where the answer was true. One, two, four.");
    S.snap('Your turn. Drag the slider, then try it below.', "Your turn. Drag the slider, then try it below.");
    story('np-delete', 'Leaving values out: np.delete and a mask', S, '<code>np.delete(a, i)</code> leaves out spot i. <code>a[a != v]</code> keeps only the values that pass the test. Both give a <b>new</b> array.');
  })();

  NUMPY.sort = [['np-sort', 'np.sort and a.sort()'], ['np-argsort', 'np.argsort'], ['np-lexsort', 'np.lexsort'], ['np-searchsorted', 'np.searchsorted'], ['np-partition', 'np.partition'], ['np-concatenate', 'np.concatenate'], ['np-delete', 'Removing values']];

  // ================= Part 6: shape and size =================
  // an egg tray of cells; 3D drawn as trays one behind the other
  function tray(S, pre, shape, x0, y0, o) {
    o = o || {};
    const [a, b, c] = shape.length === 3 ? shape : shape.length === 2 ? [1, ...shape] : [1, 1, shape[0]];
    for (let k = 0; k < a; k++) for (let r = 0; r < b; r++) for (let q = 0; q < c; q++) S.put(`${pre}${k}_${r}_${q}`, { k: 'cell', x: x0 + q * 1.1 + k * 0.55, y: y0 + r * 1.1 + k * (b * 1.1 + 0.5), v: o.v ? o.v(k, r, q) : '0', tone: o.tone ? o.tone(k, r, q) : ['teal', 'blue', 'hi'][k % 3] });
  }
  // Part 6, rebuilt Jan 2 after "hard to picture": a school built one direction at a time.
  // one student -> students side by side on a bench -> benches in a classroom -> classrooms side by side
  const P6 = (() => {
    const RX = 6.2, X = (k, q) => k * RX + q * 1.1, Y = r => 2 + r * 1.1;
    const seats = (S, nk, nb, ns, o) => { o = o || {}; for (let k = 0; k < nk; k++) for (let r = 0; r < nb; r++) for (let q = 0; q < ns; q++) S.put(`s${k}_${r}_${q}`, { k: 'cell', x: X(k, q), y: Y(r), v: o.v ? o.v(k, r, q) : '', tone: o.tone ? o.tone(k, r, q) : 'teal' }); return S; };
    const seatCount = (S, n, op) => { for (let q = 0; q < 4; q++) S.text('cs' + q, String(q + 1), X(0, q) + 0.5, Y(0) - 0.2, { cls: 'nsmall', anchor: 'middle', op: q < n ? (op === undefined ? 1 : op) : 0 }); return S; };
    const benchCount = (S, n) => { for (let r = 0; r < 3; r++) S.text('cb' + r, String(r + 1), -0.2, Y(r) + 0.62, { cls: 'nsmall', anchor: 'end', op: r < n ? 1 : 0 }); return S; };
    const seatArrow = (S, nb, label, tone) => S.arrow('as', 0, Y(nb) + 0.25, 4.4, Y(nb) + 0.25, { label, ly: 0.55, tone: tone || '' });
    const benchArrow = (S, nb, label, tone) => S.arrow('ab', -0.9, Y(0), -0.9, Y(nb) - 0.1, { label, lx: -1.25, ly: 0, tone: tone || '' });
    const roomArrow = (S, label, tone) => S.arrow('ar', 0, 0.55, X(1, 3) + 1, 0.55, { label, tone: tone || '' });
    const rooms = (S, nk) => { for (let k = 0; k < 2; k++) { S.box('rb' + k, X(k, 0), Y(0), 4.4, 3.3, { op: k < nk ? 1 : 0 }); S.text('rl' + k, 'classroom ' + (k + 1), X(k, 0) + 2.2, Y(0) - 0.75, { cls: 'nsmall', anchor: 'middle', op: k < nk ? 1 : 0 }); } return S; };
    const read = (S, a, b) => { S.text('padl', '', -3.9, 7.2, { op: 0 }); S.code('r1', a, 0, 7.2); S.code('r2', b || '', 0, 7.9); return S; };
    return { X, Y, seats, seatCount, benchCount, seatArrow, benchArrow, roomArrow, rooms, read };
  })();
  const p6turn = S => S.snap('Your turn. Drag the slider to build it again, then try it below.', "Your turn. Drag the slider to build it again, slowly, then try it yourself below.");
  // the same build for ndim and shape; `mode` picks what the readout says
  function p6build(S, mode) {
    const P = P6, sh = mode === 'shape';
    P.seats(S, 1, 1, 1); P.read(S, sh ? 'shape  →  ()' : 'ndim  →  0', sh ? 'no direction to count along' : 'no directions yet');
    S.snap('Start with one student on one seat. That is a single value.', "Let's start small. One student, on one seat. That's a single value. There's no direction to walk along yet.");
    P.seats(S, 1, 1, 4); P.seatCount(S, 4); P.seatArrow(S, 1, 'along the bench');
    P.read(S, sh ? 'shape  →  (4,)' : 'ndim  →  1', sh ? 'count along the bench: 4' : '1 direction: along the bench');
    S.snap(sh ? 'Seat students side by side on a bench. Count along the bench: 4. So the shape is (4,).' : 'Now students sit side by side on a bench. You can walk in one direction, along the bench. ndim is 1.',
      sh ? "Now sit four students side by side, on one bench. Count along the bench. One, two, three, four. So the shape is four. Written as four, comma, inside brackets." : "Now students sit side by side on a bench. You can walk in one direction, along the bench. So n dim is one.");
    P.seats(S, 1, 2, 4); P.benchCount(S, 2); P.seatArrow(S, 2, 'along the bench'); P.benchArrow(S, 2, 'bench to bench');
    P.read(S, sh ? 'shape  →  (2, 4)' : 'ndim  →  2', sh ? 'new direction goes first: 2 benches, 4 seats' : '2 directions: bench to bench, along the bench');
    S.snap(sh ? 'Add a second bench behind it. A new direction: bench to bench. It goes at the front: (2, 4).' : 'Put a second bench behind it. Now there is a second direction: from one bench to the next. ndim is 2.',
      sh ? "Put a second bench behind the first. Now there's a new direction, from bench to bench. Count it. Two. The new direction goes at the front of the shape. Two, four." : "Put a second bench behind the first. Now there's a second direction, from one bench to the next. So n dim is two.");
    P.seats(S, 1, 3, 4); P.benchCount(S, 3); P.seatArrow(S, 3, 'along the bench'); P.benchArrow(S, 3, 'bench to bench'); P.rooms(S, 1);
    P.read(S, sh ? 'shape  →  (3, 4)' : 'ndim  →  2', sh ? '3 benches, 4 seats on each' : 'still 2 directions, just a longer one');
    S.snap(sh ? 'A third bench makes one classroom: 3 benches of 4 seats. shape is (3, 4).' : 'A third bench makes a classroom. It is bigger, but still only 2 directions: ndim stays 2.',
      sh ? "Add a third bench. That's one classroom. Three benches, with four seats on each. So the shape is three, four." : "Add a third bench, and it's a whole classroom. It's bigger, but you can still only walk in two directions. So n dim stays two. More benches don't add directions.");
    P.seats(S, 2, 3, 4, { tone: k => ['teal', 'blue'][k] }); P.rooms(S, 2); P.roomArrow(S, 'classroom to classroom');
    P.read(S, sh ? 'shape  →  (2, 3, 4)' : 'ndim  →  3', sh ? '2 classrooms, 3 benches, 4 seats' : '3 directions: rooms, benches, seats');
    S.snap(sh ? 'A second classroom next door adds a new direction at the front: (2, 3, 4).' : 'Add a second classroom next door. Now there are 3 directions: room to room, bench to bench, along the bench. ndim is 3.',
      sh ? "Now build a second classroom, next door. A new direction again, classroom to classroom. Count it. Two. It goes at the front. So the shape is two, three, four." : "Now build a second classroom next door. That's a third direction. Classroom to classroom, bench to bench, and along the bench. So n dim is three.");
    if (sh) {
      P.roomArrow(S, 'axis 0: 2 classrooms', 'hi'); P.benchArrow(S, 3, 'axis 1: 3', 'hi'); P.seatArrow(S, 3, 'axis 2: 4 seats', 'hi');
      P.read(S, 'school.shape  →  (2, 3, 4)', 'read it off the picture, biggest direction first');
      S.snap('Read the shape straight off the picture: classrooms, then benches, then seats. Each number is a count along one direction.', "So read the shape straight off the picture. How many classrooms? Two. How many benches in each? Three. How many seats on each bench? Four. Two, three, four. Each number is just a count, along one direction.");
    } else {
      P.read(S, 'ndim  →  3', 'ndim = how many numbers in the shape (2, 3, 4)');
      S.snap('ndim is just how many numbers are in the shape: (2, 3, 4) has three.', "So n dim is simply how many numbers the shape has. Two, three, four. That's three numbers. N dim is three.");
    }
  }
  (() => { const S = Scene(); p6build(S, 'ndim'); p6turn(S); story('np-ndim', 'How many directions? a.ndim', S, '<code>a.ndim</code> is how many directions (axes) the array spreads in: 0 for one value, 1 for a bench, 2 for a classroom, 3 for classrooms side by side. It equals <code>len(a.shape)</code>.'); })();
  (() => { const S = Scene(); p6build(S, 'shape'); p6turn(S); story('np-shape', 'Count along each direction: a.shape', S, '<code>a.shape</code> is a tuple with one count per direction, the newest (outermost) direction first: 2 classrooms, 3 benches, 4 seats gives <code>(2, 3, 4)</code>.'); })();
  (() => {
    const S = Scene(), P = P6;
    P.seats(S, 2, 3, 4, { tone: () => '' }); P.rooms(S, 2); P.read(S, 'school.size', 'how many students in the whole school?');
    S.snap('Here is the whole school: 2 classrooms, 3 benches each, 4 seats on each bench. size asks: how many students in all?', "Here's the whole school. Two classrooms, three benches in each, four seats on each bench. Size asks one question. How many students are there, in all?");
    let n = 0; const num = (k, r, q) => { n++; S.put(`s${k}_${r}_${q}`, { v: String(n), tone: k ? 'blue' : 'teal' }); };
    for (let q = 0; q < 4; q++) num(0, 0, q); P.read(S, 'first bench: 4 students');
    S.snap('Count the first bench: 4.', "Count the first bench. One, two, three, four.");
    for (let r = 1; r < 3; r++) for (let q = 0; q < 4; q++) num(0, r, q); P.read(S, 'first classroom: 3 benches × 4 = 12');
    S.snap('Keep counting through the classroom: 12. That is 3 benches of 4.', "Keep counting, through the whole classroom. Twelve. That's three benches, of four.");
    for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) num(1, r, q); P.read(S, 'school.size  →  24');
    S.snap('Now the second classroom: 24 students in all. That is size.', "Now count the second classroom too. Twenty four students, in all. That's the size.");
    P.read(S, 'size = 2 × 3 × 4 = 24', 'multiply the numbers in the shape');
    S.snap('You never need to count: multiply the shape numbers. 2 × 3 × 4 = 24.', "You never actually need to count. Just multiply the numbers in the shape. Two times three, times four. Twenty four.");
    p6turn(S); story('np-size', 'Count every student: a.size', S, '<code>a.size</code> counts every value in the array. It equals the numbers in <code>a.shape</code> multiplied: <code>2 × 3 × 4 = 24</code>.');
  })();
  (() => {
    const S = Scene(), P = P6;
    const shp = (vals, hi) => { [0, 1, 2].forEach(i => S.put('sh' + i, { k: 'cell', x: 2.2 + i * 1.1, y: 5.6, v: vals[i] === undefined ? '' : String(vals[i]), tone: i === hi ? 'hi' : 'ghost', op: vals[i] === undefined ? 0 : 1 })); S.text('shl', 'shape:', 2, 6.25, { cls: 'nsmall', anchor: 'end' }); };
    P.seats(S, 2, 3, 4, { tone: k => ['teal', 'blue'][k] }); P.rooms(S, 2); shp([2, 3, 4]); P.read(S, 'len(school)');
    S.snap('len() is plain Python. It only looks at the first number of the shape.', "Len is plain Python. On an array, it only looks at the first number in the shape.");
    shp([2, 3, 4], 0); P.roomArrow(S, '2 classrooms', 'hi'); P.read(S, 'len(school)  →  2', 'not 24: only the first direction');
    S.snap('For the school, that is 2 classrooms, not 24 students.', "For the whole school, that's two. Two classrooms. Not twenty four students. If you want every student, use size.");
    S.del('s1_*', 'ar'); P.rooms(S, 1); shp([3, 4], 0); P.benchArrow(S, 3, '3 benches', 'hi'); P.read(S, 'len(classroom)  →  3', 'the first number is now benches');
    S.snap('For one classroom, the shape is (3, 4), so len gives 3 benches.', "For just one classroom, the shape is three, four. So len gives three. Three benches.");
    S.del('s0_1_*', 's0_2_*', 'ab', 'rb0', 'rl0'); shp([4], 0); P.seatArrow(S, 1, '4 seats', 'hi'); P.read(S, 'len(bench)  →  4', 'len(a) is always a.shape[0]');
    S.snap('For one bench, the shape is (4,), so len gives 4. len is always shape[0].', "And for one bench, the shape is just four. So len gives four. Len is always the first number of the shape. Shape of zero.");
    p6turn(S); story('np-len', 'Only the first number: len(a)', S, '<code>len(a)</code> is <code>a.shape[0]</code>: the count along the first direction only. Use <code>a.size</code> to count everything.');
  })();
  NUMPY.shape = [['np-ndim', 'a.ndim'], ['np-shape', 'a.shape'], ['np-size', 'a.size'], ['np-len', 'len(a)']];

  // a set of stories with a chip for each
  function mountList(el, list) {
    let cur = null;
    el.innerHTML = `<div class="nslist" role="tablist" aria-label="Stories on this page">${list.map(([id, t], i) => `<button class="nschip${i ? '' : ' on'}" data-id="${id}" role="tab"><code>${esc(t)}</code></button>`).join('')}</div><div class="nsplayer"></div>`;
    const pl = el.querySelector('.nsplayer');
    const open = id => { if (cur) cur.stop(); el.querySelectorAll('.nschip').forEach(b => b.classList.toggle('on', b.dataset.id === id)); cur = Stories.mount(pl, id); };
    el.querySelectorAll('.nschip').forEach(b => b.onclick = () => open(b.dataset.id));
    open(list[0][0]);
    return { stop: () => cur && cur.stop() };
  }
  Stories.NUMPY = NUMPY;
  Stories.mountList = mountList;
  Stories._ns = { Scene, story, tray };
})();
