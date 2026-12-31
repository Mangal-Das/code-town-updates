/* Code Town: menu, pages and routing. */
(function () {
  'use strict';
  const esc = s => Town.esc(s);
  const G = { start: 'Start here', py: 'Python town', np: 'NumPy', ai: 'AI ideas', nn: 'Neural network maths' };
  const COL = { start: '#ff5d5d', py: '#0f9488', np: '#c7a05a', ai: '#2f6fe0', nn: '#b48cf0' };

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
    classes: ['Classes and objects', 'Cookie cutter and cookies', 'A class is a cookie cutter. Each object is a cookie stamped out with it. Every cookie has the same shape, but its own icing: its own values for each attribute.', ['__init__ runs once for each new cookie and puts on the icing.', 'Changing b.icing changes only cookie b.']],
  };

  const GOALS = {
  "variables": "Make a box a holding 6, then change it to 10",
  "lists": "Make a train with two carriages, append two more, then pop one",
  "dicts": "Make lockers of students and marks, add one, change one",
  "sets": "Make a bag of colours, then add the same colour twice",
  "loops": "Print 'Parcel for' each house with a for loop, then count down with while",
  "ifelse": "Grade a list of marks with if, elif and else",
  "functions": "Write double(x) and call it twice",
  "strings": "Take word = 'python' apart: first letter, last letter, a slice, backwards",
  "recursion": "Write fact(n) that calls itself, then work out fact(4)",
  "classes": "Make a Cookie class, stamp two cookies, change one's icing"
};

  const PAGES = [
    { id: 'home', g: 'start', t: 'Playground', s: 'Type any Python, the town reacts' },
    { id: 'missions', g: 'start', t: 'Missions', s: 'Small jobs you win by writing code' },
    { id: 'errors', g: 'start', t: 'Error creatures', s: 'Every error explained by a character' },
    ...Object.entries(PY).map(([id, p]) => ({ id, g: 'py', t: p[0], s: p[1] })),
    { id: 'numpy', g: 'np', t: 'NumPy arrays', s: 'An egg tray with two axes' },
    { id: 'matmul', g: 'ai', t: 'Matrix multiplication', s: 'A row meets a column' },
    { id: 'activation', g: 'ai', t: 'Activation functions', s: 'A gate for the signal' },
    { id: 'gradient', g: 'ai', t: 'Gradient descent', s: 'A ball rolling into a valley, a physics bridge' },
    { id: 'tinymodel', g: 'ai', t: 'Your own data', s: 'Train a line on students\' marks' },
    { id: 'overfit', g: 'ai', t: 'Overfitting', s: 'The student who memorised last year\'s paper' },
    { id: 'tokens', g: 'ai', t: 'Tokens', s: 'A sentence chopped into numbered tiles' },
    { id: 'attention', g: 'ai', t: 'Attention', s: 'Spotlights between words' },
    { id: 'neuron', g: 'nn', t: 'One neuron', s: 'A recipe with every number shown' },
    { id: 'loss', g: 'nn', t: 'Loss', s: 'A score you bring down with a slider' },
    { id: 'slope', g: 'nn', t: 'Derivatives', s: 'A slope arrow on the loss curve' },
    { id: 'chain', g: 'nn', t: 'Chain rule', s: 'Gears whose ratios multiply' },
    { id: 'backprop', g: 'nn', t: 'Backpropagation', s: 'Passing the blame backwards, then training' },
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
    else if (PY[p.id]) pyPage(p);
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
})();
