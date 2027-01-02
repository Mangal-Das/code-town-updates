/* Code Town: NumPy course stories, second batch: parts 1 to 4 and 7 to 12 of the beginners' guide.
   Built with the same scenes as numstories.js. Original pictures and words. */
(function () {
  'use strict';
  if (!window.Stories || !Stories._ns) return;
  const { Scene, story } = Stories._ns, N = Stories.NUMPY;
  const last = S => S.snap('Your turn. Drag the slider to go through it again, then try it in Learn and practise.', "Your turn. Drag the slider to go through it again at your own pace, then try it yourself in Learn and practise.");
  const def = (unit, id, chip, title, formula, build) => { const S = Scene(); build(S); last(S); story(id, title, S, formula); (N[unit] = N[unit] || []).push([id, chip]); };
  const cells = (S, pre, vals, x, y, tone, o) => S.row(pre, vals, x, y, Object.assign({ tone }, o || {}));

  // ================= Part 1: what is an array =================
  def('array', 'np-import', 'import numpy as np', 'A toolbox with a short name: import numpy as np', '<code>import numpy as np</code> loads NumPy and lets you call it <code>np</code>.', S => {
    S.box('tb', 0, 1, 4.4, 2.2, { label: '' }).text('tn', 'numpy', 2.2, 2.3, { cls: 'nbig', anchor: 'middle' }).text('tt', 'a big toolbox for numbers', 2.2, 2.9, { cls: 'nsmall', anchor: 'middle' });
    S.snap('NumPy is a big toolbox for working with many numbers at once.', "NumPy is a big toolbox, full of tools for working with lots of numbers at once.");
    S.code('ti', 'import numpy as np', 0, 4.3);
    S.snap('import numpy brings the toolbox into your program.', "The word import brings the toolbox into your program, so you can use it.");
    S.put('tn', { t: 'np' }).put('ti', { t: 'import numpy as np   →   call it np' });
    S.snap('as np gives it a short nickname, so you write np.array instead of numpy.array.', "And as n p gives it a short nickname. So instead of writing numpy every time, you just write n p. Almost everyone uses this nickname.");
    S.code('tu', 'np.array(...)   np.zeros(...)   np.sort(...)', 0, 5.3);
    S.snap('Every NumPy tool then starts with np. followed by its name.', "After that, every tool starts with n p and a dot, then its name. n p dot array, n p dot zeros, n p dot sort.");
  });
  def('array', 'np-ndarray', 'np.ndarray', 'A grid of boxes, all the same kind: np.ndarray', 'An <code>ndarray</code> is a grid of values that are <b>all the same type</b>, with a fixed shape.', S => {
    S.grid('g', [[3, 1, 4], [1, 5, 9]], 0, 1, { tone: 'teal' });
    S.snap('An ndarray is a grid of boxes. Here are 2 rows of 3 numbers.', "An n d array is a grid of boxes. Here are two rows of three numbers.");
    [0, 1, 2].forEach(c => S.put(`g0_${c}`, { tag: 'int' })); [0, 1, 2].forEach(c => S.put(`g1_${c}`, { y: 2.35 }));
    S.snap('Every box holds the same kind of value, here whole numbers (int).', "Every box holds the same kind of value. Here, whole numbers. NumPy calls them ints.");
    S.box('bx', 0, 1, 3.2, 2.35).text('ls', 'shape (2, 3): fixed', 0, 4.2, { cls: 'ntx' });
    S.snap('The grid has a fixed shape, (2, 3). That is what makes NumPy fast.', "The grid has a fixed shape, two by three. Same kind of value, fixed shape. That is what makes NumPy so fast.");
  });
  def('array', 'np-array', 'np.array(...)', 'From a list to an array: np.array', '<code>np.array(list)</code> copies a Python list into a new array. If any value is a decimal, every value becomes a decimal (float).', S => {
    S.text('lb', '[', -0.3, 1.75, { cls: 'nbig' }).row('l', [1, 2, 3], 0, 1, { tone: 'ghost' }).text('rb', ']', 3.35, 1.75, { cls: 'nbig' }).text('ll', 'a Python list', 0, 0.55, { cls: 'nsmall' });
    S.snap('Start with a Python list: [1, 2, 3].', "Start with an ordinary Python list. One, two, three.");
    S.row('a', [1, 2, 3], 0, 3, { tone: 'teal', each: () => ({ op: 1 }) }).code('lc', 'a = np.array([1, 2, 3])', 0, 4.6);
    S.snap('np.array copies the values into a new NumPy array.', "n p dot array copies those values into a brand new NumPy array.");
    S.put('l1', { v: '1.5' }).row('a', ['1.0', '1.5', '3.0'], 0, 3, { tone: 'blue' }).put('lc', { t: 'np.array([1, 1.5, 3])  →  all floats' });
    S.snap('If one value is a decimal, every value becomes a decimal, because all boxes must be the same type.', "Now, if even one value is a decimal, every value becomes a decimal. Because in an array, every box must be the same type.");
  });
  def('array', 'np-vs-list', 'Lists versus arrays', 'Lists and arrays do maths differently', 'A list <code>* 2</code> repeats itself. An array <code>* 2</code> doubles every value.', S => {
    S.text('t1', 'list', -0.3, 1.65, { cls: 'nsmall', anchor: 'end' }).row('l', [1, 2, 3], 0, 1, { tone: 'ghost' }).text('t2', 'array', -0.3, 3.85, { cls: 'nsmall', anchor: 'end' }).row('a', [1, 2, 3], 0, 3.2, { tone: 'teal' });
    S.snap('A Python list and a NumPy array with the same numbers.', "Here is a Python list, and a NumPy array, with the same three numbers.");
    S.row('l', [1, 2, 3, 1, 2, 3], 0, 1, { tone: 'ghost' }).code('c1', 'list * 2  →  repeats', 7, 1.65);
    S.snap('Times 2 on a list repeats the list: [1, 2, 3, 1, 2, 3].', "Times two on a list just repeats it. One, two, three, one, two, three.");
    S.row('a', [2, 4, 6], 0, 3.2, { tone: 'hi' }).code('c2', 'array * 2  →  doubles each', 7, 3.85);
    S.snap('Times 2 on an array doubles every number: [2, 4, 6]. Arrays do maths on each value.', "Times two on an array doubles every number. Two, four, six. Arrays do the maths on each value.");
  });

  // ================= Part 2: array fundamentals =================
  const A6 = [10, 20, 30, 40, 50, 60];
  def('fundamentals', 'np-index', 'a[i]', 'Pick one box: a[i]', '<code>a[i]</code> gives the value at spot i. Spots start at 0; <code>a[-1]</code> is the last one.', S => {
    cells(S, 'a', A6, 0, 1, 'teal', { idx: true });
    S.snap('Each box has a spot number, starting from 0.', "Every box has a spot number under it. And the first spot is zero, not one.");
    S.put('a2', { tone: 'hi' }).code('lc', 'a[2]  →  30', 0, 3.2);
    S.snap('a[2] gives the value at spot 2: 30.', "a, with two in square brackets, gives the value at spot two. Thirty.");
    S.put('a2', { tone: 'teal' }).put('a5', { tone: 'hi', tag: '-1' }).put('lc', { t: 'a[-1]  →  60' });
    S.snap('Negative numbers count from the end: a[-1] is the last box.', "Negative numbers count from the end. a of minus one is the last box. Sixty.");
  });
  def('fundamentals', 'np-slice', 'a[start:stop:step]', 'Take a run of boxes: a[start:stop:step]', '<code>a[start:stop:step]</code> takes from start up to, but not including, stop, jumping by step.', S => {
    cells(S, 'a', A6, 0, 1, 'teal', { idx: true });
    S.code('lc', 'a[1:4]', 0, 3.2);
    S.snap('A slice takes a run of boxes. Let us try a[1:4].', "A slice takes a run of boxes. Let's try a, one colon four.");
    [1, 2, 3].forEach(i => S.put('a' + i, { tone: 'hi' })); S.put('a4', { tone: 'bad' });
    S.put('lc', { t: 'a[1:4]  →  [20 30 40]   (stop 4 is left out)' });
    S.snap('It starts at spot 1 and stops before spot 4, so you get spots 1, 2 and 3.', "It starts at spot one, and stops just before spot four. So you get spots one, two and three. The stop is always left out.");
    A6.forEach((_, i) => S.put('a' + i, { tone: i % 2 === 0 ? 'hi' : 'teal' }));
    S.put('lc', { t: 'a[::2]  →  [10 30 50]' });
    S.snap('The step jumps: a[::2] takes every second box from the start.', "The third number is the step. a, colon colon two, takes every second box, from start to end. Ten, thirty, fifty.");
  });
  def('fundamentals', 'np-assign', 'a[i] = value', 'Change one box: a[i] = value', '<code>a[i] = value</code> puts a new value into spot i of the same array.', S => {
    cells(S, 'a', A6, 0, 1, 'teal', { idx: true });
    S.code('lc', 'a[3] = 99', 0, 3.2).put('n', { k: 'cell', x: 3.3, y: -0.6, v: '99', tone: 'hi', op: 0 });
    S.snap('a[3] = 99 will change the box at spot 3.', "a of three equals ninety nine. This will change the box at spot three.");
    S.put('n', { y: 1, op: 1 }).put('a3', { op: 0, y: 2.2 });
    S.snap('The old 40 drops out and 99 takes its place. The array keeps its size.', "The old forty drops out, and ninety nine takes its place. The array keeps the same size. Only that one box changed.");
  });
  def('fundamentals', 'np-rowcol', 'a[row, col]', 'Row first, then column: a[row, col]', '<code>a[r, c]</code> picks the box in row r and column c.', S => {
    S.grid('g', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], 0, 1, { tone: 'teal' });
    [0, 1, 2].forEach(i => { S.text('r' + i, 'row ' + i, -0.3, 1.65 + i * 1.1, { cls: 'nsmall', anchor: 'end' }); S.text('c' + i, 'col ' + i, 0.5 + i * 1.1, 0.6, { cls: 'nsmall', anchor: 'middle' }); });
    S.snap('A grid has rows going down and columns going across.', "A grid has rows going down, and columns going across. Both start at zero.");
    [0, 1, 2].forEach(c => S.put(`g1_${c}`, { tone: 'blue' })); S.code('lc', 'a[1, 2]', 0, 4.6);
    S.snap('a[1, 2]: first find row 1...', "For a, one comma two, first find row one.");
    S.put('g1_2', { tone: 'hi' }).put('lc', { t: 'a[1, 2]  →  6' });
    S.snap('...then column 2 inside it: 6.', "Then move along to column two, inside that row. The answer is six. Row first, then column.");
  });
  def('fundamentals', 'np-views', 'Views share memory', 'Same boxes, two names: slices are views', 'A slice like <code>b = a[1:3]</code> is a <b>view</b>: it shares boxes with a, so changing b changes a.', S => {
    cells(S, 'a', [1, 2, 3, 4], 0, 1, 'teal').text('la', 'a', -0.4, 1.65, { cls: 'nbig', anchor: 'end' });
    S.code('lc', 'b = a[1:3]', 0, 3.6);
    S.snap('b = a[1:3] does not copy anything.', "b equals a, one colon three. This does not copy anything.");
    S.box('bb', 1.1, 1, 2.1, 1, { tone: '' }).text('lb', 'b', 2.15, 2.75, { cls: 'nbig', anchor: 'middle' });
    S.snap('b is just a window onto spots 1 and 2 of a. The same boxes.', "b is just a window, looking at spots one and two of a. The very same boxes.");
    S.put('a1', { v: '99', tone: 'hi' }).put('lc', { t: 'b[0] = 99   →   a is now [1 99 3 4]' });
    S.snap('So b[0] = 99 changes a too. Use a.copy() when you want a separate array.', "So when you set b of zero to ninety nine, a changes too. If you want a separate array, use a dot copy.");
  });

  // ================= Part 3: attributes =================
  N.attributes = [['np-ndim', 'a.ndim'], ['np-shape', 'a.shape'], ['np-size', 'a.size']];
  def('attributes', 'np-dtype', 'a.dtype', 'What kind of value is in each box? a.dtype', '<code>a.dtype</code> names the type every value shares, like <code>int64</code> or <code>float64</code>.', S => {
    cells(S, 'a', [1, 2, 3], 0, 1, 'teal', { gap: 1.7, each: () => ({ tag: 'int64' }) }).code('lc', 'a.dtype  →  int64', 0, 2.9);
    S.snap('Every box in a holds a whole number, so a.dtype is int64.', "Every box in a holds a whole number. So a dot d type says int sixty four. A whole number, stored in sixty four bits.");
    cells(S, 'b', ['0.5', '1.0', '2.5'], 0, 4, 'blue', { gap: 1.7, each: () => ({ tag: 'float64' }) }).code('lc2', 'b.dtype  →  float64', 0, 5.9);
    S.snap('An array of decimals has dtype float64.', "An array of decimals has the d type float sixty four.");
  });
  def('attributes', 'np-itemsize', 'a.itemsize', 'How many bytes per box? a.itemsize', '<code>a.itemsize</code> is the bytes used by one value. Total memory is <code>a.size * a.itemsize</code>.', S => {
    cells(S, 'a', [7, 8, 9], 0, 1, 'teal');
    S.snap('Each box uses some memory.', "Each box in an array uses a little memory.");
    [0, 1, 2].forEach(k => { for (let j = 0; j < 8; j++) S.put(`b${k}_${j}`, { k: 'cell', x: k * 3.5 + (j % 4) * 0.8, y: 2.6 + Math.floor(j / 4) * 0.8, w: 0.75, h: 0.75, v: '', tone: 'hi' }); });
    S.code('lc', 'a.itemsize  →  8 bytes per box', 0, 4.9);
    S.snap('An int64 box uses 8 bytes, so itemsize is 8.', "An int sixty four box uses eight bytes. So item size is eight.");
    S.put('lc', { t: 'a.size * a.itemsize  →  3 × 8 = 24 bytes' });
    S.snap('The whole array uses size × itemsize = 24 bytes.', "So the whole array uses size times item size. Three times eight. Twenty four bytes.");
  });

  // ================= Part 4: creating arrays =================
  const fill = (unit, id, chip, title, formula, val, tone, say, voice, extra) => def(unit, id, chip, title, formula, S => {
    S.grid('g', [[' ', ' ', ' '], [' ', ' ', ' ']], 0, 1, { tone: 'ghost' }).code('lc', chip.replace('shape', '(2, 3)'), 0, 3.6);
    S.snap('We ask for a shape of 2 rows and 3 columns.', "We ask for a shape. Two rows and three columns.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { v: typeof val === 'function' ? val(r, c) : val, tone })));
    S.snap(say, voice);
    if (extra) extra(S);
  });
  fill('create', 'np-zeros', 'np.zeros(shape)', 'An empty tray of zeros: np.zeros', '<code>np.zeros((2, 3))</code> makes a 2 by 3 array full of <code>0.</code> (floats).', '0.', 'teal', 'np.zeros fills every box with 0. The dot means it is a float.', "n p dot zeros fills every box with zero. The little dot after each zero means it's a decimal, a float.");
  fill('create', 'np-ones', 'np.ones(shape)', 'All ones: np.ones', '<code>np.ones((2, 3))</code> fills every box with <code>1.</code>', '1.', 'blue', 'np.ones fills every box with 1.', "n p dot ones fills every box with one.");
  fill('create', 'np-empty', 'np.empty(shape)', 'Whatever was there: np.empty', '<code>np.empty(shape)</code> makes the boxes but does not clean them, so they hold leftover values. Fill them before use.', (r, c) => ['3e-9', '?', '7.1', '0.', '?', '2e5'][r * 3 + c], 'bad', 'np.empty makes the boxes but does not clear them, so they hold leftover junk. It is fast, but fill it before you use it.', "n p dot empty makes the boxes, but doesn't clean them. So they hold leftover junk from memory. It's quick, but always fill it before you use it.");
  def('create', 'np-arange', 'np.arange(start, stop, step)', 'Hopping along a number line: np.arange', '<code>np.arange(start, stop, step)</code> hops from start by step and stops <b>before</b> stop.', S => {
    for (let v = 0; v <= 10; v++) S.text('t' + v, String(v), v * 0.8 + 0.4, 1.9, { cls: 'nsmall', anchor: 'middle' });
    S.arrow('ax', 0, 1.4, 9.2, 1.4).code('lc', 'np.arange(2, 10, 2)', 0, 4.2);
    S.snap('A number line from 0 to 10. We want np.arange(2, 10, 2).', "Here's a number line, from zero to ten. We want n p dot arange, two, ten, two.");
    [2, 4, 6, 8].forEach((v, k) => { S.put('h' + k, { k: 'cell', x: v * 0.8, y: 0.2, w: 0.8, h: 0.8, v: String(v), tone: 'hi' }); S.snap(k ? `Hop 2 more: ${v}.` : 'Start at 2.', k ? `Hop two more. ${v}.` : "Start at two."); });
    S.put('x10', { k: 'cell', x: 8, y: 0.2, w: 0.8, h: 0.8, v: '10', tone: 'bad' }).put('lc', { t: 'np.arange(2, 10, 2)  →  [2 4 6 8]' });
    S.snap('The next hop would be 10, but stop is left out. So [2, 4, 6, 8].', "The next hop would land on ten. But the stop is always left out. So the answer is two, four, six, eight.");
  });
  def('create', 'np-linspace', 'np.linspace(start, stop, num)', 'Evenly spaced, both ends included: np.linspace', '<code>np.linspace(0, 1, 5)</code> gives 5 evenly spaced values from 0 to 1, <b>including</b> both ends.', S => {
    S.arrow('ax', 0, 1.4, 9.4, 1.4).text('t0', '0', 0.6, 1.9, { cls: 'nsmall', anchor: 'middle' }).text('t1', '1', 8.6, 1.9, { cls: 'nsmall', anchor: 'middle' }).code('lc', 'np.linspace(0, 1, 5)', 0, 3.6);
    S.snap('np.linspace(0, 1, 5) asks for 5 points from 0 to 1.', "n p dot linspace, zero, one, five, asks for five points between zero and one.");
    [0, 0.25, 0.5, 0.75, 1].forEach((v, k) => S.put('p' + k, { k: 'cell', x: k * 2, y: 0.2, w: 1.2, h: 0.85, v: String(v), tone: 'hi' }));
    S.snap('Both ends are included, and the gaps are all equal: 0.25 apart.', "Both ends are included this time. And the gaps are all equal. A quarter apart. Zero, point two five, point five, point seven five, one.");
    S.put('lc', { t: 'arange: you choose the step.  linspace: you choose how many.' });
    S.snap('With arange you choose the step. With linspace you choose how many points.', "Here's the difference. With arange, you choose the step. With linspace, you choose how many points you want.");
  });
  def('create', 'np-dtype-arg', 'dtype=', 'Choose the kind of box: dtype=', 'Pass <code>dtype=np.int64</code> (or float, etc.) to choose the type of every box.', S => {
    cells(S, 'a', ['1.', '1.', '1.'], 0, 1, 'blue').code('lc', 'np.ones(3)  →  floats', 4, 1.65);
    S.snap('By default, np.ones gives floats: 1. with a dot.', "By default, n p dot ones gives decimals. One point.");
    cells(S, 'a', ['1', '1', '1'], 0, 1, 'teal').put('lc', { t: 'np.ones(3, dtype=np.int64)  →  whole numbers' });
    S.snap('dtype=np.int64 asks for whole-number boxes instead.', "Add d type equals n p dot int sixty four, and you get whole number boxes instead.");
  });

  // ================= Part 7: reshape =================
  const flow = (S, vals, shape, order) => { const [r, c] = shape; vals.forEach((v, i) => { const rr = order === 'F' ? i % r : Math.floor(i / c), cc = order === 'F' ? Math.floor(i / r) : i % c; S.put('a' + i, { x: cc * 1.1, y: 2.6 + rr * 1.1 }); }); };
  def('reshape', 'np-reshape', 'a.reshape(shape)', 'Same boxes, new shape: a.reshape', '<code>a.reshape(2, 3)</code> lays the same values out in 2 rows of 3, in reading order. The size must stay the same.', S => {
    cells(S, 'a', [0, 1, 2, 3, 4, 5], 0, 1, 'teal').code('lc', 'a.reshape(2, 3)', 0, 5.2);
    S.snap('Six boxes in a row. reshape(2, 3) lays them out as 2 rows of 3.', "Six boxes in a row. a dot reshape, two, three, lays the same boxes out as two rows of three.");
    flow(S, [0, 1, 2, 3, 4, 5], [2, 3]);
    S.snap('They fill the first row left to right, then the next row, like reading a page.', "They fill the first row, left to right. Then the next row. Just like reading a page.");
    flow(S, [0, 1, 2, 3, 4, 5], [3, 2]); S.put('lc', { t: 'a.reshape(3, 2)' });
    S.snap('reshape(3, 2) uses the same six boxes in 3 rows of 2.', "a dot reshape three, two, uses the same six boxes, as three rows of two.");
  });
  def('reshape', 'np-reshape-order', 'np.reshape(a, newshape, order)', 'Reading order or column order: order="C" and "F"', '<code>order="C"</code> (default) fills row by row. <code>order="F"</code> fills column by column.', S => {
    cells(S, 'a', [0, 1, 2, 3, 4, 5], 0, 1, 'teal').code('lc', 'np.reshape(a, (2, 3), order="C")', 0, 5.2);
    S.snap('np.reshape can be told the order to fill the new shape.', "n p dot reshape can be told which order to fill the new shape.");
    flow(S, [0, 1, 2, 3, 4, 5], [2, 3], 'C');
    S.snap('order="C", the default, fills row by row.', "Order C, the default, fills row by row.");
    cells(S, 'a', [0, 1, 2, 3, 4, 5], 0, 1, 'blue'); S.put('lc', { t: 'np.reshape(a, (2, 3), order="F")' });
    S.snap('Let us start again with order="F".', "Let's start again, this time with order F.");
    flow(S, [0, 1, 2, 3, 4, 5], [2, 3], 'F');
    S.snap('order="F" fills column by column: down first, then across.', "Order F fills column by column. Down first, then across.");
  });
  def('reshape', 'np-reshape-bad', 'Shapes that do not fit', 'When the shape does not fit', 'The new shape must hold exactly <code>a.size</code> values: 6 boxes cannot fill a 4 by 2 grid.', S => {
    cells(S, 'a', [0, 1, 2, 3, 4, 5], 0, 1, 'teal');
    S.grid('s', [[' ', ' '], [' ', ' '], [' ', ' '], [' ', ' ']], 0, 2.6, { tone: 'ghost' }).code('lc', 'a.reshape(4, 2)', 3, 3.2);
    S.snap('Can six boxes make 4 rows of 2? That needs 8 boxes.', "Can six boxes make four rows of two? That would need eight boxes.");
    flow(S, [0, 1, 2, 3, 4, 5], [4, 2]); S.put('s3_0', { tone: 'bad' }).put('s3_1', { tone: 'bad' }).put('lc', { t: 'ValueError: cannot reshape size 6 into (4, 2)' });
    S.snap('Two spaces stay empty, so NumPy refuses with a ValueError.', "Two spaces stay empty. So NumPy refuses, with a value error. The sizes must match exactly.");
    S.put('lc', { t: 'tip: a.reshape(3, -1)  →  NumPy works out the 2' });
    S.snap('Tip: write -1 for one size, and NumPy works it out for you.', "A handy tip. Write minus one for one of the sizes, and NumPy works it out for you.");
  });

  // ================= Part 8: new axis =================
  def('newaxis', 'np-newaxis', 'np.newaxis', 'Turning a row into a grid: np.newaxis', '<code>a[np.newaxis, :]</code> makes shape (1, 3), a row. <code>a[:, np.newaxis]</code> makes shape (3, 1), a column.', S => {
    cells(S, 'a', [1, 2, 3], 0, 1, 'teal').code('lc', 'a.shape  →  (3,)', 4, 1.65);
    S.snap('a = [1, 2, 3] has shape (3,): one direction only.', "a is one, two, three. Its shape is three comma. One direction only.");
    S.box('bx', 0, 1, 3.2, 1).put('lc', { t: 'a[np.newaxis, :]  →  (1, 3)  a row' });
    S.snap('a[np.newaxis, :] adds a new direction in front: 1 row of 3. Shape (1, 3).', "a, with n p dot new axis first, adds a new direction in front. Now it's one row of three. Shape one, three.");
    S.put('a0', { x: 0, y: 1 }).put('a1', { x: 0, y: 2.1 }).put('a2', { x: 0, y: 3.2 }).put('bx', { w: 1, h: 3.2 }).put('lc', { t: 'a[:, np.newaxis]  →  (3, 1)  a column' });
    S.snap('a[:, np.newaxis] adds the new direction after: 3 rows of 1. A column.', "Put the new axis second, and you get three rows of one. A column. Shape three, one.");
  });
  def('newaxis', 'np-expand-dims', 'np.expand_dims(a, axis)', 'The same thing by name: np.expand_dims', '<code>np.expand_dims(a, axis=0)</code> = <code>a[np.newaxis, :]</code>; <code>axis=1</code> = <code>a[:, np.newaxis]</code>.', S => {
    cells(S, 'a', [1, 2, 3], 0, 1, 'teal');
    S.snap('np.expand_dims does the same job as np.newaxis, but you name the spot for the new direction.', "n p dot expand dims does the same job as new axis. You just say where the new direction goes.");
    S.box('bx', 0, 1, 3.2, 1).code('lc', 'np.expand_dims(a, axis=0)  →  (1, 3)', 0, 2.8);
    S.snap('axis=0 puts it first: shape (1, 3).', "Axis zero puts it first. Shape one, three.");
    S.put('a0', { y: 1 }).put('a1', { x: 0, y: 2.1 }).put('a2', { x: 0, y: 3.2 }).put('bx', { w: 1, h: 3.2 }).put('lc', { x: 1.6, y: 2.8, t: 'np.expand_dims(a, axis=1)  →  (3, 1)' });
    S.snap('axis=1 puts it second: shape (3, 1).', "Axis one puts it second. Shape three, one.");
  });

  // ================= Part 9: indexing and masks =================
  const M = [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]];
  const mgrid = (S, tone) => S.grid('g', M, 0, 1, { tone: tone || 'teal' });
  def('masks', 'np-compare', 'Comparisons on arrays', 'Asking every box a question: a < 5', '<code>a &lt; 5</code> asks every box and gives an array of True and False, the same shape.', S => {
    mgrid(S).code('lc', 'a < 5', 0, 4.6);
    S.snap('a < 5 asks every box the same question: are you smaller than 5?', "a less than five asks every box the same question. Are you smaller than five?");
    M.forEach((r, ri) => r.forEach((v, ci) => S.put(`g${ri}_${ci}`, { v: v < 5 ? 'True' : 'False', tone: v < 5 ? 'good' : 'bad', w: 1 })));
    S.snap('You get a grid of the same shape, full of True and False. This is called a mask.', "You get back a grid of the same shape, full of true and false. This is called a mask.");
  });
  def('masks', 'np-mask', 'a[mask]', 'Keep what passes: a[a < 5]', '<code>a[a &lt; 5]</code> keeps only the values where the mask is True, as a 1D array.', S => {
    mgrid(S).code('lc', 'a[a < 5]', 0, 4.6);
    S.snap('Put the question inside the brackets: a[a < 5].', "Now put the question inside the brackets. a of a less than five.");
    M.forEach((r, ri) => r.forEach((v, ci) => S.put(`g${ri}_${ci}`, { tone: v < 5 ? 'hi' : '', op: v < 5 ? 1 : 0.3 })));
    S.snap('Only the boxes that said True are kept.', "Only the boxes that answered true are kept.");
    [0, 1, 2, 3].forEach(c => S.put(`g0_${c}`, { y: 5.4 })); S.put('lc', { t: 'a[a < 5]  →  [1 2 3 4]   (a flat 1D array)' });
    S.snap('They come out in a flat 1D row: [1, 2, 3, 4].', "They come out as a flat row. One, two, three, four.");
  });
  def('masks', 'np-and', '&', 'Both must be true: &', '<code>(a &gt; 2) &amp; (a &lt; 11)</code> is True only where <b>both</b> are True. Keep the brackets.', S => {
    mgrid(S).code('lc', '(a > 2) & (a < 11)', 0, 4.6);
    S.snap('Two questions joined with &: bigger than 2 and smaller than 11.', "Two questions joined with and. Bigger than two, and smaller than eleven.");
    M.forEach((r, ri) => r.forEach((v, ci) => S.put(`g${ri}_${ci}`, { tone: v > 2 ? 'blue' : '' })));
    S.snap('First, which are bigger than 2?', "First, which boxes are bigger than two?");
    M.forEach((r, ri) => r.forEach((v, ci) => S.put(`g${ri}_${ci}`, { tone: v > 2 && v < 11 ? 'hi' : v > 2 ? 'blue' : '' })));
    S.snap('Only those that are also smaller than 11 stay lit: both must be True.', "Now only those that are also smaller than eleven stay lit. Both must be true. Always keep the brackets around each question.");
  });
  def('masks', 'np-not', '~', 'Flip every answer: ~', '<code>~mask</code> turns every True into False and every False into True.', S => {
    S.row('m', ['True', 'False', 'True', 'False'], 0, 1, { each: (v) => ({ tone: v === 'True' ? 'good' : 'bad' }) }).code('lc', 'mask', 0, 2.8);
    S.snap('Here is a mask.', "Here is a mask. True, false, true, false.");
    S.row('m', ['False', 'True', 'False', 'True'], 0, 1, { each: (v) => ({ tone: v === 'True' ? 'good' : 'bad' }) }).put('lc', { t: '~mask' });
    S.snap('The tilde flips every answer.', "The tilde flips every answer. True becomes false, and false becomes true.");
  });
  def('masks', 'np-nonzero', 'np.nonzero(a)', 'Where are the True boxes? np.nonzero', '<code>np.nonzero(a &lt; 5)</code> gives the positions (one array per direction) of the True boxes.', S => {
    S.grid('g', [[1, 7], [3, 9]], 0, 1, { tone: 'teal' }).code('lc', 'np.nonzero(a < 5)', 0, 4);
    S.snap('Which boxes are smaller than 5, and where are they?', "Which boxes are smaller than five, and where are they?");
    S.put('g0_0', { tone: 'hi', tag: '(0,0)' }).put('g1_0', { tone: 'hi', sub: '(1,0)' });
    S.snap('1 is at row 0, column 0. 3 is at row 1, column 0.', "One is at row zero, column zero. Three is at row one, column zero.");
    S.put('lc', { t: '(array([0, 1]), array([0, 0]))   rows, then columns' });
    S.snap('np.nonzero gives the row numbers in one array and the column numbers in another.', "n p dot nonzero gives the row numbers in one array, and the column numbers in another.");
  });
  def('masks', 'np-slice2d', 'Slicing 2D arrays', 'Cutting out a block: a[rows, cols]', '<code>a[0:2, 1:3]</code> takes rows 0 to 1 and columns 1 to 2.', S => {
    mgrid(S).code('lc', 'a[0:2, 1:3]', 0, 4.6);
    S.snap('A 2D slice has two parts: which rows, then which columns.', "A two dimensional slice has two parts. Which rows, then which columns.");
    [0, 1].forEach(r => M[r].forEach((_, c) => S.put(`g${r}_${c}`, { tone: 'blue' })));
    S.snap('0:2 picks rows 0 and 1.', "Zero colon two picks rows zero and one.");
    [0, 1].forEach(r => [1, 2].forEach(c => S.put(`g${r}_${c}`, { tone: 'hi' })));
    S.put('lc', { t: 'a[0:2, 1:3]  →  [[2 3] [6 7]]' });
    S.snap('1:3 then picks columns 1 and 2 inside them: a 2 by 2 block.', "Then one colon three picks columns one and two, inside those rows. A two by two block.");
  });

  // ================= Part 10: from existing data =================
  def('existing', 'np-slicecopy', 'Slicing an existing array', 'A new array from part of another', '<code>b = a[3:8]</code> makes a new array name for part of a (a view).', S => {
    cells(S, 'a', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0, 1, 'teal', { idx: true }).code('lc', 'b = a[3:8]', 0, 3.2);
    S.snap('Take spots 3 up to 8 of a to make b.', "Take spots three up to eight of a, to make b.");
    [3, 4, 5, 6, 7].forEach(i => S.put('a' + i, { tone: 'hi' })); S.put('lc', { t: 'b = a[3:8]  →  [4 5 6 7 8]' });
    S.snap('b holds 4, 5, 6, 7, 8. Remember: the stop, 8, is left out.', "b holds four, five, six, seven, eight. The stop, spot eight, is left out.");
  });
  def('existing', 'np-vstack', 'np.vstack((a, b))', 'Stacking rows: np.vstack', '<code>np.vstack((a, b))</code> puts b under a. The rows must be the same length.', S => {
    S.grid('a', [[1, 1], [2, 2]], 0, 1, { tone: 'teal' }).grid('b', [[3, 3], [4, 4]], 3.6, 1, { tone: 'blue' });
    S.snap('Two small grids, a and b.', "Two small grids, a and b.");
    S.grid('b', [[3, 3], [4, 4]], 0, 3.2, { tone: 'blue' }).code('lc', 'np.vstack((a, b))', 3, 3.8);
    S.snap('vstack stacks them vertically: b goes underneath a.', "v stack stacks them vertically. b goes underneath a. Four rows now.");
  });
  def('existing', 'np-hstack', 'np.hstack((a, b))', 'Side by side: np.hstack', '<code>np.hstack((a, b))</code> puts b to the right of a. They need the same number of rows.', S => {
    S.grid('a', [[1, 1], [2, 2]], 0, 1, { tone: 'teal' }).grid('b', [[3, 3], [4, 4]], 3.6, 1, { tone: 'blue' });
    S.snap('The same two grids.', "The same two grids again.");
    S.grid('b', [[3, 3], [4, 4]], 2.2, 1, { tone: 'blue' }).code('lc', 'np.hstack((a, b))', 0, 3.6);
    S.snap('hstack puts them side by side: b joins on the right.', "h stack puts them side by side. b joins on the right. Four columns now.");
  });
  def('existing', 'np-hsplit', 'np.hsplit(a, n)', 'Cutting into equal pieces: np.hsplit', '<code>np.hsplit(a, 3)</code> cuts a into 3 equal pieces across. You can also give the cut positions.', S => {
    S.grid('g', [[1, 2, 3, 4, 5, 6], [7, 8, 9, 10, 11, 12]], 0, 1, { tone: 'teal' }).code('lc', 'np.hsplit(a, 3)', 0, 3.6);
    S.snap('A grid with 6 columns. np.hsplit(a, 3) cuts it into 3 pieces.', "A grid with six columns. n p dot h split, a, three, cuts it into three pieces.");
    [0, 1].forEach(r => [0, 1, 2, 3, 4, 5].forEach(c => S.put(`g${r}_${c}`, { x: c * 1.1 + Math.floor(c / 2) * 0.8, tone: ['teal', 'blue', 'hi'][Math.floor(c / 2)] })));
    S.snap('Each piece gets 2 columns. You get a list of 3 arrays.', "Each piece gets two columns. You get back a list of three arrays.");
  });
  def('existing', 'np-view', 'a.view()', 'A second name for the same boxes: a.view()', '<code>b = a.view()</code> shares the data: changing b changes a.', S => {
    cells(S, 'a', [1, 2, 3], 0, 1, 'teal').text('la', 'a', -0.4, 1.65, { cls: 'nbig', anchor: 'end' }).code('lc', 'b = a.view()', 0, 3.2);
    S.snap('b = a.view() makes a new array object b.', "b equals a dot view makes a new array object called b.");
    S.box('bb', 0, 1, 3.2, 1).text('lb', 'b looks at the same boxes', 3.6, 1.65, { cls: 'nsmall' });
    S.snap('But b looks at the very same boxes as a.', "But b looks at the very same boxes as a.");
    S.put('a0', { v: '99', tone: 'hi' }).put('lc', { t: 'b[0] = 99   →   a[0] is 99 too' });
    S.snap('Change b, and a changes too.', "So if you change b, a changes too.");
  });
  def('existing', 'np-copy', 'a.copy()', 'A separate twin: a.copy()', '<code>c = a.copy()</code> makes new boxes with the same values; changing c leaves a alone.', S => {
    cells(S, 'a', [1, 2, 3], 0, 1, 'teal').text('la', 'a', -0.4, 1.65, { cls: 'nbig', anchor: 'end' });
    cells(S, 'c', [1, 2, 3], 0, 1, 'blue', { each: () => ({ op: 0 }) });
    S.code('lc', 'c = a.copy()', 0, 4.6);
    S.snap('c = a.copy() makes brand new boxes.', "c equals a dot copy makes brand new boxes.");
    cells(S, 'c', [1, 2, 3], 0, 2.8, 'blue', { each: () => ({ op: 1 }) }).text('lcn', 'c', -0.4, 3.45, { cls: 'nbig', anchor: 'end' });
    S.snap('Same values, separate boxes.', "Same values. But separate boxes.");
    S.put('c0', { v: '99', tone: 'hi' }).put('lc', { t: 'c[0] = 99   →   a is still [1 2 3]' });
    S.snap('Change c, and a stays exactly the same.', "Change c, and a stays exactly the same.");
  });

  // ================= Part 11: basic operations =================
  def('operations', 'np-arith', '+ - * /', 'Pair by pair: + - * /', 'Arithmetic between arrays of the same shape works <b>box by box</b>.', S => {
    cells(S, 'a', [1, 2, 3], 0, 1, 'teal').text('op', '+', 3.6, 2.8, { cls: 'nbig' });
    cells(S, 'b', [10, 20, 30], 0, 2.2, 'blue').code('lc', 'a + b', 0, 4.9);
    S.snap('a = [1, 2, 3] and b = [10, 20, 30].', "a is one, two, three. b is ten, twenty, thirty.");
    cells(S, 'r', [11, 22, 33], 0, 3.4, 'hi').put('lc', { t: 'a + b  →  [11 22 33]' });
    S.snap('a + b adds the boxes in matching spots: 1+10, 2+20, 3+30.', "a plus b adds the boxes in matching spots. One plus ten. Two plus twenty. Three plus thirty.");
    cells(S, 'r', [10, 40, 90], 0, 3.4, 'hi').put('op', { t: '×' }).put('lc', { t: 'a * b  →  [10 40 90]' });
    S.snap('The same for -, * and /: always box by box.', "The same goes for minus, times and divide. Always box by box.");
  });
  const G = [[1, 2, 3], [4, 5, 6]];
  const reduceStory = (unit, id, chip, name, fn, fmt, title, extraSay) => def(unit, id, chip, title, `<code>a.${name}()</code> uses every value. <code>axis=0</code> works down each column, <code>axis=1</code> along each row.`, S => {
    S.grid('g', G, 0, 1, { tone: 'teal' }).code('lc', `a.${name}()`, 0, 4.3);
    S.snap(`a.${name}() with no axis uses all six values.`, `a dot ${name}, with no axis, uses all six values.`);
    const all = fn(G.flat());
    S.put('r', { k: 'cell', x: 4, y: 1.55, w: 1.4, v: fmt(all), tone: 'hi' }).put('lc', { t: `a.${name}()  →  ${fmt(all)}` });
    S.snap(`The answer is one number: ${fmt(all)}.${extraSay ? ' ' + extraSay : ''}`, `The answer is a single number. ${fmt(all)}.${extraSay ? ' ' + extraSay : ''}`);
    S.del('r');
    [0, 1, 2].forEach(c => S.put('c' + c, { k: 'cell', x: c * 1.1, y: 3.3, w: 1, v: fmt(fn([G[0][c], G[1][c]])), tone: 'hi' }));
    S.arrow('ar', -0.4, 1, -0.4, 3.2, { label: 'axis=0', lx: -0.7, ly: 0 }).put('lc', { y: 5, t: `a.${name}(axis=0)  →  one per column` });
    S.snap('axis=0 works down each column, giving one answer per column.', "With axis equals zero, it works down each column. One answer for each column.");
    S.del('c*', 'ar');
    [0, 1].forEach(r => S.put('w' + r, { k: 'cell', x: 3.6, y: 1 + r * 1.1, w: 1.2, v: fmt(fn(G[r])), tone: 'blue' }));
    S.arrow('ar', 0, 3.4, 3.2, 3.4, { label: 'axis=1', ly: 0.5 }).put('lc', { t: `a.${name}(axis=1)  →  one per row` });
    S.snap('axis=1 works along each row, giving one answer per row.', "With axis equals one, it works along each row. One answer for each row.");
  });
  const sum = v => v.reduce((a, b) => a + b, 0), r2 = x => String(+x.toFixed(2));
  reduceStory('operations', 'np-sum', 'a.sum(axis=None)', 'sum', sum, String, 'Adding up, all or by direction: a.sum');

  // ================= Part 12: broadcasting =================
  def('broadcasting', 'np-bc-scalar', 'Array and a number', 'One number, stretched to every box', '<code>a * 1.6</code>: the number is used for every box, as if copied to the same shape.', S => {
    cells(S, 'a', [1, 2, 3], 0, 1, 'teal').text('op', '×', 3.5, 1.75, { cls: 'nbig' }).put('n', { k: 'cell', x: 4.2, y: 1, v: '1.6', tone: 'hi' }).code('lc', 'a * 1.6', 0, 4.4);
    S.snap('Miles to kilometres: multiply every value by 1.6.', "Say we want to turn miles into kilometres. Multiply every value by one point six.");
    [0, 1, 2].forEach(i => S.put('s' + i, { k: 'cell', x: i * 1.1, y: 2.2, v: '1.6', tone: 'hi', op: i ? 0.6 : 1 }));
    S.snap('NumPy stretches the single number to match the array, without really copying it.', "NumPy stretches that single number to match the array. It doesn't really copy it, it just uses it for every box.");
    cells(S, 'r', ['1.6', '3.2', '4.8'], 0, 3.2, 'blue').put('lc', { y: 5, t: 'a * 1.6  →  [1.6 3.2 4.8]' });
    S.snap('Then it works box by box: [1.6, 3.2, 4.8].', "Then it works box by box. One point six, three point two, four point eight.");
  });
  def('broadcasting', 'np-bc-shapes', 'Different shapes', 'A row stretched down the rows', 'A (2, 3) grid plus a (3,) row: the row is used for each row of the grid.', S => {
    S.grid('g', [[1, 2, 3], [4, 5, 6]], 0, 1, { tone: 'teal' }).text('op', '+', 3.6, 2.3, { cls: 'nbig' }).row('r', [10, 20, 30], 4.4, 1, { tone: 'hi' }).code('lc', 'grid + row', 0, 4.6);
    S.snap('A grid with 2 rows of 3, plus one row of 3.', "A grid with two rows of three. Plus one row of three.");
    [0, 1, 2].forEach(i => { S.put('r' + i, { x: i * 1.1, y: 1, op: 0.5 }); S.put('q' + i, { k: 'cell', x: i * 1.1, y: 2.1, v: String((i + 1) * 10), tone: 'hi', op: 0.5 }); });
    S.snap('The row is stretched down to cover each row of the grid.', "The row is stretched down, so it sits over each row of the grid.");
    S.del('r*', 'q*', 'op');
    S.grid('g', [[11, 22, 33], [14, 25, 36]], 0, 1, { tone: 'blue' }).put('lc', { t: 'grid + row  →  [[11 22 33] [14 25 36]]' });
    S.snap('Then the adding happens box by box.', "Then the adding happens box by box.");
  });
  def('broadcasting', 'np-bc-fail', 'When it fails', 'When shapes cannot stretch', 'Shapes are compared from the right; each pair must be equal or one of them 1. Otherwise you get a ValueError.', S => {
    S.grid('g', [[1, 2, 3], [4, 5, 6]], 0, 1, { tone: 'teal' }).row('r', [1, 2, 3, 4], 0, 3.4, { tone: 'bad' }).code('lc', '(2, 3) + (4,)', 4.8, 4.05);
    S.snap('A grid of 3 columns and a row of 4.', "A grid with three columns, and a row of four.");
    S.put('lc', { t: 'ValueError: 3 and 4 do not match' });
    S.snap('The last sizes are 3 and 4. They are not equal and neither is 1, so it fails.', "Compare the last sizes. Three and four. They're not equal, and neither one is one. So it fails with a value error.");
    S.del('r1', 'r2', 'r3').row('r', [1], 0, 3.4, { tone: 'good' }).put('lc', { t: '(2, 3) + (1,) works: 1 can stretch' });
    S.snap('A size of 1 can always stretch, so (2, 3) + (1,) works.', "A size of one can always stretch. So a row of just one value works fine.");
  });

  // ================= Part 13: more operations =================
  const mx = v => Math.max(...v), mn = v => Math.min(...v), mean = v => sum(v) / v.length, prod = v => v.reduce((a, b) => a * b, 1), std = v => { const m = mean(v); return Math.sqrt(mean(v.map(x => (x - m) ** 2))); };
  reduceStory('more', 'np-max', 'a.max(axis=None)', 'max', mx, String, 'The biggest value: a.max');
  reduceStory('more', 'np-min', 'a.min(axis=None)', 'min', mn, String, 'The smallest value: a.min');
  N.more.push(['np-sum', 'a.sum(axis=None)']);
  reduceStory('more', 'np-mean', 'a.mean(axis=None)', 'mean', mean, r2, 'The average: a.mean', 'That is the sum, 21, divided by 6.');
  reduceStory('more', 'np-prod', 'a.prod(axis=None)', 'prod', prod, String, 'Everything multiplied: a.prod', 'That is 1 times 2 times 3 times 4 times 5 times 6.');
  reduceStory('more', 'np-std', 'a.std(axis=None)', 'std', std, r2, 'How spread out? a.std', 'It is the typical distance of the values from their average.');

  // ================= Part 14: matrices =================
  def('matrices', 'np-matrix', 'np.array(list of rows)', 'Rows stacked into a matrix', '<code>np.array([[1, 2], [3, 4], [5, 6]])</code>: each inner list becomes one row.', S => {
    S.row('r0', [1, 2], 0, 1, { tone: 'ghost' }).row('r1', [3, 4], 3, 1, { tone: 'ghost' }).row('r2', [5, 6], 6, 1, { tone: 'ghost' }).code('lc', 'np.array([[1, 2], [3, 4], [5, 6]])', 0, 2.8);
    S.snap('Three small lists, each one will be a row.', "Three small lists. Each one will become a row.");
    S.row('r0', [1, 2], 0, 1, { tone: 'teal' }).row('r1', [3, 4], 0, 2.1, { tone: 'teal' }).row('r2', [5, 6], 0, 3.2, { tone: 'teal' }).put('lc', { y: 5, t: 'shape (3, 2): 3 rows, 2 columns' });
    S.snap('They stack into a matrix with 3 rows and 2 columns.', "They stack into a matrix, with three rows and two columns.");
  });
  N.matrices.push(['np-rowcol', 'm[r, c], m[a:b, c:d], m[:, c]']);
  def('matrices', 'np-col', 'm[:, c]', 'A whole column: m[:, c]', '<code>m[:, 1]</code> means every row, column 1.', S => {
    S.grid('g', [[1, 2], [3, 4], [5, 6]], 0, 1, { tone: 'teal' }).code('lc', 'm[:, 1]', 0, 4.6);
    S.snap('The colon alone means every row.', "A colon on its own means every row.");
    [0, 1, 2].forEach(r => S.put(`g${r}_1`, { tone: 'hi' })); S.put('lc', { t: 'm[:, 1]  →  [2 4 6]' });
    S.snap('So m[:, 1] takes column 1 from every row: [2, 4, 6].', "So m, colon comma one, takes column one from every row. Two, four, six.");
  });
  reduceStory('matrices', 'np-mmax', 'm.max(axis=...)', 'max', mx, String, 'Biggest in each row or column: m.max(axis)');
  def('matrices', 'np-marith', 'Matrix arithmetic', 'Adding matrices box by box', 'Two matrices of the same shape add box by box. A single row is stretched to every row.', S => {
    S.grid('a', [[1, 2], [3, 4]], 0, 1, { tone: 'teal' }).text('op', '+', 2.6, 2.25, { cls: 'nbig' }).grid('b', [[1, 1], [1, 1]], 3.2, 1, { tone: 'blue' }).code('lc', 'data + ones', 0, 3.8);
    S.snap('data + ones: two 2 by 2 matrices.', "Data plus ones. Two matrices, two by two.");
    S.grid('r', [[2, 3], [4, 5]], 6.4, 1, { tone: 'hi' }).text('eq', '=', 5.8, 2.25, { cls: 'nbig' }).put('lc', { t: 'data + ones  →  [[2 3] [4 5]]' });
    S.snap('Each box adds its partner in the same spot.', "Each box adds its partner in the same spot.");
  });
  def('matrices', 'np-mfill', 'np.ones((r, c)), np.zeros((r, c)), rng.random((r, c))', 'Ready-made matrices', '<code>np.ones((3, 2))</code>, <code>np.zeros((3, 2))</code> and <code>rng.random((3, 2))</code> make whole matrices at once.', S => {
    S.grid('g', [[' ', ' '], [' ', ' '], [' ', ' ']], 0, 1, { tone: 'ghost' }).code('lc', 'shape (3, 2)', 0, 4.6);
    S.snap('Ask for a shape of 3 rows and 2 columns.', "Ask for a shape. Three rows and two columns.");
    S.grid('g', [['1.', '1.'], ['1.', '1.'], ['1.', '1.']], 0, 1, { tone: 'blue' }).put('lc', { t: 'np.ones((3, 2))' });
    S.snap('np.ones fills it with 1.', "n p dot ones fills it with ones.");
    S.grid('g', [['0.', '0.'], ['0.', '0.'], ['0.', '0.']], 0, 1, { tone: 'teal' }).put('lc', { t: 'np.zeros((3, 2))' });
    S.snap('np.zeros fills it with 0.', "n p dot zeros fills it with zeros.");
    S.grid('g', [['.42', '.91'], ['.07', '.66'], ['.31', '.85']], 0, 1, { tone: 'hi' }).put('lc', { t: 'rng.random((3, 2))' });
    S.snap('rng.random fills it with random decimals between 0 and 1.', "And r n g dot random fills it with random decimals between zero and one.");
  });
})();
