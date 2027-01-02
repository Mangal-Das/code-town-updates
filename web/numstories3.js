/* Code Town: NumPy course stories, third batch: parts 15 to 23 of the beginners' guide.
   Built with the same scenes as numstories.js. Original pictures and words. */
(function () {
  'use strict';
  if (!window.Stories || !Stories._ns) return;
  const { Scene, story } = Stories._ns, N = Stories.NUMPY;
  const last = S => S.snap('Your turn. Drag the slider to go through it again, then try it in Learn and practise.', "Your turn. Drag the slider to go through it again at your own pace, then try it yourself in Learn and practise.");
  const def = (unit, id, chip, title, formula, build) => { const S = Scene(); build(S); last(S); story(id, title, S, formula); (N[unit] = N[unit] || []).push([id, chip]); };

  // ================= Part 15: random numbers =================
  def('random', 'np-rng', 'np.random.default_rng(seed)', 'A number machine you can repeat: default_rng', '<code>rng = np.random.default_rng(42)</code> makes a random number generator. The same seed gives the same numbers every time.', S => {
    S.box('m', 0, 1.6, 3, 1.6).text('mt', 'rng', 1.5, 2.6, { cls: 'nbig', anchor: 'middle' }).text('ms', 'seed 42', 1.5, 3.05, { cls: 'nsmall', anchor: 'middle' }).code('lc', 'rng = np.random.default_rng(42)', 0, 4.7);
    S.snap('default_rng makes a random number machine. The seed is its starting point.', "n p dot random dot default r n g makes a random number machine. The seed, forty two here, is its starting point.");
    S.row('r', [0.77, 0.44, 0.86], 4, 1.3, { tone: 'hi' }).text('t1', 'run 1', 4, 0.95, { cls: 'nsmall' });
    S.snap('Ask it for numbers and out they come.', "Ask it for some numbers, and out they come.");
    S.row('q', [0.77, 0.44, 0.86], 4, 3, { tone: 'hi' }).text('t2', 'run 2, same seed', 4, 2.75, { cls: 'nsmall' });
    S.snap('Start again with the same seed, and you get exactly the same numbers. Great for checking your work.', "Start again with the same seed, and you get exactly the same numbers. That's very useful when you want to check your work.");
    S.put('ms', { t: 'no seed' }).row('q', ['0.13', '0.95', '0.31'], 4, 3, { tone: 'blue' }).put('t2', { t: 'run 2, no seed' });
    S.snap('With no seed, you get different numbers each time.', "With no seed at all, you get different numbers every time.");
  });
  def('random', 'np-integers', 'rng.integers(low, high, size)', 'Random whole numbers: rng.integers', '<code>rng.integers(0, 10, size=5)</code> picks 5 whole numbers from 0 up to 9. <code>high</code> is left out unless <code>endpoint=True</code>.', S => {
    for (let v = 0; v <= 10; v++) S.text('t' + v, String(v), v * 0.8 + 0.4, 1.9, { cls: 'nsmall', anchor: 'middle' });
    S.arrow('ax', 0, 1.4, 9.2, 1.4).code('lc', 'rng.integers(0, 10, size=5)', 0, 4.4);
    S.put('x10', { k: 'cell', x: 8, y: 0.2, w: 0.8, h: 0.8, v: '10', tone: 'bad' });
    S.snap('rng.integers(0, 10) picks from 0 up to 9. The 10 itself is left out.', "r n g dot integers, zero, ten, picks whole numbers from zero up to nine. Ten itself is left out.");
    [7, 0, 3, 9, 3].forEach((v, k) => S.put('p' + k, { k: 'cell', x: k * 1.1, y: 2.6, v: String(v), tone: 'hi' }));
    S.snap('size=5 asks for five of them. Numbers can repeat.', "Size equals five asks for five of them. The same number can come up twice.");
    S.put('x10', { tone: 'good' }).put('lc', { t: 'endpoint=True  →  10 can be picked too' });
    S.snap('With endpoint=True, the high number can be picked too.', "With endpoint equals true, the high number can be picked too.");
  });
  def('random', 'np-random', 'rng.random(size)', 'Random decimals from 0 to 1: rng.random', '<code>rng.random(3)</code> gives 3 decimals, each at least 0 and less than 1.', S => {
    S.arrow('ax', 0, 1.4, 8.8, 1.4).text('t0', '0', 0.2, 1.9, { cls: 'nsmall', anchor: 'middle' }).text('t1', '1', 8.2, 1.9, { cls: 'nsmall', anchor: 'middle' }).code('lc', 'rng.random(3)', 0, 3.8);
    S.snap('rng.random picks decimals between 0 and 1.', "r n g dot random picks decimals between zero and one.");
    [0.27, 0.62, 0.91].forEach((v, k) => { S.put('d' + k, { k: 'dot', x: 0.2 + v * 8, y: 1.4, r: 0.2, tone: 'hi' }); S.put('c' + k, { k: 'cell', x: k * 1.6, y: 2.2, w: 1.4, v: String(v), tone: 'hi' }); });
    S.snap('Each one lands somewhere on the line. 0 can come up, 1 never does.', "Each one lands somewhere along the line. Zero can come up, but one never does.");
    S.put('lc', { t: 'rng.random((2, 3))  →  a 2 by 3 grid of them' });
    S.snap('Give a shape like (2, 3) to get a whole grid of them.', "Give it a shape, like two by three, and you get a whole grid of them.");
  });

  // ================= Part 16: unique =================
  const UA = [3, 1, 3, 2, 1, 3];
  def('unique', 'np-unique', 'np.unique(a)', 'One of each, in order: np.unique', '<code>np.unique(a)</code> gives each different value once, sorted.', S => {
    S.row('a', UA, 0, 1, { tone: 'teal', idx: true }).code('lc', 'np.unique(a)', 0, 3.2);
    S.snap('a has some values that repeat.', "a has some values that repeat. Three, one, three, two, one, three.");
    UA.forEach((v, i) => S.put('a' + i, { tone: ['', 'blue', 'hi', 'teal'][v] }));
    S.snap('Group the copies of each value together.', "Group the copies of each value together. The ones. The twos. The threes.");
    [1, 2, 3].forEach((v, k) => S.put('u' + k, { k: 'cell', x: k * 1.1, y: 4.2, v: String(v), tone: ['', 'blue', 'hi', 'teal'][v] }));
    S.put('lc', { y: 3.6, t: 'np.unique(a)  →  [1 2 3]' });
    S.snap('Keep one of each, sorted: [1, 2, 3].', "Keep just one of each, in sorted order. One, two, three.");
  });
  def('unique', 'np-unique-index', 'return_index=True', 'Where did each first appear? return_index', '<code>np.unique(a, return_index=True)</code> also gives the spot where each value <b>first</b> appears.', S => {
    S.row('a', UA, 0, 1, { tone: 'teal', idx: true }).row('u', [1, 2, 3], 0, 4.2, { tone: 'hi' }).code('lc', 'np.unique(a, return_index=True)', 0, 3.6);
    S.snap('Now we also ask where each value first appears.', "Now we also ask: where does each value first appear?");
    [[1, 1], [2, 3], [3, 0]].forEach(([v, i], k) => { S.put('a' + i, { tone: 'hi' }); S.put('x' + k, { k: 'cell', x: k * 1.1, y: 5.5, v: String(i), tone: 'good' }); S.snap(`${v} first appears at spot ${i}.`, `${v} first appears at spot ${i}.`); });
    S.put('lc', { t: 'values [1 2 3], first spots [1 3 0]' });
    S.snap('You get two arrays: the values, and their first spots.', "So you get two arrays back. The values, and their first spots.");
  });
  def('unique', 'np-unique-counts', 'return_counts=True', 'How many of each? return_counts', '<code>np.unique(a, return_counts=True)</code> also says how many times each value appears.', S => {
    S.row('a', UA, 0, 1, { tone: 'teal' }).row('u', [1, 2, 3], 0, 4.2, { tone: 'hi' }).code('lc', 'np.unique(a, return_counts=True)', 0, 3.6);
    S.snap('How many times does each value appear?', "And how many times does each value appear?");
    [[1, [1, 4]], [2, [3]], [3, [0, 2, 5]]].forEach(([v, spots], k) => { UA.forEach((_, i) => S.put('a' + i, { tone: spots.includes(i) ? 'hi' : 'teal' })); S.put('n' + k, { k: 'cell', x: k * 1.1, y: 5.5, v: String(spots.length), tone: 'good' }); S.snap(`${v} appears ${spots.length} time${spots.length > 1 ? 's' : ''}.`, `${v} appears ${spots.length === 1 ? 'once' : spots.length + ' times'}.`); });
    S.put('lc', { t: 'values [1 2 3], counts [2 1 3]' });
    S.snap('Counts: [2, 1, 3]. They add up to the size of a, 6.', "The counts are two, one, three. And they add up to six, the size of a.");
  });
  def('unique', 'np-unique-axis', 'axis=0', 'Unique rows: axis=0', '<code>np.unique(grid, axis=0)</code> treats each <b>row</b> as one item and drops repeated rows.', S => {
    S.grid('g', [[1, 2], [3, 4], [1, 2]], 0, 1, { tone: 'teal' }).code('lc', 'np.unique(grid, axis=0)', 0, 4.6);
    S.snap('A grid where the first and last rows are the same.', "Here's a grid where the first and last rows are the same.");
    S.put('g0_0', { tone: 'hi' }).put('g0_1', { tone: 'hi' }).put('g2_0', { tone: 'hi' }).put('g2_1', { tone: 'hi' });
    S.snap('With axis=0, each whole row counts as one item.', "With axis equals zero, each whole row counts as one item.");
    S.put('g2_0', { op: 0, x: 3 }).put('g2_1', { op: 0, x: 4.1 }).put('lc', { t: 'np.unique(grid, axis=0)  →  [[1 2] [3 4]]' });
    S.snap('The repeated row is dropped: two rows left.', "The repeated row is dropped. Two rows are left.");
  });

  // ================= Part 17: transpose =================
  const TG = [[1, 2, 3], [4, 5, 6]];
  def('transpose', 'np-T', 'a.T', 'Rows become columns: a.T', '<code>a.T</code> swaps rows and columns: the value at (r, c) moves to (c, r). Shape (2, 3) becomes (3, 2).', S => {
    S.grid('g', TG, 0, 1, { tone: 'teal', each: (v, r) => ({ tone: r ? 'blue' : 'teal' }) }).code('lc', 'a.shape  →  (2, 3)', 0, 4.6);
    S.snap('a has 2 rows: the green row and the blue row.', "a has two rows. The green row on top, and the blue row below.");
    TG.forEach((row, r) => row.forEach((_, c) => S.put(`g${r}_${c}`, { x: r * 1.1, y: 1 + c * 1.1 })));
    S.put('lc', { t: 'a.T.shape  →  (3, 2)' });
    S.snap('a.T turns each row into a column. The green row is now the first column.', "a dot T turns each row into a column. The green row is now the first column, and the blue row is the second. The shape becomes three by two.");
  });
  def('transpose', 'np-transpose', 'a.transpose(axes)', 'Choosing the new order of directions: a.transpose', '<code>a.transpose()</code> reverses the directions like <code>a.T</code>. <code>a.transpose(1, 0, 2)</code> puts them in the order you list.', S => {
    S.row('s', ['2', '3', '4'], 0, 1, { tone: 'teal', gap: 1.8, each: (v, i) => ({ sub: 'axis ' + i }) }).code('lc', 'a.shape  →  (2, 3, 4)', 0, 3.2);
    S.snap('A 3D array has three directions: sizes 2, 3 and 4.', "A three dimensional array has three directions. Sizes two, three and four.");
    S.put('s0', { x: 3.6 }).put('s2', { x: 0 }).put('lc', { t: 'a.transpose().shape  →  (4, 3, 2)' });
    S.snap('a.transpose() with no order reverses them all: (4, 3, 2).', "a dot transpose with no order reverses them all. Four, three, two.");
    S.put('s0', { x: 1.8 }).put('s1', { x: 0 }).put('s2', { x: 3.6 }).put('lc', { t: 'a.transpose(1, 0, 2).shape  →  (3, 2, 4)' });
    S.snap('a.transpose(1, 0, 2) puts axis 1 first, then axis 0, then axis 2: (3, 2, 4).', "a dot transpose one, zero, two, puts axis one first, then axis zero, then axis two. Three, two, four.");
  });
  def('transpose', 'np-T-vs-reshape', 'a.reshape(c, r) is not the transpose', 'Same shape, different boxes: reshape is not .T', '<code>a.reshape(3, 2)</code> refills in reading order; <code>a.T</code> swaps rows and columns. Same shape, different layout.', S => {
    S.grid('g', TG, 0, 1, { tone: 'teal' }).grid('h', TG, 4.5, 1, { tone: 'blue' }).text('l1', 'a.T', 0, 0.55, { cls: 'ncode' }).text('l2', 'a.reshape(3, 2)', 4.5, 0.55, { cls: 'ncode' });
    S.snap('Two copies of a, both heading for shape (3, 2).', "Two copies of a. Both are heading for the shape three by two.");
    TG.forEach((row, r) => row.forEach((_, c) => S.put(`g${r}_${c}`, { x: r * 1.1, y: 1 + c * 1.1 })));
    S.snap('a.T: rows become columns. First column 1, 2, 3.', "On the left, a dot T. Rows become columns. The first column is one, two, three.");
    [1, 2, 3, 4, 5, 6].forEach((v, i) => { const r = Math.floor((v - 1) / 3), c = (v - 1) % 3; S.put(`h${r}_${c}`, { x: 4.5 + (i % 2) * 1.1, y: 1 + Math.floor(i / 2) * 1.1 }); });
    S.snap('reshape(3, 2) just refills in reading order: 1 2, then 3 4, then 5 6. Not the same!', "On the right, reshape three, two, just refills in reading order. One, two. Then three, four. Then five, six. Same shape, but a different layout.");
  });

  // ================= Part 18: flip =================
  def('flip', 'np-flip', 'np.flip(a, axis=None)', 'Back to front: np.flip', '<code>np.flip(a)</code> reverses the order along every direction.', S => {
    S.row('a', [1, 2, 3, 4], 0, 1, { tone: 'teal' }).code('lc', 'np.flip(a)', 0, 2.8);
    S.snap('A row: 1, 2, 3, 4.', "A row. One, two, three, four.");
    [0, 1, 2, 3].forEach(i => S.put('a' + i, { x: (3 - i) * 1.1, tone: 'hi' })); S.put('lc', { t: 'np.flip(a)  →  [4 3 2 1]' });
    S.snap('np.flip reverses it: 4, 3, 2, 1.', "n p dot flip reverses it. Four, three, two, one.");
    S.del('a*'); S.grid('g', [[1, 2], [3, 4]], 0, 1, { tone: 'teal' }).put('lc', { y: 3.8, t: 'np.flip(grid)' });
    S.snap('For a grid, with no axis, it flips in every direction.', "For a grid, with no axis, it flips in every direction at once.");
    [[0, 0], [0, 1], [1, 0], [1, 1]].forEach(([r, c]) => S.put(`g${r}_${c}`, { x: (1 - c) * 1.1, y: 1 + (1 - r) * 1.1, tone: 'hi' })); S.put('lc', { t: 'np.flip(grid)  →  [[4 3] [2 1]]' });
    S.snap('Top becomes bottom and left becomes right: [[4, 3], [2, 1]].', "Top becomes bottom, and left becomes right. Four, three. Two, one.");
  });
  def('flip', 'np-flip-axis', 'Reverse one row or column', 'Flip just one way: axis=0 or axis=1', '<code>np.flip(g, axis=0)</code> reverses the order of rows. <code>axis=1</code> reverses inside each row. <code>g[1] = np.flip(g[1])</code> flips one row only.', S => {
    S.grid('g', [[1, 2, 3], [4, 5, 6]], 0, 1, { tone: 'teal', each: (v, r) => ({ tone: r ? 'blue' : 'teal' }) }).code('lc', 'np.flip(g, axis=0)', 0, 3.6);
    S.snap('A grid with two rows.', "A grid with two rows.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { y: 1 + (1 - r) * 1.1 })));
    S.snap('axis=0 swaps the order of the rows: the blue row goes on top.', "Axis zero swaps the order of the rows. The blue row goes on top.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { y: 1 + r * 1.1, x: (2 - c) * 1.1 }))); S.put('lc', { t: 'np.flip(g, axis=1)' });
    S.snap('axis=1 keeps the rows in place and reverses inside each one.', "Axis one keeps the rows where they are, and reverses inside each one.");
    [0, 1, 2].forEach(c => S.put(`g0_${c}`, { x: c * 1.1 })); S.put('lc', { t: 'g[1] = np.flip(g[1])   only row 1 flipped' });
    S.snap('To flip just one row, flip that row and put it back: g[1] = np.flip(g[1]).', "To flip just one row, flip that row and put it back. g of one equals n p dot flip of g of one.");
  });

  // ================= Part 19: flatten and ravel =================
  def('flatten', 'np-flatten', 'a.flatten()', 'Grid to one row, as a copy: a.flatten()', '<code>a.flatten()</code> lays every value in one row, in reading order, as a <b>new copy</b>.', S => {
    S.grid('g', [[1, 2, 3], [4, 5, 6]], 0, 1, { tone: 'teal' }).code('lc', 'f = a.flatten()', 0, 4.6);
    S.snap('A 2 by 3 grid.', "A two by three grid.");
    [[1, 2, 3], [4, 5, 6]].forEach((row, r) => row.forEach((v, c) => S.put(`f${r}_${c}`, { k: 'cell', x: (r * 3 + c) * 1.1, y: 3.4, v: String(v), tone: 'blue' })));
    S.snap('flatten copies every value into one row, in reading order.', "Flatten copies every value into one long row, in reading order.");
    S.put('f0_0', { v: '99', tone: 'hi' }).put('lc', { y: 5.3, t: 'f[0] = 99   →   a is unchanged' });
    S.snap('It is a copy, so changing f does not change a.', "It's a copy. So changing f does not change a.");
  });
  def('flatten', 'np-ravel', 'a.ravel()', 'Grid to one row, sharing boxes: a.ravel()', '<code>a.ravel()</code> also gives one row, but usually as a <b>view</b>: change it and a changes too.', S => {
    S.grid('g', [[1, 2, 3], [4, 5, 6]], 0, 1, { tone: 'teal' }).code('lc', 'r = a.ravel()', 0, 4.6);
    S.snap('The same grid.', "The same grid again.");
    [[1, 2, 3], [4, 5, 6]].forEach((row, r) => row.forEach((v, c) => S.put(`f${r}_${c}`, { k: 'cell', x: (r * 3 + c) * 1.1, y: 3.4, v: String(v), tone: 'ghost' })));
    S.snap('ravel shows the values in one row, but it looks at the same boxes.', "Ravel shows the values in one row too. But it looks at the very same boxes.");
    S.put('f0_0', { v: '99', tone: 'hi' }).put('g0_0', { v: '99', tone: 'hi' }).put('lc', { y: 5.3, t: 'r[0] = 99   →   a[0, 0] is 99 too' });
    S.snap('So changing r changes a as well. ravel is faster because it does not copy.', "So changing r changes a as well. Ravel is faster, because it doesn't copy anything.");
  });

  // ================= Part 20: help =================
  def('help', 'np-help', 'help(object)', 'Asking Python about a tool: help()', '<code>help(np.sort)</code> prints the tool\'s own explanation: what it does, its parameters and examples.', S => {
    S.code('lc', 'help(np.sort)', 0, 1);
    S.snap('Not sure what a tool does? Ask Python with help().', "Not sure what a tool does? Ask Python, with help.");
    S.box('bk', 0, 1.6, 7, 3.2).text('b1', 'sort(a, axis=-1, kind=None, order=None)', 0.2, 2.2, { cls: 'ncode' }).text('b2', 'Return a sorted copy of an array.', 0.2, 2.9, { cls: 'ntx' }).text('b3', 'Parameters: a, axis, kind, order ...', 0.2, 3.6, { cls: 'nsmall' }).text('b4', 'Examples: >>> np.sort(a) ...', 0.2, 4.3, { cls: 'nsmall' });
    S.snap('It opens the built-in guide: how to call it, what it does, its parameters and examples.', "It opens the tool's own guide. How to call it, what it does, its parameters, and some examples.");
  });
  def('help', 'np-doc', 'object.__doc__', 'The guide as a string: __doc__', '<code>np.sort.__doc__</code> is the same explanation, stored as a string you can print.', S => {
    S.code('lc', 'print(np.sort.__doc__)', 0, 1);
    S.snap('Every function keeps its guide in a hidden string called __doc__.', "Every function keeps its guide in a hidden string, called dunder doc.");
    S.box('bk', 0, 1.6, 6, 1.6).text('b1', '"Return a sorted copy of an array. ..."', 0.2, 2.5, { cls: 'ncode' });
    S.snap('Print it, and you see the same text help() shows.', "Print it, and you see the same text that help shows.");
    S.code('l2', 'def double(x):  """Doubles x."""', 0, 4).code('l3', 'double.__doc__  →  "Doubles x."', 0, 4.8);
    S.snap('Your own functions get one too, from the text in triple quotes at the top.', "Your own functions get one too. It comes from the text in triple quotes, at the top of the function.");
  });
  def('help', 'np-qmark', '? and ?? (IPython and Jupyter)', 'Quick questions in Jupyter: ? and ??', 'In IPython or Jupyter, <code>np.sort?</code> shows the guide and <code>np.sort??</code> also shows the source code when it can.', S => {
    S.code('lc', 'np.sort?', 0, 1);
    S.snap('In a Jupyter notebook, put ? after a name.', "In a Jupyter notebook, you can put a question mark after a name.");
    S.box('bk', 0, 1.6, 6, 1.2).text('b1', 'Signature, Docstring, File ...', 0.2, 2.35, { cls: 'ntx' });
    S.snap('It shows the same guide in a side panel.', "It shows the same guide, in a panel.");
    S.code('l2', 'np.sort??', 0, 3.8).box('bk2', 0, 4.3, 6, 1.2).text('b2', 'def sort(a, axis=-1, ...):  ...source...', 0.2, 5.05, { cls: 'ncode' });
    S.snap('Two question marks also show the source code, when it is written in Python. This works in Jupyter, not in plain Python.', "Two question marks also show the source code, when it's written in Python. This only works in Jupyter and IPython, not in plain Python.");
  });

  // ================= Part 21: formulas =================
  def('formulas', 'np-formula', 'Formulas as array maths', 'A whole formula in one line: mean squared error', '<code>error = (1/n) * np.sum(np.square(predictions - labels))</code> works on every box at once.', S => {
    S.row('p', [1, 1, 1], 2.4, 1, { tone: 'blue' }).row('l', [1, 2, 3], 2.4, 2.2, { tone: 'teal' }).text('tp', 'predictions', 2.1, 1.65, { cls: 'nsmall', anchor: 'end' }).text('tl', 'labels', 2.1, 2.85, { cls: 'nsmall', anchor: 'end' });
    S.snap('A model guessed 1, 1, 1. The right answers were 1, 2, 3.', "A model guessed one, one, one. The right answers were one, two, three.");
    S.row('d', [0, -1, -2], 2.4, 3.4, { tone: 'hi' }).text('td', 'predictions - labels', 2.1, 4.05, { cls: 'nsmall', anchor: 'end' });
    S.snap('Subtract box by box to get each error.', "Subtract box by box, to get each error. Zero, minus one, minus two.");
    S.row('s', [0, 1, 4], 2.4, 4.6, { tone: 'good' }).text('ts', 'np.square(...)', 2.1, 5.25, { cls: 'nsmall', anchor: 'end' });
    S.snap('Square each error so they are all positive.', "Square each error, so they're all positive. Zero, one, four.");
    S.put('m', { k: 'cell', x: 2.4, y: 5.8, w: 1.5, v: '1.67', tone: 'hi' }).text('tm', '(1/n) * np.sum(...)', 2.1, 6.45, { cls: 'nsmall', anchor: 'end' });
    S.snap('Add them up and divide by n, 3: the mean squared error is about 1.67.', "Add them up, and divide by n, which is three. The mean squared error is about one point six seven.");
  });
  def('formulas', 'np-elementwise', 'np.square(x), np.sqrt(x), np.abs(x)', 'Maths on every box: square, sqrt, abs', '<code>np.square</code>, <code>np.sqrt</code> and <code>np.abs</code> work on each value separately.', S => {
    S.row('x', [-3, 4, 9], 0, 1, { tone: 'teal' }).code('lc', 'x', 0, 2.8);
    S.snap('x = [-3, 4, 9].', "x is minus three, four, nine.");
    S.row('x', [9, 16, 81], 0, 1, { tone: 'hi' }).put('lc', { t: 'np.square(x)  →  [9 16 81]' });
    S.snap('np.square multiplies each value by itself.', "n p dot square multiplies each value by itself.");
    S.row('x', [3, 4, 9], 0, 1, { tone: 'blue' }).put('lc', { t: 'np.abs([-3, 4, 9])  →  [3 4 9]' });
    S.snap('np.abs drops the minus signs.', "n p dot abs drops the minus signs.");
    S.row('x', ['1.73', '2.', '3.'], 0, 1, { tone: 'good' }).put('lc', { t: 'np.sqrt([3, 4, 9])  →  [1.73 2. 3.]' });
    S.snap('np.sqrt takes the square root of each.', "n p dot square root takes the square root of each value.");
  });

  // ================= Part 22: save and load =================
  const file = (S, id, name, x, y, lines) => { S.box(id, x, y, 3.2, Math.max(1.2, 0.5 + lines.length * 0.5)).text(id + 'n', name, x + 1.6, y - 0.25, { cls: 'nsmall', anchor: 'middle' }); lines.forEach((t, i) => S.text(id + 'l' + i, t, x + 0.2, y + 0.55 + i * 0.5, { cls: 'ncode' })); };
  def('save', 'np-save', 'np.save(file, arr)', 'Into a file and back: np.save', '<code>np.save("a.npy", a)</code> writes the array to a file; the shape and dtype are kept.', S => {
    S.row('a', [1, 2, 3], 0, 1, { tone: 'teal' }).code('lc', 'np.save("a.npy", a)', 0, 4.6);
    S.snap('An array a that we want to keep for later.', "Here's an array, a, that we want to keep for later.");
    file(S, 'f', 'a.npy', 5, 1, []);
    [0, 1, 2].forEach(i => S.put('a' + i, { x: 5.4 + i * 0.8, y: 1.2, w: 0.7, h: 0.7, op: 0.8 }));
    S.snap('np.save packs it into a .npy file, keeping its shape and type.', "n p dot save packs it into a dot n p y file. It keeps the shape and the type.");
  });
  def('save', 'np-load', 'np.load(file)', 'Opening it again: np.load', '<code>b = np.load("a.npy")</code> reads the array back exactly as it was.', S => {
    file(S, 'f', 'a.npy', 0, 1, []); S.row('a', [1, 2, 3], 0.4, 1.2, { tone: 'teal', gap: 0.8, each: () => ({ w: 0.7, h: 0.7 }) }).code('lc', 'b = np.load("a.npy")', 0, 4.6);
    S.snap('A saved .npy file.', "A saved dot n p y file.");
    [0, 1, 2].forEach(i => S.put('a' + i, { x: 4.5 + i * 1.1, y: 1, w: 1, h: 1 }));
    S.snap('np.load brings the array back out, exactly as it was.', "n p dot load brings the array back out, exactly as it was.");
  });
  def('save', 'np-savez', 'np.savez(file, name=arr, ...)', 'Several arrays in one file: np.savez', '<code>np.savez("data.npz", x=a, y=b)</code> saves many arrays under names; <code>np.load</code> gives them back by name.', S => {
    S.row('a', [1, 2], 0, 1, { tone: 'teal' }).row('b', [7, 8, 9], 0, 2.4, { tone: 'blue' }).text('la', 'a', -0.3, 1.65, { cls: 'nbig', anchor: 'end' }).text('lb', 'b', -0.3, 3.05, { cls: 'nbig', anchor: 'end' }).code('lc', 'np.savez("data.npz", x=a, y=b)', 0, 4.6);
    S.snap('Two arrays, a and b.', "Two arrays, a and b.");
    file(S, 'f', 'data.npz', 4.5, 1, ['x: [1 2]', 'y: [7 8 9]']);
    S.snap('savez puts both in one .npz file, each with a name: x and y.', "Save z puts both into one dot n p z file, each under a name. x and y.");
    S.put('lc', { t: 'd = np.load("data.npz");  d["y"]  →  [7 8 9]' });
    S.snap('Load it, then pick an array by its name.', "Load it, then pick an array by its name.");
  });
  def('save', 'np-savetxt', 'np.savetxt(fname, X, delimiter, fmt, header)', 'A file you can read: np.savetxt', '<code>np.savetxt("a.csv", a, delimiter=",", fmt="%d")</code> writes plain text: one line per row.', S => {
    S.grid('g', [[1, 2], [3, 4]], 0, 1, { tone: 'teal' }).code('lc', 'np.savetxt("a.csv", a, delimiter=",", fmt="%d")', 0, 4.6);
    S.snap('savetxt writes an array as plain text you can open in any editor.', "Save text writes an array as plain text, which you can open in any editor or spreadsheet.");
    file(S, 'f', 'a.csv', 4, 1, ['1,2', '3,4']);
    S.snap('Each row becomes one line, with commas between values because of delimiter=",".', "Each row becomes one line. The values are separated by commas, because delimiter equals comma. And fmt percent d writes whole numbers.");
    S.put('fl0', { t: '# score,age' }).put('fl1', { t: '1,2' }).text('fl2', '3,4', 4.2, 2.55, { cls: 'ncode' }).put('f', { h: 1.7 }).put('lc', { t: 'header="score,age" adds a first line' });
    S.snap('header= adds a line at the top, marked with #.', "Header adds a line at the top, marked with a hash.");
  });
  def('save', 'np-loadtxt', 'np.loadtxt(fname, delimiter, skiprows)', 'Reading a text file: np.loadtxt', '<code>np.loadtxt("a.csv", delimiter=",", skiprows=1)</code> reads numbers from text, skipping the first line.', S => {
    file(S, 'f', 'a.csv', 0, 1, ['score,age', '1,2', '3,4']); S.code('lc', 'np.loadtxt("a.csv", delimiter=",", skiprows=1)', 0, 4.6);
    S.snap('A text file with a heading line and two rows of numbers.', "A text file, with a heading line, and two rows of numbers.");
    S.put('fl0', { tone: '', op: 0.3 });
    S.snap('skiprows=1 skips the heading line, because it is not a number.', "Skip rows equals one skips the heading line, because it isn't a number.");
    S.grid('g', [['1.', '2.'], ['3.', '4.']], 4.5, 1, { tone: 'blue' });
    S.snap('The rest become an array, split at each comma. Numbers come back as floats.', "The rest becomes an array, split at each comma. The numbers come back as decimals.");
  });
  def('save', 'np-genfromtxt', 'np.genfromtxt', 'When some values are missing: np.genfromtxt', '<code>np.genfromtxt("a.csv", delimiter=",")</code> is like loadtxt but fills missing values with <code>nan</code>.', S => {
    file(S, 'f', 'a.csv', 0, 1, ['1,2', '3,']); S.code('lc', 'np.genfromtxt("a.csv", delimiter=",")', 0, 4.6);
    S.snap('This file has a missing value after the last comma.', "This file has a missing value, after the last comma.");
    S.grid('g', [['1.', '2.'], ['3.', 'nan']], 4.5, 1, { tone: 'blue' }).put('g1_1', { tone: 'bad' });
    S.snap('genfromtxt still reads it and puts nan, "not a number", in the gap. loadtxt would stop with an error.', "Gen from text still reads it, and puts nan, which means not a number, in the gap. Load text would stop with an error.");
  });

  // ================= Part 23: plotting =================
  const axes = (S, w, h) => S.arrow('ax', 0, h, w, h).arrow('ay', 0, h, 0, 0);
  def('plot', 'np-plt', 'import matplotlib.pyplot as plt', 'A drawing toolbox: matplotlib', '<code>import matplotlib.pyplot as plt</code> loads the plotting tools under the short name <code>plt</code>.', S => {
    S.box('tb', 0, 1, 4.4, 2).text('tn', 'matplotlib.pyplot', 2.2, 2.2, { cls: 'ncode', anchor: 'middle' }).text('tt', 'tools for drawing charts', 2.2, 2.7, { cls: 'nsmall', anchor: 'middle' });
    S.snap('matplotlib is a toolbox for drawing charts. pyplot is its simple drawing part.', "Matplotlib is a toolbox for drawing charts. Pyplot is its simple drawing part.");
    S.put('tn', { t: 'plt' }).code('lc', 'import matplotlib.pyplot as plt', 0, 4);
    S.snap('as plt gives it the short name everyone uses.', "And as p l t gives it the short name that everyone uses.");
  });
  def('plot', 'np-plot', 'plt.plot(y) and plt.plot(x, y, style)', 'Numbers become a line: plt.plot', '<code>plt.plot(y)</code> puts y against 0, 1, 2, ... <code>plt.plot(x, y, "o")</code> uses your x and draws dots.', S => {
    const y = [2, 1, 4, 3, 5];
    axes(S, 6, 5); S.row('v', y, 7, 0, { tone: 'teal', gap: 1 }).code('lc', 'plt.plot(y)', 7, 1.6);
    S.snap('An array y = [2, 1, 4, 3, 5].', "An array y. Two, one, four, three, five.");
    y.forEach((v, i) => S.put('d' + i, { k: 'dot', x: 0.5 + i * 1.2, y: 5 - v, r: 0.18 }));
    S.snap('Each value becomes a point. Its spot, 0 to 4, is how far across; its value is how high.', "Each value becomes a point. Its spot, zero to four, says how far across. Its value says how high.");
    S.put('ln', { k: 'poly', pts: y.map((v, i) => [0.5 + i * 1.2, 5 - v]) });
    S.snap('plt.plot joins the points with a line.', "p l t dot plot joins the points with a line.");
    S.del('ln').put('lc', { t: 'plt.plot(x, y, "o")   dots only' });
    S.snap('A style like "o" draws only dots. "--" would be a dashed line.', "A style like the letter o draws only dots. Two dashes would draw a dashed line.");
  });
  def('plot', 'np-smooth', 'np.linspace for smooth curves', 'More points, smoother curve', '<code>x = np.linspace(0, 6, 100)</code> then <code>plt.plot(x, np.sin(x))</code>: many close points look like a smooth curve.', S => {
    axes(S, 7, 4);
    const P = n => Array.from({ length: n }, (_, i) => { const x = i / (n - 1) * 6; return [0.3 + x, 2 - 1.5 * Math.sin(x)]; });
    S.put('ln', { k: 'poly', pts: P(5) }); P(5).forEach((p, i) => S.put('d' + i, { k: 'dot', x: p[0], y: p[1] })); S.code('lc', 'x = np.linspace(0, 6, 5)', 0, 5);
    S.snap('With only 5 points, a sine wave looks jagged.', "With only five points, a sine wave looks jagged and pointy.");
    S.del('d*').put('ln', { pts: P(5) }).put('ln2', { k: 'poly', pts: P(100), tone: 'blue' }).put('lc', { t: 'x = np.linspace(0, 6, 100)' });
    S.snap('With 100 points close together, the same curve looks smooth.', "With a hundred points, close together, the same curve looks smooth.");
    S.put('ln', { op: 0 });
    S.snap('That is why linspace is used for plotting: you choose how many points.', "That's why linspace is so handy for plotting. You choose how many points.");
  });
  def('plot', 'np-meshgrid', '3D surfaces: np.meshgrid and plot_surface', 'Every x with every y: np.meshgrid', '<code>X, Y = np.meshgrid(x, y)</code> makes grids holding every (x, y) pair, so <code>Z = f(X, Y)</code> gives a height for each.', S => {
    S.row('x', [0, 1, 2], 1.2, 0, { tone: 'teal' }).row('y', [0, 1], 0, 1.2, { tone: 'blue', gap: 1.1 });
    S.put('y0', { x: 0, y: 1.2 }).put('y1', { x: 0, y: 2.3 }).code('lc', 'X, Y = np.meshgrid(x, y)', 0, 4);
    S.snap('x runs across: 0, 1, 2. y runs down: 0, 1.', "x runs across. Zero, one, two. y runs down. Zero, one.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`p${r}_${c}`, { k: 'cell', x: 1.2 + c * 1.1, y: 1.2 + r * 1.1, v: `${c},${r}`, tone: 'hi' })));
    S.snap('meshgrid pairs every x with every y: one box for each point of the floor.', "Mesh grid pairs every x with every y. One box for each point on the floor.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`p${r}_${c}`, { v: String(c + r), tone: 'good' }))); S.put('lc', { t: 'Z = X + Y   →   a height for every point' });
    S.snap('Work out a height for each pair, Z. plot_surface then draws those heights as a 3D surface.', "Then work out a height for each pair. That's Z. Plot surface draws those heights as a three dimensional surface.");
  });
})();
