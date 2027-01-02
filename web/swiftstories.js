/* Code Town: animated stories for the Swift pages, built with the same scenes as the NumPy stories.
   Original pictures and words. Stories.SWIFT[pageId] = [[storyId, chip title]]. */
(function () {
  'use strict';
  if (!window.Stories || !Stories._ns) return;
  const { Scene, story } = Stories._ns;
  const SW = Stories.SWIFT = {};
  const last = S => S.snap('Your turn. Drag the slider to go through it again, then try it in Code it yourself.', "Your turn. Drag the slider to go through it again at your own pace, then try it yourself in Code it yourself.");
  const def = (page, id, chip, title, formula, build) => { const S = Scene(); build(S); last(S); story(id, title, S, formula); (SW[page] = SW[page] || []).push([id, chip]); };
  const box = (S, id, label, v, x, y, o) => { o = o || {}; S.put(id, Object.assign({ k: 'cell', x, y, w: o.w || 2, v: String(v), tone: o.tone || 'teal', tag: label }, o)); return S; };

  // ---------- let and var ----------
  def('sw-vars', 'sw-letvar', 'let and var', 'Boxes with and without a padlock: let and var', '<code>var</code> makes a box you can change. <code>let</code> makes a sealed box: its value is set once and never changes.', S => {
    box(S, 'a', 'var score', 0, 0, 1).code('lc', 'var score = 0', 0, 3);
    S.snap('var makes a box called score with 0 inside. var means it may change later.', "var makes a box called score, with zero inside. The word var means, this box may change later.");
    S.put('a', { v: '10', tone: 'hi' }).put('lc', { t: 'score = 10' });
    S.snap('Give it a new value and the old 0 is thrown away.', "Give it a new value, and the old zero is thrown away. Now score holds ten.");
    box(S, 'b', 'let birthday', '"Mar 4"', 3, 1, { w: 2.6, tone: 'blue' }).put('lc', { t: 'let birthday = "Mar 4"' });
    S.snap('let makes a sealed box. Its value is set once.', "let makes a sealed box. Its value is set once, like a birthday, and then it stays.");
    S.put('b', { tone: 'bad' }).put('lc', { t: 'birthday = "Jun 1"   →   error: let constant' });
    S.snap('Trying to change a let is an error, even before the app runs. Use let unless it needs to change.', "Trying to change a let is an error. Swift stops you before the app even runs. A good habit: use let, unless the value really needs to change.");
  });

  // ---------- types ----------
  def('sw-types', 'sw-types', 'Int, Double, String, Bool', 'Every box has a shape: types', 'Swift gives every box a type: <code>Int</code> whole numbers, <code>Double</code> decimals, <code>String</code> text, <code>Bool</code> true or false. A box keeps its type for ever.', S => {
    box(S, 'i', 'Int', 6, 0, 1).box('x', 0, 0, 0, 0, { op: 0 });
    S.snap('An Int box holds whole numbers, like 6 dice faces.', "An Int box holds whole numbers, like the six faces of a dice.");
    box(S, 'd', 'Double', '4.5', 2.3, 1, { tone: 'blue' }); S.snap('A Double box holds numbers with a decimal point, like 4.5 stars.', "A Double box holds numbers with a decimal point, like four point five stars.");
    box(S, 's', 'String', '"Asha"', 4.6, 1, { w: 2.2, tone: 'hi' }); S.snap('A String box holds text, always in double quotes.', "A String box holds text. In Swift, text always goes in double quote marks.");
    box(S, 'b', 'Bool', 'true', 7.1, 1, { tone: 'good' }); S.snap('A Bool box holds true or false, like whether the app is in dark mode.', "And a Bool box holds just true, or false. Like, is dark mode on?");
    S.put('s', { v: '6', tone: 'bad' }).code('lc', 'var name = "Asha"   then   name = 6   →   error', 0, 3);
    S.snap('Once a box is a String, it can only ever hold text. Putting 6 in it is an error.', "Once a box is a String, it can only ever hold text. Trying to put the number six in it is an error. Swift checks this for you.");
  });
  def('sw-types', 'sw-mix', 'Mixing Int and Double', "Int and Double don't mix by themselves", '<code>count + price</code> is an error when one is <code>Int</code> and one is <code>Double</code>. Convert first: <code>Double(count) * price</code>.', S => {
    box(S, 'c', 'count: Int', 3, 0, 1, { w: 2.6 }); box(S, 'p', 'price: Double', '2.5', 3.6, 1, { w: 2.6, tone: 'blue' }).code('lc', 'count * price', 0, 3);
    S.snap('count is an Int, price is a Double.', "count is an Int. price is a Double.");
    S.put('c', { tone: 'bad' }).put('p', { tone: 'bad' }).put('lc', { t: 'count * price   →   error: Int and Double' });
    S.snap('Swift will not multiply them as they are. It wants you to decide.', "Swift won't multiply them as they are. It wants you to decide what you mean.");
    S.put('c', { v: '3.0', tone: 'blue', tag: 'Double(count)' }).put('p', { tone: 'blue' }).put('lc', { t: 'Double(count) * price   →   7.5' });
    S.snap('Turn count into a Double first. Now both are Doubles, and the answer is 7.5.', "Turn count into a Double first. Now both are Doubles, and the answer is seven point five.");
    S.put('lc', { t: 'but  2.5 * 3  works: plain numbers fit either' });
    S.snap('Plain numbers you type, like 3, fit either type. It is only boxes that are strict.', "Plain numbers you type, like three, can fit either type. It's only boxes that are strict.");
  });

  // ---------- strings ----------
  def('sw-strings', 'sw-interp', 'String interpolation \\( )', 'Filling gaps in text: \\( )', 'Write <code>\\(value)</code> inside text to drop a value into it: <code>"You rolled \\(roll)"</code>.', S => {
    box(S, 'r', 'roll', 4, 0, 1).code('lc', '"You rolled \\(roll)"', 0, 3.2);
    S.put('t0', { k: 'cell', x: 2.6, y: 1, w: 3.4, v: '"You rolled', tone: 'hi' }).put('gap', { k: 'cell', x: 6.1, y: 1, w: 1, v: '?', tone: 'ghost' }).put('t1', { k: 'cell', x: 7.2, y: 1, w: 0.6, v: '"', tone: 'hi' });
    S.snap('The text has a gap marked \\( ).', "The text has a gap in it, marked with backslash and brackets.");
    S.put('gap', { v: '4', tone: 'teal' });
    S.snap('Swift reads roll and drops its value into the gap.', "Swift reads the value of roll, and drops it into the gap.");
    S.put('t0', { w: 4.6, v: '"You rolled 4"' }).put('gap', { op: 0, x: 4 }).put('t1', { op: 0, x: 4 });
    S.snap('The result is one piece of text: "You rolled 4". Any expression works inside, like \\(roll * 2).', "The result is one piece of text. You rolled four. Any sum works inside the gap too, like roll times two.");
  });
  def('sw-strings', 'sw-strtools', 'count, uppercased, hasPrefix', 'Tools every String has', '<code>name.count</code> counts letters. <code>name.uppercased()</code> makes capitals. <code>name.hasPrefix("As")</code> checks the start.', S => {
    'Asha'.split('').forEach((ch, i) => S.put('c' + i, { k: 'cell', x: i * 1.1, y: 1, v: ch, tone: 'teal' }));
    S.code('lc', 'let name = "Asha"', 0, 3);
    S.snap('A String is letters in a row.', "A String is a row of letters.");
    S.put('lc', { t: 'name.count  →  4' }); S.snap('.count counts them: 4.', "Dot count counts them. Four.");
    'ASHA'.split('').forEach((ch, i) => S.put('c' + i, { v: ch, tone: 'hi' })); S.put('lc', { t: 'name.uppercased()  →  "ASHA"' }); S.snap('.uppercased() gives a new String in capitals. The ( ) mean it does some work.', "Dot uppercased, with brackets, gives a new String in capitals. The brackets mean it does some work.");
    'Asha'.split('').forEach((ch, i) => S.put('c' + i, { v: ch, tone: i < 2 ? 'good' : 'teal' })); S.put('lc', { t: 'name.hasPrefix("As")  →  true' }); S.snap('.hasPrefix checks how it starts: true.', "Dot has prefix checks how it starts. True.");
  });

  // ---------- arrays ----------
  def('sw-arrays', 'sw-array', 'append, insert, remove', 'A train of one kind: arrays', 'An array holds values of one type, numbered from 0: <code>append</code> adds at the end, <code>insert(_, at:)</code> adds at a place, <code>remove(at:)</code> takes one out.', S => {
    S.row('a', ['"Ben"', '"Cai"'], 0, 1, { tone: 'teal', idx: true, each: () => ({ w: 1.6 }), gap: 1.7 }).code('lc', 'var names = ["Ben", "Cai"]', 0, 3.4);
    S.snap('An array is a train of carriages, numbered from 0. This one is [String]: only text.', "An array is a train of carriages, numbered from zero. This one holds only Strings.");
    S.put('a2', { k: 'cell', x: 3.4, y: 1, w: 1.6, v: '"Dev"', tone: 'hi', sub: '2' }).put('lc', { t: 'names.append("Dev")' });
    S.snap('append adds a carriage at the end.', "append adds a carriage at the end.");
    S.put('a0', { x: 1.7, sub: '1' }).put('a1', { x: 3.4, sub: '2' }).put('a2', { x: 5.1, sub: '3', tone: 'teal' }).put('a3', { k: 'cell', x: 0, y: 1, w: 1.6, v: '"Asha"', tone: 'hi', sub: '0' }).put('lc', { t: 'names.insert("Asha", at: 0)' });
    S.snap('insert(_, at: 0) squeezes one in at the front. The others move along.', "insert, at zero, squeezes one in at the front. The others move along, and get new numbers.");
    S.put('a1', { op: 0, y: 2.2 }).put('a2', { x: 3.4, sub: '2' }).put('a3', { tone: 'teal' }).put('lc', { t: 'names.remove(at: 2)  →  "Cai"' });
    S.snap('remove(at: 2) takes out carriage 2 and gives it back to you.', "remove, at two, takes out carriage number two, and gives it back to you.");
    S.put('lc', { t: 'names.append(5)   →   error: 5 is not a String' }).put('a0', { tone: 'bad' }).put('a2', { tone: 'bad' }).put('a3', { tone: 'bad' });
    S.snap('A [String] train only takes text. Adding the number 5 is an error.', "A train of Strings only takes text. Adding the number five is an error.");
  });
  def('sw-arrays', 'sw-copy', 'var b = a makes a copy', 'Arrays are copied, not shared', '<code>var b = a</code> gives b its own copy. Changing b leaves a exactly as it was.', S => {
    S.row('a', [1, 2], 0, 1, { tone: 'teal' }).text('la', 'a', -0.3, 1.65, { anchor: 'end' }).code('lc', 'var a = [1, 2]', 0, 4.4);
    S.snap('a is a train with 1 and 2.', "a is a train, with one and two.");
    S.row('b', [1, 2], 0, 2.5, { tone: 'blue' }).text('lb', 'b', -0.3, 3.15, { anchor: 'end' }).put('lc', { t: 'var b = a' });
    S.snap('var b = a builds a second train, a photocopy.', "var b equals a, builds a second train. A photocopy.");
    S.put('b2', { k: 'cell', x: 2.2, y: 2.5, v: '3', tone: 'hi' }).put('lc', { t: 'b.append(3)   →   a is still [1, 2]' });
    S.snap('Adding to b changes only b. a is still [1, 2]. Structs copy the same way.', "Adding to b changes only b. a is still one, two. Structs copy in the same way.");
  });

  // ---------- dictionaries ----------
  def('sw-dicts', 'sw-dict', 'Lockers, and reading gives an optional', 'Lockers with name tags: dictionaries', '<code>marks["Asha"]</code> gives an optional: the locker may not exist. Use <code>?? 0</code> or <code>if let</code>.', S => {
    S.put('k0', { k: 'cell', x: 0, y: 1, w: 1.8, v: '91', tone: 'teal', tag: '"Asha"' }).put('k1', { k: 'cell', x: 2, y: 1, w: 1.8, v: '78', tone: 'teal', tag: '"Ben"' }).code('lc', 'var marks = ["Asha": 91, "Ben": 78]', 0, 3);
    S.snap('A dictionary is a wall of lockers. Each has a name tag (the key) and something inside (the value).', "A dictionary is a wall of lockers. Each one has a name tag, the key, and something inside, the value.");
    S.put('k2', { k: 'cell', x: 4, y: 1, w: 1.8, v: '85', tone: 'hi', tag: '"Cai"' }).put('lc', { t: 'marks["Cai"] = 85' }); S.snap('A new tag makes a new locker.', "A new tag makes a new locker.");
    S.put('k0', { tone: 'hi' }).put('k2', { tone: 'teal' }).put('lc', { t: 'marks["Asha"]  →  Optional(91)' });
    S.snap('Reading a locker gives an optional (a gift box), because the tag might not exist.', "Reading a locker gives you an optional, a gift box. Because the tag might not exist.");
    S.put('k0', { tone: 'teal' }).put('k3', { k: 'cell', x: 6, y: 1, w: 1.8, v: 'nil', tone: 'ghost', tag: '"Zed"' }).put('lc', { t: 'marks["Zed"] ?? 0  →  0' });
    S.snap('No locker for "Zed", so the box is empty: nil. ?? 0 gives a backup value.', "There's no locker for Zed, so the box is empty. Nil. Question mark question mark zero gives a backup value instead.");
  });

  // ---------- if and switch ----------
  def('sw-ifswitch', 'sw-switch', 'switch checks each case', 'A switchboard: switch', '<code>switch</code> compares one value with each <code>case</code> from the top and runs the first that matches. It must cover every value, so add <code>default:</code>.', S => {
    box(S, 'v', 'roll', 6, 0, 1).code('lc', 'switch roll {', 0, 5.6);
    ['case 1:', 'case 2...5:', 'case 6:', 'default:'].forEach((c, i) => S.put('c' + i, { k: 'cell', x: 3, y: 0.6 + i * 1.1, w: 2.6, v: c, tone: 'ghost' }));
    S.snap('switch takes the value of roll and checks the cases from the top.', "switch takes the value of roll, and checks the cases, from the top.");
    S.put('c0', { tone: 'bad' }); S.snap('Is 6 equal to 1? No.', "Is six equal to one? No.");
    S.put('c1', { tone: 'bad' }); S.snap('Is 6 in 2...5? No.', "Is six between two and five? No.");
    S.put('c2', { tone: 'good' }).put('lc', { t: 'case 6: print("six!")' }); S.snap('6 matches case 6, so only its lines run. Then the switch is finished: no break needed.', "Six matches case six. So only its lines run, and then the switch is finished. No break needed.");
    S.put('c3', { tone: 'hi' }).put('lc', { t: 'default: catches every other value' }); S.snap('default catches everything else. Swift insists the cases cover every value.', "default catches everything else. Swift insists that the cases cover every possible value.");
  });

  // ---------- loops ----------
  def('sw-loops', 'sw-range', '1...5 and 1..<5', 'Ranges: 1...5 and 1..<5', '<code>1...5</code> is 1 to 5 with 5 included. <code>0..<5</code> stops just before 5, which is handy for array positions.', S => {
    for (let i = 0; i < 6; i++) S.put('n' + i, { k: 'cell', x: i * 1.1, y: 1, v: String(i), tone: 'ghost' });
    S.code('lc', 'for i in 1...5 { }', 0, 3);
    S.snap('Numbers on a line.', "Here are some numbers on a line.");
    [1, 2, 3, 4, 5].forEach(i => S.put('n' + i, { tone: 'teal' })); S.put('lc', { t: 'for i in 1...5   →  1, 2, 3, 4, 5' });
    S.snap('Three dots: from 1 up to 5, and 5 is included.', "Three dots. From one, up to five, and five is included.");
    [0, 1, 2, 3, 4].forEach(i => S.put('n' + i, { tone: 'blue' })); S.put('n5', { tone: 'ghost' }).put('lc', { t: 'for i in 0..<5   →  0, 1, 2, 3, 4' });
    S.snap('Two dots and <: from 0, stopping before 5. An array of 5 has exactly these positions.', "Two dots and a less than sign. From zero, stopping just before five. An array of five has exactly these positions.");
  });

  // ---------- functions ----------
  def('sw-functions', 'sw-labels', 'Labels in a call', 'A machine with labelled slots', 'In Swift the labels are part of the call: <code>greet(name: "Asha")</code>. Put <code>_</code> before a parameter to call it without a label.', S => {
    S.box('m', 0, 1, 6, 2.4).text('t', 'func greet(name: String) -> String', 0.2, 0.7, { cls: 'ncode' });
    S.put('slot', { k: 'cell', x: 0.4, y: 1.6, w: 2.4, v: '', tone: 'ghost', tag: 'name:' });
    S.snap('A function is a machine. Each input slot has a label, here name:.', "A function is a machine. Each input slot has a label. Here, the label is name.");
    S.put('slot', { v: '"Asha"', tone: 'teal' }).code('lc', 'greet(name: "Asha")', 0, 4.4);
    S.snap('When you call it, you write the label too: greet(name: "Asha").', "When you call it, you write the label too. greet, name, Asha.");
    S.put('out', { k: 'cell', x: 3.3, y: 1.6, w: 2.4, v: '"Hi Asha"', tone: 'hi' }).put('lc', { t: 'return "Hi " + name   →   "Hi Asha"' });
    S.snap('-> String says what comes out. return sends it out of the machine.', "The arrow String says what comes out. return sends the answer out of the machine.");
    S.put('lc', { t: 'func double(_ x: Int)   →   double(4)' }).put('slot', { tag: '_', v: '4', tone: 'blue' }).put('out', { v: '8' }).put('t', { t: 'func double(_ x: Int) -> Int' });
    S.snap('An _ before the name means: no label needed. Call it as double(4).', "An underscore before the name means, no label needed. Then you call it as double, four.");
  });

  // ---------- optionals ----------
  def('sw-optionals', 'sw-optional', 'A gift box that may be empty', 'Optionals: a gift box that may be empty', 'A type with <code>?</code>, like <code>Int?</code>, is a gift box that holds a value or nothing (<code>nil</code>). Open it with <code>if let</code>, give a backup with <code>??</code>.', S => {
    box(S, 'g', 'age: Int?', '?', 0, 1, { tone: 'hi' }).code('lc', 'let age = Int("15")', 0, 3.2);
    S.snap('Int("15") might fail, so it gives a gift box, Int?. It might hold a number, or nothing.', "Turning text into a number might fail. So Swift hands you a gift box. An optional Int. It might hold a number, or nothing at all.");
    S.put('g', { v: '15' }).put('lc', { t: 'if let age = age { print(age + 1) }' });
    S.snap('if let opens the box. If there is a number inside, you get a plain Int to use.', "if let opens the box. If there's a number inside, you get a plain Int, ready to use.");
    S.put('g', { v: 'nil', tone: 'ghost' }).put('lc', { t: 'let age = Int("ten")   →   nil' });
    S.snap('"ten" is not digits, so this box is empty: nil.', "But ten, written in letters, isn't digits. So this box is empty. Nil.");
    S.put('b', { k: 'cell', x: 2.5, y: 1, w: 1.4, v: '0', tone: 'teal', tag: 'backup' }).put('lc', { t: 'age ?? 0   →   0' });
    S.snap('?? gives a backup value for an empty box.', "Question mark question mark gives a backup value, when the box is empty.");
    S.put('g', { tone: 'bad' }).put('b', { op: 0 }).put('lc', { t: 'age!   →   crash: found nil' });
    S.snap('! forces the box open. If it is empty, the app crashes. Prefer if let and ??.', "The exclamation mark forces the box open. If it's empty, the app crashes. So prefer if let, and the backup.");
  });

  // ---------- structs and classes ----------
  const card = (S, id, x, name, v, tone) => S.box(id + 'b', x, 1, 2.6, 1.6, { label: '' }).text(id + 'n', name, x + 1.3, 0.75, { cls: 'nsmall', anchor: 'middle' }).put(id + 'v', { k: 'cell', x: x + 0.3, y: 1.3, w: 2, v, tone: tone || 'teal' });
  def('sw-structs', 'sw-struct', 'A struct is copied', 'Structs: each copy is its own', 'A <code>struct</code> is a value: <code>var b = a</code> gives b its own copy. To change a property in a method, mark it <code>mutating</code>.', S => {
    card(S, 'a', 0, 'a: Player', 'score: 10'); S.code('lc', 'var a = Player(score: 10)', 0, 3.6);
    S.snap('a is a Player struct with score 10.', "a is a Player, made from a struct, with a score of ten.");
    card(S, 'b', 3.4, 'b: Player', 'score: 10', 'blue'); S.put('lc', { t: 'var b = a   (a photocopy)' });
    S.snap('var b = a makes a photocopy. Two separate cards.', "var b equals a, makes a photocopy. Now there are two separate cards.");
    S.put('bv', { v: 'score: 99', tone: 'hi' }).put('lc', { t: 'b.score = 99   →   a.score is still 10' });
    S.snap('Changing b changes only b. a keeps 10.', "Changing b changes only b's card. a still says ten.");
  });
  def('sw-classes', 'sw-class', 'A class is shared', 'Classes: many names, one object', 'A <code>class</code> object is shared: <code>let b = a</code> gives another name for the same object, so a change through b shows through a too.', S => {
    S.box('ob', 1.6, 2.4, 3.8, 1.4).put('ov', { k: 'cell', x: 1.9, y: 2.6, w: 3.2, v: 'name: "Rex"', tone: 'teal' });
    S.put('a', { k: 'cell', x: 0, y: 0.4, w: 1.6, v: 'a', tone: 'blue' }).arrow('aa', 0.8, 1.4, 2.8, 2.4).code('lc', 'let a = Dog(name: "Rex")', 0, 4.6);
    S.snap('A class object lives in one place. a is a name tag pointing at it.', "A class object lives in one place. a is a name tag, pointing at it.");
    S.put('b', { k: 'cell', x: 5.4, y: 0.4, w: 1.6, v: 'b', tone: 'blue' }).arrow('ab', 6.2, 1.4, 4.4, 2.4).put('lc', { t: 'let b = a   (same dog)' });
    S.snap('let b = a adds a second tag on the same dog. No copy is made.', "let b equals a, adds a second tag to the same dog. No copy is made.");
    S.put('ov', { v: 'name: "Max"', tone: 'hi' }).put('lc', { t: 'b.name = "Max"   →   a.name is "Max" too' });
    S.snap('Rename it through b, and a sees the new name too. This is the big difference from a struct.', "Rename it through b, and a sees the new name too. That's the big difference from a struct.");
  });

  // ---------- enums ----------
  def('sw-enums', 'sw-enum', 'A fixed set of choices', 'Enums: a menu with fixed choices', '<code>enum Direction { case north, south, east, west }</code> lists every choice. A value is one of them, like <code>.west</code>, and switch can check each.', S => {
    ['north', 'south', 'east', 'west'].forEach((c, i) => S.put('c' + i, { k: 'cell', x: i * 1.9, y: 1, w: 1.8, v: '.' + c, tone: 'ghost' }));
    S.code('lc', 'enum Direction { case north, south, east, west }', 0, 3);
    S.snap('An enum is a menu with a fixed list of choices. Nothing else is allowed.', "An enum is a menu with a fixed list of choices. Nothing else is allowed.");
    S.put('c0', { tone: 'hi' }).put('lc', { t: 'var heading = Direction.north' }); S.snap('A value picks exactly one choice.', "A value picks exactly one of the choices.");
    S.put('c0', { tone: 'ghost' }).put('c3', { tone: 'hi' }).put('lc', { t: 'heading = .west' }); S.snap('Once Swift knows the type, you can write just .west.', "Once Swift knows the type, you can write just, dot west.");
    S.put('c3', { tone: 'good' }).put('lc', { t: 'switch heading { case .west: ... }' }); S.snap('A switch can handle each choice. Swift checks you did not forget one.', "A switch can handle each choice, and Swift checks that you didn't forget one.");
  });

  // ---------- closures ----------
  def('sw-closures', 'sw-map', 'map, filter, reduce', 'A conveyor belt: map, filter and reduce', '<code>nums.map { $0 * 2 }</code> changes every item. <code>filter { $0 > 2 }</code> keeps some. <code>reduce(0) { $0 + $1 }</code> folds them into one. <code>$0</code> is the item.', S => {
    S.row('a', [1, 2, 3, 4], 0, 1, { tone: 'teal' }).code('lc', 'let nums = [1, 2, 3, 4]', 0, 4.6);
    S.snap('An array of numbers on a conveyor belt.', "An array of numbers, sitting on a conveyor belt.");
    S.row('m', [2, 4, 6, 8], 0, 2.4, { tone: 'hi' }).put('lc', { t: 'nums.map { $0 * 2 }  →  [2, 4, 6, 8]' });
    S.snap('map runs the closure on every item. $0 means the item: each number is doubled.', "map runs the little closure on every item. Dollar zero means, the item. So each number is doubled.");
    S.del('m*'); S.put('a0', { tone: 'ghost' }).put('a1', { tone: 'ghost' }).put('a2', { tone: 'good' }).put('a3', { tone: 'good' }).put('lc', { t: 'nums.filter { $0 > 2 }  →  [3, 4]' });
    S.snap('filter keeps only the items where the closure says true.', "filter keeps only the items where the closure says true.");
    ['a0', 'a1', 'a2', 'a3'].forEach(id => S.put(id, { tone: 'teal' })); S.put('t', { k: 'cell', x: 5, y: 1, w: 1.4, v: '10', tone: 'hi', tag: 'total' }).put('lc', { t: 'nums.reduce(0) { $0 + $1 }  →  10' });
    S.snap('reduce starts at 0 and adds each item in: 0+1+2+3+4 = 10.', "reduce starts at zero, and adds each item in. One, two, three, four. Ten.");
  });

  // ---------- SwiftUI ----------
  def('sw-swiftui', 'sw-state', '@State and redrawing', 'Tap, change, redraw: @State', 'A SwiftUI view is a description of the screen. Mark a value <code>@State</code>; when a button changes it, SwiftUI runs <code>body</code> again and the screen updates.', S => {
    box(S, 's', '@State roll', 1, 0, 1).put('ph', { k: 'cell', x: 3.2, y: 0.6, w: 3, h: 2.6, v: 'shows 1', tone: 'blue' }).code('lc', 'Image(systemName: "die.face.\\(roll)")', 0, 4.9);
    S.snap('The screen shows what body describes. body reads roll, so it shows a dice with 1.', "The screen shows whatever body describes. body reads roll, so it shows a dice with one dot.");
    S.put('btn', { k: 'cell', x: 3.6, y: 3.3, w: 2.2, h: 0.7, v: 'Roll', tone: 'hi' }).put('lc', { t: 'Button("Roll") { roll = Int.random(in: 1...6) }' });
    S.snap('Tap the Roll button. Its action gives roll a new random number.', "Now tap the Roll button. Its action gives roll a new random number.");
    S.put('s', { v: '5', tone: 'hi' }); S.snap('roll is @State, so SwiftUI notices the change...', "roll is marked at State, so SwiftUI notices the change.");
    S.put('ph', { v: 'shows 5', tone: 'good' }).put('lc', { t: 'body runs again  →  the screen updates' }); S.snap('...and runs body again. The dice now shows 5. You never redraw the screen yourself.', "And it runs body again. The dice now shows five. You never redraw the screen yourself. You just change the state.");
  });
})();
