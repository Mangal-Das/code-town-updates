/* Code Town: NumPy course stories, fourth batch: the fundamentals parts on array creation, indexing,
   broadcasting, copies and views, and ufuncs. Built with the same scenes. Original pictures and words. */
(function () {
  'use strict';
  if (!window.Stories || !Stories._ns) return;
  const { Scene, story } = Stories._ns, N = Stories.NUMPY;
  const last = S => S.snap('Your turn. Drag the slider to go through it again, then try it in Learn and practise.', "Your turn. Drag the slider to go through it again at your own pace, then try it yourself in Learn and practise.");
  const def = (unit, id, chip, title, formula, build) => { const S = Scene(); build(S); last(S); story(id, title, S, formula); (N[unit] = N[unit] || []).push([id, chip]); };
  const reuse = (unit, id, chip) => (N[unit] = N[unit] || []).push([id, chip]);
  const gridOf = (S, pre, rows, x, y, tone) => S.grid(pre, rows, x, y, { tone: tone || 'teal' });

  // ================= Fundamentals: array creation =================
  def('f-creation', 'nf-six', 'Six ways to make arrays', 'Six doors into an array', 'Arrays come from: Python lists, NumPy makers (zeros, arange...), copying or joining arrays, files on disk, raw bytes, and special library functions.', S => {
    const ways = ['from a list', 'NumPy makers', 'copy or join', 'files', 'raw bytes', 'special tools'];
    ways.forEach((w, i) => S.put('w' + i, { k: 'cell', x: (i % 3) * 3.2, y: 1 + Math.floor(i / 3) * 1.4, w: 3, v: w, tone: 'ghost', op: i ? 0 : 1 }));
    S.snap('There are six main ways to get an array. The first: from a Python list, with np.array.', "There are six main ways to get an array. The first, and most common, is from a Python list, with n p dot array.");
    ways.forEach((_, i) => S.put('w' + i, { op: 1, tone: i < 3 ? 'teal' : 'blue' }));
    S.snap('Then NumPy makers like zeros and arange, copying or joining arrays, reading files, raw bytes, and special tools from other libraries.', "Then there are NumPy's own makers, like zeros and arange. Copying or joining arrays you already have. Reading files. Raw bytes. And special tools from other libraries.");
    S.code('lc', 'this page shows each door in turn', 0, 4.4);
    S.snap('The rest of this page walks through each one.', "The rest of this page walks through each of these doors, one at a time.");
  });
  def('f-creation', 'nf-array-dtype', 'np.array with dtype', 'Choosing the type while you build: np.array(..., dtype=)', '<code>np.array([127, 128], dtype=np.int8)</code> forces a type. Values that do not fit raise an error or wrap around.', S => {
    S.row('a', [1, 2, 3], 0, 1, { tone: 'teal', each: () => ({ tag: 'int64' }) }).code('lc', 'np.array([1, 2, 3])', 0, 3);
    S.snap('Without dtype, NumPy picks one for you: int64 for whole numbers.', "Without a d type, NumPy picks one for you. Int sixty four for whole numbers.");
    S.row('a', ['1.', '2.', '3.'], 0, 1, { tone: 'blue', each: () => ({ tag: 'float32' }) }).put('lc', { t: 'np.array([1, 2, 3], dtype=np.float32)' });
    S.snap('dtype= lets you choose, for example float32, which uses half the memory of float64.', "D type lets you choose. For example, float thirty two, which uses half the memory of float sixty four.");
    S.row('a', [127, '?', ''], 0, 1, { tone: 'bad', each: () => ({ tag: 'int8' }) }).put('lc', { t: 'np.array([127, 128], dtype=np.int8)  →  128 does not fit' });
    S.snap('Choose carefully: an int8 box only holds -128 to 127, so 128 does not fit.', "But choose carefully. An int eight box only holds minus one twenty eight up to one twenty seven. So one twenty eight doesn't fit.");
  });
  reuse('f-creation', 'np-arange', 'np.arange'); reuse('f-creation', 'np-linspace', 'np.linspace');
  def('f-creation', 'nf-eye', 'np.eye(N, M=None, k=0)', 'Ones on the diagonal: np.eye', '<code>np.eye(3)</code> is 3 by 3 with 1 on the diagonal and 0 elsewhere. <code>k=1</code> moves the diagonal up one.', S => {
    gridOf(S, 'g', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 0, 1, 'ghost').code('lc', 'np.eye(3)', 0, 4.6);
    S.snap('np.eye(3) starts with a 3 by 3 grid.', "n p dot eye, three, starts with a three by three grid.");
    [0, 1, 2].forEach(i => S.put(`g${i}_${i}`, { v: '1', tone: 'hi' }));
    S.snap('It puts 1 on the diagonal, from top left to bottom right. Everything else is 0.', "It puts a one on the diagonal, from top left to bottom right. Everything else is zero. This is called the identity matrix.");
    [0, 1, 2].forEach(i => S.put(`g${i}_${i}`, { v: '0', tone: 'ghost' })); [0, 1].forEach(i => S.put(`g${i}_${i + 1}`, { v: '1', tone: 'hi' })); S.put('lc', { t: 'np.eye(3, k=1)' });
    S.snap('k=1 shifts the diagonal one step up and to the right.', "k equals one shifts the diagonal one step up, to the right.");
  });
  def('f-creation', 'nf-diag', 'np.diag(v, k=0)', 'Two jobs in one: np.diag', '<code>np.diag([1, 2, 3])</code> makes a grid with those values on the diagonal. <code>np.diag(grid)</code> reads the diagonal back out.', S => {
    S.row('v', [1, 2, 3], 0, 1, { tone: 'hi' }).code('lc', 'np.diag([1, 2, 3])', 0, 5);
    S.snap('Give np.diag a list, and it builds a grid.', "Give n p dot diag a list, and it builds a grid.");
    gridOf(S, 'g', [[0, 0, 0], [0, 0, 0], [0, 0, 0]], 0, 1.5, 'ghost'); [0, 1, 2].forEach(i => S.put('v' + i, { x: i * 1.1, y: 1.5 + i * 1.1 }));
    S.snap('The values go down the diagonal, with 0 everywhere else.', "The values go down the diagonal, with zero everywhere else.");
    [0, 1, 2].forEach(i => S.put('v' + i, { x: 4.5 + i * 1.1, y: 1.5 })); S.put('lc', { t: 'np.diag(grid)  →  [1 2 3]' });
    S.snap('Give it a grid instead, and it reads the diagonal back out.', "Give it a grid instead, and it reads the diagonal back out.");
  });
  def('f-creation', 'nf-vander', 'np.vander(x, N=None)', 'Powers in columns: np.vander', '<code>np.vander([1, 2, 3], 3)</code> puts x², x¹, x⁰ in the columns: [[1 1 1] [4 2 1] [9 3 1]].', S => {
    S.row('x', [1, 2, 3], 0, 1, { tone: 'teal' }).text('lx', 'x', -0.3, 1.65, { cls: 'nbig', anchor: 'end' }).code('lc', 'np.vander([1, 2, 3], 3)', 0, 6.2);
    S.snap('np.vander takes some values x.', "n p dot vander takes some values, x.");
    [[1, 1, 1], [4, 2, 1], [9, 3, 1]].forEach((row, r) => row.forEach((v, c) => S.put(`g${r}_${c}`, { k: 'cell', x: 4 + c * 1.1, y: 2.3 + r * 1.1, v: String(v), tone: ['hi', 'blue', 'good'][c] })));
    ['x²', 'x¹', 'x⁰'].forEach((t, c) => S.text('h' + c, t, 4.5 + c * 1.1, 2, { cls: 'nsmall', anchor: 'middle' }));
    S.snap('Each row is one x raised to falling powers: x squared, x, then 1.', "Each row is one x, raised to falling powers. x squared, then x, then one. This grid is used for fitting curves.");
  });
  reuse('f-creation', 'np-zeros', 'np.zeros'); reuse('f-creation', 'np-ones', 'np.ones'); reuse('f-creation', 'np-random', 'rng.random(shape)');
  def('f-creation', 'nf-indices', 'np.indices(dimensions)', 'Every box knows its address: np.indices', '<code>r, c = np.indices((2, 3))</code> gives one grid of row numbers and one of column numbers.', S => {
    gridOf(S, 'g', [[' ', ' ', ' '], [' ', ' ', ' ']], 0, 1, 'ghost').code('lc', 'np.indices((2, 3))', 0, 3.6);
    S.snap('A 2 by 3 shape.', "A two by three shape.");
    gridOf(S, 'r', [[0, 0, 0], [1, 1, 1]], 0, 1, 'blue').text('lr', 'row numbers', 0, 0.6, { cls: 'nsmall' });
    S.snap('The first grid holds each box\'s row number.', "The first grid holds each box's row number.");
    gridOf(S, 'c', [[0, 1, 2], [0, 1, 2]], 4, 1, 'hi').text('lcl', 'column numbers', 4, 0.6, { cls: 'nsmall' });
    S.snap('The second holds each box\'s column number. Together they give every address.', "The second holds each box's column number. Together, they give every box its address.");
  });
  reuse('f-creation', 'np-copy', 'np.copy(a), a.copy()');
  def('f-creation', 'nf-block', 'np.block(list of lists)', 'Building from tiles: np.block', '<code>np.block([[A, B], [C, D]])</code> places small arrays like tiles into one big array.', S => {
    gridOf(S, 'A', [[1, 1], [1, 1]], 0, 1, 'teal'); gridOf(S, 'B', [[2], [2]], 3, 1, 'blue'); gridOf(S, 'C', [[3, 3]], 5, 1, 'hi'); gridOf(S, 'D', [[4]], 8, 1, 'good');
    S.code('lc', 'np.block([[A, B], [C, D]])', 0, 4.6);
    S.snap('Four tiles of different sizes.', "Four tiles, of different sizes.");
    gridOf(S, 'B', [[2], [2]], 2.2, 1, 'blue'); gridOf(S, 'C', [[3, 3]], 0, 3.2, 'hi'); gridOf(S, 'D', [[4]], 2.2, 3.2, 'good'); S.put('lc', { y: 5 });
    S.snap('np.block fits them together, row of tiles by row of tiles, like a puzzle. The edges must line up.', "n p dot block fits them together, one row of tiles at a time, like a puzzle. The edges must line up.");
  });
  reuse('f-creation', 'np-vstack', 'np.vstack'); reuse('f-creation', 'np-hstack', 'np.hstack'); reuse('f-creation', 'np-loadtxt', 'Reading from disk');
  def('f-creation', 'nf-tofile', 'a.tofile(file) and np.fromfile(file, dtype)', 'Raw bytes, no labels: tofile and fromfile', '<code>a.tofile("a.bin")</code> writes only the raw bytes. <code>np.fromfile("a.bin", dtype=...)</code> needs you to say the type, and the shape is lost.', S => {
    gridOf(S, 'g', [[1, 2], [3, 4]], 0, 1, 'teal').code('lc', 'a.tofile("a.bin")', 0, 4);
    S.snap('A 2 by 2 array of int64.', "A two by two array of int sixty fours.");
    S.box('f', 4, 1, 4.6, 1.2).text('fn', 'a.bin: 01 00 00 ... 04 00', 4.2, 1.75, { cls: 'ncode' });
    S.snap('tofile writes just the raw bytes: no shape and no type are saved.', "To file writes just the raw bytes. No shape and no type are saved.");
    S.row('b', [1, 2, 3, 4], 4, 2.6, { tone: 'blue' }).put('lc', { y: 4.4, t: 'np.fromfile("a.bin", dtype=np.int64)  →  [1 2 3 4]' });
    S.snap('fromfile needs the right dtype, and gives back a flat row. Use np.save to keep the shape.', "From file needs the right d type, and gives back a flat row. The shape is lost. Use n p dot save if you want to keep it.");
  });

  // ================= Fundamentals: indexing =================
  const X5 = [10, 20, 30, 40, 50];
  def('f-indexing', 'nf-obj', 'x[obj]', 'One door, many keys: x[obj]', 'What goes in the brackets decides what you get: a number, a slice, a list of positions, or a True/False mask.', S => {
    S.row('x', X5, 0, 1, { tone: 'teal', idx: true }).code('lc', 'x[ ? ]', 0, 3.2);
    S.snap('Whatever you put in x[...] is the key that picks boxes.', "Whatever you put inside the square brackets is the key that picks boxes.");
    S.put('x2', { tone: 'hi' }).put('lc', { t: 'x[2]  →  30            a number' }); S.snap('A number picks one box.', "A number picks one box.");
    S.put('x2', { tone: 'teal' }); [1, 2, 3].forEach(i => S.put('x' + i, { tone: 'hi' })); S.put('lc', { t: 'x[1:4]  →  [20 30 40]   a slice' }); S.snap('A slice picks a run.', "A slice picks a run of boxes.");
    X5.forEach((_, i) => S.put('x' + i, { tone: [0, 4].includes(i) ? 'hi' : 'teal' })); S.put('lc', { t: 'x[[0, 4]]  →  [10 50]   a list of spots' }); S.snap('A list of spots picks exactly those.', "A list of spots picks exactly those boxes.");
    X5.forEach((v, i) => S.put('x' + i, { tone: v > 25 ? 'hi' : 'teal' })); S.put('lc', { t: 'x[x > 25]  →  [30 40 50]   a mask' }); S.snap('A True/False mask picks the boxes that pass.', "And a true and false mask picks the boxes that pass the test.");
  });
  reuse('f-indexing', 'np-index', 'Single element indexing'); reuse('f-indexing', 'np-slice', 'Slicing and striding');
  def('f-indexing', 'nf-ellipsis', 'Ellipsis: ...', 'Fill in all the middle: ...', '<code>x[..., 0]</code> means "every direction as it is, then 0 in the last one". On shape (2, 3, 4) it gives shape (2, 3).', S => {
    S.row('s', ['2', '3', '4'], 0, 1, { tone: 'teal', gap: 1.8, each: (v, i) => ({ sub: 'axis ' + i }) }).code('lc', 'x.shape  →  (2, 3, 4)', 0, 3.2);
    S.snap('x has three directions, sizes 2, 3 and 4.', "x has three directions. Sizes two, three and four.");
    S.put('s0', { tone: 'blue', v: ':' }).put('s1', { tone: 'blue', v: ':' }).put('s2', { tone: 'hi', v: '0' }).put('lc', { t: 'x[..., 0]  =  x[:, :, 0]' });
    S.snap('The three dots stand for "all of every direction I did not mention". So x[..., 0] is x[:, :, 0].', "The three dots stand for all of every direction I didn't mention. So x, dot dot dot, zero, is the same as colon, colon, zero.");
    S.put('lc', { t: 'x[..., 0].shape  →  (2, 3)' });
    S.snap('Only the last direction is fixed at 0, so the result has shape (2, 3).', "Only the last direction is fixed, at zero. So the result has shape two, three.");
  });
  reuse('f-indexing', 'np-newaxis', 'np.newaxis / None');
  def('f-indexing', 'nf-intindex', 'Integer array indexing', 'Pick by a list of spots: x[[0, 2, 2, 4]]', '<code>x[[0, 2, 2, 4]]</code> picks those spots in that order, repeats allowed, and gives a <b>copy</b>.', S => {
    S.row('x', X5, 0, 1, { tone: 'teal', idx: true }).code('lc', 'x[[0, 2, 2, 4]]', 0, 4.6);
    S.snap('Give a list of spot numbers inside the brackets.', "Give a list of spot numbers inside the brackets.");
    [0, 2, 2, 4].forEach((i, k) => { S.put('x' + i, { tone: 'hi' }); S.put('r' + k, { k: 'cell', x: k * 1.1, y: 3, v: String(X5[i]), tone: 'blue' }); });
    S.snap('You get those boxes in that order. Spot 2 appears twice, so 30 appears twice.', "You get those boxes, in that order. Spot two is asked for twice, so thirty appears twice.");
    S.put('r0', { v: '99', tone: 'hi' }).put('lc', { t: 'result[0] = 99  →  x is unchanged (a copy)' });
    S.snap('This kind of indexing always makes a copy.', "This kind of indexing always makes a copy. Changing the result leaves x alone.");
  });
  const G3 = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
  def('f-indexing', 'nf-pairs', 'Pairs of positions: x[rows, cols]', 'Pairs of addresses: x[[0, 2], [1, 0]]', '<code>x[[0, 2], [1, 0]]</code> pairs them up: (0, 1) and (2, 0). It picks 2 boxes, not a block.', S => {
    gridOf(S, 'g', G3, 0, 1).code('lc', 'x[[0, 2], [1, 0]]', 0, 5);
    S.snap('Two lists: rows [0, 2] and columns [1, 0].', "Two lists. Rows zero and two. Columns one and zero.");
    S.put('g0_1', { tone: 'hi', tag: '(0,1)' }); S.snap('They are read as pairs. First pair: row 0, column 1.', "They're read as pairs. The first pair is row zero, column one.");
    S.put('g2_0', { tone: 'hi', sub: '(2,0)' }); S.put('lc', { t: 'x[[0, 2], [1, 0]]  →  [2 7]' });
    S.snap('Second pair: row 2, column 0. You get just those two boxes.', "The second pair is row two, column zero. You get just those two boxes. Two and seven.");
  });
  def('f-indexing', 'nf-ix', 'np.ix_(rows, cols)', 'Every row with every column: np.ix_', '<code>x[np.ix_([0, 2], [0, 1])]</code> takes rows 0 and 2 crossed with columns 0 and 1: a 2 by 2 block.', S => {
    gridOf(S, 'g', G3, 0, 1).code('lc', 'x[np.ix_([0, 2], [0, 1])]', 0, 4.6);
    S.snap('Now we want rows 0 and 2, and for each of them, columns 0 and 1.', "Now we want rows zero and two. And for each of those rows, columns zero and one.");
    [0, 2].forEach(r => [0, 1].forEach(c => S.put(`g${r}_${c}`, { tone: 'hi' })));
    S.snap('np.ix_ crosses them: every chosen row with every chosen column.', "n p dot i x underscore crosses them. Every chosen row, with every chosen column.");
    S.put('lc', { t: '→  [[1 2] [7 8]]   a 2 by 2 block' });
    S.snap('So you get a 2 by 2 block, not just two boxes.', "So you get a two by two block, not just two boxes.");
  });
  reuse('f-indexing', 'np-mask', 'Boolean array indexing');
  def('f-indexing', 'nf-isnan', 'np.isnan(x)', 'Finding the gaps: np.isnan', '<code>np.isnan(x)</code> is True where a value is nan. <code>x[np.isnan(x)] = 0</code> fills the gaps.', S => {
    S.row('x', ['1.', 'nan', '3.', 'nan'], 0, 1, { tone: 'teal' }).code('lc', 'np.isnan(x)', 0, 4.4);
    S.snap('Some values are nan: not a number, a gap in the data.', "Some of these values are nan. Not a number. A gap in the data.");
    S.row('m', ['False', 'True', 'False', 'True'], 0, 2.4, { each: v => ({ tone: v === 'True' ? 'good' : 'bad' }) });
    S.snap('np.isnan asks each box: are you nan?', "n p dot is nan asks each box. Are you a nan?");
    S.put('x1', { v: '0.', tone: 'hi' }).put('x3', { v: '0.', tone: 'hi' }).put('lc', { t: 'x[np.isnan(x)] = 0' });
    S.snap('Use it as a mask to fill every gap with 0.', "Use it as a mask, to fill every gap with zero.");
  });
  def('f-indexing', 'nf-combine', 'Combining advanced and basic indexing', 'A slice and a list together: x[1:3, [0, 2]]', '<code>x[1:3, [0, 2]]</code> takes rows 1 to 2 (a slice) and columns 0 and 2 (a list).', S => {
    gridOf(S, 'g', G3, 0, 1).code('lc', 'x[1:3, [0, 2]]', 0, 4.6);
    S.snap('Mix a slice for the rows with a list for the columns.', "You can mix a slice for the rows, with a list for the columns.");
    [1, 2].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { tone: 'blue' }))); S.snap('1:3 takes rows 1 and 2.', "One colon three takes rows one and two.");
    [1, 2].forEach(r => [0, 2].forEach(c => S.put(`g${r}_${c}`, { tone: 'hi' }))); S.put('lc', { t: 'x[1:3, [0, 2]]  →  [[4 6] [7 9]]' });
    S.snap('[0, 2] then takes columns 0 and 2 from each.', "Then the list zero, two takes columns zero and two from each of them.");
  });
  def('f-indexing', 'nf-field', 'Field access', 'Columns by name: x["age"]', 'In a structured array, <code>x["age"]</code> gives the age of every row.', S => {
    const D = [['Ria', 11], ['Ali', 12], ['Sam', 11]];
    D.forEach((r, i) => { S.put('n' + i, { k: 'cell', x: 0, y: 1 + i * 1.1, w: 2, v: r[0], tone: 'teal' }); S.put('a' + i, { k: 'cell', x: 2.1, y: 1 + i * 1.1, v: String(r[1]), tone: 'teal' }); });
    S.text('h0', 'name', 1, 0.7, { cls: 'nsmall', anchor: 'middle' }).text('h1', 'age', 2.6, 0.7, { cls: 'nsmall', anchor: 'middle' }).code('lc', 'x["age"]', 0, 4.6);
    S.snap('A structured array: each row has a name and an age.', "A structured array. Each row has a name and an age.");
    D.forEach((_, i) => S.put('a' + i, { tone: 'hi' })); S.put('lc', { t: 'x["age"]  →  [11 12 11]' });
    S.snap('x["age"] gives the age field of every row.', "x of age gives the age field, for every row.");
  });
  def('f-indexing', 'nf-flat', 'x.flat', 'Walking through every box: x.flat', '<code>x.flat</code> goes through a grid box by box in reading order. <code>x.flat[4]</code> is the 5th box.', S => {
    gridOf(S, 'g', [[1, 2, 3], [4, 5, 6]], 0, 1); [0, 1, 2].forEach(c => S.put(`g1_${c}`, { y: 2.5 })); S.code('lc', 'x.flat', 0, 4.4);
    S.snap('x.flat lets you walk through a grid one box at a time.', "x dot flat lets you walk through a grid, one box at a time.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { sub: String(r * 3 + c) })));
    S.snap('It numbers the boxes in reading order: 0 to 5.', "It numbers the boxes in reading order. Zero to five.");
    S.put('g1_1', { tone: 'hi' }).put('lc', { t: 'x.flat[4]  →  5' });
    S.snap('So x.flat[4] is the box numbered 4: the value 5.', "So x dot flat of four is the box numbered four. The value five.");
  });
  def('f-indexing', 'nf-assign', 'Assigning to indexed arrays', 'Writing into picked boxes', '<code>x[[1, 3]] = 0</code> writes into those spots. With repeats, <code>x[[1, 1]] += 1</code> adds only <b>once</b>.', S => {
    S.row('x', X5, 0, 1, { tone: 'teal', idx: true }).code('lc', 'x[[1, 3]] = 0', 0, 3.2);
    S.snap('Any way of picking boxes can also be used to write into them.', "Any way of picking boxes can also be used to write into them.");
    S.put('x1', { v: '0', tone: 'hi' }).put('x3', { v: '0', tone: 'hi' }); S.snap('x[[1, 3]] = 0 sets spots 1 and 3 to 0.', "x of one and three equals zero sets spots one and three to zero.");
    S.put('x1', { v: '1' }).put('lc', { t: 'x[[1, 1]] += 1  →  only +1, not +2' });
    S.snap('Careful with repeats: x[[1, 1]] += 1 adds only once, because both writes land on the same box at the same time.', "Careful with repeats. x of one, one, plus equals one, only adds one, not two. Both writes land on the same box at the same moment. Use n p dot add dot at if you want it twice.");
  });
  def('f-indexing', 'nf-sliceobj', 'Variable numbers of indices: slice() and Ellipsis', 'Keys you can keep in a variable: slice()', '<code>s = slice(1, 4)</code> then <code>x[s]</code> is <code>x[1:4]</code>. A tuple like <code>(slice(None), 0)</code> is <code>x[:, 0]</code>.', S => {
    S.row('x', X5, 0, 1, { tone: 'teal', idx: true }).code('lc', 's = slice(1, 4)', 0, 3.2);
    S.snap('slice(1, 4) is the 1:4 key, kept in a variable.', "Slice one, four is the key one colon four, kept in a variable.");
    [1, 2, 3].forEach(i => S.put('x' + i, { tone: 'hi' })); S.put('lc', { t: 'x[s]  →  [20 30 40]' }); S.snap('x[s] does exactly what x[1:4] does.', "x of s does exactly what x of one colon four does.");
    S.put('lc', { t: 'key = (slice(None), 0);  grid[key]  =  grid[:, 0]' }); S.snap('Build a tuple of keys in code when the number of directions changes.', "You can build a whole tuple of keys in your code. That's useful when the number of directions changes.");
  });
  def('f-indexing', 'nf-empty-tuple', 'x[()]', 'An empty key: x[()]', 'On a 0-d array, <code>x[()]</code> gives its single value as a scalar. On other arrays it gives the whole array.', S => {
    S.put('z', { k: 'cell', x: 0, y: 1, w: 1.4, v: '7', tone: 'teal' }).code('lc', 'x = np.array(7)   shape ()', 2, 1.65);
    S.snap('np.array(7) is a 0-d array: one value and no directions.', "n p dot array of seven is a zero dimensional array. One value, with no directions at all.");
    S.put('z', { tone: 'hi' }).put('lc', { t: 'x[()]  →  7   a plain number' });
    S.snap('With no directions, the key is an empty tuple: x[()] gives the value itself.', "With no directions, the key is an empty tuple. x of empty brackets gives the value itself.");
  });

  // ================= Fundamentals: broadcasting =================
  reuse('f-broadcasting', 'np-bc-scalar', 'Broadcasting');
  def('f-broadcasting', 'nf-rule', 'The general rule', 'Line up the shapes from the right', 'Write the shapes right-aligned. Each pair must be equal or contain a 1; the result takes the bigger size.', S => {
    S.row('a', ['8', '1', '6', '1'], 0, 1, { tone: 'teal' }).row('b', ['', '7', '1', '5'], 0, 2.2, { tone: 'blue' }).text('la', 'A', -0.3, 1.65, { cls: 'nbig', anchor: 'end' }).text('lb', 'B', -0.3, 2.85, { cls: 'nbig', anchor: 'end' });
    S.put('b0', { op: 0 }).code('lc', 'A (8, 1, 6, 1) and B (7, 1, 5)', 0, 5.4);
    S.snap('Write both shapes one under the other, lined up on the right.', "Write both shapes, one under the other, lined up on the right.");
    const res = ['8', '7', '6', '5'];
    res.forEach((v, i) => { S.put('r' + i, { k: 'cell', x: i * 1.1, y: 3.6, v, tone: 'hi' }); });
    S.snap('In each column the sizes are equal, or one of them is 1. The result takes the bigger size.', "In each column, the sizes are equal, or one of them is one. The result takes the bigger size.");
    S.put('lc', { t: 'result (8, 7, 6, 5)' });
    S.snap('A missing size counts as 1. So the result shape is (8, 7, 6, 5).', "A missing size counts as one. So the result shape is eight, seven, six, five.");
  });
  def('f-broadcasting', 'nf-bshapes', 'np.broadcast_shapes(*shapes)', 'Ask NumPy for the result shape', '<code>np.broadcast_shapes((4, 1), (3,))</code> → <code>(4, 3)</code>, without making any arrays.', S => {
    S.row('a', ['4', '1'], 0, 1, { tone: 'teal' }).row('b', ['', '3'], 0, 2.2, { tone: 'blue' }).put('b0', { op: 0 }).code('lc', 'np.broadcast_shapes((4, 1), (3,))', 0, 4.8);
    S.snap('np.broadcast_shapes does the lining-up for you.', "n p dot broadcast shapes does the lining up for you.");
    S.row('r', ['4', '3'], 0, 3.4, { tone: 'hi' }).put('lc', { t: '→  (4, 3)' });
    S.snap('It just returns the result shape: (4, 3). No arrays needed.', "It simply gives back the result shape. Four, three. No arrays needed.");
  });
  def('f-broadcasting', 'nf-bcarrays', 'Broadcastable arrays', 'A column meets a row', 'A (4, 1) column plus a (3,) row stretches both to (4, 3).', S => {
    S.grid('c', [[0], [10], [20], [30]], 0, 1, { tone: 'teal' }).row('r', [1, 2, 3], 2, 0, { tone: 'blue' }).code('lc', '(4, 1) + (3,)', 0, 5.8);
    S.snap('A column of 4 and a row of 3.', "A column of four, and a row of three.");
    [0, 1, 2, 3].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { k: 'cell', x: 2 + c * 1.1, y: 1 + r * 1.1, v: String(r * 10 + c + 1), tone: 'hi' })));
    S.put('lc', { t: '→  shape (4, 3)' });
    S.snap('The column is stretched across and the row is stretched down, then they add: a 4 by 3 grid.', "The column is stretched across, and the row is stretched down. Then they add. A four by three grid.");
  });
  def('f-broadcasting', 'nf-outer', 'Outer operations with np.newaxis', 'A times table in one line', '<code>a[:, np.newaxis] * b</code> makes every pair: a grid of a × b.', S => {
    S.grid('a', [[1], [2], [3]], 0, 1, { tone: 'teal' }).row('b', [1, 2, 3, 4], 1.5, -0.3, { tone: 'blue' }).code('lc', 'a[:, np.newaxis] * b', 0, 4.8);
    S.snap('Turn a into a column with np.newaxis, and keep b as a row.', "Turn a into a column, with new axis. And keep b as a row.");
    [0, 1, 2].forEach(r => [0, 1, 2, 3].forEach(c => S.put(`g${r}_${c}`, { k: 'cell', x: 1.5 + c * 1.1, y: 1 + r * 1.1, v: String((r + 1) * (c + 1)), tone: 'hi' })));
    S.snap('Broadcasting multiplies every a with every b: a little times table.', "Broadcasting multiplies every a with every b. A little times table.");
  });
  def('f-broadcasting', 'nf-vq', 'Example: vector quantization', 'Which one is closest? Nearest code', 'Subtract a point from every code, square, sum each row, take the square root, then <code>np.argmin</code> finds the nearest.', S => {
    S.put('p', { k: 'cell', x: 0, y: 1, w: 2.2, v: '[111, 188]', tone: 'hi' }).text('lp', 'a new player', 0, 0.6, { cls: 'nsmall' });
    const C = [['[102, 203]', 0], ['[132, 193]', 0], ['[45, 155]', 0], ['[57, 173]', 0]];
    C.forEach((c, i) => S.put('c' + i, { k: 'cell', x: 3.5, y: 1 + i * 1.1, w: 2.4, v: c[0], tone: 'teal' }));
    S.text('lc0', 'codes (types of athlete)', 3.5, 0.6, { cls: 'nsmall' }).code('lc', 'diff = codes - player', 0, 6);
    S.snap('A new player\'s weight and height, and four known types of athlete.', "A new player's weight and height. And four known types of athlete.");
    ['17.5', '21.6', '73.8', '56.0'].forEach((d, i) => S.put('d' + i, { k: 'cell', x: 6.2, y: 1 + i * 1.1, w: 1.4, v: d, tone: 'blue' }));
    S.put('lc', { t: 'dist = np.sqrt(np.sum(diff ** 2, axis=1))' });
    S.snap('Broadcasting subtracts the player from every code at once. Then square, add across each row and take the root: one distance per code.', "Broadcasting subtracts the player from every code at once. Then square, add across each row, and take the square root. One distance for each code.");
    S.put('d0', { tone: 'hi' }).put('c0', { tone: 'hi' }).put('lc', { t: 'np.argmin(dist)  →  0   the closest code' });
    S.snap('np.argmin picks the smallest distance: code 0 is the closest match.', "n p dot arg min picks the smallest distance. Code zero is the closest match.");
  });
  def('f-broadcasting', 'nf-argminmax', 'np.argmin(a), np.argmax(a)', 'Where is the smallest? argmin and argmax', '<code>np.argmin(a)</code> gives the <b>spot</b> of the smallest value; <code>np.argmax(a)</code> the spot of the biggest.', S => {
    S.row('a', [7, 2, 9, 4], 0, 1, { tone: 'teal', idx: true }).code('lc', 'np.argmin(a)', 0, 3.2);
    S.snap('min gives the smallest value. argmin gives where it is.', "Min gives the smallest value. Arg min gives where it is.");
    S.put('a1', { tone: 'hi' }).put('lc', { t: 'np.argmin(a)  →  1   (the value is 2)' }); S.snap('The smallest, 2, is at spot 1.', "The smallest value, two, is at spot one.");
    S.put('a1', { tone: 'teal' }).put('a2', { tone: 'blue' }).put('lc', { t: 'np.argmax(a)  →  2   (the value is 9)' }); S.snap('The biggest, 9, is at spot 2.', "And the biggest, nine, is at spot two.");
  });

  // ================= Fundamentals: copies and views =================
  reuse('f-copies', 'np-views', 'View'); reuse('f-copies', 'np-view', 'a.view()'); reuse('f-copies', 'np-copy', 'Copy and a.copy()');
  def('f-copies', 'nf-basicview', 'Basic indexing gives views', 'Slices look, they do not copy', 'Numbers and slices (<code>a[1:3]</code>, <code>a[::2]</code>) give <b>views</b> that share boxes with a.', S => {
    S.row('a', [1, 2, 3, 4, 5, 6], 0, 1, { tone: 'teal' }).code('lc', 'b = a[::2]', 0, 3.2);
    S.snap('b = a[::2] takes every second box.', "b equals a, colon colon two, takes every second box.");
    [0, 2, 4].forEach(i => S.put('a' + i, { tone: 'hi' })); S.snap('b does not get new boxes. It just looks at boxes 0, 2 and 4 of a.', "b doesn't get new boxes. It just looks at boxes zero, two and four of a.");
    S.put('a2', { v: '99' }).put('lc', { t: 'b[1] = 99   →   a[2] is 99' }); S.snap('So writing to b writes into a.', "So writing into b writes into a.");
  });
  def('f-copies', 'nf-advcopy', 'Advanced indexing gives copies', 'Lists and masks make copies', 'A list of spots (<code>a[[0, 2]]</code>) or a mask (<code>a[a &gt; 2]</code>) gives a <b>copy</b>.', S => {
    S.row('a', [1, 2, 3, 4], 0, 1, { tone: 'teal' }).code('lc', 'b = a[[0, 2]]', 0, 4.6);
    S.snap('b = a[[0, 2]] uses a list of spots.', "b equals a, of the list zero, two. This uses a list of spots.");
    S.row('b', [1, 3], 0, 2.6, { tone: 'blue' }); S.snap('NumPy has to gather those boxes into new ones: a copy.', "NumPy has to gather those values into new boxes. A copy.");
    S.put('b0', { v: '99', tone: 'hi' }).put('lc', { t: 'b[0] = 99   →   a is unchanged' }); S.snap('Changing b leaves a alone.', "So changing b leaves a alone.");
  });
  def('f-copies', 'nf-reshapecopy', 'reshape, ravel and flatten', 'View when it can, copy when it must', '<code>reshape</code> and <code>ravel</code> give a view when they can; <code>flatten</code> always gives a copy.', S => {
    S.grid('g', [[1, 2], [3, 4]], 0, 1, { tone: 'teal' });
    S.put('r', { k: 'cell', x: 3.5, y: 1, w: 3.6, v: 'reshape: view*', tone: 'good' }).put('v', { k: 'cell', x: 3.5, y: 2.1, w: 3.6, v: 'ravel: view*', tone: 'good' }).put('f', { k: 'cell', x: 3.5, y: 3.2, w: 3.6, v: 'flatten: copy', tone: 'blue' });
    S.snap('Three ways to change shape. reshape and ravel share boxes when they can. flatten always copies.', "Three ways to change shape. Reshape and ravel share the same boxes whenever they can. Flatten always copies.");
    S.code('lc', '* after a.T, the boxes are out of order, so they must copy', 0, 4.8);
    S.snap('If the boxes are not in reading order in memory, for example after .T, reshape and ravel must copy too.', "If the boxes are not in reading order in memory, for example after a transpose, reshape and ravel have to copy too.");
  });
  def('f-copies', 'nf-base', 'a.base', 'Who really owns the boxes? a.base', 'For a view, <code>b.base</code> is the array that owns the data. For an array that owns its data, <code>.base</code> is None.', S => {
    S.row('a', [1, 2, 3], 0, 1, { tone: 'teal' }).text('la', 'a', -0.4, 1.65, { cls: 'nbig', anchor: 'end' }).code('lc', 'a.base  →  None  (a owns its boxes)', 0, 3.6);
    S.snap('a owns its boxes, so a.base is None.', "a owns its own boxes. So a dot base is None.");
    S.box('bx', 1.1, 1, 2.1, 1).text('lb', 'b = a[1:]', 1.1, 2.6, { cls: 'ncode' }).put('lc', { t: 'b.base is a  →  True   (b is a view)' });
    S.snap('b = a[1:] is a view, so b.base points back to a.', "b equals a, one colon, is a view. So b dot base points back to a.");
    S.put('lc', { t: 'c = a.copy();  c.base  →  None' }); S.snap('A copy owns its boxes, so its base is None. This is how you check.', "A copy owns its own boxes, so its base is None. That's a quick way to check.");
  });

  // ================= Fundamentals: ufuncs =================
  def('f-ufuncs', 'nf-ufunc', 'Universal functions', 'A machine for every box: ufuncs', 'A ufunc like <code>np.add</code> or <code>np.sqrt</code> works box by box, fast, with broadcasting.', S => {
    S.row('a', [1, 4, 9], 0, 1, { tone: 'teal' }).box('m', 4, 0.8, 2.4, 1.4).text('mt', 'np.sqrt', 5.2, 1.75, { cls: 'ncode', anchor: 'middle' });
    S.snap('A ufunc is a little machine that works on every box.', "A u func is a little machine that works on every box.");
    S.row('r', [1, 2, 3], 7.2, 1, { tone: 'hi' }); S.snap('np.sqrt is a ufunc with one input. np.add is a ufunc with two.', "n p dot square root is a u func with one input. n p dot add is a u func with two inputs. There are more than sixty of them.");
  });
  def('f-ufuncs', 'nf-reduce', 'ufunc.reduce(a, axis=0)', 'Fold everything into one: reduce', '<code>np.add.reduce([1, 2, 3, 4])</code> → 10: it applies add again and again. <code>np.multiply.reduce</code> → 24.', S => {
    S.row('a', [1, 2, 3, 4], 0, 1, { tone: 'teal' }).code('lc', 'np.add.reduce(a)', 0, 3.2);
    S.snap('reduce keeps applying one operation along the array.', "Reduce keeps applying one operation along the array.");
    S.put('a0', { x: 1.1, op: 0.3 }).put('a1', { v: '3', tone: 'hi' }); S.snap('1 + 2 = 3...', "One plus two is three.");
    S.put('a1', { x: 2.2, op: 0.3 }).put('a2', { v: '6', tone: 'hi' }); S.snap('...3 + 3 = 6...', "Three plus three is six.");
    S.put('a2', { x: 3.3, op: 0.3 }).put('a3', { v: '10', tone: 'hi' }).put('lc', { t: 'np.add.reduce(a)  →  10' }); S.snap('...6 + 4 = 10. That is the same as sum.', "Six plus four is ten. That's exactly what sum does.");
  });
  def('f-ufuncs', 'nf-accumulate', 'ufunc.accumulate(a, axis=0)', 'Keep every step: accumulate', '<code>np.add.accumulate([1, 2, 3, 4])</code> → <code>[1 3 6 10]</code>, a running total.', S => {
    S.row('a', [1, 2, 3, 4], 0, 1, { tone: 'teal' }).code('lc', 'np.add.accumulate(a)', 0, 4.4);
    S.snap('accumulate does the same folding, but keeps every step.', "Accumulate does the same folding, but keeps every step along the way.");
    [1, 3, 6, 10].forEach((v, i) => { S.put('r' + i, { k: 'cell', x: i * 1.1, y: 2.6, v: String(v), tone: 'hi' }); S.snap(i ? `Add ${i + 1}: ${v}.` : 'Start with 1.', i ? `Add ${i + 1}. ${v}.` : 'Start with one.'); });
    S.put('lc', { t: '→  [1 3 6 10]   a running total (like cumsum)' });
    S.snap('A running total, the same as np.cumsum.', "A running total. The same as n p dot cum sum.");
  });
  def('f-ufuncs', 'nf-reduceat', 'ufunc.reduceat(a, indices)', 'Fold in pieces: reduceat', '<code>np.add.reduceat([1, 2, 3, 4], [0, 2])</code> → <code>[3 7]</code>: sum from 0 up to 2, then from 2 to the end.', S => {
    S.row('a', [1, 2, 3, 4], 0, 1, { tone: 'teal', idx: true }).code('lc', 'np.add.reduceat(a, [0, 2])', 0, 4.4);
    S.snap('reduceat folds separate pieces. The list says where each piece starts: 0 and 2.', "Reduce at folds separate pieces. The list says where each piece starts. Zero and two.");
    S.put('a0', { tone: 'hi' }).put('a1', { tone: 'hi' }).put('r0', { k: 'cell', x: 0, y: 2.8, v: '3', tone: 'hi' }); S.snap('The first piece is spots 0 and 1: 1 + 2 = 3.', "The first piece is spots zero and one. One plus two is three.");
    S.put('a2', { tone: 'blue' }).put('a3', { tone: 'blue' }).put('r1', { k: 'cell', x: 1.1, y: 2.8, v: '7', tone: 'blue' }).put('lc', { t: '→  [3 7]' }); S.snap('The second runs from spot 2 to the end: 3 + 4 = 7.', "The second runs from spot two to the end. Three plus four is seven.");
  });
  def('f-ufuncs', 'nf-outer-uf', 'ufunc.outer(a, b)', 'Every pair at once: outer', '<code>np.multiply.outer([1, 2, 3], [1, 2])</code> applies multiply to every pair: a 3 by 2 table.', S => {
    S.grid('a', [[1], [2], [3]], 0, 1, { tone: 'teal' }).row('b', [1, 2], 1.5, -0.3, { tone: 'blue' }).code('lc', 'np.multiply.outer(a, b)', 0, 4.8);
    S.snap('outer applies a two-input ufunc to every pair of a and b.', "Outer applies a two input u func to every pair from a and b.");
    [0, 1, 2].forEach(r => [0, 1].forEach(c => S.put(`g${r}_${c}`, { k: 'cell', x: 1.5 + c * 1.1, y: 1 + r * 1.1, v: String((r + 1) * (c + 1)), tone: 'hi' })));
    S.snap('Every a times every b: a 3 by 2 table. Same as broadcasting with np.newaxis.', "Every a times every b. A three by two table. The same as broadcasting with new axis.");
  });
  def('f-ufuncs', 'nf-at', 'ufunc.at(a, indices, b)', 'Repeats count every time: np.add.at', '<code>np.add.at(a, [0, 0, 2], 1)</code> adds at spot 0 <b>twice</b>, unlike <code>a[[0, 0, 2]] += 1</code>.', S => {
    S.row('a', [0, 0, 0], 0, 1, { tone: 'teal', idx: true }).code('lc', 'a[[0, 0, 2]] += 1', 0, 3.2);
    S.snap('Add 1 at spots 0, 0 and 2. Spot 0 is listed twice.', "Add one at spots zero, zero, and two. Spot zero is listed twice.");
    S.put('a0', { v: '1', tone: 'bad' }).put('a2', { v: '1', tone: 'hi' }).put('lc', { t: 'a[[0, 0, 2]] += 1  →  [1 0 1]   counted once' });
    S.snap('With +=, spot 0 only goes up once.', "With plus equals, spot zero only goes up once.");
    S.put('a0', { v: '2', tone: 'hi' }).put('lc', { t: 'np.add.at(a, [0, 0, 2], 1)  →  [2 0 1]' });
    S.snap('np.add.at does each one separately, so spot 0 goes up twice. Handy for counting.', "n p dot add dot at does each one separately. So spot zero goes up twice. Very handy for counting.");
  });
  def('f-ufuncs', 'nf-twoinput', 'Only for two-input ufuncs', 'reduce and friends need two inputs', '<code>reduce</code>, <code>accumulate</code>, <code>reduceat</code> and <code>outer</code> work only for ufuncs with two inputs, like add or maximum, not sqrt.', S => {
    S.put('u1', { k: 'cell', x: 0, y: 1, w: 3, v: 'np.add  (2 inputs)', tone: 'good' }).put('u2', { k: 'cell', x: 0, y: 2.1, w: 3, v: 'np.maximum  (2)', tone: 'good' }).put('u3', { k: 'cell', x: 0, y: 3.2, w: 3, v: 'np.sqrt  (1 input)', tone: 'bad' });
    S.snap('Folding needs an operation that joins two values into one.', "Folding needs an operation that joins two values into one.");
    S.code('lc', 'np.maximum.reduce([3, 7, 2])  →  7', 0, 4.9); S.snap('np.maximum.reduce works and gives the biggest value.', "n p dot maximum dot reduce works, and gives the biggest value.");
    S.put('lc', { t: 'np.sqrt.reduce(...)  →  ValueError' }); S.snap('np.sqrt takes one input, so it has no reduce.', "But square root takes only one input. So it has no reduce.");
  });
  def('f-ufuncs', 'nf-out', 'dtype= and out=', 'Choose the type and the destination', '<code>np.add(a, b, out=c)</code> writes straight into c. <code>dtype=</code> chooses the type used for the working out.', S => {
    S.row('a', [1, 2], 0, 1, { tone: 'teal' }).text('p', '+', 2.4, 1.75, { cls: 'nbig' }).row('b', [3, 4], 3, 1, { tone: 'blue' }).row('c', ['', ''], 0, 3, { tone: 'ghost' }).text('lcn', 'c', -0.3, 3.65, { cls: 'nbig', anchor: 'end' }).code('lc', 'np.add(a, b, out=c)', 0, 5);
    S.snap('out= gives an existing array to put the answer in.', "Out equals gives an array that already exists, to put the answer into.");
    S.row('c', [4, 6], 0, 3, { tone: 'hi' }); S.snap('The sums go straight into c, with no new array made. That saves memory.', "The sums go straight into c. No new array is made, which saves memory.");
    S.row('c', ['4.', '6.'], 0, 3, { tone: 'blue' }).put('lc', { t: 'np.add(a, b, dtype=float)  →  [4. 6.]' }); S.snap('dtype= chooses the type used for the working out.', "D type chooses the type used for the working out.");
  });
  def('f-ufuncs', 'nf-outtype', 'Output type', 'What type comes out?', 'Mixing types gives the type that can hold both: int + float → float. <code>/</code> on ints gives floats.', S => {
    S.put('i', { k: 'cell', x: 0, y: 1, w: 1.6, v: '2  int', tone: 'teal' }).text('p', '+', 2, 1.75, { cls: 'nbig' }).put('f', { k: 'cell', x: 2.6, y: 1, w: 2, v: '0.5  float', tone: 'blue' });
    S.snap('An int plus a float.', "An int, plus a float.");
    S.put('r', { k: 'cell', x: 5.2, y: 1, w: 2, v: '2.5  float', tone: 'hi' }); S.snap('The answer is a float, the type that can hold both.', "The answer is a float. The type that can hold both.");
    S.code('lc', 'np.array([1, 2]) / 2  →  [0.5 1. ]', 0, 2.9); S.snap('Dividing ints with / always gives floats. Use // for whole-number division.', "Dividing ints with a single slash always gives floats. Use double slash for whole number division.");
  });
  reuse('f-ufuncs', 'np-bc-shapes', 'Broadcasting in ufuncs');
  def('f-ufuncs', 'nf-cast', 'Type casting: ufunc.types and np.can_cast', 'Can this type safely turn into that one?', '<code>np.can_cast(np.int64, np.float64)</code> → True. <code>np.can_cast(np.float64, np.int64)</code> → False: decimals would be lost.', S => {
    S.put('a', { k: 'cell', x: 0, y: 1, w: 2, v: 'int64', tone: 'teal' }).arrow('ar', 2.2, 1.5, 4, 1.5).put('b', { k: 'cell', x: 4.2, y: 1, w: 2, v: 'float64', tone: 'blue' }).code('lc', 'np.can_cast(np.int64, np.float64)  →  True', 0, 2.9);
    S.snap('Casting means changing type. int64 into float64 is safe: 3 becomes 3.0.', "Casting means changing type. Int sixty four into float sixty four is safe. Three becomes three point zero.");
    S.put('a', { v: 'float64', tone: 'blue' }).put('b', { v: 'int64', tone: 'bad' }).put('lc', { t: 'np.can_cast(np.float64, np.int64)  →  False' });
    S.snap('float64 into int64 is not safe: 2.7 would lose its .7.', "Float sixty four into int sixty four is not safe. Two point seven would lose its point seven.");
    S.put('lc', { t: "np.add.types  →  ['??->?', 'bb->b', ... 'dd->d', ...]" }); S.snap('ufunc.types lists the input and output types a ufunc has built in.', "And u func dot types lists the input and output types that a u func has built in.");
  });
  def('f-ufuncs', 'nf-buffer', 'Buffers: np.setbufsize, np.getbufsize', 'Working in chunks: the buffer', 'When types must be converted, NumPy works in chunks of <code>np.getbufsize()</code> values (8192 by default). You rarely need to change it.', S => {
    for (let i = 0; i < 12; i++) S.put('c' + i, { k: 'cell', x: i * 0.7, y: 1, w: 0.6, h: 0.6, v: '', tone: 'teal' });
    S.code('lc', 'np.getbufsize()  →  8192', 0, 2.6);
    S.snap('When NumPy has to convert types, it works through the data in chunks.', "When NumPy has to convert types, it works through the data in chunks.");
    [0, 1, 2, 3].forEach(i => S.put('c' + i, { tone: 'hi' })); S.snap('One chunk at a time goes through a small buffer.', "One chunk at a time goes through a small buffer.");
    [0, 1, 2, 3].forEach(i => S.put('c' + i, { tone: 'good' })); [4, 5, 6, 7].forEach(i => S.put('c' + i, { tone: 'hi' })); S.snap('The default size is 8192 values. You almost never need to change it.', "The default size is eight thousand one hundred and ninety two values. You almost never need to change it.");
  });
  def('f-ufuncs', 'nf-errors', 'Error handling: np.seterr and np.errstate', 'What happens when you divide by zero?', 'By default <code>np.array([1.]) / 0</code> gives <code>inf</code> with a warning. <code>np.errstate(divide="raise")</code> turns it into an error; <code>"ignore"</code> hides it.', S => {
    S.row('a', ['1.', '2.'], 0, 1, { tone: 'teal' }).text('d', '/ 0', 2.4, 1.75, { cls: 'nbig' }).code('lc', 'np.array([1., 2.]) / 0', 0, 3);
    S.snap('Dividing by zero.', "What happens when you divide by zero?");
    S.row('r', ['inf', 'inf'], 4, 1, { tone: 'bad' }).put('lc', { t: '→  [inf inf]   RuntimeWarning: divide by zero' });
    S.snap('NumPy gives inf (infinity) and prints a warning, but keeps going.', "NumPy gives inf, which means infinity, and prints a warning. But it keeps going.");
    S.put('lc', { t: 'with np.errstate(divide="raise"):  →  FloatingPointError' }); S.snap('Inside np.errstate(divide="raise") it stops with an error instead. "ignore" would hide the warning.', "Inside a with block using n p dot err state, divide equals raise, it stops with an error instead. And ignore would hide the warning.");
  });
  def('f-ufuncs', 'nf-frompyfunc', 'np.frompyfunc(func, nin, nout)', 'Turn your own function into a ufunc', '<code>np.frompyfunc(f, 1, 1)</code> makes a ufunc from a Python function. It works on every box, but returns objects and is not faster.', S => {
    S.code('l1', 'def grade(m): return "A" if m >= 80 else "B"', 0, 1);
    S.snap('A plain Python function that works on one number.', "Here's a plain Python function that works on one number at a time.");
    S.code('l2', 'g = np.frompyfunc(grade, 1, 1)   # 1 input, 1 output', 0, 1.8);
    S.snap('np.frompyfunc turns it into a ufunc with 1 input and 1 output.', "n p dot from py func turns it into a u func, with one input and one output.");
    S.row('m', [92, 75, 80], 0, 2.6, { tone: 'teal' }).row('g', ['A', 'B', 'A'], 0, 3.8, { tone: 'hi' }).code('l3', 'g(np.array([92, 75, 80]))  →  [A B A] (objects)', 0, 5.4);
    S.snap('Now it works on every box. The results are Python objects, and it is no faster than a loop.', "Now it works on every box. The results are Python objects, and it's no faster than a loop. It's just convenient.");
  });
})();
