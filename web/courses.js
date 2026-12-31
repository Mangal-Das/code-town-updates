/* Code Town courses: a study plan that follows official documentation page by page.
   Each unit explains one docs section in plain words, links to it, and gives practice questions:
   a task and its given data only, no examples. Every question makes fresh numbers each time,
   and an automatic check (run in real Python) says right or wrong, with a hint after a wrong try.
   To add a course: add an object to COURSES with the same shape as numpy below. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------- fresh data ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function tools(r) {
    const int = (a, b) => a + Math.floor(r() * (b - a + 1));
    const ints = (n, a, b) => Array.from({ length: n }, () => int(a, b));
    const grid = (rows, cols, a, b) => Array.from({ length: rows }, () => ints(cols, a, b));
    const pick = xs => xs[Math.floor(r() * xs.length)];
    const flt = (a, b, d) => +(a + r() * (b - a)).toFixed(d === undefined ? 1 : d);
    const flts = (n, a, b, d) => Array.from({ length: n }, () => flt(a, b, d));
    const uniq = (n, a, b) => { const s = new Set(); while (s.size < n) s.add(int(a, b)); return [...s]; };
    return { int, ints, grid, pick, flt, flts, uniq, r };
  }
  const L = v => Array.isArray(v) ? '[' + v.map(L).join(', ') + ']' : (typeof v === 'string' ? JSON.stringify(v) : String(v));
  const A = v => 'np.array(' + L(v) + ')';

  // ---------- the automatic check, written in Python ----------
  const P = s => JSON.stringify(s);
  function checkScript(q, data) {
    // ref is a fresh copy of the given data (without the hidden setup), so the answer can't be changed by your code.
    let s = 'import numpy as np\nref = {}\nexec(' + P(data) + ', ref)\nref["np"] = np\n';
    if (q.check) return s + q.check;
    const names = q.names || [[q.name, q.want]];
    s += 'result = [True, ""]\n';
    names.forEach(([n, w]) => {
      s += `if result[0]:\n    if ${P(n)} not in g:\n        result = [False, "There is no variable called ${n} yet."]\n    else:\n        got = g[${P(n)}]\n        want = eval(${P(w)}, ref)\n`;
      if (q.ndarray) s += `        if not isinstance(got, np.ndarray):\n            result = [False, "${n} is a " + type(got).__name__ + ", not a NumPy array."]\n`;
      if (q.dtype) s += `        if result[0] and str(np.asarray(got).dtype) != ${P(q.dtype)}:\n            result = [False, "${n} has dtype " + str(np.asarray(got).dtype) + ", but it should be ${q.dtype}."]\n`;
      s += `        if result[0] and not _compare(got, want):\n            sg = _shape_of(got)\n            sw = _shape_of(want)\n            if sg is not None and sw is not None and sg != sw:\n                result = [False, "${n} has shape " + str(sg) + ", but the answer has shape " + str(sw) + "."]\n            else:\n                rr = repr(got)\n                result = [False, "${n} is " + (rr if len(rr) < 140 else rr[:137] + "...") + ", and that isn't the answer."]\n`;
    });
    return s;
  }
  // A check for "changed in place" questions: g[name] must equal ref[name] after the change in fix.
  const inPlace = (name, fix, extra) => `w = ref[${P(name)}].copy()\n${fix}\nif ${P(name)} not in g:\n    result = [False, "${name} is missing."]\nelif _compare(g[${P(name)}], w)${extra ? ' and (' + extra + ')' : ''}:\n    result = [True, ""]\nelse:\n    result = [False, "${name} is now " + repr(g[${P(name)}]) + ", and that isn't right."]\n`;

  // ---------- small pictures: egg trays drawn in the app's colours ----------
  function tray(m, hi, opt) {
    opt = opt || {};
    const rows = m.length, cols = m[0].length, c = 40, gap = 6, ox = opt.ox || 30, oy = opt.oy || 26;
    let s = '';
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
      const h = hi ? hi(i, j) : 0, x = ox + j * (c + gap), y = oy + i * (c + gap);
      s += `<rect x="${x}" y="${y}" width="${c}" height="${c}" rx="10" style="fill:${h === 2 ? 'var(--sun)' : h === 1 ? 'var(--hi)' : h === 3 ? 'var(--line)' : 'var(--panel2)'};stroke:var(--woodDk);stroke-width:1.5"/><text x="${x + c / 2}" y="${y + c / 2 + 5}" text-anchor="middle" class="pt pb">${esc(m[i][j])}</text>`;
    }
    if (opt.label) s += `<text x="${ox}" y="${oy - 8}" class="pt pb">${esc(opt.label)}</text>`;
    return { s, w: ox + cols * (c + gap), h: oy + rows * (c + gap) };
  }
  function pics(parts, W, H, extra) { return `<svg class="psvg" viewBox="0 0 ${W} ${H}">${parts.map(p => p.s).join('')}${extra || ''}</svg>`; }
  const T = (x, y, t, cls) => `<text x="${x}" y="${y}" class="pt ${cls || ''}" text-anchor="middle">${esc(t)}</text>`;
  const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--coral);stroke-width:3" marker-end="url(#carr)"/>`;
  const DEFS = '<defs><marker id="carr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" style="fill:var(--coral)"/></marker></defs>';
  const PIC = {
    array() { const a = tray([[72, 85, 90]], null, { label: '1D: one row of eggs' }), b = tray([[72, 85, 90], [64, 78, 88]], null, { ox: 220, label: '2D: rows and columns' }); return pics([a, b], 370, 130); },
    index() { const t = tray([[5, 8, 2, 9, 4, 7]], (i, j) => (j === 0 ? 2 : j >= 2 && j < 5 ? 1 : 0), { label: 'a[0] is yellow, a[2:5] is the pale strip' }); return pics([t], 320, 80, [0, 1, 2, 3, 4, 5].map(j => T(50 + j * 46, 92, j)).join('')); },
    attrs() { const t = tray([[1, 2, 3, 4], [5, 6, 7, 8]], null, { label: 'shape (2, 4) · ndim 2 · size 8' }); return pics([t], 230, 130); },
    create() { const a = tray([[0, 0, 0, 0]], null, { label: 'np.zeros(4)' }), b = tray([[2, 4, 6, 8]], null, { oy: 110, label: 'np.arange(2, 10, 2)' }); return pics([a, b], 230, 170); },
    sort() { const a = tray([[7, 2, 9, 4]], null, { label: 'before' }), b = tray([[2, 4, 7, 9]], () => 1, { ox: 240, label: 'np.sort' }); return pics([a, b], 430, 90, DEFS + arrow(205, 50, 232, 50)); },
    reshape() { const a = tray([[1, 2, 3, 4, 5, 6]], null, { label: 'shape (6,)' }), b = tray([[1, 2, 3], [4, 5, 6]], null, { oy: 120, label: 'reshape(2, 3)' }); return pics([a, b], 310, 220); },
    newaxis() { const a = tray([[1, 2, 3]], null, { label: 'row: (1, 3)' }), b = tray([[1], [2], [3]], null, { ox: 220, label: 'column: (3, 1)' }); return pics([a, b], 280, 170); },
    mask() { const v = [3, 8, 1, 9, 6, 2]; const t = tray([v], (i, j) => (v[j] > 5 ? 2 : 3), { label: 'a > 5 keeps the yellow eggs' }); return pics([t], 320, 80); },
    stack() { const a = tray([[1, 2], [3, 4]], () => 1, { label: 'vstack' }), b = tray([[5, 6], [7, 8]], () => 2, { oy: 118 }); const c = tray([[1, 2], [3, 4]], () => 1, { ox: 180, label: 'hstack' }), d = tray([[5, 6], [7, 8]], () => 2, { ox: 272 }); return pics([a, b, c, d], 370, 210); },
    axis() { const t = tray([[1, 2, 3], [4, 5, 6]], null, { label: 'axis=0 goes down, axis=1 goes across' }); return pics([t], 300, 150, DEFS + arrow(185, 30, 185, 110) + arrow(30, 128, 150, 128) + T(240, 75, 'sum(axis=0) = [5, 7, 9]') + T(95, 146, 'sum(axis=1) = [6, 15]')); },
    broadcast() { const a = tray([[1, 2, 3], [4, 5, 6]], null, { label: 'grid' }), b = tray([[10, 20, 30], [10, 20, 30]], (i) => (i ? 3 : 1), { ox: 190, label: '+ row, stretched' }); return pics([a, b], 340, 130); },
    matrix() { const t = tray([[1, 2, 3], [4, 5, 6], [7, 8, 9]], (i, j) => (i === 1 && j === 2 ? 2 : j === 0 ? 1 : 0), { label: 'm[1, 2] yellow · m[:, 0] pale' }); return pics([t], 200, 170); },
    random() { const t = tray([[3, 6, 1, 6, 2]], null, { label: 'rng.integers(1, 7, size=5): 1 to 6' }); return pics([t], 270, 80); },
    unique() { const a = tray([[2, 5, 2, 9, 5, 2]], null, { label: 'a' }), b = tray([[2, 5, 9]], () => 1, { oy: 110, label: 'unique' }), c = tray([[3, 2, 1]], () => 2, { ox: 200, oy: 110, label: 'counts' }); return pics([a, b, c], 340, 170); },
    transpose() { const a = tray([[1, 2, 3], [4, 5, 6]], null, { label: '(2, 3)' }), b = tray([[1, 4], [2, 5], [3, 6]], () => 1, { ox: 200, label: '.T is (3, 2)' }); return pics([a, b], 300, 170); },
    flip() { const a = tray([[1, 2, 3], [4, 5, 6]], null, { label: 'm' }), b = tray([[3, 2, 1], [6, 5, 4]], () => 1, { ox: 190, label: 'np.flip(m, axis=1)' }); return pics([a, b], 340, 130); },
    flatten() { const a = tray([[1, 2], [3, 4]], null, { label: '(2, 2)' }), b = tray([[1, 2, 3, 4]], () => 1, { ox: 140, label: 'flatten: (4,)' }); return pics([a, b], 330, 130); },
    mse() { const a = tray([[1, 1, 2]], null, { label: 'predicted' }), b = tray([[1, 2, 3]], null, { oy: 110, label: 'labels' }), c = tray([[0, 1, 1]], () => 2, { ox: 200, oy: 70, label: '(p - l) ** 2' }); return pics([a, b, c], 350, 170, T(260, 160, 'mean = 0.667')); },
  };

  // ---------- NumPy: the absolute basics for beginners, section by section ----------
  const NP_DOCS = 'https://numpy.org/doc/stable/user/absolute_beginners.html';
  const numpy = {
    id: 'numpy', title: 'NumPy course', short: 'NumPy', docs: NP_DOCS,
    intro: 'This course walks through the official NumPy guide, "NumPy: the absolute basics for beginners", one section at a time and in the same order. Each part explains the section in plain words, links to it, and gives you questions to code yourself. There are no examples to copy: you get the task and the data, and the check tells you if you got it right.',
    skipped: 'Left out for now: "Importing and exporting a CSV", because it uses pandas instead of NumPy.',
    need: 3,
    units: [
      { id: 'array', title: 'What is an array?', anchor: 'what-is-an-array', pic: 'array',
        explain: ['NumPy is a library you load with <code>import numpy as np</code>. Everyone uses the short name np, so the docs do too.', 'An array is a grid of values that are all the same type, like a tray of eggs. A 1D array is one row. A 2D array has rows and columns, like a table of marks.', 'Arrays are faster than lists and let you do maths on every value at once, with no loop.'],
        qs: [
          t => { const v = t.ints(t.int(4, 6), 40, 99); return { task: 'Turn the list <code>marks</code> into a NumPy array called <code>arr</code>.', given: [['marks', L(v)]], name: 'arr', want: 'np.array(marks)', ndarray: true, hint: 'Import NumPy first, then pass the list to np.array.', sol: 'import numpy as np\narr = np.array(marks)' }; },
          t => { const n = t.int(3, 5); return { task: 'Make a 2D array <code>grid</code> whose first row is <code>row1</code> and whose second row is <code>row2</code>.', given: [['row1', L(t.ints(n, 1, 9))], ['row2', L(t.ints(n, 1, 9))]], name: 'grid', want: 'np.array([row1, row2])', ndarray: true, hint: 'np.array can take a list of lists. Each inner list becomes a row.', sol: 'import numpy as np\ngrid = np.array([row1, row2])' }; },
          t => { const k = t.int(2, 5); return { task: `Make <code>scaled</code>: every value of the list <code>temps</code> times ${k}, as a NumPy array, without a loop.`, given: [['temps', L(t.ints(5, 10, 40))]], name: 'scaled', want: `np.array(temps) * ${k}`, ndarray: true, ban: [/\bfor\b|\bwhile\b/, 'Do it without a loop: turn the list into an array, then multiply the array.'], hint: 'Multiplying a list repeats it. Multiplying an array multiplies each value.', sol: `import numpy as np\nscaled = np.array(temps) * ${k}` }; },
        ] },
      { id: 'fundamentals', title: 'Array fundamentals', anchor: 'array-fundamentals', pic: 'index',
        explain: ['Each value in an array has a position, counting from 0. <code>a[0]</code> is the first value and <code>a[-1]</code> is the last.', 'A slice like <code>a[2:5]</code> takes positions 2, 3 and 4. The end number is not included.', 'You can change a value in place with <code>a[1] = 7</code>. In a 2D array, <code>a[row, col]</code> picks one cell.'],
        qs: [
          t => ({ task: 'Put the first value of <code>a</code> into <code>first</code> and the last value into <code>last</code>.', given: [['a', A(t.ints(t.int(5, 8), 1, 50))]], names: [['first', 'a[0]'], ['last', 'a[-1]']], hint: 'Positions start at 0, and -1 counts from the end.', sol: 'first = a[0]\nlast = a[-1]' }),
          t => { const n = t.int(7, 9), i = t.int(1, 3), j = t.int(i + 2, n - 1); return { task: `Make <code>piece</code>: the values of <code>a</code> from position ${i} up to, but not including, position ${j}.`, given: [['a', A(t.ints(n, 1, 50))]], name: 'piece', want: `a[${i}:${j}]`, hint: 'A slice is start:stop, and stop is left out.', sol: `piece = a[${i}:${j}]` }; },
          t => { const n = t.int(5, 7), k = t.int(0, n - 1), v = t.int(60, 99); return { task: `Change the value at position ${k} of <code>a</code> to ${v}, in place, so that <code>a</code> itself changes.`, given: [['a', A(t.ints(n, 1, 50))]], check: inPlace('a', `w[${k}] = ${v}`), hint: 'Assign to one position with square brackets on the left of =.', sol: `a[${k}] = ${v}` }; },
          t => { const r = t.int(0, 2), c = t.int(0, 3); return { task: `Put the value in row ${r}, column ${c} of <code>grid</code> into <code>cell</code>.`, given: [['grid', A(t.grid(3, 4, 1, 99))]], name: 'cell', want: `grid[${r}, ${c}]`, hint: 'For a 2D array give the row first, then the column, inside one pair of brackets.', sol: `cell = grid[${r}, ${c}]` }; },
        ] },
      { id: 'attributes', title: 'Array attributes', anchor: 'array-attributes', pic: 'attrs',
        explain: ['Every array carries facts about itself. <code>ndim</code> is how many directions it has, <code>shape</code> is how long each direction is, and <code>size</code> is how many values there are in total.', '<code>dtype</code> is the type of every value, like int64 for whole numbers or float64 for decimals.'],
        qs: [
          t => { const sh = t.pick([[t.int(2, 4), t.int(2, 5)], [2, t.int(2, 3), t.int(2, 4)]]); return { task: 'Put the number of dimensions of <code>data</code> into <code>dims</code>.', given: [['data', `np.zeros(${L(sh)}) + ${t.int(1, 9)}`]], name: 'dims', want: 'data.ndim', use: [/\.ndim|np\.ndim/, 'Use the ndim attribute.'], hint: 'The attribute is called ndim.', sol: 'dims = data.ndim' }; },
          t => ({ task: 'Put the shape of <code>data</code> into <code>s</code>.', given: [['data', A(t.grid(t.int(2, 4), t.int(2, 5), 0, 9))]], name: 's', want: 'data.shape', hint: 'shape is an attribute, so it has no brackets after it.', sol: 's = data.shape' }),
          t => ({ task: 'Put the number of values in <code>data</code> into <code>count</code>.', given: [['data', A(t.grid(t.int(2, 4), t.int(2, 6), 0, 9))]], name: 'count', want: 'data.size', use: [/\.size|np\.size/, 'Use the size attribute.'], hint: 'The attribute is called size.', sol: 'count = data.size' }),
          t => { const fl = t.r() < 0.5; return { task: "Put the name of <code>data</code>'s dtype, as a string, into <code>kind</code>.", given: [['data', A(fl ? t.flts(4, 1, 9) : t.ints(4, 1, 9))]], name: 'kind', want: 'str(data.dtype)', hint: 'data.dtype gives the type. str() turns it into text.', sol: 'kind = str(data.dtype)' }; },
        ] },
      { id: 'create', title: 'How to create a basic array', anchor: 'how-to-create-a-basic-array', pic: 'create',
        explain: ['You don\'t always start from a list. <code>np.zeros</code> and <code>np.ones</code> make arrays full of 0 or 1, and <code>np.empty</code> makes one without setting the values.', '<code>np.arange(start, stop, step)</code> counts like range. <code>np.linspace(start, stop, num)</code> gives num values evenly spaced, and includes the stop.', 'The <code>dtype</code> keyword picks the type, for example <code>dtype=np.int64</code>.'],
        qs: [
          t => { const n = t.int(3, 9); return { task: `Make <code>z</code>, an array of ${n} zeros.`, given: [], name: 'z', want: `np.zeros(${n})`, use: [/np\.zeros/, 'Use np.zeros.'], hint: 'np.zeros takes how many values you want.', sol: `import numpy as np\nz = np.zeros(${n})` }; },
          t => { const r = t.int(2, 4), c = t.int(2, 5); return { task: `Make <code>o</code>, an array of ones with ${r} rows and ${c} columns.`, given: [], name: 'o', want: `np.ones((${r}, ${c}))`, use: [/np\.ones/, 'Use np.ones.'], hint: 'For more than one dimension, give the shape as a tuple in its own brackets.', sol: `import numpy as np\no = np.ones((${r}, ${c}))` }; },
          t => { const a = t.int(0, 5), s = t.int(2, 4), b = a + s * t.int(3, 6) + 1; return { task: `Make <code>r</code> with np.arange: start at ${a}, stop before ${b}, going up in steps of ${s}.`, given: [], name: 'r', want: `np.arange(${a}, ${b}, ${s})`, use: [/np\.arange/, 'Use np.arange.'], hint: 'The order is start, stop, step, and stop is not included.', sol: `import numpy as np\nr = np.arange(${a}, ${b}, ${s})` }; },
          t => { const a = t.int(0, 10), b = a + t.int(5, 20), n = t.int(4, 7); return { task: `Make <code>l</code>: ${n} numbers evenly spaced from ${a} to ${b}, with both ends included.`, given: [], name: 'l', want: `np.linspace(${a}, ${b}, ${n})`, use: [/np\.linspace/, 'Use np.linspace.'], hint: 'np.linspace takes start, stop and how many numbers you want.', sol: `import numpy as np\nl = np.linspace(${a}, ${b}, ${n})` }; },
          t => { const n = t.int(3, 6); return { task: `Make <code>w</code>, ${n} ones whose dtype is int64.`, given: [], name: 'w', want: `np.ones(${n})`, dtype: 'int64', hint: 'Add dtype=np.int64 inside the brackets.', sol: `import numpy as np\nw = np.ones(${n}, dtype=np.int64)` }; },
        ] },
      { id: 'sort', title: 'Adding, removing, and sorting elements', anchor: 'adding-removing-and-sorting-elements', pic: 'sort',
        explain: ['<code>np.sort</code> gives back a sorted copy, smallest first. The original stays as it was.', '<code>np.concatenate</code> joins arrays end to end. Put the arrays in a tuple: <code>np.concatenate((a, b))</code>. With 2D arrays, <code>axis=0</code> adds rows and <code>axis=1</code> adds columns.'],
        qs: [
          t => ({ task: 'Make <code>s</code>: the values of <code>a</code> sorted from smallest to largest.', given: [['a', A(t.ints(t.int(6, 9), 1, 60))]], name: 's', want: 'np.sort(a)', use: [/np\.sort\s*\(|\.sort\s*\(/, 'Use np.sort.'], hint: 'np.sort(a) returns a new sorted array.', sol: 'import numpy as np\ns = np.sort(a)' }),
          t => ({ task: 'Make <code>joined</code>: all of <code>a</code> followed by all of <code>b</code>, in one array.', given: [['a', A(t.ints(t.int(2, 4), 1, 9))], ['b', A(t.ints(t.int(2, 4), 10, 30))]], name: 'joined', want: 'np.concatenate((a, b))', use: [/concatenate/, 'Use np.concatenate.'], hint: 'Put a and b inside a tuple: (a, b).', sol: 'import numpy as np\njoined = np.concatenate((a, b))' }),
          t => { const c = t.int(2, 4); return { task: 'Make <code>tall</code>: <code>x</code> with the row in <code>y</code> added underneath.', given: [['x', A(t.grid(2, c, 1, 9))], ['y', A(t.grid(1, c, 10, 30))]], name: 'tall', want: 'np.concatenate((x, y), axis=0)', use: [/concatenate|vstack/, 'Use np.concatenate with an axis.'], hint: 'Rows are stacked along axis=0.', sol: 'import numpy as np\ntall = np.concatenate((x, y), axis=0)' }; },
          t => { const k = t.int(2, 4); return { task: `Make <code>smallest</code>: the ${k} smallest values of <code>a</code>, in order.`, given: [['a', A(t.ints(8, 1, 90))]], name: 'smallest', want: `np.sort(a)[:${k}]`, hint: 'Sort first, then take a slice from the start.', sol: `import numpy as np\nsmallest = np.sort(a)[:${k}]` }; },
        ] },
      { id: 'shape', title: 'How do you know the shape and size of an array?', anchor: 'how-do-you-know-the-shape-and-size-of-an-array', pic: 'attrs',
        explain: ['<code>shape</code> is a tuple with one number for each dimension. For a 3D array of shape (2, 3, 4), there are 2 blocks, each with 3 rows of 4 values.', '<code>size</code> is all those numbers multiplied together: 2 × 3 × 4 = 24.'],
        qs: [
          t => { const sh = [t.int(2, 3), t.int(2, 4), t.int(2, 5)]; return { task: 'Put the second number of the shape of <code>boxes</code> (how many rows each block has) into <code>rows</code>.', given: [['boxes', `np.zeros(${L(sh)})`]], name: 'rows', want: 'boxes.shape[1]', hint: 'shape is a tuple, so you can pick from it with [1].', sol: 'rows = boxes.shape[1]' }; },
          t => { const sh = [t.int(2, 3), t.int(2, 4), t.int(2, 5)]; return { task: 'Put how many values <code>boxes</code> holds in total into <code>total</code>.', given: [['boxes', `np.ones(${L(sh)})`]], name: 'total', want: 'boxes.size', hint: 'One attribute gives this straight away.', sol: 'total = boxes.size' }; },
          t => { const sh = [t.int(2, 3), t.int(2, 4), t.int(2, 5)]; return { task: 'Put the length of the last dimension of <code>boxes</code> into <code>last</code>.', given: [['boxes', `np.zeros(${L(sh)})`]], name: 'last', want: 'boxes.shape[-1]', hint: '-1 picks the last item of a tuple.', sol: 'last = boxes.shape[-1]' }; },
        ] },
      { id: 'reshape', title: 'Can you reshape an array?', anchor: 'can-you-reshape-an-array', pic: 'reshape',
        explain: ['<code>reshape</code> gives the same values a new shape, as long as the total stays the same. Six values can become 2 × 3 or 3 × 2, but not 4 × 2.', 'By default the values fill row by row. <code>order="F"</code> fills column by column instead.'],
        qs: [
          t => { const r = t.int(2, 4), c = t.int(2, 4); return { task: `Make <code>g</code>: <code>a</code> reshaped into ${r} rows and ${c} columns.`, given: [['a', `np.arange(${r * c})`]], name: 'g', want: `a.reshape(${r}, ${c})`, use: [/reshape/, 'Use reshape.'], hint: 'The new shape must hold exactly the same number of values.', sol: `g = a.reshape(${r}, ${c})` }; },
          t => { const n = t.int(4, 8); return { task: 'Make <code>col</code>: <code>a</code> reshaped into one column.', given: [['a', A(t.ints(n, 1, 9))]], name: 'col', want: `a.reshape(${n}, 1)`, use: [/reshape/, 'Use reshape.'], hint: `One column means shape (${n}, 1).`, sol: `col = a.reshape(${n}, 1)` }; },
          t => { const r = t.int(2, 3), c = t.int(3, 4); return { task: `Make <code>f</code>: <code>a</code> reshaped to ${r} rows and ${c} columns, filled column by column.`, given: [['a', `np.arange(1, ${r * c + 1})`]], name: 'f', want: `np.reshape(a, (${r}, ${c}), order="F")`, use: [/order\s*=\s*['"]F['"]/, 'Use order="F".'], hint: 'order="F" fills down each column first.', sol: `import numpy as np\nf = np.reshape(a, (${r}, ${c}), order="F")` }; },
        ] },
      { id: 'newaxis', title: 'How to convert a 1D array into a 2D array', anchor: 'how-to-convert-a-1d-array-into-a-2d-array-how-to-add-a-new-axis-to-an-array', pic: 'newaxis',
        explain: ['Sometimes you need a 1D array as a row or a column. <code>np.newaxis</code> adds a dimension of length 1 wherever you put it.', '<code>a[np.newaxis, :]</code> makes a row of shape (1, n). <code>a[:, np.newaxis]</code> makes a column of shape (n, 1). <code>np.expand_dims(a, axis=1)</code> does the same as the column.'],
        qs: [
          t => ({ task: 'Make <code>row</code>: <code>a</code> as a 2D row, shape (1, n), using np.newaxis.', given: [['a', A(t.ints(t.int(3, 6), 1, 9))]], name: 'row', want: 'a[np.newaxis, :]', use: [/newaxis/, 'Use np.newaxis.'], hint: 'Put np.newaxis first inside the brackets.', sol: 'import numpy as np\nrow = a[np.newaxis, :]' }),
          t => ({ task: 'Make <code>col</code>: <code>a</code> as a 2D column, shape (n, 1), using np.newaxis.', given: [['a', A(t.ints(t.int(3, 6), 1, 9))]], name: 'col', want: 'a[:, np.newaxis]', use: [/newaxis/, 'Use np.newaxis.'], hint: 'Put np.newaxis second inside the brackets.', sol: 'import numpy as np\ncol = a[:, np.newaxis]' }),
          t => ({ task: 'Make <code>e</code> with np.expand_dims, adding a new axis at position 0.', given: [['a', A(t.ints(t.int(3, 6), 1, 9))]], name: 'e', want: 'np.expand_dims(a, axis=0)', use: [/expand_dims/, 'Use np.expand_dims.'], hint: 'Pass the array and axis=0.', sol: 'import numpy as np\ne = np.expand_dims(a, axis=0)' }),
        ] },
      { id: 'masks', title: 'Indexing and slicing', anchor: 'indexing-and-slicing', pic: 'mask',
        explain: ['A check like <code>a > 5</code> gives an array of True and False, one for each value. Putting it inside the brackets, <code>a[a > 5]</code>, keeps only the values where it is True.', 'Join two checks with <code>&</code> (and) or <code>|</code> (or), with brackets round each check. <code>np.nonzero(a > 5)</code> gives the positions instead of the values.'],
        qs: [
          t => { const k = t.int(20, 40); return { task: `Make <code>small</code>: the values of <code>a</code> that are less than ${k}.`, given: [['a', A(t.ints(9, 1, 60))]], name: 'small', want: `a[a < ${k}]`, ban: [/\bfor\b/, 'Do it with a check inside the brackets, not a loop.'], hint: 'Put the check a < number inside a[ ].', sol: `small = a[a < ${k}]` }; },
          t => ({ task: 'Make <code>evens</code>: the values of <code>a</code> that are even.', given: [['a', A(t.ints(9, 1, 60))]], name: 'evens', want: 'a[a % 2 == 0]', ban: [/\bfor\b/, 'Do it with a check inside the brackets, not a loop.'], hint: 'A number is even when number % 2 == 0.', sol: 'evens = a[a % 2 == 0]' }),
          t => { const x = t.int(10, 25), y = x + t.int(15, 25); return { task: `Make <code>mid</code>: the values of <code>a</code> greater than ${x} and less than ${y}.`, given: [['a', A(t.ints(10, 1, 60))]], name: 'mid', want: `a[(a > ${x}) & (a < ${y})]`, hint: 'Use & between the two checks, and put brackets round each one.', sol: `mid = a[(a > ${x}) & (a < ${y})]` }; },
          t => { const k = t.int(25, 40); return { task: `Make <code>where</code>: the positions where <code>a</code> is greater than ${k}, using np.nonzero.`, given: [['a', A(t.ints(9, 1, 60))]], use: [/nonzero/, 'Use np.nonzero.'], check: `if "where" not in g:\n    result = [False, "There is no variable called where yet."]\nelse:\n    want = np.nonzero(ref["a"] > ${k})\n    got = g["where"]\n    if _compare(got, want) or _compare(got, want[0]):\n        result = [True, ""]\n    else:\n        result = [False, "where is " + repr(got) + ", and that isn't right."]\n`, hint: 'np.nonzero takes the True/False array from your check.', sol: `import numpy as np\nwhere = np.nonzero(a > ${k})` }; },
          t => { const k = t.int(40, 70); return { task: `Make <code>big</code>: every value in <code>grid</code> that is at least ${k}.`, given: [['grid', A(t.grid(3, 4, 1, 99))]], name: 'big', want: `grid[grid >= ${k}]`, hint: 'The same trick works on 2D arrays, and gives a 1D result.', sol: `big = grid[grid >= ${k}]` }; },
        ] },
      { id: 'existing', title: 'How to create an array from existing data', anchor: 'how-to-create-an-array-from-existing-data', pic: 'stack',
        explain: ['<code>np.vstack</code> piles arrays on top of each other, and <code>np.hstack</code> puts them side by side. <code>np.hsplit</code> cuts one array into equal pieces by columns.', 'A slice is a view: it shares memory with the original, so changing it changes the original. <code>.copy()</code> makes a separate array that is safe to change.'],
        qs: [
          t => { const c = t.int(2, 4); return { task: 'Make <code>stacked</code>: <code>a</code> on top of <code>b</code>, using np.vstack.', given: [['a', A(t.grid(2, c, 1, 9))], ['b', A(t.grid(2, c, 10, 30))]], name: 'stacked', want: 'np.vstack((a, b))', use: [/vstack/, 'Use np.vstack.'], hint: 'Give np.vstack a tuple of the arrays.', sol: 'import numpy as np\nstacked = np.vstack((a, b))' }; },
          t => ({ task: 'Make <code>side</code>: <code>a</code> and <code>b</code> side by side, using np.hstack.', given: [['a', A(t.grid(2, 2, 1, 9))], ['b', A(t.grid(2, 2, 10, 30))]], name: 'side', want: 'np.hstack((a, b))', use: [/hstack/, 'Use np.hstack.'], hint: 'Give np.hstack a tuple of the arrays.', sol: 'import numpy as np\nside = np.hstack((a, b))' }),
          t => { const k = t.int(2, 3), w = t.int(2, 3); return { task: `Split <code>grid</code> into ${k} equal pieces by columns with np.hsplit, and keep the list of pieces in <code>parts</code>.`, given: [['grid', A(t.grid(2, k * w, 1, 9))]], name: 'parts', want: `np.hsplit(grid, ${k})`, use: [/hsplit/, 'Use np.hsplit.'], hint: 'np.hsplit takes the array and how many pieces you want.', sol: `import numpy as np\nparts = np.hsplit(grid, ${k})` }; },
          t => ({ task: 'Make <code>b</code>, a copy of <code>a</code>, then set the first value of <code>b</code> to 99. <code>a</code> must stay exactly as it was.', given: [['a', A(t.ints(5, 1, 50))]], check: `if "b" not in g:\n    result = [False, "There is no variable called b yet."]\nelif not _compare(g["a"], ref["a"]):\n    result = [False, "a changed. b is sharing a's memory, so make it with .copy()."]\nelse:\n    w = ref["a"].copy()\n    w[0] = 99\n    result = [True, ""] if _compare(g["b"], w) else [False, "b is " + repr(g["b"]) + ", and that isn't right."]\n`, hint: 'b = a only gives a second name to the same array. Use a.copy().', sol: 'b = a.copy()\nb[0] = 99' }),
        ] },
      { id: 'operations', title: 'Basic array operations', anchor: 'basic-array-operations', pic: 'axis',
        explain: ['+, -, * and / work on whole arrays, value by value: <code>a + b</code> adds the first values, the second values, and so on.', '<code>sum()</code> adds everything. With <code>axis=0</code> it adds down each column, and with <code>axis=1</code> it adds across each row.'],
        qs: [
          t => { const n = t.int(3, 6); return { task: 'Make <code>total</code>: <code>a</code> and <code>b</code> added value by value.', given: [['a', A(t.ints(n, 1, 20))], ['b', A(t.ints(n, 1, 20))]], name: 'total', want: 'a + b', ban: [/\bfor\b/, 'No loop needed: + works on whole arrays.'], hint: 'Just use + on the two arrays.', sol: 'total = a + b' }; },
          t => { const n = t.int(3, 6); return { task: 'Make <code>prod</code>: <code>a</code> times <code>b</code>, value by value.', given: [['a', A(t.ints(n, 1, 9))], ['b', A(t.ints(n, 1, 9))]], name: 'prod', want: 'a * b', ban: [/\bfor\b/, 'No loop needed: * works on whole arrays.'], hint: '* on two arrays multiplies matching values.', sol: 'prod = a * b' }; },
          t => ({ task: 'Make <code>col_sums</code>: the sum down each column of <code>grid</code>.', given: [['grid', A(t.grid(t.int(2, 4), t.int(3, 4), 1, 20))]], name: 'col_sums', want: 'grid.sum(axis=0)', hint: 'Down the columns is axis=0.', sol: 'col_sums = grid.sum(axis=0)' }),
          t => ({ task: 'Make <code>row_sums</code>: the sum across each row of <code>grid</code>.', given: [['grid', A(t.grid(t.int(2, 4), t.int(3, 4), 1, 20))]], name: 'row_sums', want: 'grid.sum(axis=1)', hint: 'Across the rows is axis=1.', sol: 'row_sums = grid.sum(axis=1)' }),
          t => ({ task: 'Put the sum of every value in <code>grid</code> into <code>everything</code>.', given: [['grid', A(t.grid(3, 3, 1, 20))]], name: 'everything', want: 'grid.sum()', hint: 'sum() with no axis adds every value.', sol: 'everything = grid.sum()' }),
        ] },
      { id: 'broadcasting', title: 'Broadcasting', anchor: 'broadcasting', pic: 'broadcast',
        explain: ['When shapes differ, NumPy stretches the smaller one to fit, without copying it. A single number works with any array. A row of length 3 works with any grid that has 3 columns.', 'If the shapes can\'t line up, NumPy stops with a ValueError. Making one of them a column with np.newaxis is often the fix.'],
        qs: [
          t => ({ task: 'Make <code>miles</code>: every distance in <code>km</code> times 0.621.', given: [['km', A(t.ints(t.int(4, 6), 5, 120))]], name: 'miles', want: 'km * 0.621', ban: [/\bfor\b/, 'No loop: the 0.621 is stretched over the whole array.'], hint: 'Multiply the array by the number.', sol: 'miles = km * 0.621' }),
          t => { const c = t.int(3, 4); return { task: 'Make <code>shifted</code>: <code>row</code> added to every row of <code>grid</code>.', given: [['grid', A(t.grid(t.int(2, 4), c, 1, 9))], ['row', A(t.ints(c, 10, 50))]], name: 'shifted', want: 'grid + row', hint: 'The row is stretched down over every row.', sol: 'shifted = grid + row' }; },
          t => { const r = t.int(2, 4); return { task: 'Make <code>scaled</code>: each row of <code>grid</code> multiplied by its own number in <code>factors</code> (the first row by the first factor, and so on).', given: [['grid', A(t.grid(r, 3, 1, 9))], ['factors', A(t.ints(r, 2, 5))]], name: 'scaled', want: 'grid * factors[:, np.newaxis]', hint: 'factors has to be a column, shape (rows, 1), so it stretches across each row.', sol: 'import numpy as np\nscaled = grid * factors[:, np.newaxis]' }; },
        ] },
      { id: 'more', title: 'More useful array operations', anchor: 'more-useful-array-operations', pic: 'axis',
        explain: ['Arrays know how to sum up themselves: <code>max()</code>, <code>min()</code>, <code>sum()</code>, <code>mean()</code> for the average, <code>prod()</code> to multiply everything, and <code>std()</code> for how spread out the values are.', 'Each one also takes <code>axis</code>, to work down columns or across rows.'],
        qs: [
          t => ({ task: 'Put the largest value of <code>a</code> into <code>biggest</code> and the smallest into <code>smallest</code>.', given: [['a', A(t.ints(8, 1, 99))]], names: [['biggest', 'a.max()'], ['smallest', 'a.min()']], hint: 'Arrays have max() and min().', sol: 'biggest = a.max()\nsmallest = a.min()' }),
          t => ({ task: 'Put the average of <code>a</code> into <code>avg</code>.', given: [['a', A(t.ints(7, 30, 99))]], name: 'avg', want: 'a.mean()', hint: 'The average is called the mean.', sol: 'avg = a.mean()' }),
          t => ({ task: 'Put the standard deviation of <code>a</code> into <code>spread</code>.', given: [['a', A(t.ints(7, 30, 99))]], name: 'spread', want: 'a.std()', use: [/std/, 'Use std().'], hint: 'Standard deviation is std().', sol: 'spread = a.std()' }),
          t => ({ task: 'Make <code>col_max</code>: the largest value in each column of <code>grid</code>.', given: [['grid', A(t.grid(3, 4, 1, 99))]], name: 'col_max', want: 'grid.max(axis=0)', hint: 'Each column means working down, along axis=0.', sol: 'col_max = grid.max(axis=0)' }),
          t => ({ task: 'Put all the values of <code>a</code> multiplied together into <code>p</code>.', given: [['a', A(t.ints(5, 1, 6))]], name: 'p', want: 'a.prod()', hint: 'The method is prod().', sol: 'p = a.prod()' }),
        ] },
      { id: 'matrices', title: 'Creating matrices', anchor: 'creating-matrices', pic: 'matrix',
        explain: ['A matrix is a 2D array. Make one from a list of rows with np.array.', '<code>m[1, 2]</code> picks row 1, column 2. <code>m[0:2, 1:3]</code> cuts out a block. <code>m[:, 0]</code> takes the whole first column. np.zeros and np.ones take a shape tuple like (3, 2).'],
        qs: [
          t => ({ task: 'Make <code>m</code>, a NumPy matrix from the list of rows <code>rows</code>.', given: [['rows', L(t.grid(3, 3, 1, 9))]], name: 'm', want: 'np.array(rows)', ndarray: true, hint: 'np.array turns a list of lists into a matrix.', sol: 'import numpy as np\nm = np.array(rows)' }),
          t => ({ task: 'Make <code>block</code>: rows 0 and 1, and columns 1 and 2, of <code>m</code>.', given: [['m', A(t.grid(3, 4, 1, 99))]], name: 'block', want: 'm[0:2, 1:3]', hint: 'Slice the rows, then a comma, then slice the columns.', sol: 'block = m[0:2, 1:3]' }),
          t => { const c = t.int(0, 3); return { task: `Make <code>col</code>: column ${c} of <code>m</code>.`, given: [['m', A(t.grid(3, 4, 1, 99))]], name: 'col', want: `m[:, ${c}]`, hint: 'A colon on its own means every row.', sol: `col = m[:, ${c}]` }; },
          t => { const r = t.int(2, 4), c = t.int(2, 4); return { task: `Make <code>blank</code>: a matrix of zeros with ${r} rows and ${c} columns.`, given: [], name: 'blank', want: `np.zeros((${r}, ${c}))`, hint: 'Give np.zeros the shape as a tuple.', sol: `import numpy as np\nblank = np.zeros((${r}, ${c}))` }; },
          t => ({ task: 'Make <code>mins</code>: the smallest value in each row of <code>m</code>.', given: [['m', A(t.grid(3, 4, 1, 99))]], name: 'mins', want: 'm.min(axis=1)', hint: 'Across each row is axis=1.', sol: 'mins = m.min(axis=1)' }),
        ] },
      { id: 'random', title: 'Generating random numbers', anchor: 'generating-random-numbers', pic: 'random',
        explain: ['<code>np.random.default_rng(seed)</code> makes a random number generator. The same seed always gives the same numbers, which is how the check can test yours.', '<code>rng.integers(low, high, size=...)</code> gives whole numbers from low up to, but not including, high. <code>rng.random(n)</code> gives n decimals between 0 and 1.'],
        qs: [
          t => { const n = t.int(5, 10); return { task: `Make <code>rng</code> from <code>seed</code> with np.random.default_rng, then <code>rolls</code>: ${n} dice rolls, each from 1 to 6, using rng.integers.`, given: [['seed', String(t.int(1, 999))]], name: 'rolls', want: `np.random.default_rng(seed).integers(1, 7, size=${n})`, use: [/default_rng/, 'Make the generator with np.random.default_rng(seed).'], hint: 'The high number is left out, so a die needs integers(1, 7).', sol: `import numpy as np\nrng = np.random.default_rng(seed)\nrolls = rng.integers(1, 7, size=${n})` }; },
          t => { const r = t.int(2, 3), c = t.int(3, 5); return { task: `Make <code>rng</code> from <code>seed</code>, then <code>grid</code>: random whole numbers from 0 to 9 with ${r} rows and ${c} columns.`, given: [['seed', String(t.int(1, 999))]], name: 'grid', want: `np.random.default_rng(seed).integers(0, 10, size=(${r}, ${c}))`, use: [/default_rng/, 'Make the generator with np.random.default_rng(seed).'], hint: 'size can be a shape tuple, and 10 is left out.', sol: `import numpy as np\nrng = np.random.default_rng(seed)\ngrid = rng.integers(0, 10, size=(${r}, ${c}))` }; },
          t => { const n = t.int(3, 6); return { task: `Make <code>rng</code> from <code>seed</code>, then <code>r</code>: ${n} random decimals between 0 and 1.`, given: [['seed', String(t.int(1, 999))]], name: 'r', want: `np.random.default_rng(seed).random(${n})`, use: [/default_rng/, 'Make the generator with np.random.default_rng(seed).'], hint: 'The generator has a random() method.', sol: `import numpy as np\nrng = np.random.default_rng(seed)\nr = rng.random(${n})` }; },
        ] },
      { id: 'unique', title: 'How to get unique items and counts', anchor: 'how-to-get-unique-items-and-counts', pic: 'unique',
        explain: ['<code>np.unique</code> gives each different value once, sorted.', 'Add <code>return_counts=True</code> to also get how many times each one appears, or <code>return_index=True</code> to get where each first appears. Then it gives back two arrays, so write <code>values, counts = ...</code>. On a 2D array, <code>axis=0</code> finds unique rows.'],
        qs: [
          t => ({ task: 'Make <code>u</code>: each different value of <code>a</code>, once.', given: [['a', A(t.ints(10, 1, 6))]], name: 'u', want: 'np.unique(a)', use: [/unique/, 'Use np.unique.'], hint: 'np.unique(a) does it in one go.', sol: 'import numpy as np\nu = np.unique(a)' }),
          t => ({ task: 'Make <code>values</code> and <code>counts</code>: each different value of <code>a</code>, and how many times it appears.', given: [['a', A(t.ints(10, 1, 5))]], names: [['values', 'np.unique(a)'], ['counts', 'np.unique(a, return_counts=True)[1]']], use: [/return_counts/, 'Use return_counts=True.'], hint: 'With return_counts=True, np.unique gives back two arrays.', sol: 'import numpy as np\nvalues, counts = np.unique(a, return_counts=True)' }),
          t => ({ task: 'Make <code>first</code>: the position where each different value of <code>a</code> first appears.', given: [['a', A(t.ints(10, 1, 5))]], name: 'first', want: 'np.unique(a, return_index=True)[1]', use: [/return_index/, 'Use return_index=True.'], hint: 'return_index=True gives the positions as the second result.', sol: 'import numpy as np\nvalues, first = np.unique(a, return_index=True)' }),
          t => { const rows = t.grid(2, 3, 1, 3); const g = [rows[0], rows[1], rows[0], rows[1].slice(), rows[0]]; return { task: 'Make <code>rows</code>: the different rows of <code>grid</code>, each once.', given: [['grid', A(g)]], name: 'rows', want: 'np.unique(grid, axis=0)', use: [/unique/, 'Use np.unique.'], hint: 'axis=0 compares whole rows.', sol: 'import numpy as np\nrows = np.unique(grid, axis=0)' }; },
        ] },
      { id: 'transpose', title: 'Transposing and reshaping a matrix', anchor: 'transposing-and-reshaping-a-matrix', pic: 'transpose',
        explain: ['Transposing swaps rows and columns: row 0 becomes column 0. Use <code>m.T</code> or <code>m.transpose()</code>.', 'Reshaping to the swapped shape is different. It keeps the values in reading order and just cuts the rows in new places.'],
        qs: [
          t => ({ task: 'Make <code>t</code>: the transpose of <code>m</code>.', given: [['m', A(t.grid(t.int(2, 3), t.int(3, 4), 1, 9))]], name: 't', want: 'm.T', hint: '.T is the quickest way.', sol: 't = m.T' }),
          t => ({ task: 'Put the shape of the transpose of <code>m</code> into <code>s</code>.', given: [['m', A(t.grid(t.int(2, 3), t.int(3, 5), 1, 9))]], name: 's', want: 'm.T.shape', hint: 'Transpose first, then read its shape.', sol: 's = m.T.shape' }),
          t => { const r = 2, c = t.int(3, 4); return { task: `Make <code>r</code>: <code>m</code> reshaped to ${c} rows and ${r} columns. (Compare it with m.T: they are not the same.)`, given: [['m', A(t.grid(r, c, 1, 9))]], name: 'r', want: `m.reshape(${c}, ${r})`, use: [/reshape/, 'Use reshape here, not the transpose.'], hint: 'Reshape keeps the values in reading order.', sol: `r = m.reshape(${c}, ${r})` }; },
        ] },
      { id: 'flip', title: 'How to reverse an array', anchor: 'how-to-reverse-an-array', pic: 'flip',
        explain: ['<code>np.flip(a)</code> reverses an array. On a 2D array it reverses everything unless you give an axis.', '<code>axis=0</code> turns the rows upside down. <code>axis=1</code> reverses each row, like a mirror.'],
        qs: [
          t => ({ task: 'Make <code>rev</code>: <code>a</code> in reverse order, using np.flip.', given: [['a', A(t.ints(t.int(5, 8), 1, 50))]], name: 'rev', want: 'np.flip(a)', use: [/flip/, 'Use np.flip.'], hint: 'np.flip(a) with no axis.', sol: 'import numpy as np\nrev = np.flip(a)' }),
          t => ({ task: 'Make <code>upside</code>: the rows of <code>m</code> in reverse order.', given: [['m', A(t.grid(3, 3, 1, 9))]], name: 'upside', want: 'np.flip(m, axis=0)', use: [/flip/, 'Use np.flip.'], hint: 'Flipping the order of the rows is axis=0.', sol: 'import numpy as np\nupside = np.flip(m, axis=0)' }),
          t => ({ task: 'Make <code>mirror</code>: every row of <code>m</code> reversed.', given: [['m', A(t.grid(3, 4, 1, 9))]], name: 'mirror', want: 'np.flip(m, axis=1)', use: [/flip/, 'Use np.flip.'], hint: 'Reversing inside each row is axis=1.', sol: 'import numpy as np\nmirror = np.flip(m, axis=1)' }),
          t => { const c = t.int(0, 2); return { task: `Change <code>m</code> in place so that only column ${c} is reversed. The other columns stay the same.`, given: [['m', A(t.grid(4, 3, 1, 9))]], check: inPlace('m', `w[:, ${c}] = np.flip(w[:, ${c}])`), hint: 'Pick the column with m[:, c], flip it, and assign it back to the same column.', sol: `import numpy as np\nm[:, ${c}] = np.flip(m[:, ${c}])` }; },
        ] },
      { id: 'flatten', title: 'Reshaping and flattening multidimensional arrays', anchor: 'reshaping-and-flattening-multidimensional-arrays', pic: 'flatten',
        explain: ['<code>flatten()</code> and <code>ravel()</code> both lay a grid out as one long row.', 'The difference: flatten gives a copy, so changing it leaves the grid alone. ravel gives a view when it can, so changing it changes the grid too.'],
        qs: [
          t => ({ task: 'Make <code>flat</code>: <code>m</code> as one row, using flatten.', given: [['m', A(t.grid(t.int(2, 3), t.int(2, 4), 1, 9))]], name: 'flat', want: 'm.flatten()', use: [/flatten/, 'Use flatten().'], hint: 'flatten is a method, so it has brackets.', sol: 'flat = m.flatten()' }),
          t => ({ task: 'Make <code>f</code> with flatten, then set the first value of <code>f</code> to 100. <code>m</code> must not change.', given: [['m', A(t.grid(2, 3, 1, 9))]], check: `if "f" not in g:\n    result = [False, "There is no variable called f yet."]\nelif not _compare(g["m"], ref["m"]):\n    result = [False, "m changed, so f is not a copy."]\nelse:\n    w = ref["m"].flatten()\n    w[0] = 100\n    result = [True, ""] if _compare(g["f"], w) else [False, "f is " + repr(g["f"]) + ", and that isn't right."]\n`, use: [/flatten/, 'Use flatten().'], hint: 'flatten gives a copy, so it is safe to change.', sol: 'f = m.flatten()\nf[0] = 100' }),
          t => ({ task: 'Make <code>r</code> with ravel, then set the first value of <code>r</code> to 100. This time <code>m</code> changes too, so check that m[0, 0] is now 100.', given: [['m', A(t.grid(2, 3, 1, 9))]], check: `w = ref["m"].copy()\nw[0, 0] = 100\nif "r" not in g:\n    result = [False, "There is no variable called r yet."]\nelif not _compare(g["m"], w):\n    result = [False, "m[0, 0] isn't 100. Did you use ravel, and change r rather than m?"]\nelse:\n    result = [True, ""] if _compare(g["r"], w.ravel()) else [False, "r is " + repr(g["r"]) + ", and that isn't right."]\n`, use: [/ravel/, 'Use ravel().'], hint: 'ravel gives a view, so the change shows up in m.', sol: 'r = m.ravel()\nr[0] = 100' }),
        ] },
      { id: 'help', title: 'How to access the docstring for more information', anchor: 'how-to-access-the-docstring-for-more-information', pic: null,
        explain: ['Every NumPy function comes with its own instructions, called a docstring. <code>help(np.linspace)</code> prints them.', 'Reading them is how you find out what a function can do. Run help, read the output under the town, and find the answer there.'],
        qs: [
          () => ({ task: 'Run <code>help(np.linspace)</code> and find the parameter that decides whether the stop value is included. Put its name, as a string, into <code>answer</code>.', given: [], name: 'answer', want: '"endpoint"', hint: 'Look in the Parameters part of the help text for a True/False option about the stop value.', sol: 'import numpy as np\nhelp(np.linspace)\nanswer = "endpoint"' }),
          () => ({ task: 'Run <code>help(np.unique)</code> and find the parameter that gives how many times each value appears. Put its name, as a string, into <code>answer</code>.', given: [], name: 'answer', want: '"return_counts"', hint: 'It starts with return_.', sol: 'import numpy as np\nhelp(np.unique)\nanswer = "return_counts"' }),
          () => ({ task: 'Run <code>help(np.concatenate)</code> and find the parameter that picks which direction the arrays are joined along. Put its name, as a string, into <code>answer</code>.', given: [], name: 'answer', want: '"axis"', hint: 'You met it in sum(...) too.', sol: 'import numpy as np\nhelp(np.concatenate)\nanswer = "axis"' }),
        ] },
      { id: 'formulas', title: 'Working with mathematical formulas', anchor: 'working-with-mathematical-formulas', pic: 'mse',
        explain: ['Because arrays do maths on every value at once, a formula can be written almost as it looks on paper.', 'Mean squared error measures how wrong a model\'s guesses are: take each guess minus the right answer, square it, and average. With arrays that is one line, no loop.'],
        qs: [
          t => { const n = t.int(4, 6); return { task: 'Make <code>mse</code>, the mean squared error between <code>predictions</code> and <code>labels</code>, in one line with no loop.', given: [['predictions', A(t.ints(n, 1, 9))], ['labels', A(t.ints(n, 1, 9))]], name: 'mse', want: 'np.mean((predictions - labels) ** 2)', ban: [/\bfor\b/, 'Do it with array maths, not a loop.'], hint: 'Subtract, square with ** 2, then take the mean.', sol: 'import numpy as np\nmse = np.mean((predictions - labels) ** 2)' }; },
          t => { const n = t.int(4, 6); return { task: 'Make <code>mae</code>: the average of the absolute differences between <code>predictions</code> and <code>labels</code>.', given: [['predictions', A(t.ints(n, 1, 9))], ['labels', A(t.ints(n, 1, 9))]], name: 'mae', want: 'np.mean(np.abs(predictions - labels))', ban: [/\bfor\b/, 'Do it with array maths, not a loop.'], hint: 'np.abs removes the minus signs.', sol: 'import numpy as np\nmae = np.mean(np.abs(predictions - labels))' }; },
          t => { const n = t.int(4, 6); return { task: 'Make <code>rmse</code>: the square root of the mean squared error between <code>predictions</code> and <code>labels</code>.', given: [['predictions', A(t.flts(n, 1, 9))], ['labels', A(t.flts(n, 1, 9))]], name: 'rmse', want: 'np.sqrt(np.mean((predictions - labels) ** 2))', hint: 'Work out the mean squared error, then np.sqrt.', sol: 'import numpy as np\nrmse = np.sqrt(np.mean((predictions - labels) ** 2))' }; },
        ] },
      { id: 'save', title: 'How to save and load NumPy objects', anchor: 'how-to-save-and-load-numpy-objects', pic: null,
        explain: ['<code>np.save("name", a)</code> writes an array to a file called name.npy, and <code>np.load("name.npy")</code> reads it back.', '<code>np.savez</code> saves several arrays in one .npz file. <code>np.savetxt</code> and <code>np.loadtxt</code> use plain text, like a CSV file when you add <code>delimiter=","</code>.'],
        qs: [
          t => ({ task: 'Save <code>a</code> to a file called scores.npy with np.save, then load it back into <code>loaded</code>.', given: [['a', A(t.ints(5, 1, 99))]], hidden: 'import os as _os\nfor _f in ("scores.npy", "scores.npy.npy"):\n    _os.path.exists(_f) and _os.remove(_f)\ndel _f', check: `import os\nif "loaded" not in g:\n    result = [False, "There is no variable called loaded yet."]\nelif not os.path.exists("scores.npy"):\n    result = [False, "There is no file called scores.npy. np.save adds .npy for you, so save as \\"scores\\"."]\nelse:\n    result = [True, ""] if _compare(g["loaded"], ref["a"]) else [False, "loaded doesn't match a."]\n`, use: [/np\.save\b|np\.save\s*\(/, 'Use np.save.'], hint: 'np.save("scores", a) makes scores.npy. Then np.load("scores.npy").', sol: 'import numpy as np\nnp.save("scores", a)\nloaded = np.load("scores.npy")' }),
          t => ({ task: 'Save <code>m</code> to table.csv with np.savetxt, using commas, then load it back into <code>back</code> with np.loadtxt.', given: [['m', A(t.grid(3, 3, 1, 9))]], hidden: 'import os as _os\n_os.path.exists("table.csv") and _os.remove("table.csv")', check: `import os\nif "back" not in g:\n    result = [False, "There is no variable called back yet."]\nelif not os.path.exists("table.csv"):\n    result = [False, "There is no file called table.csv."]\nelif "," not in open("table.csv").read():\n    result = [False, "table.csv has no commas. Add delimiter=\\",\\"."]\nelse:\n    result = [True, ""] if _compare(g["back"], ref["m"]) else [False, "back doesn't match m."]\n`, use: [/savetxt/, 'Use np.savetxt.'], hint: 'Both functions take delimiter=",".', sol: 'import numpy as np\nnp.savetxt("table.csv", m, delimiter=",")\nback = np.loadtxt("table.csv", delimiter=",")' }),
          t => ({ task: 'Save <code>a</code> and <code>b</code> together in both.npz with np.savez, load the file, and put the array saved as b into <code>got_b</code>.', given: [['a', A(t.ints(4, 1, 9))], ['b', A(t.ints(4, 10, 30))]], hidden: 'import os as _os\n_os.path.exists("both.npz") and _os.remove("both.npz")', check: `import os\nif "got_b" not in g:\n    result = [False, "There is no variable called got_b yet."]\nelif not os.path.exists("both.npz"):\n    result = [False, "There is no file called both.npz."]\nelse:\n    result = [True, ""] if _compare(g["got_b"], ref["b"]) else [False, "got_b doesn't match b."]\n`, use: [/savez/, 'Use np.savez.'], hint: 'Name the arrays when saving: np.savez("both", a=a, b=b). The loaded file works like a dictionary.', sol: 'import numpy as np\nnp.savez("both", a=a, b=b)\ndata = np.load("both.npz")\ngot_b = data["b"]' }),
        ] },
      { id: 'plot', title: 'Plotting arrays with Matplotlib', anchor: 'plotting-arrays-with-matplotlib', pic: null,
        explain: ['Matplotlib draws graphs. Load it with <code>import matplotlib.pyplot as plt</code>, then <code>plt.plot(a)</code> draws a line through the values of a.', 'Call plt.plot again to add more lines to the same graph. When you press Check, your graph appears under the answer.'],
        qs: [
          t => ({ task: 'Draw <code>a</code> as a line graph with Matplotlib.', given: [['a', A(t.ints(t.int(5, 8), 1, 20))]], hidden: 'import os as _os\n_os.environ["MPLBACKEND"] = "Agg"\nimport sys as _sys\nif "matplotlib.pyplot" in _sys.modules:\n    _sys.modules["matplotlib.pyplot"].close("all")', check: 'import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as plt\nimport io, base64\nlines = plt.gca().get_lines()\nok = any(_compare(np.asarray(l.get_ydata()), ref["a"]) for l in lines)\nbuf = io.BytesIO()\nplt.gcf().savefig(buf, format="png", dpi=80)\npng = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()\nresult = [True, "", png] if ok else [False, "There is no line with the values of a on the graph." if lines else "There is no graph yet. Did you call plt.plot?", png]\n', hint: 'plt.plot(a) is enough.', sol: 'import matplotlib.pyplot as plt\nplt.plot(a)' }),
          t => { const n = t.int(4, 6); return { task: 'Draw <code>actual</code> and <code>predicted</code> as two lines on the same graph.', given: [['actual', A(t.ints(n, 50, 99))], ['predicted', A(t.ints(n, 50, 99))]], hidden: 'import os as _os\n_os.environ["MPLBACKEND"] = "Agg"\nimport sys as _sys\nif "matplotlib.pyplot" in _sys.modules:\n    _sys.modules["matplotlib.pyplot"].close("all")', check: 'import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as plt\nimport io, base64\nlines = plt.gca().get_lines()\nhas = lambda v: any(_compare(np.asarray(l.get_ydata()), v) for l in lines)\nok = has(ref["actual"]) and has(ref["predicted"])\nbuf = io.BytesIO()\nplt.gcf().savefig(buf, format="png", dpi=80)\npng = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()\nresult = [True, "", png] if ok else [False, "The graph needs one line for actual and one for predicted.", png]\n', hint: 'Call plt.plot twice, once for each array.', sol: 'import matplotlib.pyplot as plt\nplt.plot(actual)\nplt.plot(predicted)' }; },
        ] },
    ],
  };

  const COURSES = { numpy };

  // ---------- turning a question into what the page and Python need ----------
  function build(course, unit, qi, seed) {
    const gen = unit.qs[qi % unit.qs.length];
    const q = gen(tools(rng(seed)));
    const given = q.given || [];
    const shown = given.map(([n, v]) => `${n} = ${v}`).join('\n');
    const data = 'import numpy as _np\n' + given.map(([n, v]) => `${n} = ${v.replace(/\bnp\./g, '_np.')}`).join('\n') + '\n';
    const prelude = (q.hidden ? q.hidden + '\n' : '') + data;
    return Object.assign({}, q, { shown, prelude, checkCode: checkScript(q, data) });
  }

  // ---------- progress, kept on this device ----------
  function prog(course) { try { return JSON.parse(localStorage.getItem('ct-course-' + course.id) || '{}'); } catch (e) { return {}; } }
  function saveProg(course, p) { try { localStorage.setItem('ct-course-' + course.id, JSON.stringify(p)); } catch (e) { /* ignore */ } }
  function unitDone(course, p, u) { return ((p[u.id] && p[u.id].right) || 0) >= course.need; }

  // ---------- pages ----------
  function overview(el, course, pageId) {
    const p = prog(course), done = course.units.filter(u => unitDone(course, p, u)).length;
    const next = course.units.find(u => !unitDone(course, p, u));
    el.insertAdjacentHTML('beforeend', `<div class="cprog"><div class="cbar"><i style="width:${Math.round(done / course.units.length * 100)}%"></i></div><span>${done} of ${course.units.length} parts done</span>${next ? `<a class="btn go" href="#${pageId(next)}">${done ? 'Carry on' : 'Start'}: ${esc(next.title)}</a>` : '<b class="cdone">Course finished</b>'}</div>
      <ol class="pathlist">${course.units.map(u => { const r = (p[u.id] && p[u.id].right) || 0; return `<li><a href="#${pageId(u)}" class="${unitDone(course, p, u) ? 'done' : ''}"><span class="pst">Part ${course.units.indexOf(u) + 1} of the docs guide</span><b>${esc(u.title)}</b><span class="pn">${Math.min(r, course.need)} of ${course.need} questions right · ${u.qs.length} kinds of question</span><span class="pk">${unitDone(course, p, u) ? '✓' : ''}</span></a></li>`; }).join('')}</ol>
      <p class="pnote">${esc(course.skipped)}</p>`);
  }

  function unitPage(el, course, unit, makeLab) {
    const docsUrl = course.docs + '#' + unit.anchor;
    const p = prog(course), up = p[unit.id] || (p[unit.id] = { right: 0, kinds: {} });
    el.insertAdjacentHTML('beforeend', `
      <div class="cexplain">${unit.explain.map(x => `<p>${x}</p>`).join('')}${unit.pic && PIC[unit.pic] ? `<div class="cpic">${PIC[unit.pic]()}</div>` : ''}<a class="clink" href="${docsUrl}" target="_blank" rel="noopener">Read this part of the NumPy docs</a></div>
      <div id="clab"></div>`);
    // The question card sits at the top of the lab, so it stays on screen while you type.
    const card = document.createElement('div');
    card.className = 'cq';
    card.innerHTML = `<div class="cqhead"><b class="cqn"></b><span class="cqp"></span></div>
        <div class="cqtask"></div>
        <div class="cqgiven"></div>
        <div class="cqbtns"><button class="btn go" data-c="check">Check my code</button><button class="btn" data-c="fresh">New numbers</button><button class="btn" data-c="next">Next question</button></div>
        <div class="cqres" aria-live="polite"></div>`;
    let qi = up.at || 0, seed = up.seed || Math.floor(Math.random() * 1e9), q = null, tries = 0;
    const lab = makeLab(el.querySelector('#clab'), build(course, unit, qi, seed).prelude, card);
    const $ = s => card.querySelector(s);
    function render() {
      q = build(course, unit, qi, seed);
      tries = 0;
      $('.cqn').textContent = `Question ${(qi % unit.qs.length) + 1} of ${unit.qs.length}`;
      $('.cqp').textContent = `${Math.min(up.right, course.need)} of ${course.need} right${unitDone(course, p, unit) ? ' · part done ✓' : ''}`;
      $('.cqtask').innerHTML = q.task;
      $('.cqgiven').innerHTML = q.shown ? `<div class="cqlbl">Already set up for you (you don't type this):</div><pre class="math">${esc(q.shown)}</pre>` : '<div class="cqlbl">No data is given for this one.</div>';
      $('.cqres').innerHTML = '';
      lab.setPrelude(q.prelude);
      up.at = qi; up.seed = seed; saveProg(course, p);
    }
    async function check() {
      const code = lab.code();
      const res = $('.cqres');
      if (!code.trim()) { res.innerHTML = '<div class="pverdict no">Write your code in the editor first.</div>'; return; }
      res.innerHTML = '<div class="pverdict">Checking with real Python...</div>';
      const r = await lab.check(q.checkCode);
      let ok = false, msg = '', png = '';
      if (r.failed) msg = 'Real Python could not start. Check your internet connection and try again.';
      else if (r.error) msg = `Your code stopped with a ${esc(r.error.type)} on line ${r.error.line}. The creature in the town explains it.`;
      else if (!r.result) msg = 'The check could not run.';
      else { ok = !!r.result[0]; msg = esc(r.result[1] || ''); png = r.result[2] || ''; }
      if (ok && q.use && !q.use[0].test(code)) { ok = false; msg = esc(q.use[1]); }
      if (ok && q.ban && q.ban[0].test(code)) { ok = false; msg = esc(q.ban[1]); }
      if (ok) {
        up.right = (up.right || 0) + 1; up.kinds[qi % unit.qs.length] = 1; saveProg(course, p);
        res.innerHTML = `<div class="pverdict ok">Right! ${unitDone(course, p, unit) && up.right === course.need ? 'That finishes this part of the docs.' : 'Try the next question, or New numbers to practise this one again.'}</div>`;
        $('.cqp').textContent = `${Math.min(up.right, course.need)} of ${course.need} right${unitDone(course, p, unit) ? ' · part done ✓' : ''}`;
      } else {
        tries++;
        res.innerHTML = `<div class="pverdict no">Not yet. ${msg}</div>${tries >= 1 && q.hint ? `<div class="cqhint"><b>Hint:</b> ${esc(q.hint)}</div>` : ''}`;
      }
      if (png) res.insertAdjacentHTML('beforeend', `<img class="cqplot" alt="Your graph" src="${png}">`);
    }
    $('[data-c=check]').onclick = check;
    $('[data-c=fresh]').onclick = () => { seed = Math.floor(Math.random() * 1e9); render(); };
    $('[data-c=next]').onclick = () => { qi = (qi + 1) % unit.qs.length; seed = Math.floor(Math.random() * 1e9); lab.load(''); render(); };
    render();
  }

  const api = { COURSES, build, overview, unitPage, prog, unitDone, tools, rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.Courses = api;
})();
