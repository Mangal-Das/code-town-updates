/* Code Town: NumPy course stories, fifth batch: the fundamentals parts on reading text with genfromtxt,
   data types, strings and bytes, and structured arrays. Built with the same scenes. Original pictures and words. */
(function () {
  'use strict';
  if (!window.Stories || !Stories._ns) return;
  const { Scene, story } = Stories._ns, N = Stories.NUMPY;
  const last = S => S.snap('Your turn. Drag the slider to go through it again, then try it in Learn and practise.', "Your turn. Drag the slider to go through it again at your own pace, then try it yourself in Learn and practise.");
  const def = (unit, id, chip, title, formula, build) => { const S = Scene(); build(S); last(S); story(id, title, S, formula); (N[unit] = N[unit] || []).push([id, chip]); };
  const reuse = (unit, id, chip) => (N[unit] = N[unit] || []).push([id, chip]);
  // a text file: one line of text per row
  const txt = (S, pre, lines, x, y, o) => { o = o || {}; S.box(pre + 'b', x, y, o.w || 4.2, 0.3 + lines.length * 0.6); lines.forEach((t, i) => S.text(pre + i, t.replace(/ /g, '\u00a0'), x + 0.2, y + 0.65 + i * 0.6, { cls: 'ncode' })); if (o.name) S.text(pre + 'n', o.name, x + (o.w || 4.2) / 2, y - 0.2, { cls: 'nsmall', anchor: 'middle' }); return S; };
  const grid = (S, pre, rows, x, y, tone) => S.grid(pre, rows, x, y, { tone: tone || 'blue' });

  // ================= genfromtxt =================
  def('f-io', 'nio-gen', 'np.genfromtxt(fname, delimiter, ...)', 'From text to an array: np.genfromtxt', '<code>np.genfromtxt(file, delimiter=",")</code> reads lines of text, splits each at the delimiter, and turns the pieces into numbers.', S => {
    txt(S, 't', ['1, 2, 3', '4, 5, 6'], 0, 1, { name: 'the text' }).code('lc', 'np.genfromtxt(StringIO(data), delimiter=",")', 0, 3.8);
    S.snap('Two lines of text with commas between the numbers.', "Here are two lines of text, with commas between the numbers.");
    S.put('t0', { t: '1 | 2 | 3' }).put('t1', { t: '4 | 5 | 6' });
    S.snap('delimiter="," tells genfromtxt to cut each line at every comma.', "Delimiter equals comma tells gen from text to cut each line at every comma.");
    grid(S, 'g', [['1.', '2.', '3.'], ['4.', '5.', '6.']], 5, 1);
    S.snap('Each line becomes a row, each piece becomes a number. By default they are floats.', "Each line becomes a row, and each piece becomes a number. By default, they're floats.");
  });
  def('f-io', 'nio-stringio', 'Defining the input: StringIO', 'Text that acts like a file: StringIO', '<code>StringIO("a\\nb")</code> wraps a string so NumPy can read it as if it were a file.', S => {
    S.code('lc', 'data = "1, 2\\n3, 4"', 0, 1).text('ls', 'just a string in your program', 0, 1.6, { cls: 'nsmall' });
    S.snap('Sometimes the text is already in your program, not in a file.', "Sometimes the text is already in your program, not in a file on disk.");
    txt(S, 't', ['1, 2', '3, 4'], 0, 2.4, { name: 'StringIO(data): looks like a file' });
    S.snap('StringIO wraps it so it behaves like an open file. \\n marks where a new line starts.', "String I O wraps it, so it behaves just like an open file. The backslash n marks where a new line starts.");
    S.code('l2', 'np.genfromtxt(StringIO(data), delimiter=",")', 0, 4.9);
    S.snap('Now genfromtxt can read it like any file.', "Now gen from text can read it, like any other file.");
  });
  def('f-io', 'nio-widths', 'delimiter as widths', 'Fixed-width columns: delimiter=3', '<code>delimiter=3</code> cuts every 3 characters. <code>delimiter=(4, 3, 2)</code> cuts pieces of 4, then 3, then 2.', S => {
    txt(S, 't', ['  1  2  3', '890123  4'], 0, 1, { name: 'no commas at all' });
    S.snap('Some files have no commas: each column is simply a fixed number of characters wide.', "Some files have no commas at all. Each column is simply a fixed number of characters wide.");
    S.put('t0', { t: '\u00a0\u00a01|\u00a0\u00a02|\u00a0\u00a03' }).put('t1', { t: '890|123|\u00a0\u00a04' }).code('lc', 'delimiter=3', 0, 3.2);
    S.snap('delimiter=3 cuts every 3 characters.', "Delimiter equals three cuts every three characters.");
    grid(S, 'g', [['1.', '2.', '3.'], ['890.', '123.', '4.']], 5, 1);
    S.snap('So 890123 becomes two numbers, 890 and 123. A tuple like (4, 3, 2) gives each column its own width.', "So eight nine zero one two three becomes two numbers, eight ninety and one twenty three. A tuple like four, three, two gives each column its own width.");
  });
  def('f-io', 'nio-autostrip', 'autostrip=True', 'Trimming spaces: autostrip=True', '<code>autostrip=True</code> removes spaces around each piece, so " abc " becomes "abc".', S => {
    txt(S, 't', ['1, abc , 2'], 0, 1).code('lc', 'dtype="U5"', 0, 2.6);
    S.snap('Text pieces can have spaces around them: " abc ".', "Text pieces can have spaces around them. Space, a b c, space.");
    S.row('r', ["' abc '"], 5, 1, { tone: 'bad', each: () => ({ w: 2 }) });
    S.snap('Without autostrip, the spaces are kept as part of the text.', "Without auto strip, the spaces stay as part of the text.");
    S.row('r', ["'abc'"], 5, 1, { tone: 'good', each: () => ({ w: 2 }) }).put('lc', { t: 'autostrip=True' });
    S.snap('With autostrip=True, the spaces are trimmed off each piece.', "With auto strip equals true, the spaces are trimmed off each piece.");
  });
  def('f-io', 'nio-comments', 'comments="#"', 'Ignoring notes: comments="#"', '<code>comments="#"</code> skips everything from # to the end of the line.', S => {
    txt(S, 't', ['# comment line', '1, 2', '3, 4  # end comment'], 0, 1, { w: 5 });
    S.snap('A file with notes in it, starting with #.', "A file with some notes in it, each starting with a hash.");
    S.put('t0', { op: 0.25 }).put('t2', { t: '3, 4' }).code('lc', 'comments="#"', 0, 3.6);
    S.snap('Everything from # to the end of a line is ignored, so a whole comment line disappears.', "Everything from the hash to the end of the line is ignored. A whole comment line just disappears.");
    grid(S, 'g', [['1.', '2.'], ['3.', '4.']], 6, 1);
    S.snap('Only the numbers are left.', "Only the numbers are left.");
  });
  def('f-io', 'nio-skip', 'skip_header and skip_footer', 'Skipping lines at the top and bottom', '<code>skip_header=3</code> skips the first 3 lines; <code>skip_footer=5</code> skips the last 5.', S => {
    for (let i = 0; i < 10; i++) S.put('l' + i, { k: 'cell', x: i * 1.05, y: 1, v: String(i), tone: 'teal' });
    S.code('lc', 'skip_header=3, skip_footer=5', 0, 3);
    S.snap('A file with ten lines, 0 to 9.', "A file with ten lines. Zero to nine.");
    [0, 1, 2].forEach(i => S.put('l' + i, { tone: 'bad', op: 0.35 })); S.snap('skip_header=3 skips the first three lines.', "Skip header equals three skips the first three lines.");
    [5, 6, 7, 8, 9].forEach(i => S.put('l' + i, { tone: 'bad', op: 0.35 })); [3, 4].forEach(i => S.put('l' + i, { tone: 'hi' })); S.put('lc', { t: '→  [3. 4.]' });
    S.snap('skip_footer=5 skips the last five. Only 3 and 4 are left.', "Skip footer equals five skips the last five. Only three and four are left.");
  });
  def('f-io', 'nio-usecols', 'usecols', 'Only some columns: usecols', '<code>usecols=(0, -1)</code> keeps just the first and the last column.', S => {
    grid(S, 'g', [[1, 2, 3], [4, 5, 6]], 0, 1, 'teal').code('lc', 'usecols=(0, -1)', 0, 3.6);
    S.snap('The file has three columns.', "The file has three columns.");
    [0, 1].forEach(r => { S.put(`g${r}_0`, { tone: 'hi' }); S.put(`g${r}_2`, { tone: 'hi' }); S.put(`g${r}_1`, { op: 0.25 }); });
    S.snap('usecols=(0, -1) keeps column 0 and the last column.', "Use cols zero and minus one keeps column zero, and the last column.");
    [0, 1].forEach(r => S.put(`g${r}_2`, { x: 1.1 })); S.put('lc', { t: '→  [[1. 3.] [4. 6.]]' });
    S.snap('The middle column is left out.', "The middle column is left out.");
  });
  def('f-io', 'nio-dtype', 'dtype', 'Mixed columns: dtype=None', '<code>dtype=None</code> lets genfromtxt guess a type for each column, giving a structured array.', S => {
    txt(S, 't', ['1, 2.5, abc', '4, 5.0, xyz'], 0, 1, { w: 4.6 });
    S.snap('This file mixes whole numbers, decimals and words.', "This file mixes whole numbers, decimals and words.");
    [['1', '2.5', 'abc'], ['4', '5.0', 'xyz']].forEach((r, ri) => r.forEach((v, ci) => S.put(`c${ri}_${ci}`, { k: 'cell', x: 5.4 + ci * 1.3, y: 1 + ri * 1.1, w: 1.2, v, tone: ['teal', 'blue', 'hi'][ci] })));
    ['int', 'float', 'text'].forEach((t, c) => S.text('h' + c, t, 6 + c * 1.3, 0.75, { cls: 'nsmall', anchor: 'middle' })); S.code('lc', 'dtype=None, encoding=None', 0, 3.8);
    S.snap('dtype=None looks at each column and picks a type for it: int, float, text.', "D type equals None looks at each column, and picks a type for it. Int, float and text.");
  });
  def('f-io', 'nio-names', 'names', 'Column names from the first line: names=True', '<code>names=True</code> uses the first line as column names, so you can write <code>t["b"]</code>.', S => {
    txt(S, 't', ['a b c', '1 2 3', '4 5 6'], 0, 1).code('lc', 'names=True', 0, 3.6);
    S.snap('The first line holds names, not numbers.', "The first line holds names, not numbers.");
    S.put('t0', { tone: '' }); [['a', 'b', 'c']].forEach(r => r.forEach((v, c) => S.put('h' + c, { k: 'cell', x: 5 + c * 1.1, y: 0.6, v, tone: 'hi' })));
    grid(S, 'g', [['1.', '2.', '3.'], ['4.', '5.', '6.']], 5, 1.8);
    S.snap('names=True turns them into column names.', "Names equals true turns them into column names.");
    [0, 1].forEach(r => S.put(`g${r}_1`, { tone: 'hi' })); S.put('lc', { t: 't["b"]  →  [2. 5.]' });
    S.snap('Now you can pick a column by name.', "Now you can pick a column by its name.");
  });
  def('f-io', 'nio-conv', 'converters', 'Fixing values as they are read: converters', '<code>converters={1: conv}</code> runs your own function on column 1 while reading, for example turning "2.3%" into 0.023.', S => {
    txt(S, 't', ['1, 2.3%, 45.', '6, 78.9%, 0'], 0, 1, { w: 4.6 }).code('lc', 'conv = lambda x: float(x.strip(b"%")) / 100', 0, 3.2);
    S.snap('Column 1 has percent signs, which are not numbers.', "Column one has percent signs, which aren't numbers.");
    S.put('p0', { k: 'cell', x: 5.4, y: 1, w: 1.5, v: '2.3%', tone: 'bad' }).put('p1', { k: 'cell', x: 5.4, y: 2.1, w: 1.5, v: '78.9%', tone: 'bad' });
    S.snap('A converter is your own small function for one column.', "A converter is your own small function, for one column.");
    S.put('p0', { v: '0.023', tone: 'good' }).put('p1', { v: '0.789', tone: 'good' }).put('lc', { t: 'converters={1: conv}' });
    S.snap('It strips the % and divides by 100 as each value is read.', "It strips the percent sign, and divides by a hundred, as each value is read.");
  });
  def('f-io', 'nio-missing', 'missing_values and filling_values', 'Filling the gaps: missing_values and filling_values', '<code>missing_values</code> says which text means "missing"; <code>filling_values=0</code> says what to put there.', S => {
    txt(S, 't', ['N/A, 2, 3', '4,  , ???'], 0, 1);
    S.snap('Missing data can look like N/A, an empty gap, or ???.', "Missing data can look like N slash A, an empty gap, or question marks.");
    grid(S, 'g', [['N/A', '2.', '3.'], ['4.', ' ', '???']], 5, 1); ['g0_0', 'g1_1', 'g1_2'].forEach(id => S.put(id, { tone: 'bad' }));
    S.code('lc', 'missing_values={0: "N/A", 2: "???"}', 0, 3.6);
    S.snap('missing_values tells genfromtxt which text means missing.', "Missing values tells gen from text which text means missing.");
    ['g0_0', 'g1_1', 'g1_2'].forEach(id => S.put(id, { v: '0.', tone: 'hi' })); S.put('lc', { t: 'filling_values=0' });
    S.snap('filling_values=0 puts 0 in every gap.', "Filling values equals zero puts a zero in every gap.");
  });
  def('f-io', 'nio-mask', 'usemask=True', 'Remember where the gaps were: usemask=True', '<code>usemask=True</code> gives a masked array: gaps show as <code>--</code> and <code>.mask</code> is True there.', S => {
    txt(S, 't', ['1,,3', '4,5,'], 0, 1, { w: 2.6 });
    S.snap('Two gaps in the file.', "There are two gaps in this file.");
    grid(S, 'g', [['1.', '--', '3.'], ['4.', '5.', '--']], 3.6, 1); S.put('g0_1', { tone: 'ghost' }).put('g1_2', { tone: 'ghost' }).code('lc', 'usemask=True', 0, 3.6);
    S.snap('usemask=True leaves the gaps as -- instead of guessing a value.', "Use mask equals true leaves the gaps as dash dash, instead of guessing a value.");
    grid(S, 'm', [['F', 'T', 'F'], ['F', 'F', 'T']], 7.4, 1, 'good'); ['m0_0', 'm0_2', 'm1_0', 'm1_1'].forEach(id => S.put(id, { tone: 'bad' })); S.put('lc', { t: 'm.mask  →  True where a value is missing' });
    S.snap('.mask is True exactly where a value is missing, so you always know.', "And dot mask is true exactly where a value is missing. So you always know.");
  });

  // ================= data types =================
  def('f-types', 'nty-choose', 'Choosing a dtype', 'Picking the right box size', '<code>np.arange(3, dtype=np.uint8)</code> uses 1-byte boxes for 0 to 255. <code>dtype="f"</code> is float32.', S => {
    S.row('a', [0, 1, 2], 0, 1, { tone: 'teal' }).text('tg', 'uint8: 1 byte each, 0 to 255', 0, 0.6, { cls: 'nsmall' }).code('lc', 'np.arange(3, dtype=np.uint8)', 0, 3);
    S.snap('uint8 boxes hold whole numbers from 0 to 255 and use only 1 byte each.', "U int eight boxes hold whole numbers from zero to two fifty five, and use only one byte each. Good for pixels.");
    S.row('a', ['1.', '2.', '3.'], 0, 1, { tone: 'blue' }).put('tg', { t: 'float32: 4 bytes each' }).put('lc', { t: 'np.array([1, 2, 3], dtype="f")  →  float32' });
    S.snap('Short codes work too: "f" means float32, "d" float64, "i" int32.', "Short codes work too. f means float thirty two, d means float sixty four, i means int thirty two.");
  });
  def('f-types', 'nty-astype', 'a.astype(dtype)', 'Converting the type: a.astype', '<code>a.astype(int)</code> makes a new array of that type. Floats lose their decimals (cut toward 0).', S => {
    S.row('a', ['1.7', '2.2', '-3.9'], 0, 1, { tone: 'blue' }).code('lc', 'a.astype(int)', 0, 3.6);
    S.snap('Some floats.', "Some decimals. One point seven, two point two, minus three point nine.");
    S.row('b', [1, 2, -3], 0, 2.2, { tone: 'teal' });
    S.snap('astype(int) makes a new array of ints. The decimals are cut off toward 0, not rounded.', "As type int makes a new array of ints. The decimals are simply cut off, toward zero. Not rounded. So one point seven becomes one.");
  });
  def('f-types', 'nty-issub', 'np.issubdtype(dtype, kind)', 'Which family is this type in? np.issubdtype', '<code>np.issubdtype(d, np.integer)</code> asks whether d is any kind of integer; <code>np.floating</code> for any float.', S => {
    S.put('f1', { k: 'cell', x: 0, y: 1, w: 3, v: 'np.integer', tone: 'teal' }).put('f2', { k: 'cell', x: 4.4, y: 1, w: 3.2, v: 'np.floating', tone: 'blue' });
    ['int8', 'int32', 'int64'].forEach((t, i) => S.put('i' + i, { k: 'cell', x: i * 1.35, y: 2.4, w: 1.3, v: t, tone: 'teal' })); ['f16', 'f32', 'f64'].forEach((t, i) => S.put('j' + i, { k: 'cell', x: 4.4 + i * 1.1, y: 2.4, v: t, tone: 'blue' }));
    S.snap('Types come in families: all the integer types, all the float types.', "Types come in families. All the integer types, and all the float types.");
    S.put('i2', { tone: 'hi' }).code('lc', 'np.issubdtype(np.int64, np.integer)  →  True', 0, 4.2);
    S.snap('issubdtype asks: is this type in that family?', "Is sub d type asks, is this type in that family? Int sixty four is an integer. True.");
    S.put('lc', { t: 'np.issubdtype(np.int64, np.floating)  →  False' }); S.snap('It is not a floating type, so that answer is False.', "It isn't a floating type. So that answer is false.");
  });
  def('f-types', 'nty-num', 'Numerical types', 'Bigger boxes, more room', 'int8 uses 1 byte, float32 4 bytes, complex128 16 bytes. More bytes means bigger or more precise numbers.', S => {
    [['int8', 1], ['uint8', 1], ['float32', 4], ['complex128', 16]].forEach(([n, b], r) => { S.text('n' + r, n, 0, 1.55 + r * 1, { cls: 'ncode' }); for (let k = 0; k < b; k++) S.put(`b${r}_${k}`, { k: 'cell', x: 3 + k * 0.5, y: 1.1 + r * 1, w: 0.45, h: 0.6, v: '', tone: ['teal', 'teal', 'blue', 'hi'][r] }); });
    S.snap('Each number type uses a fixed number of bytes.', "Each number type uses a fixed number of bytes.");
    S.code('lc', 'np.dtype(np.float32).itemsize  →  4', 0, 5.2);
    S.snap('More bytes hold bigger or more precise numbers. Fewer bytes save memory.', "More bytes can hold bigger, or more precise, numbers. Fewer bytes save memory.");
  });
  def('f-types', 'nty-str', 'String and bytes types', 'Text boxes have a fixed width: "U5"', '<code>dtype="U5"</code> holds up to 5 characters; longer text is cut. <code>b"abc"</code> makes bytes, dtype <code>S3</code>.', S => {
    S.row('a', ['hello', 'world!'], 0, 1, { tone: 'teal', gap: 2.2, each: () => ({ w: 2 }) }).code('lc', 'np.array(["hello", "world!"], dtype="U5")', 0, 2.8);
    S.snap('A U5 box holds up to 5 characters.', "A U five box holds up to five characters.");
    S.put('a1', { v: 'world', tone: 'bad' }).put('lc', { t: '→  ["hello" "world"]   the ! is cut off' });
    S.snap('"world!" has 6, so the last one is cut off.', "World with an exclamation mark has six characters. So the last one is cut off.");
    S.put('lc', { t: 'np.array([b"abc"]).dtype  →  |S3   (bytes)' }); S.snap('Bytes, written b"...", get a type like S3.', "Bytes, written with a b before the quotes, get a type like S three.");
  });
  def('f-types', 'nty-ctype', 'C type names', 'Old names, same boxes: np.intc', 'Names like <code>np.intc</code> match the C language. On most computers <code>np.intc</code> is 4 bytes, the same as <code>np.int32</code>.', S => {
    S.put('a', { k: 'cell', x: 0, y: 1, w: 2.4, v: 'np.intc', tone: 'teal' }).text('eq', '=', 2.8, 1.75, { cls: 'nbig' }).put('b', { k: 'cell', x: 3.4, y: 1, w: 2.4, v: 'np.int32', tone: 'blue' });
    S.snap('Some types have names from the C language, like np.intc.', "Some types have names from the C programming language, like n p dot int c.");
    S.code('lc', 'both itemsize  →  4 bytes', 0, 2.8); S.snap('On most computers it is the same as int32: 4 bytes. The sized names are clearer.', "On most computers it's the same as int thirty two. Four bytes. Names with the size in them are clearer.");
  });
  def('f-types', 'nty-item', 'Array scalars and .item()', 'A NumPy number or a Python number? .item()', '<code>a[0]</code> is a NumPy scalar (<code>numpy.int64</code>). <code>a[0].item()</code> or <code>int(a[0])</code> gives a plain Python int.', S => {
    S.row('a', [1, 2, 3], 0, 1, { tone: 'teal' }).put('a0', { tone: 'hi' }).code('lc', 'type(a[0])  →  numpy.int64', 0, 2.8);
    S.snap('Taking one value out of an array gives a NumPy number, numpy.int64.', "Taking one value out of an array gives a NumPy number. numpy dot int sixty four.");
    S.put('p', { k: 'cell', x: 4.5, y: 1, w: 1.4, v: '1', tone: 'good' }).put('lc', { t: 'type(a[0].item())  →  int' });
    S.snap('.item() turns it into a plain Python int, handy for printing or JSON.', "Dot item turns it into a plain Python int. Handy for printing, or saving as JSON.");
  });
  def('f-types', 'nty-overflow', 'Overflow', 'When the number is too big for its box', '<code>np.power(100, 8, dtype=np.int32)</code> is too big for 4 bytes, so it wraps to a wrong number: 1874919424.', S => {
    S.put('r', { k: 'cell', x: 0, y: 1, w: 4.4, v: '10000000000000000', tone: 'good' }).code('lc', 'np.power(100, 8, dtype=np.int64)', 0, 2.8);
    S.snap('100 to the power 8 fits easily in an int64 box.', "A hundred to the power of eight fits easily in an int sixty four box.");
    S.put('r', { v: '1874919424', tone: 'bad' }).put('lc', { t: 'np.power(100, 8, dtype=np.int32)  →  1874919424 (wrong!)' });
    S.snap('An int32 box tops out near 2 billion, so the number wraps around to a wrong answer, with no error.', "But an int thirty two box tops out near two billion. So the number wraps around to a wrong answer, with no error at all. Choose a big enough type.");
  });
  def('f-types', 'nty-info', 'np.iinfo(type) and np.finfo(type)', 'How big can it get? iinfo and finfo', '<code>np.iinfo(np.int8)</code> gives min -128 and max 127. <code>np.finfo(np.float32).eps</code> is the smallest gap after 1.', S => {
    S.arrow('ax', 0, 1.5, 8, 1.5).put('lo', { k: 'cell', x: 0, y: 1.9, w: 2, v: '-128', tone: 'blue' }).put('hi', { k: 'cell', x: 6, y: 1.9, w: 2, v: '127', tone: 'blue' }).code('lc', 'np.iinfo(np.int8).min, .max', 0, 3.6);
    S.snap('iinfo tells you the smallest and biggest value an integer type can hold.', "I info tells you the smallest and biggest value an integer type can hold. For int eight, minus one twenty eight to one twenty seven.");
    S.put('lo', { v: '-9.2e18' }).put('hi', { v: '9.2e18' }).put('lc', { t: 'np.iinfo(np.int64).max  →  9223372036854775807' }); S.snap('int64 reaches about 9 quintillion.', "Int sixty four reaches about nine quintillion.");
    S.put('lc', { t: 'np.finfo(np.float32).eps  →  1.19e-07' }); S.snap('finfo does the same for floats; eps is how precise the type is near 1.', "F info does the same for floats. E p s tells you how precise the type is, near one.");
  });
  def('f-types', 'nty-close', 'Floating point precision and np.isclose(a, b)', 'Almost zero: np.isclose', '<code>0.3 - 0.2 - 0.1</code> is -2.78e-17, not exactly 0. Use <code>np.isclose(x, 0)</code> to compare floats.', S => {
    S.code('lc', '0.3 - 0.2 - 0.1', 0, 1).put('r', { k: 'cell', x: 0, y: 1.5, w: 4.4, v: '-2.7755575615628914e-17', tone: 'bad' });
    S.snap('Computers store decimals in binary, so 0.3 - 0.2 - 0.1 is a tiny bit off from 0.', "Computers store decimals in binary. So point three minus point two minus point one comes out a tiny bit off from zero.");
    S.code('l2', '... == 0  →  False', 0, 3.3); S.snap('So == 0 says False.', "So asking if it equals zero says false.");
    S.code('l3', 'np.isclose(..., 0)  →  True', 0, 4.1).put('r', { tone: 'good' }); S.snap('np.isclose allows for that tiny error: True. Always compare floats this way.', "n p dot is close allows for that tiny error, and says true. Always compare floats this way.");
  });
  def('f-types', 'nty-long', 'np.longdouble', 'Extra-precise floats: np.longdouble', '<code>np.longdouble</code> is the most precise float your computer offers (at least 64 bits, often 80 or 128).', S => {
    ['float32', 'float64', 'longdouble'].forEach((t, r) => { S.text('n' + r, t, 0, 1.55 + r, { cls: 'ncode' }); const k = [4, 8, 10][r]; for (let i = 0; i < k; i++) S.put(`b${r}_${i}`, { k: 'cell', x: 3 + i * 0.5, y: 1.1 + r, w: 0.45, h: 0.6, v: '', tone: ['teal', 'blue', 'hi'][r] }); });
    S.snap('longdouble is the most precise float your computer offers.', "Long double is the most precise float your computer offers.");
    S.code('lc', 'its size depends on the machine: check np.finfo(np.longdouble)', 0, 4.6); S.snap('Its size depends on the machine, so check np.finfo before relying on it.', "Its size depends on the machine. So check n p dot f info before relying on it.");
  });

  // ================= strings and bytes =================
  def('f-strings', 'nst-U', 'Fixed-width str_ ("U")', 'Every text box has the same width', 'NumPy picks a width from the longest string: <code>["hello", "world"]</code> gets <code>&lt;U5</code>. Longer text put in later is cut.', S => {
    S.row('a', ['hello', 'world'], 0, 1, { tone: 'teal', gap: 2.2, each: () => ({ w: 2 }) }).code('lc', 'a.dtype  →  <U5', 0, 2.8);
    S.snap('An array of strings gets a fixed width: the longest one, 5 characters.', "An array of strings gets a fixed width. The longest one, five characters.");
    for (let i = 0; i < 5; i++) S.put('c' + i, { k: 'cell', x: i * 0.85, y: 3.4, w: 0.8, v: 'hello'[i], tone: 'hi' });
    S.snap('Every box has room for exactly 5 characters.', "Every box has room for exactly five characters.");
    S.put('a1', { v: 'world', tone: 'bad' }).put('lc', { t: '"worlds" with dtype="U5"  →  "world"' });
    S.snap('Put in "worlds" with U5, and the s is cut off.', "Put in worlds, with U five, and the s is cut off.");
  });
  def('f-strings', 'nst-S', 'Fixed-width bytes_ ("S")', 'Bytes, not letters: "S"', '<code>np.array([b"abc", b"de"])</code> has dtype <code>|S3</code>: each box holds up to 3 bytes.', S => {
    S.row('b', ["b'abc'", "b'de'"], 0, 1, { tone: 'blue', gap: 2.2, each: () => ({ w: 2 }) }).code('lc', 'b.dtype  →  |S3', 0, 2.8);
    S.snap('Bytes are raw 1-byte codes, written b"...". Their type is S with a width.', "Bytes are raw one byte codes, written with a b before the quotes. Their type is S, with a width. Here, three.");
    S.put('lc', { t: 'np.array(["cat"], dtype="S")  →  [b"cat"]' }); S.snap('dtype="S" turns ordinary text into bytes.', "D type S turns ordinary text into bytes.");
  });
  def('f-strings', 'nst-V', 'void ("V")', 'Raw space: "V"', '<code>np.dtype("V4")</code> is 4 bytes of raw space with no meaning attached. Structured arrays use it underneath.', S => {
    for (let i = 0; i < 4; i++) S.put('b' + i, { k: 'cell', x: i * 0.9, y: 1, w: 0.85, v: '?', tone: 'ghost' });
    S.code('lc', 'np.dtype("V4").itemsize  →  4', 0, 2.8);
    S.snap('void is just raw bytes with no meaning attached: here 4 bytes.', "Void is just raw bytes, with no meaning attached. Here, four bytes.");
    S.snap('You rarely make it yourself; structured arrays use it underneath.', "You rarely make it yourself. Structured arrays use it, underneath.");
  });
  def('f-strings', 'nst-char', 'np.char: string tools for whole arrays', 'Text tools for every box: np.char', '<code>np.char.upper(a)</code>, <code>np.char.add(a, "!")</code> and <code>np.char.str_len(a)</code> work on every string at once.', S => {
    S.row('a', ['asha', 'ben'], 0, 1, { tone: 'teal', gap: 2, each: () => ({ w: 1.8 }) }).code('lc', 'a', 0, 2.8);
    S.snap('An array of names.', "An array of names.");
    S.row('a', ['ASHA', 'BEN'], 0, 1, { tone: 'hi', gap: 2, each: () => ({ w: 1.8 }) }).put('lc', { t: 'np.char.upper(a)' }); S.snap('np.char.upper makes every one uppercase.', "n p dot char dot upper makes every one uppercase.");
    S.row('a', ['asha!', 'ben!'], 0, 1, { tone: 'blue', gap: 2, each: () => ({ w: 1.8 }) }).put('lc', { t: 'np.char.add(a, "!")' }); S.snap('np.char.add sticks text onto each.', "n p dot char dot add sticks text onto each one.");
    S.row('a', ['4', '3'], 0, 1, { tone: 'good', gap: 2, each: () => ({ w: 1.8 }) }).put('lc', { t: 'np.char.str_len(a)  →  [4 3]' }); S.snap('np.char.str_len counts the letters in each.', "And n p dot char dot str len counts the letters in each.");
  });
  def('f-strings', 'nst-astype', 'a.astype("U3")', 'Shorter boxes: a.astype("U3")', '<code>a.astype("U3")</code> makes boxes 3 characters wide, so longer words are cut.', S => {
    S.row('a', ['apple', 'mango'], 0, 1, { tone: 'teal', gap: 2.2, each: () => ({ w: 2 }) }).code('lc', 'a.astype("U3")', 0, 2.8);
    S.snap('Two 5-letter words.', "Two words, with five letters each.");
    S.row('a', ['app', 'man'], 0, 1, { tone: 'hi', gap: 2.2, each: () => ({ w: 2 }) }); S.snap('U3 boxes hold 3 characters, so each word is cut to its first 3.', "U three boxes hold three characters. So each word is cut to its first three.");
  });
  def('f-strings', 'nst-sdtype', 'StringDType (NumPy 2)', 'Strings of any length: StringDType (NumPy 2)', 'In NumPy 2, <code>dtype=StringDType()</code> lets each string be any length, so nothing is cut.', S => {
    S.put('a0', { k: 'cell', x: 0, y: 1, w: 5.6, v: 'this is a longer string', tone: 'teal' }).put('a1', { k: 'cell', x: 5.8, y: 1, w: 1.8, v: 'short', tone: 'teal' }).code('lc', 'np.array(data, dtype=StringDType())', 0, 2.8);
    S.snap('With StringDType, each box is as long as its own string. Nothing is cut.', "With string d type, each box is as long as its own string. Nothing is cut.");
    S.text('n2', 'Needs NumPy 2. Code Town runs NumPy 1.26,', 0, 3.8, { cls: 'nsmall' }).text('n3', 'so here you watch it but do not practise it.', 0, 4.3, { cls: 'nsmall' });
    S.snap('This needs NumPy 2. Code Town runs NumPy 1.26, so here you only watch it.', "This needs NumPy two. Code Town runs NumPy one point two six, so here you can only watch it.");
  });
  def('f-strings', 'nst-na', 'Missing data: na_object (NumPy 2)', 'A gap in text: na_object (NumPy 2)', '<code>StringDType(na_object=np.nan)</code> allows a missing string; <code>np.isnan</code> finds it.', S => {
    S.row('a', ['hello', 'nan', 'world'], 0, 1, { tone: 'teal', gap: 2.2, each: () => ({ w: 2 }) }).put('a1', { tone: 'ghost' }).code('lc', 'StringDType(na_object=np.nan)', 0, 2.8);
    S.snap('na_object lets one string be missing.', "N A object lets a string be missing.");
    S.row('m', ['False', 'True', 'False'], 0, 3.4, { gap: 2.2, each: v => ({ w: 2, tone: v === 'True' ? 'good' : 'bad' }) }).put('lc', { y: 5.2, t: 'np.isnan(arr)  →  [False True False]' });
    S.snap('np.isnan finds it, just like a missing number.', "n p dot is nan finds it, just like a missing number.");
  });
  def('f-strings', 'nst-coerce', 'coerce=False (NumPy 2)', 'No sneaky conversions: coerce=False (NumPy 2)', 'Normally <code>StringDType</code> turns 1 and 2.5 into "1" and "2.5". With <code>coerce=False</code>, non-strings raise a ValueError.', S => {
    S.row('a', [1, 2.5], 0, 1, { tone: 'blue', gap: 1.6, each: () => ({ w: 1.4 }) }).code('lc', 'np.array([1, 2.5], dtype=StringDType())', 0, 2.8);
    S.snap('Numbers put into a StringDType array...', "Numbers put into a string d type array...");
    S.row('a', ["'1'", "'2.5'"], 0, 1, { tone: 'teal', gap: 1.6, each: () => ({ w: 1.4 }) }); S.snap('...are quietly turned into text.', "are quietly turned into text.");
    S.row('a', ['1', "'a'"], 0, 1, { tone: 'bad', gap: 1.6, each: () => ({ w: 1.4 }) }).put('lc', { t: 'coerce=False  →  ValueError for the 1' });
    S.snap('With coerce=False, anything that is not already a string raises an error.', "With coerce equals false, anything that isn't already a string raises an error.");
  });
  def('f-strings', 'nst-cast', 'Casting to fixed width (NumPy 2)', 'From any length back to fixed width (NumPy 2)', '<code>arr.astype("U5")</code> turns StringDType text into fixed 5-character boxes, cutting longer strings.', S => {
    S.row('a', ['hello', 'world'], 0, 1, { tone: 'teal', gap: 2.2, each: () => ({ w: 2 }) }).code('lc', 'arr.astype("U5")', 0, 2.8);
    S.snap('A StringDType array can be cast to fixed-width boxes.', "A string d type array can be cast to fixed width boxes.");
    S.row('a', ['hello', 'world'], 0, 1, { tone: 'hi', gap: 2.2, each: () => ({ w: 2, tag: 'U5' }) }); S.snap('astype("U5") gives each a 5-character box. Longer strings would be cut.', "As type U five gives each one a five character box. Longer strings would be cut.");
  });

  // ================= structured arrays =================
  const DOGS = [['Rex', 9, '81.'], ['Fido', 3, '27.']];
  const dogs = (S, y, tone) => { DOGS.forEach((r, i) => { S.put('n' + i, { k: 'cell', x: 0, y: y + i * 1.1, w: 2, v: r[0], tone: tone || 'teal' }).put('a' + i, { k: 'cell', x: 2.1, y: y + i * 1.1, v: String(r[1]), tone: tone || 'teal' }).put('w' + i, { k: 'cell', x: 3.2, y: y + i * 1.1, w: 1.2, v: r[2], tone: tone || 'teal' }); }); S.text('h0', 'name', 1, y - 0.3, { cls: 'nsmall', anchor: 'middle' }).text('h1', 'age', 2.6, y - 0.3, { cls: 'nsmall', anchor: 'middle' }).text('h2', 'weight', 3.8, y - 0.3, { cls: 'nsmall', anchor: 'middle' }); return S; };
  def('f-structured', 'nsa-intro', 'A structured array', 'A table in one array: structured arrays', 'A structured dtype gives each element named <b>fields</b>, like <code>[("name", "U10"), ("age", "i4"), ("weight", "f4")]</code>.', S => {
    dogs(S, 1.5).code('lc', 'dtype=[("name", "U10"), ("age", "i4"),', 0, 4.4).code('lc2', '       ("weight", "f4")]'.replace(/ /g, '\u00a0'), 0, 5);
    S.snap('Each element of a structured array is like one row of a table, with named fields.', "Each element of a structured array is like one row of a table, with named fields. Name, age and weight.");
    ['n1', 'a1', 'w1'].forEach(id => S.put(id, { tone: 'hi' })); S.put('lc', { t: 'x[1]  →  ("Fido", 3, 27.)' }).put('lc2', { op: 0 });
    S.snap('x[1] gives one whole row: one dog with all its fields.', "x of one gives one whole row. One dog, with all its fields.");
  });
  reuse('f-structured', 'nf-field', 'Fields: x["name"]');
  def('f-structured', 'nsa-dtype', 'np.dtype: four ways to describe fields', 'Four ways to write the same layout', 'A list of (name, type) tuples; a comma string like <code>"i8, f4, S3"</code> (names f0, f1, f2); a dict of names and formats; or a dict of offsets.', S => {
    const W = [['[("x", "f4"), ("y", "f4")]', 'list of tuples'], ['"i8, f4, S3"', 'names f0, f1, f2'], ['{"names": [...], "formats": [...]}', 'a dict']];
    W.forEach(([c, d], i) => S.code('c' + i, c, 0, 1.2 + i * 1.2, { op: 0 }).text('d' + i, d, 0, 1.7 + i * 1.2, { cls: 'nsmall', op: 0 }));
    W.forEach((_, i) => { S.put('c' + i, { op: 1 }).put('d' + i, { op: 1 }); S.snap(['The clearest way: a list of (name, type) pairs.', 'A short string of types, separated by commas. The fields are named f0, f1, f2.', 'Or a dictionary with a list of names and a list of formats.'][i], ['The clearest way is a list of name and type pairs.', 'A short string of types, separated by commas. The fields are then named f zero, f one, f two.', 'Or a dictionary, with a list of names and a list of formats.'][i]); });
  });
  def('f-structured', 'nsa-names', 'dtype.names and dtype.fields', 'Reading the layout: .names and .fields', '<code>d.names</code> → <code>("x", "y")</code>. <code>d.fields</code> gives each field\'s type and byte offset.', S => {
    S.put('x', { k: 'cell', x: 0, y: 1, w: 3.2, v: 'x: int64', tone: 'teal' }).put('y', { k: 'cell', x: 3.3, y: 1, w: 1.6, v: 'y: f4', tone: 'blue' });
    S.text('o0', 'byte 0', 0.1, 2.4, { cls: 'nsmall' }).text('o1', 'byte 8', 3.4, 2.4, { cls: 'nsmall' }).code('lc', 'd.names  →  ("x", "y")', 0, 3.4);
    S.snap('.names lists the field names in order.', "Dot names lists the field names, in order.");
    S.put('lc', { t: "d.fields  →  {'x': (int64, 0), 'y': (float32, 8)}" }); S.snap('.fields gives each field its type and where it starts, in bytes.', "Dot fields gives each field its type, and where it starts, in bytes. x starts at byte zero, y at byte eight.");
  });
  def('f-structured', 'nsa-align', 'Byte offsets and align=True', 'Lining fields up: align=True', 'Packed, "u1, u1, i4, u1, i8, u2" takes 17 bytes. With <code>align=True</code>, NumPy adds padding so each field starts on a tidy boundary: 32 bytes.', S => {
    const F = [['u1', 1], ['u1', 1], ['i4', 4], ['u1', 1], ['i8', 8], ['u2', 2]];
    const packed = [0, 1, 2, 6, 7, 15], aligned = [0, 1, 4, 8, 16, 24], K = 0.42, tone = i => ['teal', 'blue', 'hi', 'teal', 'blue', 'hi'][i];
    F.forEach(([n, b], i) => S.put('f' + i, { k: 'cell', x: packed[i] * K, y: 1.4, w: b * K, v: b >= 4 ? n : '', tone: tone(i) }));
    S.text('pl', 'packed: 17 bytes, no gaps', 0, 1, { cls: 'nsmall' }).code('lc', 'fields: u1, u1, i4, u1, i8, u2', 0, 4.9);
    S.snap('Packed together, the six fields take 17 bytes with no gaps. The thin ones are 1-byte fields.', "Packed together, the six fields take seventeen bytes, with no gaps. The thin ones are one byte fields.");
    F.forEach(([n, b], i) => S.put('g' + i, { k: 'cell', x: aligned[i] * K, y: 3.2, w: b * K, v: b >= 4 ? n : '', tone: tone(i) }));
    for (let k = 0; k < 32; k++) if (!F.some(([n, b], i) => k >= aligned[i] && k < aligned[i] + b)) S.put('p' + k, { k: 'cell', x: k * K, y: 3.2, w: K, v: '', tone: 'ghost' });
    S.text('al', 'align=True: 32 bytes, gaps added', 0, 2.8, { cls: 'nsmall' });
    S.snap('align=True adds gaps (dashed) so each field starts at a multiple of its size, like C does: 32 bytes.', "Align equals true adds gaps, shown dashed, so each field starts at a multiple of its own size, the way the C language does. Now it's thirty two bytes.");
  });
  def('f-structured', 'nsa-title', 'Field titles', 'A second name for a field: titles', '<code>[(("my title", "name"), "f4")]</code> gives the field a title as well as a name; both work as keys.', S => {
    S.put('f', { k: 'cell', x: 0, y: 1, w: 3, v: 'name', tone: 'teal' }).put('t', { k: 'cell', x: 0, y: 2.2, w: 3, v: 'my title', tone: 'hi', op: 0 });
    S.code('lc', '[(("my title", "name"), "f4")]', 0, 3.8);
    S.snap('A field can have a title as well as its name.', "A field can have a title, as well as its name.");
    S.put('t', { op: 1 }); S.snap('Both the name and the title point to the same field.', "Both the name and the title point to the same field. You'll rarely need this.");
  });
  def('f-structured', 'nsa-assign', 'Assigning tuples, scalars and other structured arrays', 'Filling rows: tuples and single values', '<code>x[1] = (7, 8, 9)</code> fills one row field by field. <code>x[:] = 3</code> puts 3 in every field of every row.', S => {
    S.grid('g', [[1, '2.', '3.'], [4, '5.', '6.']], 0, 1, { tone: 'teal' }).code('lc', 'x[1] = (7, 8, 9)', 0, 3.6);
    S.snap('A structured array with three fields per row.', "A structured array, with three fields per row.");
    [7, '8.', '9.'].forEach((v, c) => S.put(`g1_${c}`, { v: String(v), tone: 'hi' })); S.snap('A tuple fills one row, field by field.', "A tuple fills one row, field by field.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { v: c ? '3.' : '3', tone: 'blue' }))); S.put('lc', { t: 'x[:] = 3' });
    S.snap('A single value is copied into every field of every row.', "A single value is copied into every field of every row.");
  });
  def('f-structured', 'nsa-multi', 'Accessing several fields: x[["a", "c"]]', 'Pick some columns: x[["a", "c"]]', '<code>x[["a", "c"]]</code> gives a view with just fields a and c.', S => {
    S.grid('g', [[0, 0, '0.'], [0, 0, '0.']], 0, 1.5, { tone: 'teal' }); ['a', 'b', 'c'].forEach((t, c) => S.text('h' + c, t, 0.5 + c * 1.1, 1.2, { cls: 'nsmall', anchor: 'middle' })); S.code('lc', 'x[["a", "c"]]', 0, 4);
    S.snap('A list of field names picks several columns at once.', "A list of field names picks several columns at once.");
    [0, 1].forEach(r => { S.put(`g${r}_0`, { tone: 'hi' }).put(`g${r}_2`, { tone: 'hi' }).put(`g${r}_1`, { op: 0.25 }); }); S.snap('You get a view with just a and c.', "You get a view, with just a and c.");
  });
  def('f-structured', 'nsa-item', 'x[0] and .item()', 'One row is still a view: x[0]', '<code>s = x[0]</code> looks at row 0, so <code>s["bar"] = 100</code> changes x. <code>x[1].item()</code> gives a plain tuple.', S => {
    S.grid('g', [[1, '2.'], [3, '4.']], 0, 1, { tone: 'teal' }).code('lc', 's = x[0]', 0, 3.6);
    S.snap('s = x[0] takes one row.', "s equals x of zero takes one row.");
    S.put('g0_1', { v: '100.', tone: 'hi' }).put('lc', { t: 's["bar"] = 100   →   x changes too' }); S.snap('It is a view, so changing s changes x.', "It's a view. So changing s changes x as well.");
    S.put('lc', { t: 'x[1].item()  →  (3, 4.0)   a plain tuple' }); S.snap('.item() gives a plain Python tuple instead.', "Dot item gives a plain Python tuple instead.");
  });
  def('f-structured', 'nsa-sort', 'Comparing and sorting: ==, np.sort(order=)', 'Sorting by a field: order="age"', '<code>a == b</code> compares whole rows. <code>np.sort(p, order="age")</code> sorts rows by one field.', S => {
    S.put('p0n', { k: 'cell', x: 0, y: 1, v: 'A', tone: 'teal' }).put('p0a', { k: 'cell', x: 1.1, y: 1, v: '15', tone: 'teal' }).put('p1n', { k: 'cell', x: 0, y: 2.1, v: 'B', tone: 'blue' }).put('p1a', { k: 'cell', x: 1.1, y: 2.1, v: '12', tone: 'blue' }).code('lc', 'np.sort(p, order="age")', 0, 3.8);
    S.snap('Two people with an age field.', "Two people, each with an age field.");
    S.put('p1n', { y: 1 }).put('p1a', { y: 1, tone: 'hi' }).put('p0n', { y: 2.1 }).put('p0a', { y: 2.1, tone: 'hi' }); S.snap('order="age" sorts whole rows by the age field: B, 12, comes first.', "Order equals age sorts the whole rows by the age field. B, who is twelve, comes first.");
    S.put('lc', { t: 'a == b  compares row by row  →  [True False]' }); S.snap('== compares two structured arrays row by row.', "And double equals compares two structured arrays, row by row.");
  });
  def('f-structured', 'nsa-rec', 'Record arrays: np.rec.array and .view(np.recarray)', 'Fields with a dot: record arrays', 'A record array lets you write <code>r.bar</code> instead of <code>r["bar"]</code>.', S => {
    S.grid('g', [[1, '2.'], [2, '3.']], 0, 1.5, { tone: 'teal' }); ['foo', 'bar'].forEach((t, c) => S.text('h' + c, t, 0.5 + c * 1.1, 1.2, { cls: 'nsmall', anchor: 'middle' })); S.code('lc', 'r["bar"]', 0, 4);
    S.snap('Normally you pick a field with brackets: r["bar"].', "Normally you pick a field with brackets. r of bar.");
    [0, 1].forEach(r => S.put(`g${r}_1`, { tone: 'hi' })); S.put('lc', { t: 'r.bar  →  [2. 3.]' }); S.snap('A record array, made with np.rec.array or .view(np.recarray), also allows r.bar.', "A record array, made with n p dot rec dot array, or dot view, also lets you write r dot bar. It reads nicely, but it's a bit slower.");
  });
  def('f-structured', 'nsa-unstruct', 'numpy.lib.recfunctions: structured_to_unstructured', 'Fields into a plain grid and back', '<code>rfn.structured_to_unstructured(a)</code> turns the fields into columns of a plain 2D array; <code>unstructured_to_structured</code> goes back.', S => {
    S.grid('g', [[1, '2.', '5.'], [4, '5.', '7.']], 0, 1.5, { tone: 'teal', each: (v, r, c) => ({ tone: ['teal', 'blue', 'hi'][c] }) }); ['x', 'y', 'z'].forEach((t, c) => S.text('h' + c, t, 0.5 + c * 1.1, 1.2, { cls: 'nsmall', anchor: 'middle' })); S.code('lc', 'rfn.structured_to_unstructured(a)', 0, 4);
    S.snap('Three fields with different types.', "Three fields, with different types.");
    [0, 1].forEach(r => [0, 1, 2].forEach(c => S.put(`g${r}_${c}`, { v: String(+[[1, 2, 5], [4, 5, 7]][r][c]) + '.', tone: 'good' }))); ['h0', 'h1', 'h2'].forEach(h => S.put(h, { op: 0 }));
    S.snap('They become a plain 2D float grid with no names, ready for maths.', "They become a plain two dimensional grid of floats, with no names. Ready for maths.");
  });
  def('f-structured', 'nsa-fields', 'recfunctions: append_fields, drop_fields, rename_fields', 'Adding, dropping and renaming fields', '<code>rfn.drop_fields(a, "b")</code>, <code>rfn.rename_fields(a, {"a": "A"})</code>, <code>rfn.append_fields(a, "c", [5, 6])</code>.', S => {
    S.grid('g', [[1, '2.'], [3, '4.']], 0, 1.5, { tone: 'teal' }); S.text('h0', 'a', 0.5, 1.2, { cls: 'nsmall', anchor: 'middle' }).text('h1', 'b', 1.6, 1.2, { cls: 'nsmall', anchor: 'middle' }).code('lc', 'a', 0, 4);
    S.snap('A structured array with fields a and b.', "A structured array, with fields a and b.");
    S.grid('c', [[5], [6]], 2.2, 1.5, { tone: 'hi' }); S.text('h2', 'c', 2.7, 1.2, { cls: 'nsmall', anchor: 'middle' }); S.put('lc', { t: 'rfn.append_fields(a, "c", [5, 6])' }); S.snap('append_fields adds a new field.', "Append fields adds a new field.");
    S.del('c*', 'h2'); S.put('g0_1', { op: 0 }).put('g1_1', { op: 0 }).put('h1', { op: 0 }).put('lc', { t: 'rfn.drop_fields(a, "b")' }); S.snap('drop_fields removes one.', "Drop fields removes one.");
    S.put('h0', { t: 'A' }).put('lc', { t: 'rfn.rename_fields(a, {"a": "A"})' }); S.snap('rename_fields gives a field a new name.', "And rename fields gives a field a new name.");
  });
  def('f-structured', 'nsa-merge', 'recfunctions: merge_arrays, stack_arrays, join_by', 'Joining tables: merge_arrays and join_by', '<code>rfn.merge_arrays((a, b))</code> puts fields side by side. <code>rfn.join_by("key", k1, k2)</code> matches rows by a key field.', S => {
    S.grid('k1', [[1, 10], [2, 20]], 0, 1.5, { tone: 'teal' }).grid('k2', [[2, 200], [1, 100]], 3.5, 1.5, { tone: 'blue' }); S.text('t1', 'key  x', 0.2, 1.2, { cls: 'nsmall' }).text('t2', 'key  y', 3.7, 1.2, { cls: 'nsmall' }).code('lc', 'rfn.join_by("key", k1, k2)', 0, 4);
    S.snap('Two tables that share a key field, in different orders.', "Two tables that share a key field, but in different orders.");
    S.put('k20_0', { y: 2.6 }).put('k20_1', { y: 2.6 }).put('k21_0', { y: 1.5 }).put('k21_1', { y: 1.5 }); S.snap('join_by matches rows with the same key.', "Join by matches up the rows that have the same key.");
    S.put('k21_0', { op: 0 }).put('k20_0', { op: 0 }).put('t2', { op: 0 }).put('k21_1', { x: 2.2 }).put('k20_1', { x: 2.2 }).put('lc', { t: '→  [(1, 10, 100) (2, 20, 200)]' }); S.snap('The result has key, x and y together in each row.', "The result has key, x and y together, in each row. Merge arrays is simpler: it just puts fields side by side.");
  });
  def('f-structured', 'nsa-more', 'recfunctions: repack_fields, apply_along_fields, find_duplicates, get_names', 'Handy helpers: apply_along_fields and friends', '<code>rfn.apply_along_fields(np.mean, a)</code> → the mean across fields of each row. <code>rfn.get_names</code> lists field names; <code>repack_fields</code> removes padding.', S => {
    S.grid('g', [[1, '2.', '5.'], [4, '5.', '7.']], 0, 1.5, { tone: 'teal' }); ['x', 'y', 'z'].forEach((t, c) => S.text('h' + c, t, 0.5 + c * 1.1, 1.2, { cls: 'nsmall', anchor: 'middle' })); S.code('lc', 'rfn.apply_along_fields(np.mean, a)', 0, 4);
    S.snap('apply_along_fields runs a function across the fields of each row.', "Apply along fields runs a function across the fields of each row.");
    S.put('r0', { k: 'cell', x: 3.6, y: 1.5, w: 1.6, v: '2.67', tone: 'hi' }).put('r1', { k: 'cell', x: 3.6, y: 2.6, w: 1.6, v: '5.33', tone: 'hi' }); S.snap('Here, the mean of x, y and z in each row.', "Here, the mean of x, y and z, in each row.");
    S.put('lc', { t: 'rfn.get_names(a.dtype)  →  ("x", "y", "z")' }); S.snap('get_names lists the fields, and repack_fields squeezes out padding.', "Get names lists the fields. And repack fields squeezes out any padding.");
  });
})();
