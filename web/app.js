/* Code Town: menu, pages and routing. */
(function () {
  'use strict';
  const esc = s => Town.esc(s);
  const G = { start: 'Start here', py: 'Python town', sw: 'Swift town', np: 'NumPy course', path: 'Your AI path', ai: 'More AI ideas' };
  const COL = { start: '#ff5d5d', py: '#0f9488', sw: '#f05138', np: '#c7a05a', path: '#b48cf0', ai: '#2f6fe0' };
  const NPC = Courses.COURSES.numpy;

  const PY = {
    variables: ['Variables', 'Boxes on a shelf', 'A variable is a labelled box. It holds one value at a time. Give it a new value and the old one gets tossed in the bin.', ['Watch the 6 fly into the bin when a becomes 10.', 'The small word under each box is its type: int, float, str or bool.', 'name = name + \' Das\' makes a new string and puts it in the same box.']],
    lists: ['Lists', 'A train of carriages', 'A list is a train. Each carriage holds a value and has a number painted on it, starting at 0. append hooks a carriage on the end, pop uncouples the last one.', ['Carriage numbers start at 0, not 1.', 'train[0] = \'wood\' swaps the cargo in carriage 0.', 'insert squeezes a new carriage into the middle.']],
    dicts: ['Dictionaries', 'Lockers with name tags', 'A dictionary is a wall of lockers. Each locker has a name tag (the key) and something inside (the value). You open a locker by its tag, not by a number.', ['A new tag makes a new locker. An old tag swaps what is inside.', 'get(\'Dia\', 0) gives 0 instead of an error when the locker is missing.', 'A for loop over a dictionary walks through the tags.']],
    sets: ['Sets', 'A bag of marbles', 'A set is a bag of marbles. Each colour can only be in the bag once, and the bag has no order. Sets are great for removing repeats and finding what two groups share.', ['Adding red again changes nothing.', '& keeps marbles in both bags. | pours both bags together.']],
    loops: ['Loops', 'A robot walking the train', 'A for loop is a little robot that walks along the train, opening each carriage in turn. A while loop keeps going round as long as its check stays True.', ['The robot moves one carriage each turn, and the counter goes up.', 'In the while loop, i = i - 1 is what lets it stop.']],
    ifelse: ['if / else', 'A railway switch', 'An if is a railway switch. The check decides the track: True sends the program down the indented lines, False sends it on to the next elif or else.', ['Only one track runs for each mark.', 'Python checks from the top, so order matters: 91 gets A, not Pass.']],
    functions: ['Functions', 'A machine with chutes', 'A function is a machine. Values go in through the input chute (the parameters), the machine works in its own private space, and return sends the answer out of the output chute.', ['When the machine starts, a new workspace appears on top.', 'Its boxes disappear when it returns. Only the answer comes back.']],
    strings: ['Strings', 'Letter beads on a thread', 'A string is a row of letter beads. Each bead has a number. Slicing snips out a piece with scissors. Strings can\'t be changed in place, so every change makes a new string.', ['Use the scissors above, then run the code below.', 'word[::-1] walks backwards, so the word comes out reversed.']],
    recursion: ['Recursion', 'Russian dolls', 'A recursive function opens a smaller copy of itself, like Russian dolls. Each doll waits inside the last one until the tiniest doll answers, then the answers pass back out.', ['Watch the workspaces stack up: doll 1, doll 2, doll 3...', 'The if n <= 1 line is the tiniest doll. Without it the dolls would never end.']],
    whileloops: ['while loops', 'Laps around a track', 'A while loop is a runner going round a track. Before each lap it checks the sign: while the check is True it runs another lap, and as soon as it is False it leaves the track. Something inside the loop must change, or it never stops.', ['The banner counts the laps and shows the check before each one.', 'Take away n = n - 1 and the check never turns False, so a creature stops the endless loop.']],
    tuples: ['Tuples', 'A locked train', "A tuple is a train with locked carriages. You can read any carriage, unpack them into boxes and loop over them, but you can't change, add or remove a carriage. To change one, build a new tuple.", ['The padlock on the label means the carriages are locked.', 'x, y = point unpacks both carriages into two boxes at once.', 'Try point[0] = 5 to meet the creature that guards locked trains.']],
    tryexcept: ['try / except', 'A safety net', 'try runs some risky lines over a safety net. If an error happens, the net catches it and the except lines run instead of the program stopping. Then the rest of the program carries on.', ["Without try, int('ten') wakes the ValueError creature and the program stops.", 'With try, the net catches it, and the banner says what it caught.']],
    classes: ['Classes and objects', 'Cookie cutter and cookies', 'A class is a cookie cutter. Each object is a cookie stamped out with it. Every cookie has the same shape, but its own icing: its own values for each attribute.', ['__init__ runs once for each new cookie and puts on the icing.', 'Changing b.icing changes only cookie b.']],
  };

  const PY_ORDER = ['variables', 'lists', 'tuples', 'dicts', 'sets', 'loops', 'whileloops', 'ifelse', 'functions', 'tryexcept', 'strings', 'recursion', 'classes'];
  const GOALS = {
  "whileloops": "Count down from 5 with a while loop, then print 'Lift off'",
  "tuples": "Make point = (3, 4), unpack it into x and y, then make a new tuple moved",
  "tryexcept": "Turn '15', 'ten' and '12' into numbers with int(), catching the ValueError for 'ten'",
  "variables": "Make a box a holding 6, then change it to 10",
  "lists": "Make a train with two carriages, append two more, then pop one",
  "dicts": "Make lockers of students and marks, add one, change one",
  "sets": "Make a bag of colours, then add the same colour twice",
  "loops": "Print 'Parcel for' each house with a for loop",
  "ifelse": "Grade a list of marks with if, elif and else",
  "functions": "Write double(x) and call it twice",
  "strings": "Take word = 'python' apart: first letter, last letter, a slice, backwards",
  "recursion": "Write fact(n) that calls itself, then work out fact(4)",
  "classes": "Make a Cookie class, stamp two cookies, change one's icing"
};

  const AI_T = { loss: 'Mean squared error', slope: 'Derivatives', chain: 'Chain rule', gradient: 'Gradient descent', tinymodel: 'Fit a line to marks', backprop: 'Backpropagation', neuron: 'One neuron', activation: 'Activation functions', matmul: 'Matrix multiplication', network: 'A small network', softmax: 'Softmax', crossentropy: 'Cross-entropy', trainloop: 'A training loop' };
  const PAGES = [
    { id: 'home', g: 'start', t: 'Playground', s: 'Type any Python, the town reacts' },
    { id: 'missions', g: 'start', t: 'Missions', s: 'Small jobs you win by writing code' },
    { id: 'errors', g: 'start', t: 'Error creatures', s: 'Every error explained by a character' },
    ...PY_ORDER.map(id => ({ id, g: 'py', t: PY[id][0], s: PY[id][1] })),
    ...(window.SwiftPages ? SwiftPages.PAGES.map(d => ({ id: d.id, g: 'sw', t: d.t, s: d.s, sw: d })) : []),
    { id: 'npc', g: 'np', t: 'NumPy course', s: 'The official NumPy guide, part by part, with questions to code' },
    ...NPC.units.map((u, i) => ({ id: 'npc-' + u.id, g: 'np', t: `${i + 1}. ${u.title}`, s: `NumPy docs · part ${i + 1} of ${NPC.units.length}`, unit: u })),
    { id: 'numpy', g: 'np', t: 'Egg tray playground', s: 'An egg tray with two axes' },
    { id: 'path', g: 'path', t: 'The path', s: 'The AI pages in the order of your daily lessons' },
    ...CodeLessons.PATH.filter(x => x.id !== 'npc').map(x => ({ id: x.id, g: 'path', t: AI_T[x.id], s: x.stage })),
    { id: 'overfit', g: 'ai', t: 'Overfitting', s: 'The student who memorised last year\'s paper' },
    { id: 'tokens', g: 'ai', t: 'Tokens', s: 'A sentence chopped into numbered tiles' },
    { id: 'attention', g: 'ai', t: 'Attention', s: 'Spotlights between words' },
  ];
  const byId = Object.fromEntries(PAGES.map(p => [p.id, p]));

  const main = document.getElementById('main');
  const nav = document.getElementById('menu');
  const where = document.getElementById('where');
  const HINT = '';

  function buildNav(cur) {
    let h = '';
    for (const g of Object.keys(G)) {
      h += `<h3>${G[g]}</h3>`;
      PAGES.filter(p => p.g === g).forEach(p => { h += `<a href="#${p.id}" class="${p.id === cur ? 'on' : ''}"><span class="dot" style="background:${COL[g]}"></span><span>${esc(p.t)}</span></a>`; });
    }
    nav.innerHTML = h;
  }

  // A short title line. Any explanation sits in .about, opened with the small i button.
  function head(p, text) {
    return `<div class="head"><h2>${esc(p.t)}</h2><span class="sub">${esc(p.s)}</span><button class="info" data-info aria-expanded="false" aria-label="About this page" title="About this page">i</button></div><div class="about" hidden>${text ? `<p>${text}</p>` : ''}</div>`;
  }
  function bindInfo() {
    const b = main.querySelector('[data-info]'), box = main.querySelector('.about');
    if (!b || !box) return;
    if (!box.textContent.trim()) { b.hidden = true; return; }
    b.onclick = () => { box.hidden = !box.hidden; b.setAttribute('aria-expanded', String(!box.hidden)); b.classList.toggle('on', !box.hidden); };
  }
  function setPager(id) {
    const i = PAGES.findIndex(p => p.id === id);
    const prev = PAGES[i - 1], next = PAGES[i + 1];
    const pv = document.getElementById('prevPage'), nx = document.getElementById('nextPage');
    pv.hidden = !prev; nx.hidden = !next;
    if (prev) { pv.href = '#' + prev.id; pv.title = prev.t; }
    if (next) { nx.href = '#' + next.id; nx.title = next.t; }
  }

  const pages = {
    home(p) {
      main.innerHTML = head(p, '') + '<div id="lab"></div>';
      main.querySelector('.about').innerHTML = `<p>Type any Python on the left. Each time you pause, the town acts out your code: boxes for variables, trains for lists, lockers for dictionaries, machines for functions.</p>
        <ul class="tight"><li><b>Watch:</b> press Play to see it line by line, or drag the timeline.</li><li><b>Guess first:</b> the town asks what will happen before each line.</li><li><b>Be the computer:</b> drag the right value into each box.</li></ul><p>Find the modes, Live and examples under the <b>···</b> button. Lessons and missions are in the Menu.</p>`;
      Lab.createLab(main.querySelector('#lab'), { id: 'home', code: '' });
    },
    missions(p) {
      let done = {};
      try { done = JSON.parse(localStorage.getItem('ct-missions') || '{}'); } catch (e) { /* ignore */ }
      main.innerHTML = head(p, 'Pick a mission. Your code runs in the town, and Check tells you if you did it. Finished missions get a tick on this device.') +
        `<div class="chips">${Lab.MISSIONS.map(m => `<button class="pill" data-ms="${m.id}">${done[m.id] ? '✓ ' : ''}${esc(m.title)}</button>`).join('')}</div><div id="lab"></div><div id="am" style="margin-top:14px"></div>`;
      const lab = Lab.createLab(main.querySelector('#lab'), { code: '', examples: false, mode: 'watch', goal: 'Pick a mission above' });
      main.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => { const m = Lab.MISSIONS.find(x => x.id === b.dataset.ms); main.querySelectorAll('[data-ms]').forEach(x => x.classList.toggle('on', x === b)); lab.load(m.starter, m); });
      Lessons.argsortMission(main.querySelector('#am'));
    },
    npc(p) {
      main.innerHTML = head(p, esc(NPC.intro));
      Courses.overview(main, NPC, u => 'npc-' + u.id);
    },
    path(p) {
      const d = CodeLessons.doneSet();
      main.innerHTML = head(p, 'These pages follow your daily AI lessons, from NumPy to a small network built in plain Python. Each one opens empty: you write the code, and the picture on the right draws what your code works out. A tick appears once your code gets it right.') +
        `<ol class="pathlist">${CodeLessons.PATH.map(x => { const q = byId[x.id]; return `<li><a href="#${x.id}" class="${d[x.id] ? 'done' : ''}"><span class="pst">${esc(x.stage)}</span><b>${esc(q.t)}</b><span class="pn">${esc(x.note)}</span><span class="pk">${d[x.id] ? '✓' : ''}</span></a></li>`; }).join('')}</ol>`;
    },
    errors(p) {
      const EX = {
        NameError: "score = 90\nprint(scor)", TypeError: "age = 15\nprint('I am ' + age)", IndexError: "train = ['coal', 'milk', 'mail']\nprint(train[3])",
        KeyError: "marks = {'Asha': 91}\nprint(marks['Ben'])", ZeroDivisionError: "total = 100\npeople = 0\nshare = total / people", SyntaxError: "if 5 > 3\n    print('yes')",
        IndentationError: "for i in range(3):\nprint(i)", ValueError: "n = int('twelve')", AttributeError: "train = [1, 2]\ntrain.push(3)", RecursionError: "def doll(n):\n    return doll(n - 1)\n\ndoll(5)", TooLong: "i = 0\nwhile i < 5:\n    print(i)",
      };
      main.innerHTML = head(p, 'When Python stops with an error, a creature pops up, says in plain words what went wrong, and points at the line. Tap one to wake it.') +
        `<div class="critters">${Object.keys(EX).map(k => { const c = Town.CREATURES[k]; return `<button class="critter" data-wake="${k}" title="${esc(k === 'TooLong' ? 'A loop that never ends' : k)}">${Town.monster(c.look)}<b>${esc(c.name)}</b><small>${esc(k === 'TooLong' ? 'endless loop' : k)}</small></button>`; }).join('')}</div><div id="lab" style="margin-top:14px"></div>`;
      const lab = Lab.createLab(main.querySelector('#lab'), { code: '', examples: false });
      main.querySelectorAll('[data-wake]').forEach(b => b.onclick = () => { lab.load(EX[b.dataset.wake]); main.querySelector('#lab').scrollIntoView({ behavior: 'smooth' }); });
    },
  };

  function pyPage(p) {
    const d = PY[p.id];
    const ms = Lab.MISSIONS.filter(m => m.topic === p.id);
    main.innerHTML = head(p, d[2]) + (p.id === 'strings' ? '<div id="extra" style="margin-bottom:16px"></div>' : '') +
      `<div id="lab"></div>${ms.length ? `<div class="row" style="margin-top:10px">${ms.map(m => `<button class="link" data-ms="${m.id}">Mission: ${esc(m.title)}</button>`).join('')}<button class="link" data-ex hidden>Leave the mission</button></div>` : ''}`;
    main.querySelector('.about').insertAdjacentHTML('beforeend', `<ul class="tight">${d[3].map(t => `<li>${esc(t)}</li>`).join('')}</ul>`);
    if (p.id === 'strings') { Lessons.strings(main.querySelector('#extra')); tuck(main.querySelector('#extra')); }
    const lab = Lab.createLab(main.querySelector('#lab'), { id: p.id, code: '', goal: GOALS[p.id], example: Lab.EXAMPLES[p.id].code, mode: 'watch' });
    const ex = main.querySelector('[data-ex]');
    main.querySelectorAll('[data-ms]').forEach(b => b.onclick = () => { const m = Lab.MISSIONS.find(x => x.id === b.dataset.ms); lab.load(m.starter, m); ex.hidden = false; });
    if (ex) ex.onclick = () => { lab.load('', null); ex.hidden = true; };
  }

  // Swift pages: watch the idea, then write Swift yourself. The Swift runs in the page (swift.js).
  function swPage(p) {
    const d = p.sw, list = window.Stories && Stories.SWIFT && Stories.SWIFT[p.id];
    if (p.id === 'sw-errors') return swErrors(p);
    main.innerHTML = head(p, esc(d.about)) +
      (list ? '<div class="seg viewseg" role="group" aria-label="Lesson view"><button data-v="watch" class="on">Watch the idea</button><button data-v="code">Code it yourself</button></div>' : '') +
      `<div id="watch"${list ? '' : ' hidden'}></div><div id="lab"${list ? ' hidden' : ''}></div>`;
    if (d.tips) main.querySelector('.about').insertAdjacentHTML('beforeend', `<ul class="tight">${d.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`);
    Lab.createLab(main.querySelector('#lab'), { id: p.id, code: '', lang: 'swift', examples: false, goal: d.goal, example: d.example, mode: 'watch', picture: d.phone && window.SwiftUIPreview ? { draw: SwiftUIPreview.draw } : null, pictureName: 'Phone' });
    if (!list) return;
    const player = Stories.mountList(main.querySelector('#watch'), list);
    main.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
      main.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b));
      main.querySelector('#watch').hidden = b.dataset.v !== 'watch'; main.querySelector('#lab').hidden = b.dataset.v !== 'code';
      if (b.dataset.v !== 'watch') player.stop();
      window.dispatchEvent(new Event('resize'));
    });
  }
  function swErrors(p) {
    const EX = SwiftPages.ERR_EX;
    main.innerHTML = head(p, esc(p.sw.about)) +
      `<div class="critters">${Object.keys(EX).map(k => { const c = Town.SWC[k]; return `<button class="critter" data-wake="${k}">${Town.monster(c.look)}<b>${esc(c.name)}</b></button>`; }).join('')}</div><div id="lab"></div>`;
    const lab = Lab.createLab(main.querySelector('#lab'), { code: '', lang: 'swift', examples: false });
    main.querySelectorAll('[data-wake]').forEach(b => b.onclick = () => { lab.load(EX[b.dataset.wake]); main.querySelector('#lab').scrollIntoView({ behavior: 'smooth' }); });
  }

  // AI pages: write it yourself in plain Python, and the picture draws what your code works out.
  // The older slider version stays under Play.
  function aiPage(p) {
    const L = CodeLessons.LESSONS[p.id], vis = VIS[p.id], story = window.Stories && Stories.STORIES[p.id];
    // With a story: watch the idea first, then code it. Without one: code it, with the old picture under Play.
    const tabs = story ? [['watch', 'Watch the idea'], ['code', 'Code it yourself']] : vis ? [['code', 'Code it yourself'], ['play', 'Play']] : [];
    main.innerHTML = head(p, story ? 'Watch the idea first: step through the story, replay any step, and try the sliders at the end. Then switch to Code it yourself and write it in plain Python. The picture beside your code draws what your own code works out.' : 'Write it yourself in plain Python, no libraries. The picture on the right draws what your own code has worked out, at whatever step the timeline is on.') +
      (tabs.length ? `<div class="seg viewseg" role="group" aria-label="Lesson view">${tabs.map(([k, t], i) => `<button data-v="${k}" class="${i ? '' : 'on'}">${t}</button>`).join('')}</div>` : '') +
      `<div id="watch"${story ? '' : ' hidden'}></div><div id="lab"${story ? ' hidden' : ''}></div><div id="vis" hidden></div>`;
    Lab.createLab(main.querySelector('#lab'), { id: p.id, code: '', goal: L.goal, examples: false, picture: CodeLessons.picture(p.id), maxSteps: L.maxSteps || 6000 });
    let player = null;
    if (story) player = Stories.mount(main.querySelector('#watch'), p.id);
    if (vis && !story) { const box = main.querySelector('#vis'); Lessons[vis](box); tuck(box); }
    main.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
      main.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b));
      ['watch', 'lab', 'vis'].forEach(id => { main.querySelector('#' + id).hidden = { watch: 'watch', lab: 'code', vis: 'play' }[id] !== b.dataset.v; });
      if (b.dataset.v !== 'watch' && player) player.stop();
      window.dispatchEvent(new Event('resize'));
    });
  }

  const VIS = { numpy: 'numpy', matmul: 'matmul', activation: 'activation', gradient: 'gradient', tinymodel: 'tinyModel', overfit: 'overfit', tokens: 'tokens', attention: 'attention', neuron: 'neuron', loss: 'loss', slope: 'slope', chain: 'gears', backprop: 'backprop' };
  function visPage(p) {
    main.innerHTML = head(p, '') + '<div id="vis"></div>' + (p.id === 'numpy' ? '<div id="am" style="margin-top:16px"></div><h2 class="sec">Try it in real Python</h2><div id="lab"></div>' : '');
    Lessons[VIS[p.id]](main.querySelector('#vis'));
    tuck(main.querySelector('#vis'));
    if (p.id === 'numpy') {
      Lessons.argsortMission(main.querySelector('#am'));
      Lab.createLab(main.querySelector('#lab'), { id: 'numpy', code: '', goal: 'Make a 2 by 3 NumPy array and print its sums along axis 0 and axis 1', example: Lab.EXAMPLES.numpy.code, examples: false });
    }
  }

  // Move a lesson card's heading and explanation paragraphs into the page's info box,
  // so the controls and the picture get the space. Paragraphs with an id show live results and stay.
  function tuck(root) {
    const about = main.querySelector('.about');
    if (!root || !about) return;
    root.querySelectorAll('.split > .card').forEach(card => {
      card.querySelectorAll(':scope > h3').forEach(h => h.remove());
      card.querySelectorAll(':scope > p:not([id]), :scope > .card').forEach(el => about.appendChild(el));
    });
  }

  function tiles() {
    return Object.keys(G).map(g => `<h3 style="margin:16px 0 8px;font-size:20px">${G[g]}</h3><div class="grid">${PAGES.filter(p => p.g === g && p.id !== 'home').map(p => `<a class="tile" href="#${p.id}"><span class="g" style="color:${COL[g]}">${G[g]}</span><b>${esc(p.t)}</b><span>${esc(p.s)}</span></a>`).join('')}</div>`).join('');
  }

  function route() {
    const id = (location.hash || '#home').slice(1);
    const p = byId[id] || byId.home;
    buildNav(p.id);
    nav.classList.remove('open');
    where.textContent = p.id === 'home' ? '' : p.t;
    if (pages[p.id]) pages[p.id](p);
    else if (p.unit) {
      const list = window.Stories && Stories.NUMPY && Stories.NUMPY[p.unit.id];
      main.innerHTML = head(p, (list ? 'Watch the idea first: each function on this page has its own animated story with a voice. Then switch to Learn and practise to read every function, try the examples and answer the questions. ' : '') + 'Read the explanation, then answer the questions by writing code. The data is already set up for you. Press Check my code when you are ready. A hint appears after a wrong try.') +
        (list ? '<div class="seg viewseg" role="group" aria-label="Lesson view"><button data-v="watch" class="on">Watch the idea</button><button data-v="learn">Learn and practise</button></div><div id="watch"></div><div id="learn" hidden></div>' : '');
      const learnEl = list ? main.querySelector('#learn') : main;
      Courses.unitPage(learnEl, NPC, p.unit, (el, prelude, top) => Lab.createLab(el, { id: p.id, code: '', examples: false, real: true, prelude, top }));
      if (list) {
        const player = Stories.mountList(main.querySelector('#watch'), list);
        main.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
          main.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b));
          main.querySelector('#watch').hidden = b.dataset.v !== 'watch'; learnEl.hidden = b.dataset.v !== 'learn';
          if (b.dataset.v !== 'watch') player.stop();
          window.dispatchEvent(new Event('resize'));
        });
      }
    }
    else if (p.sw) swPage(p);
    else if (PY[p.id]) pyPage(p);
    else if (CodeLessons.LESSONS[p.id]) aiPage(p);
    else visPage(p);
    bindInfo();
    setPager(p.id);
    document.title = p.id === 'home' ? 'Code Town' : p.t + ' · Code Town';
    window.scrollTo(0, 0);
    try { localStorage.setItem('ct-last', p.id); } catch (e) { /* ignore */ }
  }

  document.getElementById('menuBtn').onclick = () => nav.classList.toggle('open');
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !nav.contains(e.target) && !e.target.closest('#menuBtn')) nav.classList.remove('open'); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') nav.classList.remove('open'); });
  window.addEventListener('hashchange', route);
  document.querySelector('.top h1').insertAdjacentHTML('afterbegin', Town.SVG.logo);
  route();
  // In the Mac app: if a newer version is waiting online, say how to get it (the app updates when it starts).
  async function checkNewer() {
    if (location.protocol !== 'app:') return;
    try {
      const mine = (await (await fetch('version.json', { cache: 'no-store' })).json()).version;
      const info = await (await fetch('https://raw.githubusercontent.com/Mangal-Das/code-town-updates/main/latest.json?t=' + Date.now(), { cache: 'no-store' })).json();
      if (!(info && info.version > mine) || document.querySelector('.newver')) return;
      document.body.insertAdjacentHTML('beforeend', `<div class="newver" role="status"><span>New lessons are ready. Quit Code Town with <b>⌘ Q</b> (closing the window is not enough), then open it again to get them.</span><button class="link" aria-label="Hide this message">Hide</button></div>`);
      document.querySelector('.newver button').onclick = e => e.target.closest('.newver').remove();
    } catch (e) { /* offline: nothing to say */ }
  }
  checkNewer();
  setInterval(checkNewer, 30 * 60 * 1000);
})();
