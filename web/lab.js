/* Code lab: the editor on the left, the town on the right, with
   Watch, Guess first and Be the computer modes, and missions. */
(function () {
  'use strict';
  const esc = s => Town.esc(s);
  const IC = {
    run: '<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>',
    back: '<svg viewBox="0 0 20 20"><path d="M4 4v12M16 4l-9 6 9 6z" fill="currentColor" stroke="currentColor" stroke-width="2"/></svg>',
    next: '<svg viewBox="0 0 20 20"><path d="M16 4v12M4 4l9 6-9 6z" fill="currentColor" stroke="currentColor" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 20 20"><path d="M5 3l12 7-12 7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 20 20"><rect x="4" y="3" width="4" height="14" fill="currentColor"/><rect x="12" y="3" width="4" height="14" fill="currentColor"/></svg>',
    more: '<svg viewBox="0 0 20 20"><circle cx="4" cy="10" r="2" fill="currentColor"/><circle cx="10" cy="10" r="2" fill="currentColor"/><circle cx="16" cy="10" r="2" fill="currentColor"/></svg>',
    reset: '<svg viewBox="0 0 20 20"><path d="M4 10a6 6 0 1 0 2-4.5M4 3v4h4" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>',
  };

  // ---------- examples ----------
  const EXAMPLES = {
    variables: { title: 'Variables: boxes on a shelf', code: "a = 6\na = 10\nb = a + 5\nname = 'Asha'\nname = name + ' Das'\nhappy = b > 12\nprint(a, b, name, happy)" },
    lists: { title: 'Lists: a train of carriages', code: "train = ['coal', 'milk']\ntrain.append('mail')\ntrain.append('toys')\nlast = train.pop()\ntrain[0] = 'wood'\ntrain.insert(1, 'fish')\nprint(train, len(train))" },
    dicts: { title: 'Dictionaries: lockers with name tags', code: "lockers = {'Asha': 91, 'Ben': 78}\nlockers['Chen'] = 85\nlockers['Ben'] = 80\nprint(lockers['Asha'])\nprint(lockers.get('Dia', 0))\nfor name in lockers:\n    print(name, lockers[name])" },
    sets: { title: 'Sets: a bag of marbles', code: "bag = {'red', 'blue'}\nbag.add('green')\nbag.add('red')\nother = {'blue', 'gold'}\nboth = bag & other\nall_colours = bag | other\nprint(len(bag), both)" },
    loops: { title: 'Loops: the robot walks the train', code: "houses = ['Asha', 'Ben', 'Chen', 'Dia']\ncount = 0\nfor name in houses:\n    print('Parcel for', name)\n    count = count + 1\nprint(count, 'parcels delivered')\n\ni = 3\nwhile i > 0:\n    print('Countdown', i)\n    i = i - 1" },
    ifelse: { title: 'if / else: the railway switch', code: "marks = [35, 72, 91]\nfor m in marks:\n    if m >= 90:\n        grade = 'A'\n    elif m >= 40:\n        grade = 'Pass'\n    else:\n        grade = 'Try again'\n    print(m, grade)" },
    functions: { title: 'Functions: a machine with chutes', code: "def double(x):\n    result = x * 2\n    return result\n\ndef area(w, h):\n    return w * h\n\na = double(4)\nb = double(a)\nc = area(3, b)\nprint(a, b, c)" },
    strings: { title: 'Strings: letter beads', code: "word = 'python'\nfirst = word[0]\nlast = word[-1]\npiece = word[1:4]\nback = word[::-1]\nloud = word.upper()\nfor ch in word:\n    print(ch)\nprint(piece, back, loud)" },
    recursion: { title: 'Recursion: Russian dolls', code: "def fact(n):\n    if n <= 1:\n        return 1\n    smaller = fact(n - 1)\n    return n * smaller\n\nanswer = fact(4)\nprint(answer)" },
    classes: { title: 'Classes: cookie cutter and cookies', code: "class Cookie:\n    def __init__(self, flavour, icing):\n        self.flavour = flavour\n        self.icing = icing\n\n    def describe(self):\n        return self.flavour + ' with ' + self.icing\n\na = Cookie('choco', 'pink')\nb = Cookie('vanilla', 'blue')\nb.icing = 'gold'\nprint(a.describe())\nprint(b.describe())" },
    numpy: { title: 'NumPy (real Python)', code: "import numpy as np\nmarks = np.array([[72, 91, 45],\n                  [88, 60, 79]])\nrow_sums = marks.sum(axis=1)\ncol_sums = marks.sum(axis=0)\norder = np.argsort(marks[0])\nprint(row_sums, col_sums, order)" },
    whileloops: { title: 'while loops: laps around a track', code: "n = 5\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint('Lift off')" },
    tuples: { title: 'Tuples: a locked train', code: "point = (3, 4)\nx, y = point\nprint(point[0], point[1])\nmoved = (x + 1, y + 1)\nsize = len(moved)\nfor part in moved:\n    print(part)" },
    tryexcept: { title: 'try / except: a safety net', code: "texts = ['15', 'ten', '12']\ntotal = 0\nfor t in texts:\n    try:\n        total = total + int(t)\n    except ValueError:\n        print('Could not read', t)\nprint(total)" },
    errors: { title: 'Meet an error creature', code: "age = 15\nmessage = 'I am ' + age\nprint(message)" },
  };

  // ---------- missions ----------
  const MISSIONS = [
    { id: 'swap', topic: 'variables', title: 'Swap the boxes', story: 'Box a holds 3 and box b holds 7. Make a hold 7 and b hold 3, using a third box called spare.',
      starter: "# Starting boxes. Write your code below.\na = 3\nb = 7\n", check: (g) => g.a === 7 && g.b === 3 ? [true, 'The boxes swapped. The spare box was the helper.'] : [false, `a is ${g.a} and b is ${g.b}. Put a's value into spare first, then b into a, then spare into b.`] },
    { id: 'parcel', topic: 'loops', title: 'Deliver a parcel to every house', story: 'Print "Parcel for" and the name for every house in the list, using a for loop.',
      starter: "# Starting data. Write your loop below.\nhouses = ['Asha', 'Ben', 'Chen', 'Dia', 'Eli']\n", check: (g, out) => { const ok = ['Asha', 'Ben', 'Chen', 'Dia', 'Eli'].every(n => new RegExp('Parcel for ' + n).test(out)); return ok ? [true, 'All five houses got their parcel.'] : [false, 'Some houses are missing. Try: for name in houses: then print("Parcel for", name) indented underneath.']; } },
    { id: 'top', topic: 'ifelse', title: 'Count the toppers', story: 'Count how many marks are 90 or more. Keep the answer in a box called count, starting from 0.',
      starter: "# Starting data. Write your code below.\nmarks = [95, 67, 90, 88, 99, 42]\n", check: (g) => g.count === 3 ? [true, 'Three toppers: 95, 90 and 99.'] : [false, `count is ${g.count}. Walk the list with for, and add 1 when m >= 90.`] },
    { id: 'train', topic: 'lists', title: 'Build the school train', story: 'Start with an empty train. Use append to add 2, 4, 6, 8 and 10, then pop the last carriage. The train called evens should end as [2, 4, 6, 8].',
      starter: "", check: (g) => JSON.stringify(g.evens) === '[2,4,6,8]' ? [true, 'Four carriages, and the 10 was uncoupled.'] : [false, `evens is ${JSON.stringify(g.evens)}. Append the five numbers, then call evens.pop().`] },
    { id: 'phone', topic: 'dicts', title: 'Fill the marks lockers', story: "Make a dictionary called marks with Asha: 91 and Ben: 78. Then add Chen: 85 and change Ben's marks to 80.",
      starter: "", check: (g) => g.marks && g.marks.Asha === 91 && g.marks.Ben === 80 && g.marks.Chen === 85 ? [true, 'Three lockers with the right tags.'] : [false, "Use marks['Asha'] = 91 style lines. Ben should end on 80."] },
    { id: 'machine', topic: 'functions', title: 'Build a squaring machine', story: 'Write a function square(n) that returns n * n. Then store square(9) in a box called big.',
      starter: "", check: (g) => g.big === 81 ? [true, 'The machine turned 9 into 81.'] : [false, `big is ${g.big === null ? 'None' : g.big}. Replace pass with return n * n.`] },
    { id: 'snip', topic: 'strings', title: 'Snip the beads', story: "From word = 'teacher', snip out 'each' into a box called part, and make back hold the word reversed.",
      starter: "# Starting data. Write your code below.\nword = 'teacher'\n", check: (g) => g.part === 'each' && g.back === 'rehcaet' ? [true, "word[1:5] and word[::-1] did it."] : [false, "part needs word[1:5]. back needs a step of -1: word[::-1]."] },
    { id: 'dolls', topic: 'recursion', title: 'Count the dolls', story: 'Write total(n) that adds 1 + 2 + ... + n by calling itself. Store total(5) in a box called t.',
      starter: "", check: (g) => g.t === 15 ? [true, 'Five dolls opened, and the answers came back up: 15.'] : [false, 'Return n + total(n - 1) after the if.'] },
    { id: 'cookie', topic: 'classes', title: 'Stamp two cookies', story: 'Write a class Student whose __init__ stores name and marks. Make asha with marks 91 and ben with marks 78. Then set best to the name of the one with higher marks.',
      starter: "", check: (g) => g.best === 'Asha' || g.best === 'asha' ? [true, 'Two cookies from one cutter, each with its own icing.'] : [false, "Make asha = Student('Asha', 91), the same for ben, then compare asha.marks and ben.marks."] },
    { id: 'countdown', topic: 'whileloops', title: 'Count down to lift off', story: "Start n at 10. While n is more than 0, print n, then take 2 away. After the loop, print 'Lift off'.",
      starter: "", check: (g, out) => /10\s+8\s+6\s+4\s+2\s+Lift off/.test(out) && g.n === 0 ? [true, 'Five laps, then the check turned False and the rocket left.'] : [false, g.n === undefined ? 'Make a box n holding 10 first.' : `n ends as ${g.n}. Print n inside the loop, take 2 away each lap, and print 'Lift off' after it, not indented.`] },
    { id: 'unpack', topic: 'tuples', title: 'Unpack the locked train', story: 'Make a tuple point holding 3 and 4. Unpack it into x and y in one line, then make a new tuple moved holding x + 1 and y + 1.',
      starter: "", check: (g) => g.x === 3 && g.y === 4 && JSON.stringify(g.moved) === '[4,5]' ? [true, 'x and y came out of the locked train, and moved is a brand new tuple (4, 5).'] : [false, g.x === undefined ? 'Try x, y = point to unpack both carriages at once.' : `x is ${g.x}, y is ${g.y} and moved is ${JSON.stringify(g.moved)}. moved should be (4, 5).`] },
    { id: 'safesum', topic: 'tryexcept', title: 'Catch the bad number', story: "Start with texts = ['15', 'ten', '12'] and total = 0. Add each one to total with int(), inside try, with except ValueError so 'ten' is skipped instead of stopping the program. total should end as 27.",
      starter: "", check: (g) => g.total === 27 ? [true, "The net caught 'ten', and the loop carried on to 12."] : [false, g.total === undefined ? 'Make total = 0, then loop over texts.' : `total is ${g.total}. Put total = total + int(t) inside try, and except ValueError underneath.`] },
    { id: 'fixme', topic: 'errors', title: 'Calm the creatures', story: 'This code wakes three different error creatures. Fix it so it prints: Asha scored 91.',
      starter: "name = 'Asha'\nscores = [91]\nprint(Name + ' scored ' + scores[1])\n", check: (g, out) => /Asha scored 91/.test(out) ? [true, 'All three creatures went back to sleep.'] : [false, 'Use name in small letters, scores[0], and str() around the number.'] },
  ];

  // read a serialized value into a plain JS value for checking missions
  function plain(v) {
    if (!v) return undefined;
    switch (v.t) {
      case 'int': case 'float': case 'bool': case 'str': return v.v;
      case 'none': return null;
      case 'list': case 'tuple': case 'set': return v.items.map(plain);
      case 'dict': { const o = {}; v.items.forEach(([k, x]) => { o[plain(k)] = plain(x); }); return o; }
      case 'obj': { const o = {}; v.attrs.forEach(([k, x]) => { o[k] = plain(x); }); return o; }
      default: return v.r;
    }
  }

  // ---------- quiz building ----------
  function rnd(seed) { let s = seed || 7; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function shuffle(a, seed) { const r = rnd(seed); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function uniq(arr, n) { const out = []; for (const x of arr) { if (x !== undefined && x !== null && !out.includes(x)) out.push(x); if (out.length >= n) break; } return out; }
  const fmtNum = (x, isF) => isF ? (Number.isInteger(x) ? x.toFixed(1) : String(+x.toFixed(4))) : String(x);

  function distractors(v, old) {
    const r = v.r, o = old ? old.r : undefined;
    if (v.t === 'int' || v.t === 'float') {
      const f = v.t === 'float', x = v.v;
      return [o, fmtNum(x + 1, f), fmtNum(x - 1, f), fmtNum(x * 2, f), fmtNum(Math.round(x / 2), f), f ? String(Math.trunc(x)) : fmtNum(x, true), fmtNum(x + 10, f)].filter(c => c !== r);
    }
    if (v.t === 'str') {
      const s = v.v;
      const q = t => "'" + t + "'";
      return [o, q(s.split('').reverse().join('')), q(s.toUpperCase()), q(s.slice(0, -1)), q(s + s.slice(-1)), s, q(s.slice(1))].filter(c => c !== r);
    }
    if (v.t === 'bool') return [v.v ? 'False' : 'True', 'None'];
    if (v.t === 'none') return ['0', "''", 'False'];
    if (v.t === 'list' || v.t === 'tuple') {
      const items = v.items.map(x => x.r);
      const wrap = a => v.t === 'list' ? '[' + a.join(', ') + ']' : '(' + a.join(', ') + (a.length === 1 ? ',' : '') + ')';
      const c = [o];
      if (items.length > 1) { c.push(wrap([items[items.length - 1], ...items.slice(0, -1)])); c.push(wrap(items.slice(0, -1))); c.push(wrap([...items].reverse())); }
      c.push(wrap([...items, items[items.length - 1] || '0']));
      return c.filter(x => x && x !== r);
    }
    return [o, 'None', 'Error'].filter(x => x && x !== r);
  }

  function findChange(prev, next) {
    const fi = next.frames.length - 1;
    const f = next.frames[fi];
    if (!f || !prev.frames[fi] || prev.frames[fi].name !== f.name) return null;
    const names = (next.ev && next.ev.names) || [];
    const ordered = [...f.vars].sort((a, b) => (names.includes(b[0]) ? 1 : 0) - (names.includes(a[0]) ? 1 : 0));
    for (const [name, v] of ordered) {
      if (v.t === 'func' || v.t === 'class' || v.t === 'module') continue;
      const old = (prev.frames[fi].vars.find(x => x[0] === name) || [])[1];
      if (!old || JSON.stringify(old) !== JSON.stringify(v)) return { fi, name, v, old };
    }
    return null;
  }

  function makeQuestion(prev, next, lines) {
    if (!next || !next.ev) return null;
    const ln = next.line;
    const code = (lines[ln - 1] || '').trim();
    const ev = next.ev;
    if (ev.kind === 'branch') {
      return { kind: 'pick', ln, code, prompt: ev.loop ? 'Will the loop go round again? Is this check True or False?' : 'Is this check True or False?', choices: shuffle(['True', 'False'], ln), answer: ev.result ? 'True' : 'False' };
    }
    if (next.out.length > prev.out.length) {
      const printed = next.out.slice(prev.out.length).replace(/\n$/, '');
      if (printed.length < 70 && !printed.includes('\n')) {
        const ch = uniq([printed, printed.replace(/ /g, ''), "'" + printed + "'", (/print\((.*)\)/.exec(code) || [])[1], printed.toUpperCase(), printed + ' ' + printed.split(' ').pop()].filter(x => x !== undefined), 4);
        if (ch.length >= 2) return { kind: 'pick', ln, code, prompt: 'What will this line print?', choices: shuffle(ch, ln + 3), answer: printed };
      }
    }
    if (['assign', 'iter', 'line', 'print', 'return', 'call'].includes(ev.kind)) {
      const c = findChange(prev, next);
      if (c && !['obj', 'dict', 'set', 'nd'].includes(c.v.t)) {
        const ch = uniq([c.v.r, ...distractors(c.v, c.old)], 4);
        if (ch.length >= 2) return { kind: Town.isPrim(c.v) ? 'drag' : 'pick', ln, code, fi: c.fi, name: c.name, prompt: c.old ? `After this line, what will ${c.name} hold?` : `A new box ${c.name} appears. What goes inside?`, choices: shuffle(ch, ln * 7 + c.name.length), answer: c.v.r };
      }
    }
    return null;
  }

  // ---------- editor look: colour themes and text sizes, shared by every editor and remembered ----------
  const THEMES = { town: { name: 'Town' }, vsdark: { name: 'VS Code dark' }, soft: { name: 'Soft light' }, contrast: { name: 'High contrast' } };
  const SIZES = [{ px: 13, name: 'Small' }, { px: 15, name: 'Medium' }, { px: 17, name: 'Normal' }, { px: 20, name: 'Large' }, { px: 24, name: 'Extra large' }];
  const look = { theme: 'town', size: 2 };
  try { const t = localStorage.getItem('ct-ed-theme'); if (THEMES[t]) look.theme = t; const z = +localStorage.getItem('ct-ed-size'); if (localStorage.getItem('ct-ed-size') !== null && SIZES[z]) look.size = z; } catch (e) { /* ignore */ }
  const editors = new Set();
  function applyLook() {
    const r = document.documentElement;
    r.dataset.edtheme = look.theme;
    r.style.setProperty('--ed-size', SIZES[look.size].px + 'px');
    r.style.setProperty('--ed-lh', Math.round(SIZES[look.size].px * 1.5) + 'px');
    document.querySelectorAll('.sizeName').forEach(e => { e.textContent = SIZES[look.size].name; });
    document.querySelectorAll('[data-theme-pick]').forEach(b => b.classList.toggle('on', b.dataset.themePick === look.theme));
    applyWordColors();
    editors.forEach(c => { if (document.body.contains(c.getWrapperElement())) c.refresh(); else editors.delete(c); });
    try { localStorage.setItem('ct-ed-theme', look.theme); localStorage.setItem('ct-ed-size', String(look.size)); } catch (e) { /* ignore */ }
  }
  // Word colours: Mangal can pick a colour for each kind of word, remembered per theme.
  const KINDS = [
    { k: 'kw', v: '--ed-kw', name: 'Keywords', eg: 'import if for def' },
    { k: 'bi', v: '--ed-bi', name: 'Built-in functions', eg: 'print len range' },
    { k: 'def', v: '--ed-def', name: 'Function names', eg: 'def area' },
    { k: 'var', v: '--ed-var', name: 'Variable names', eg: 'name total' },
    { k: 'str', v: '--ed-str', name: 'Strings', eg: '"hello"' },
    { k: 'num', v: '--ed-num', name: 'Numbers', eg: '3.14' },
    { k: 'cmt', v: '--ed-cmt', name: 'Comments', eg: '# a note' }
  ];
  let wordColors = {};
  try { wordColors = JSON.parse(localStorage.getItem('ct-ed-colors') || '{}') || {}; } catch (e) { wordColors = {}; }
  function themeColors() { return wordColors[look.theme] || {}; }
  function toHex(c) {
    const m = String(c).match(/\d+(\.\d+)?/g); if (!m || m.length < 3) return '#000000';
    return '#' + m.slice(0, 3).map(x => Math.round(+x).toString(16).padStart(2, '0')).join('');
  }
  function effectiveColor(kind) {
    const pr = document.createElement('span');
    pr.style.cssText = 'position:absolute;visibility:hidden;color:var(' + kind.v + (kind.k === 'var' ? ',var(--ed-fg)' : '') + ')';
    document.body.appendChild(pr); const c = getComputedStyle(pr).color; pr.remove(); return toHex(c);
  }
  function applyWordColors() {
    const r = document.documentElement, mine = themeColors();
    KINDS.forEach(kd => { if (mine[kd.k]) r.style.setProperty(kd.v, mine[kd.k]); else r.style.removeProperty(kd.v); });
    if (!document.body) return;
    const any = Object.keys(mine).length > 0;
    document.querySelectorAll('.wordResetBtn').forEach(b => { b.disabled = !any; });
    document.querySelectorAll('input[data-word]').forEach(inp => {
      if (document.activeElement === inp) return;
      const kd = KINDS.find(x => x.k === inp.dataset.word); inp.value = effectiveColor(kd);
    });
  }
  function saveWordColors() { try { localStorage.setItem('ct-ed-colors', JSON.stringify(wordColors)); } catch (e) { /* ignore */ } }
  function setWordColor(k, hex) { wordColors[look.theme] = Object.assign({}, themeColors(), { [k]: hex }); saveWordColors(); applyWordColors(); }
  function resetWordColors() { delete wordColors[look.theme]; saveWordColors(); applyWordColors(); }
  function wordPreview() {
    const w = (k, t) => `<span class="${{ kw: 'cm-keyword', bi: 'cm-builtin', def: 'cm-def', var: 'cm-variable', str: 'cm-string', num: 'cm-number', cmt: 'cm-comment' }[k]}" data-kind="${k}" title="Tap to change">${t}</span>`;
    const o = t => `<span class="cm-operator">${t}</span>`;
    return [
      `${w('kw', 'import')} ${w('var', 'math')}  ${w('cmt', '# a note')}`,
      `${w('kw', 'def')} ${w('def', 'area')}(${w('var', 'r')}):`,
      `    ${w('kw', 'return')} ${w('num', '3.14')} ${o('*')} ${w('var', 'r')} ${o('*')} ${w('var', 'r')}`,
      `${w('var', 'name')} ${o('=')} ${w('str', '"circle"')}`,
      `${w('kw', 'for')} ${w('var', 'i')} ${w('kw', 'in')} ${w('bi', 'range')}(${w('num', '3')}):`,
      `    ${w('bi', 'print')}(${w('bi', 'len')}(${w('var', 'name')}), ${w('def', 'area')}(${w('var', 'i')}))`
    ].join('\n');
  }
  function changeSize(d) { look.size = Math.max(0, Math.min(SIZES.length - 1, look.size + d)); applyLook(); }
  applyLook();

  // ---------- pacing ----------
  // ms: time per step when playing; t: how much slower the town's animations run
  const SPEEDS = { slow: { ms: 4000, t: 2.4 }, normal: { ms: 2600, t: 1.6 }, fast: { ms: 1100, t: 0.8 } };

  // ---------- the lab ----------
  function createLab(root, opts) {
    opts = Object.assign({ code: '', mode: 'watch', examples: true, live: true }, opts || {});
    const st = { steps: [], i: 0, playing: null, mode: opts.mode, dirty: true, error: null, engine: 'mini', tossed: 0, right: 0, asked: 0, pending: null, townOpts: { robot: null }, mission: opts.mission || null, forceReal: false, prelude: opts.prelude || '' };
    const exOptions = Object.entries(EXAMPLES).map(([k, e]) => `<option value="${k}">${esc(e.title)}</option>`).join('');
    root.innerHTML = `<div class="lab">${opts.top ? '<div class="labtop"></div>' : ''}
      <div class="tools">
        <button class="iconbtn run" data-a="run" title="Run">${IC.run}<span class="lt">Run</span></button>
        <button class="iconbtn ghost" data-a="back" title="Step back" aria-label="Step back">${IC.back}</button>
        <button class="iconbtn ghost" data-a="next" title="Next step" aria-label="Next step">${IC.next}</button>
        <button class="iconbtn ghost" data-a="play" title="Play" aria-label="Play">${IC.play}</button>
        <button class="iconbtn ghost" data-a="reset" title="Back to the start" aria-label="Back to the start">${IC.reset}</button>
        <select class="speed" data-a="speed" aria-label="Speed" title="How fast Play moves"><option value="slow">Slow</option><option value="normal">Normal</option><option value="fast">Fast</option></select>
        <span class="sep"></span>
        <span class="modeTag" hidden></span>
        <button class="iconbtn ghost aa" data-a="aa" title="Editor colours and text size" aria-label="Editor colours and text size" aria-expanded="false">Aa</button>
        <button class="iconbtn ghost" data-a="more" title="More options" aria-label="More options" aria-expanded="false">${IC.more}</button>
      </div>
      <div class="aaPanel" hidden>
        <div class="aaRow"><span class="aaLbl">Colours</span>${Object.entries(THEMES).map(([k, t]) => `<button class="swatch" data-theme-pick="${k}" title="${t.name}"><span class="sw sw-${k}"><i></i><i></i><i></i></span>${t.name}</button>`).join('')}</div>
        <div class="aaRow aaWords"><span class="aaLbl">Word colours</span>
          <pre class="aaPreview" aria-label="Preview of your colours">${wordPreview()}</pre>
          <div class="wordGrid">${KINDS.map(kd => `<label class="wordPick"><input type="color" data-word="${kd.k}" aria-label="${kd.name} colour"><span><b>${kd.name}</b><small>${esc(kd.eg)}</small></span></label>`).join('')}</div>
          <button class="link wordResetBtn" data-a="wordreset">Reset to theme</button>
        </div>
        <div class="aaRow"><span class="aaLbl">Text size</span><button class="iconbtn" data-size="-1" aria-label="Smaller text">A−</button><span class="sizeName"></span><button class="iconbtn" data-size="1" aria-label="Bigger text">A+</button></div>
      </div>
      <div class="morePanel" hidden>
        <div class="seg" role="group" aria-label="Learning mode">
          <button data-m="watch">Watch</button><button data-m="guess">Guess first</button><button data-m="be">Be the computer</button>
        </div>
        <label class="pill" title="The town redraws each time you pause typing"><input type="checkbox" data-a="live"> Live</label>
        ${opts.lang === 'swift' ? '' : '<label class="pill" title="Real CPython, needed for import and NumPy"><input type="checkbox" data-a="real"> Real Python</label>'}
        ${opts.examples ? `<select aria-label="Example programs" data-a="ex"><option value="">Examples</option>${exOptions}</select>` : ''}
      </div>
      ${opts.goal ? `<div class="goal"><div class="goalrow"><span>${esc(opts.goal)}</span>${opts.example ? `<button class="link" data-a="showex">Show example</button>` : ''}</div>${opts.example ? `<div class="exbox" hidden><pre class="math">${esc(opts.example)}</pre><button class="link" data-a="useex">Put it in the editor</button></div>` : ''}</div>` : ''}
      <div class="labsplit">
        <div class="editor"><div class="codewrap"><div class="cm-ph">Type ${opts.lang === 'swift' ? 'Swift' : 'Python'} here</div></div></div>
        <div class="stagecard" aria-live="polite"><div class="viewtabs" role="group" aria-label="What the right side shows"${opts.picture ? '' : ' hidden'}>${opts.picture ? `<button data-view="pic" class="on">${opts.pictureName || 'Picture'}</button>` : ''}<button data-view="town"${opts.picture ? '' : ' class="on"'}>Town</button><button data-view="net" hidden>Network</button></div>${opts.picture ? '<div class="picture"></div>' : ''}<div class="netview" hidden></div><div class="stage"${opts.picture ? ' hidden' : ''}></div></div>
      </div>
      <div class="timeline"><span class="pos"></span><input type="range" min="0" max="0" value="0" aria-label="Timeline"><span class="score"></span><span class="status"></span></div>
      <div class="missionbox"></div>
    </div>`;
    const $ = s => root.querySelector(s);
    // The code editor (CodeMirror 5, bundled in vendor/): colours, line numbers, auto brackets, auto indent.
    const cm = CodeMirror($('.codewrap'), {
      value: '', mode: opts.lang === 'swift' ? 'swift' : 'python', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false,
      autoCloseBrackets: true, matchBrackets: true, smartIndent: true, electricChars: true,
      inputStyle: 'contenteditable', spellcheck: false, autocorrect: false, autocapitalize: false, screenReaderLabel: opts.lang === 'swift' ? 'Swift code' : 'Python code',
      extraKeys: {
        Tab: c => { if (c.somethingSelected()) c.indentSelection('add'); else c.replaceSelection('    ', 'end', '+input'); },
        'Shift-Tab': 'indentLess',
        // Backspace in leading spaces removes one whole indent step, like VS Code
        Backspace: c => {
          const cur = c.getCursor(), before = c.getLine(cur.line).slice(0, cur.ch);
          if (c.somethingSelected() || !cur.ch || !/^ +$/.test(before)) return CodeMirror.Pass;
          const n = ((cur.ch - 1) % 4) + 1;
          c.replaceRange('', { line: cur.line, ch: cur.ch - n }, cur, '+delete');
        },
        'Cmd-Enter': () => runCode(), 'Ctrl-Enter': () => runCode(),
        'Alt-=': () => changeSize(1), 'Alt--': () => changeSize(-1),
      },
    });
    editors.add(cm);
    const ph = $('.cm-ph');
    const syncPh = () => { ph.hidden = cm.getValue().length > 0; };
    // A small stand-in so the rest of the lab can treat the editor like a text box
    const ta = {
      get value() { return cm.getValue(); },
      set value(v) { cm.setValue(v); syncPh(); },
      addEventListener(type, fn) { if (type === 'input') cm.on('change', (c, ch) => { syncPh(); if (ch.origin !== 'setValue') fn(); }); },
    };
    const lineMarks = { ran: null, next: null, err: null };
    function setLine(kind, line) {
      const cls = 'cm-' + kind + 'line';
      if (lineMarks[kind]) { cm.removeLineClass(lineMarks[kind], 'background', cls); lineMarks[kind] = null; }
      if (line && line <= cm.lineCount()) lineMarks[kind] = cm.addLineClass(line - 1, 'background', cls);
    }
    function clearLines() { setLine('ran', 0); setLine('next', 0); setLine('err', 0); }
    const stage = $('.stage'), stagecard = $('.stagecard'), range = $('.timeline input'), pos = $('.pos'), status = $('.status'), score = $('.score');
    // Keep the editor and the town on screen together: the lab is sized to the window, the editor
    // scrolls inside its own pane, and the town stays beside it (its own scroll keeps the busy box in view).
    const split = $('.labsplit');
    // Something shown above the tools, like a course question, stays in view with the editor.
    if (opts.top) $('.labtop').appendChild(opts.top);
    function topBarH() { const t = document.querySelector('.top'); return t ? t.getBoundingClientRect().height : 0; }
    function fitLab() {
      if (!document.body.contains(root)) return;
      const vv = window.visualViewport, vh = vv ? vv.height : innerHeight;
      const goal = $('.goal'), top = $('.labtop'), kb = vv && vv.height < innerHeight - 120;
      const extra = $('.tools').offsetHeight + $('.timeline').offsetHeight + (goal ? goal.offsetHeight + 10 : 0) + (top ? top.offsetHeight + 10 : 0) + 34;
      const h = Math.max(kb ? 220 : 320, Math.round(vh - (kb ? 0 : topBarH()) - extra));
      if (split.style.height !== h + 'px') { split.style.height = h + 'px'; cm.refresh(); }
    }
    function alignLab(smooth) {
      if (!document.body.contains(root)) return;
      const vv = window.visualViewport, kb = vv && vv.height < innerHeight - 120;
      const r = split.getBoundingClientRect(), vTop = (vv ? vv.offsetTop : 0) + (kb ? 0 : topBarH()), vBot = (vv ? vv.offsetTop + vv.height : innerHeight);
      const anchor = ($('.labtop') || $('.goal') || $('.tools')).getBoundingClientRect().top;
      if (anchor >= vTop - 2 && r.bottom <= vBot + 2) return;
      window.scrollBy({ top: anchor - vTop - 6, behavior: smooth ? 'smooth' : 'auto' });
    }
    // A lesson can give a picture: it draws what the code has worked out so far, at the step on the timeline.
    const picEl = $('.picture');
    let api = null;
    st.view = opts.picture ? 'pic' : 'town';
    function globalsAt(step) {
      const g = {};
      if (step && step.frames && step.frames[0]) step.frames[0].vars.forEach(([k, v]) => { g[k] = plain(v); });
      const top = step && step.frames && step.frames.length > 1 ? step.frames[step.frames.length - 1] : null;
      return { g, local: top ? Object.fromEntries(top.vars.map(([k, v]) => [k, plain(v)])) : {} };
    }
    // Your own network: when the code describes one, a Network view draws exactly that network.
    const netEl = $('.netview'), netBtn = root.querySelector('[data-view=net]'), tabsEl = root.querySelector('.viewtabs');
    function drawNet() {
      if (!window.NetView || !netEl) return;
      const step = st.steps[st.i], code = ta.value;
      const net = step ? NetView.detect(globalsAt(step).g, code) : null;
      const has = !!net;
      if (netBtn.hidden === has) { netBtn.hidden = !has; tabsEl.hidden = !opts.picture && !has; }
      if (!has) { if (st.view === 'net') setView(opts.picture ? 'pic' : 'town'); return; }
      if (!st.userView && st.view !== 'net' && !net.missing && net.strong && !st.netShown) { st.netShown = true; setView('net'); return; }
      if (st.view !== 'net') return;
      const prev = st.i > 0 ? NetView.detect(globalsAt(st.steps[st.i - 1]).g, code) : null;
      try { NetView.draw(netEl, net, prev); } catch (e) { netEl.innerHTML = '<p class="pnote">The network could not be drawn for this code.</p>'; }
    }
    function drawPicture() {
      drawNet();
      if (!opts.picture || !picEl) return;
      const step = st.steps[st.i];
      const { g, local } = globalsAt(step);
      const last = st.i === st.steps.length - 1;
      try {
        opts.picture.draw(picEl, g, { local, out: (step && step.out) || '', line: step ? step.line : 0, last, error: last ? st.error : null, empty: !ta.value.trim(), lab: api, res: st.res, code: ta.value });
      } catch (e) { picEl.innerHTML = '<p class="pnote">The picture could not be drawn for this code.</p>'; }
    }
    function setView(v) {
      st.view = v;
      root.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === v));
      if (picEl) picEl.hidden = v !== 'pic';
      if (netEl) netEl.hidden = v !== 'net';
      stage.hidden = v !== 'town';
      if (v === 'pic') drawPicture(); else if (v === 'net') drawNet(); else show(false);
    }
    root.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => { st.userView = true; setView(b.dataset.view); }));
    // Scroll the town (not the page) so the box that is changing, or being typed, is visible.
    function focusTown() {
      let hot = stage.querySelector('.wobble') || [...stage.querySelectorAll('.drop,.flash,.slidein,.new,.ghostvar')].pop();
      if (!hot) {
        // nothing animating: use the names on the line being typed (or the line above it)
        let ln = cm.getCursor().line, text = '';
        while (ln >= 0 && !(text = (cm.getLine(ln) || '').replace(/#.*$/, '').trim())) ln--;
        const names = text.match(/[A-Za-z_]\w*/g) || [];
        for (const n of names) { const v = stage.querySelector(`.var[data-k$=":${CSS.escape(n)}"]`); if (v) { hot = v; break; } }
      }
      if (!hot || stagecard.scrollHeight <= stagecard.clientHeight + 2) return;
      // offsetHeight ignores the pop-in animation's scale, so a box that is still growing is measured at full size
      const c = stagecard.getBoundingClientRect(), r = hot.getBoundingClientRect();
      const mid = (r.top + r.bottom) / 2, h = Math.max(hot.offsetHeight, r.height), top = mid - h / 2, bot = mid + h / 2;
      if (top < c.top + 12) stagecard.scrollBy({ top: top - c.top - 40, behavior: 'smooth' });
      else if (bot > c.bottom - 12) stagecard.scrollBy({ top: bot - c.bottom + 40, behavior: 'smooth' });
    }
    fitLab();
    window.addEventListener('resize', fitLab);
    if (opts.top && window.ResizeObserver) new ResizeObserver(() => fitLab()).observe($('.labtop'));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { fitLab(); if (cm.hasFocus()) setTimeout(() => alignLab(false), 60); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLab);
    cm.on('focus', () => { fitLab(); setTimeout(() => alignLab(true), 30); });
    cm.on('changes', () => { if (cm.hasFocus()) requestAnimationFrame(() => alignLab(false)); });
    ta.value = opts.code;
    st.speed = 'normal';
    try { const sp = localStorage.getItem('ct-speed'); if (SPEEDS[sp]) st.speed = sp; } catch (e) { /* ignore */ }
    const spSel = $('[data-a=speed]');
    function applySpeed() { spSel.value = st.speed; root.querySelector('.lab').style.setProperty('--t', SPEEDS[st.speed].t); }
    spSel.addEventListener('change', () => {
      st.speed = spSel.value; applySpeed();
      try { localStorage.setItem('ct-speed', st.speed); } catch (e) { /* ignore */ }
      if (st.playing) { stop(); play(); }
    });
    applySpeed();

    // Tap or hover anything in the town to see its value, type and what it held before.
    let tipEl = null, tipFor = null;
    function history(key) {
      const [fi, name] = [+key.split(':')[0], key.slice(key.indexOf(':') + 1)];
      const out = [];
      const fname = st.steps[st.i] && st.steps[st.i].frames[fi] && st.steps[st.i].frames[fi].name;
      for (let i = 0; i <= st.i; i++) {
        const f = st.steps[i].frames[fi];
        if (!f || f.name !== fname) continue;
        const p = f.vars.find(x => x[0] === name);
        if (!p) continue;
        if (!out.length || out[out.length - 1].r !== p[1].r) out.push({ r: p[1].r, line: st.steps[i].line });
      }
      return out;
    }
    function hideTip() { if (tipEl) tipEl.remove(); tipEl = null; if (tipFor) tipFor.classList.remove('tipon'); tipFor = null; }
    function showTip(el) {
      if (tipFor === el) return;
      hideTip();
      tipFor = el; el.classList.add('tipon');
      const v = el.closest('.var');
      let extra = '';
      if (v && v.dataset.k) {
        const h = history(v.dataset.k);
        if (h.length > 1) extra += `<div class="h">Before: ${h.slice(-5).map(x => esc(x.r)).join(' → ')}</div>`;
        if (h.length && h[h.length - 1].line) extra += `<div class="h">Last changed on line ${h[h.length - 1].line}</div>`;
      }
      tipEl = document.createElement('div');
      tipEl.className = 'tip';
      tipEl.innerHTML = `<code>${esc(el.dataset.tip)}</code><div class="h">type: ${esc(el.dataset.ty || '')}</div>${extra}`;
      stagecard.appendChild(tipEl);
      const a = el.getBoundingClientRect(), b = stagecard.getBoundingClientRect();
      let x = a.left - b.left, y = a.bottom - b.top + 8;
      x = Math.max(6, Math.min(x, b.width - tipEl.offsetWidth - 6));
      if (y + tipEl.offsetHeight > b.height - 6) y = a.top - b.top - tipEl.offsetHeight - 8;
      tipEl.style.left = x + 'px'; tipEl.style.top = Math.max(6, y) + 'px';
    }
    stagecard.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const el = e.target.closest('[data-tip]'); if (el) showTip(el); else hideTip(); });
    stagecard.addEventListener('pointerleave', hideTip);
    stagecard.addEventListener('click', e => { const el = e.target.closest('[data-tip]'); if (!el || st.pending) { if (!e.target.closest('.tip')) hideTip(); return; } if (tipFor === el) hideTip(); else showTip(el); });
    // Arrow keys step through the program; space plays and pauses.
    root.addEventListener('keydown', e => {
      if (e.target.closest('textarea, input, select, .CodeMirror')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); stop(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
      else if (e.key === ' ' && e.target === stagecard) { e.preventDefault(); play(); }
    });
    stagecard.tabIndex = 0;
    function lines() { return ta.value.split('\n'); }
    function drawGutter(cur, err) { setLine('err', err || 0); }
    function placeNext(line) { setLine('next', line || 0); }
    function placeHL(line, err) {
      setLine('ran', err ? 0 : line || 0);
      if (err) setLine('err', line);
      if (line && line <= cm.lineCount()) cm.scrollIntoView({ line: line - 1, ch: 0 }, 60);
    }

    // Live reactions while typing: boxes named on the current line glow, the box being
    // given a value wobbles, and a new name gets a wobbling empty box until the line is finished.
    function reactTyping() {
      const town = stage.querySelector('.town');
      if (!town) return;
      town.querySelectorAll('.wobble,.think').forEach(e => e.classList.remove('wobble', 'think'));
      town.querySelectorAll('.ghostvar').forEach(e => e.remove());
      const line = cm.getLine(cm.getCursor().line) || '';
      const code = line.replace(/#.*$/, '').replace(/(['"]).*?\1/g, '""');
      const m = /^\s*([A-Za-z_]\w*)\s*([-+*\/%]|\/\/|\*\*)?=(?!=)\s*(.*)$/.exec(code);
      const names = new Set(code.match(/[A-Za-z_]\w*/g) || []);
      town.querySelectorAll('.var[data-k]').forEach(v => {
        const n = v.dataset.k.slice(v.dataset.k.indexOf(':') + 1);
        if (names.has(n)) v.classList.add(m && m[1] === n ? 'wobble' : 'think');
      });
      if (m && !town.querySelector(`.var[data-k$=":${CSS.escape(m[1])}"]`) && !/^(if|while|for|def|class|return|print|elif|else)$/.test(m[1])) {
        const shelf = town.querySelector('.frame[data-f="0"] .vars');
        if (shelf) shelf.insertAdjacentHTML('beforeend', `<div class="var box ghostvar wobble"><div class="lbl">${esc(m[1])}</div><div class="slot ask"></div><div class="ty">${m[3].trim() ? 'typing...' : 'waiting for a value'}</div></div>`);
      }
      if (/\bprint\s*\(/.test(code)) { const c = town.querySelector('.console'); if (c) c.classList.add('think'); }
      focusTown();
    }
    cm.on('cursorActivity', () => { if (st.live) reactTyping(); });
    let liveTimer = null;
    ta.addEventListener('input', () => {
      st.dirty = true; stop(); clearPending(); clearLines(); saveCode();
      if (st.live) reactTyping();
      if (st.live) {
        clearTimeout(liveTimer);
        const real = opts.lang !== 'swift' && (st.forceReal || opts.real || /^\s*(import|from)\s/m.test(ta.value));
        status.textContent = '';
        liveTimer = setTimeout(liveRun, real ? 1500 : 450);
      } else status.textContent = 'Code changed. Press Run to see it.';
    });
    // Live: rerun after each pause in typing, and animate from what the town showed before
    async function liveRun() {
      const before = st.steps[st.i] && !st.blank ? st.steps[st.i] : null;
      const keepTossed = st.tossed;
      const code = ta.value;
      if (!code.trim()) { st.steps = [startStep()]; st.error = null; st.i = 0; st.dirty = false; range.max = 0; show(false); status.textContent = ''; return; }
      const ok = await compute(true);
      if (code !== ta.value) return;
      if (!ok) return;
      st.tossed = keepTossed;
      let unfinished = 0;
      if (st.error && (st.error.type === 'SyntaxError' || st.error.type === 'IndentationError')) {
        const ln = st.error.line;
        const typingLine = cm.getCursor().line + 1;
        const lastLine = ta.value.trimEnd().split('\n').length;
        // The line being typed isn't finished: show the town for everything else, and keep its box wobbling.
        let ok2 = false;
        if (ln === typingLine || ln >= lastLine) {
          const rest = lines().map((t, i) => (i === ln - 1 ? '' : t)).join('\n');
          ok2 = rest.trim() && await compute(true, rest);
          if (code !== ta.value) return;
          if (ok2 && st.error && (st.error.type === 'SyntaxError' || st.error.type === 'IndentationError')) ok2 = false;
        }
        if (!ok2) {
          st.dirty = true;
          status.textContent = ln >= lastLine || ln === typingLine ? `Line ${ln} isn't finished yet` : `Line ${ln} has a mistake. Press Run to see why`;
          if (ln !== typingLine) drawGutter(0, ln);
          reactTyping();
          return;
        }
        st.tossed = keepTossed;
        st.dirty = true;
        unfinished = ln;
      }
      st.i = st.steps.length - 1;
      const cur = st.steps[st.i];
      st.townOpts.animate = !!before; st.townOpts.tossed = st.tossed; st.townOpts.ask = null;
      st.townOpts.error = cur.ev && cur.ev.kind === 'error' ? st.error : null;
      st.townOpts.codeLine = cur.line ? lines()[cur.line - 1] || '' : '';
      hideTip(); placeNext(0);
      const t = Town.render(stage, cur, before, st.townOpts);
      if (t) { st.tossed += t; const b = stage.querySelector('.bin span'); if (b) b.textContent = String(st.tossed); }
      focusTown(); drawPicture();
      range.value = st.i;
      pos.textContent = st.steps.length > 1 ? `${st.i}/${st.steps.length - 1}` : '';
      const isErr = cur.ev && cur.ev.kind === 'error';
      drawGutter(cur.line, isErr ? cur.line : 0); placeHL(cur.line, isErr);
      if (unfinished) { status.textContent = `Line ${unfinished} isn't finished yet`; reactTyping(); }
      else if (/Waiting|finished|mistake/.test(status.textContent)) status.textContent = '';
      if (st.mission && !unfinished) checkMission();
    }
    function startStep() { return { line: 0, ev: { kind: 'start' }, frames: [{ name: 'Main', vars: [] }], out: '' }; }
    function note(html) {
      st.steps = [startStep()]; st.i = 0; range.max = 0; st.blank = true;
      Town.render(stage, st.steps[0], null, {});
      const b = stage.querySelector('.b-text'); if (b) b.innerHTML = html;
    }
    function saveCode() { if (!opts.id) return; try { localStorage.setItem('ct2-code-' + opts.id, ta.value); } catch (e) { /* storage may be off */ } }
    try { const saved = opts.id && !opts.fresh && localStorage.getItem('ct2-code-' + opts.id); if (saved) ta.value = saved; } catch (e) { /* ignore */ }

    function setMode(m) {
      st.mode = m;
      root.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === m));
      const tag = root.querySelector('.modeTag');
      if (tag) { tag.hidden = m === 'watch'; tag.textContent = m === 'guess' ? 'Guess first' : m === 'be' ? 'Be the computer' : ''; }
      clearPending();
      updateScore();
    }
    function updateScore() { score.textContent = st.mode !== 'watch' && st.asked ? `Right: ${st.right} of ${st.asked}` : ''; }

    async function compute(_live, override) {
      const code = override !== undefined ? override : ta.value;
      let res = null;
      if (opts.lang === 'swift') {
        res = MiniSwift.run(code, opts.maxSteps ? { maxSteps: opts.maxSteps } : undefined);
        if (res.unsupported) { note(`The town can't run <code>${esc(res.unsupported)}</code> in Swift yet. Variables, arrays, dictionaries, if, switch, loops, functions, optionals, structs, classes, enums and closures all work.`); return false; }
      }
      const wantReal = opts.lang !== 'swift' && (st.forceReal || opts.real || /^\s*(import|from)\s/m.test(code));
      let unsupported = null;
      if (!wantReal && !res) {
        res = MiniPy.run(code, opts.maxSteps ? { maxSteps: opts.maxSteps } : undefined);
        if (res.unsupported) { unsupported = res.unsupported; res = null; }
      }
      if (!res) {
        if (!window.RealPy) { note('The town can\'t draw this code yet.'); return false; }
        try {
          status.textContent = 'Starting real Python...';
          res = await RealPy.run(code, t => { status.textContent = t; }, { prelude: st.prelude || '', check: st.pendingCheck || '' });
        } catch (e) {
          status.textContent = '';
          note(unsupported && unsupported !== 'import'
            ? `The town can't draw <code>${esc(unsupported)}</code> yet. Everything else, like variables, lists, dictionaries, loops, if, functions, classes and try, works. Try writing it without <code>${esc(unsupported)}</code>.`
            : "This code uses <code>import</code>, which needs real Python. Real Python couldn't load right now, so try again in a moment. Everything without import works straight away.");
          return false;
        }
      }
      st.lastCheck = res.check || null;
      st.res = res;
      st.steps = res.steps.length ? res.steps : [{ line: 0, ev: { kind: 'start' }, frames: [{ name: 'Main', vars: [] }], out: '' }];
      st.error = res.error;
      st.engine = res.engine;
      st.i = 0; st.tossed = 0; st.townOpts = { robot: null, lang: opts.lang || 'py', dolls: (opts.lang === 'swift' ? /func\s+(\w+)[\s\S]*\1\s*\(/ : /def\s+(\w+)[\s\S]*\1\s*\(/).test(code) && /return/.test(code) };
      st.dirty = false; st.blank = false;
      range.max = st.steps.length - 1;
      status.textContent = '';
      return true;
    }

    async function runCode() {
      stop(); clearPending();
      if (!(await compute())) return;
      if (st.error && st.steps.length <= 2 && (st.error.type === 'SyntaxError' || st.error.type === 'IndentationError')) { st.i = st.steps.length - 1; show(false); return; }
      // A lesson with a picture jumps to the end, so the picture shows what the whole program worked out.
      // Drag the timeline or press Play from the start to watch it happen.
      if (opts.picture && st.view === 'pic' && st.mode === 'watch') { st.i = st.steps.length - 1; show(false); return; }
      show(false);
      if (st.mode === 'watch') play();
      else status.textContent = 'Press Step';
    }

    function show(animate) {
      hideTip();
      const s = st.steps[st.i];
      const prev = animate && st.i > 0 ? st.steps[st.i - 1] : null;
      st.townOpts.animate = !!prev;
      st.townOpts.tossed = st.tossed;
      st.townOpts.ask = null;
      const isErr = s.ev && s.ev.kind === 'error';
      st.townOpts.error = isErr ? st.error : null;
      st.townOpts.codeLine = s.line ? lines()[s.line - 1] || '' : '';
      const t = Town.render(stage, s, prev, st.townOpts);
      if (t) { st.tossed += t; const b = stage.querySelector('.bin span'); if (b) b.textContent = String(st.tossed); }
      focusTown(); drawPicture();
      range.value = st.i;
      pos.textContent = st.steps.length > 1 ? `${st.i}/${st.steps.length - 1}` : '';
      drawGutter(s.line, isErr ? s.line : 0);
      placeHL(s.line, isErr);
      const nx = st.steps[st.i + 1];
      placeNext(nx && nx.line && nx.line !== s.line && !isErr ? nx.line : 0);
      if (st.i === st.steps.length - 1) { stop(); if (st.mission) checkMission(); }
    }

    function stop() { if (st.playing) { clearInterval(st.playing); st.playing = null; } const b = $('[data-a=play]'); b.innerHTML = IC.play; b.title = 'Play'; }
    function play() {
      if (st.playing) { stop(); return; }
      if (st.dirty) { runCode(); return; }
      if (st.mode !== 'watch') { next(); return; }
      if (st.i >= st.steps.length - 1) st.i = 0;
      const b = $('[data-a=play]'); b.innerHTML = IC.pause; b.title = 'Pause';
      // With a lesson picture, the whole run plays in a few seconds instead of one step every few seconds.
      const ms = SPEEDS[st.speed].ms, per = opts.picture && st.view === 'pic' ? Math.max(30, Math.min(ms / 3, ms * 6 / st.steps.length)) : ms;
      st.playing = setInterval(() => { if (st.i >= st.steps.length - 1) { stop(); return; } st.i++; show(per >= 600); }, per);
    }

    async function next() {
      if (st.pending) return;
      if (st.dirty) { await compute(); show(false); if (st.mode === 'watch') return; }
      if (st.i >= st.steps.length - 1) return;
      if (st.mode !== 'watch') {
        const q = makeQuestion(st.steps[st.i], st.steps[st.i + 1], lines());
        if (q) { ask(q); return; }
      }
      st.i++; show(true);
    }
    function back() { stop(); clearPending(); if (st.i > 0) { st.i--; show(false); } }

    function clearPending() { st.pending = null; stagecard.querySelectorAll('.quiz').forEach(q => q.remove()); }

    function advanceAfter(ok) {
      st.asked++; if (ok) st.right++;
      updateScore();
      setTimeout(() => { clearPending(); st.i++; show(true); }, ok ? 650 : 1500);
    }

    function ask(q) {
      st.pending = q;
      const s = st.steps[st.i];
      if (q.kind === 'drag' && st.mode === 'be') return askDrag(q, s);
      const box = document.createElement('div');
      box.className = 'quiz';
      box.innerHTML = `<h4>Guess first</h4><div class="qline">line ${q.ln}: ${esc(q.code)}</div><div><b>${esc(q.prompt)}</b></div><div class="opts">${q.choices.map(c => `<button>${esc(c)}</button>`).join('')}</div><div class="fb"></div>`;
      stagecard.appendChild(box);
      box.querySelectorAll('.opts button').forEach((b, i) => b.onclick = () => {
        if (box.dataset.done) return;
        box.dataset.done = 1;
        const ok = q.choices[i] === q.answer;
        b.classList.add(ok ? 'right' : 'wrong');
        if (!ok) box.querySelectorAll('.opts button').forEach((bb, j) => { if (q.choices[j] === q.answer) bb.classList.add('right'); });
        box.querySelector('.fb').textContent = ok ? 'Yes! Watch it happen.' : `Not quite. It's ${q.answer}. Watch why.`;
        advanceAfter(ok);
      });
    }

    function askDrag(q, s) {
      // show the next step with the target box empty, and a tray of value chips
      const nextStep = st.steps[st.i + 1];
      st.townOpts.animate = false;
      st.townOpts.ask = q.fi + ':' + q.name;
      Town.render(stage, nextStep, null, Object.assign({}, st.townOpts, { error: null }));
      const box = document.createElement('div');
      box.className = 'quiz bottom';
      box.innerHTML = `<h4>Be the computer</h4><div class="qline">line ${q.ln}: ${esc(q.code)}</div><div><b>Drag the right value into box ${esc(q.name)}</b> (or tap a value, then tap the box).</div><div class="tray2">${q.choices.map((c, i) => `<span class="dchip" data-i="${i}" tabindex="0" role="button">${esc(c)}</span>`).join('')}</div><div class="fb"></div>`;
      stagecard.appendChild(box);
      const target = stage.querySelector('.slot.ask');
      let sel = null;
      const fb = box.querySelector('.fb');
      const tryDrop = (i) => {
        const ok = q.choices[i] === q.answer;
        if (ok) {
          fb.textContent = 'Exactly right. You ran that line like a computer.';
          st.asked++; st.right++; updateScore();
          setTimeout(() => { clearPending(); st.i++; show(true); }, 600);
        } else {
          st.asked++; updateScore();
          const c = box.querySelector(`.dchip[data-i="${i}"]`);
          c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake');
          fb.textContent = `Not ${q.choices[i]}. Read line ${q.ln} again and work it out step by step.`;
        }
      };
      box.querySelectorAll('.dchip').forEach(ch => {
        const i = +ch.dataset.i;
        ch.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tryDrop(i); } });
        ch.addEventListener('pointerdown', e => {
          e.preventDefault();
          const start = { x: e.clientX, y: e.clientY };
          let ghost = null;
          const move = ev => {
            if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 6) {
              ghost = ch.cloneNode(true); ghost.classList.add('ghost'); document.body.appendChild(ghost);
            }
            if (ghost) {
              ghost.style.left = (ev.clientX - 20) + 'px'; ghost.style.top = (ev.clientY - 20) + 'px';
              const over = target && document.elementFromPoint(ev.clientX, ev.clientY);
              target && target.classList.toggle('dropok', !!(over && target.contains(over)));
            }
          };
          const up = ev => {
            window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
            if (ghost) {
              ghost.remove();
              const over = document.elementFromPoint(ev.clientX, ev.clientY);
              target && target.classList.remove('dropok');
              if (target && over && target.contains(over)) tryDrop(i);
            } else {
              box.querySelectorAll('.dchip').forEach(c => c.classList.remove('sel'));
              ch.classList.add('sel'); sel = i;
              fb.textContent = 'Now tap the empty box.';
            }
          };
          window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
        });
      });
      if (target) target.addEventListener('click', () => { if (sel !== null) tryDrop(sel); });
    }

    // missions
    function showMission() {
      const mb = $('.missionbox');
      if (!st.mission) { mb.innerHTML = ''; return; }
      const m = st.mission;
      mb.innerHTML = `<div class="mission"><h3>${esc(m.title)}</h3><div>${esc(m.story)}</div><div class="row"><button class="btn go" data-a="check">Check</button><button class="link" data-a="restart">Start again</button><span class="res"></span></div></div>`;
      mb.querySelector('[data-a=check]').onclick = async () => { if (await compute()) { st.i = st.steps.length - 1; show(false); checkMission(); } };
      mb.querySelector('[data-a=restart]').onclick = () => { ta.value = m.starter; st.dirty = true; drawGutter(); saveCode(); mb.querySelector('.res').textContent = ''; };
    }
    function checkMission() {
      const m = st.mission;
      const res = root.querySelector('.mission .res');
      if (!m || !res) return;
      const last = st.steps[st.steps.length - 1];
      const g = {};
      if (last.frames[0]) last.frames[0].vars.forEach(([k, v]) => { g[k] = plain(v); });
      if (st.error && m.id !== 'fixme') { res.className = 'res no'; res.textContent = 'An error creature stopped the program first. Calm it down, then check again.'; return; }
      let r;
      try { r = m.check(g, last.out || ''); } catch (e) { r = [false, 'Not yet. Keep going.']; }
      res.className = 'res ' + (r[0] ? 'ok' : 'no');
      res.textContent = (r[0] ? 'Mission complete! ' : 'Not yet. ') + r[1];
      if (r[0]) { try { const done = JSON.parse(localStorage.getItem('ct-missions') || '{}'); done[m.id] = 1; localStorage.setItem('ct-missions', JSON.stringify(done)); } catch (e) { /* ignore */ } }
    }

    root.addEventListener('click', e => {
      const b = e.target.closest('[data-a],[data-m]');
      if (!b || !root.contains(b)) return;
      if (b.dataset.m) { setMode(b.dataset.m); if (!st.dirty) { st.i = 0; st.right = st.asked = 0; st.tossed = 0; updateScore(); show(false); } return; }
      switch (b.dataset.a) {
        case 'run': runCode(); break;
        case 'next': stop(); next(); break;
        case 'back': back(); break;
        case 'play': play(); break;
        case 'reset': stop(); clearPending(); if (!st.dirty) { st.i = 0; st.tossed = 0; show(false); } break;
      }
    });
    const exSel = $('[data-a=ex]');
    if (exSel) exSel.addEventListener('change', () => { const e = EXAMPLES[exSel.value]; if (e) { ta.value = e.code; st.mission = null; showMission(); st.dirty = true; saveCode(); runCode(); } exSel.value = ''; });
    $('[data-a=live]').addEventListener('change', e => { st.live = e.target.checked; if (st.live && st.dirty) liveRun(); });
    if ($('[data-a=real]')) $('[data-a=real]').addEventListener('change', e => { st.forceReal = e.target.checked; st.dirty = true; });
    range.addEventListener('input', () => { stop(); clearPending(); st.i = +range.value; show(false); });

    setMode(st.mode);
    drawGutter();
    showMission();
    // first draw
    st.live = opts.live;
    const liveBox = $('[data-a=live]'); if (liveBox) liveBox.checked = st.live;
    if (!ta.value.trim()) { st.steps = [startStep()]; st.dirty = false; show(false); const b = stage.querySelector('.b-text'); if (b) b.innerHTML = 'Type code on the left'; }
    else if (opts.lang !== 'swift' && /^\s*(import|from)\s/m.test(ta.value)) {
      st.steps = [startStep()];
      show(false);
      status.textContent = 'Press Run to load real Python';
    } else compute().then(ok => { if (ok) show(false); });
    const aaBtn = $('[data-a=aa]');
    aaBtn.addEventListener('click', () => { const p = $('.aaPanel'); p.hidden = !p.hidden; aaBtn.setAttribute('aria-expanded', String(!p.hidden)); aaBtn.classList.toggle('on', !p.hidden); });
    root.querySelectorAll('[data-theme-pick]').forEach(b => b.addEventListener('click', () => { look.theme = b.dataset.themePick; applyLook(); }));
    root.querySelectorAll('[data-size]').forEach(b => b.addEventListener('click', () => changeSize(+b.dataset.size)));
    root.querySelectorAll('input[data-word]').forEach(inp => {
      inp.addEventListener('input', () => setWordColor(inp.dataset.word, inp.value));
      inp.addEventListener('change', () => { setWordColor(inp.dataset.word, inp.value); inp.blur(); });
    });
    root.querySelectorAll('.aaPreview [data-kind]').forEach(sp => sp.addEventListener('click', () => { const inp = root.querySelector(`input[data-word="${sp.dataset.kind}"]`); if (inp) inp.click(); }));
    $('[data-a=wordreset]').addEventListener('click', resetWordColors);
    applyLook();
    const mb2 = $('[data-a=more]');
    mb2.addEventListener('click', () => { const p = $('.morePanel'); p.hidden = !p.hidden; mb2.setAttribute('aria-expanded', String(!p.hidden)); mb2.classList.toggle('on', !p.hidden); });
    const sb = $('[data-a=showex]');
    if (sb) sb.addEventListener('click', () => { const bx = $('.exbox'); bx.hidden = !bx.hidden; sb.textContent = bx.hidden ? 'Show example' : 'Hide example'; });
    const ub = $('[data-a=useex]');
    if (ub) ub.addEventListener('click', () => { ta.value = opts.example; st.dirty = true; drawGutter(); saveCode(); runCode(); });

    api = {
      view: () => st.view, setView,
      code: () => ta.value,
      // A course question: its given data runs before your code, and check() runs the automatic check.
      setPrelude(p) { st.prelude = p || ''; st.dirty = true; if (ta.value.trim()) liveRun(); else { st.steps = [startStep()]; st.i = 0; show(false); } },
      async check(checkCode) {
        stop(); clearPending();
        st.pendingCheck = checkCode;
        let ok;
        try { ok = await compute(); } finally { st.pendingCheck = ''; }
        if (!ok) return { failed: true };
        st.i = st.steps.length - 1; show(false);
        return { error: st.error, result: st.lastCheck };
      },
      load(code, mission) { ta.value = code; st.mission = mission || null; showMission(); st.dirty = true; drawGutter(); saveCode(); if (code.trim()) runCode(); else { st.steps = [startStep()]; st.i = 0; show(false); } },
      setMode,
    };
    return api;
  }

  window.Lab = { createLab, EXAMPLES, MISSIONS, makeQuestion };
})();
