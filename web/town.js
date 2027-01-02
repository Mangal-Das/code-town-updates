/* The town: draws one recorded step of a program as boxes, trains, lockers,
   machines and cookies, and animates the change from the step before. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const SVG = {
    logo: '<svg viewBox="0 0 40 40"><rect x="4" y="16" width="14" height="18" rx="2" fill="#ff5d5d"/><path d="M4 16l7-8 7 8z" fill="#1b2340"/><rect x="21" y="10" width="15" height="24" rx="2" fill="#0f9488"/><rect x="24" y="14" width="4" height="4" fill="#fff"/><rect x="30" y="14" width="4" height="4" fill="#fff"/><rect x="24" y="21" width="4" height="4" fill="#fff"/><rect x="30" y="21" width="4" height="4" fill="#fff"/><rect x="9" y="25" width="4" height="9" fill="#fff"/></svg>',
    bin: '<svg viewBox="0 0 40 44"><rect x="6" y="10" width="28" height="32" rx="3" fill="#7d86a6"/><rect x="3" y="5" width="34" height="6" rx="2" fill="#5a6390"/><rect x="15" y="1" width="10" height="5" rx="2" fill="#5a6390"/><path d="M14 16v20M20 16v20M26 16v20" stroke="#fff" stroke-width="2.5" opacity=".6"/></svg>',
    engine: '<svg viewBox="0 0 48 44"><rect x="2" y="16" width="34" height="22" rx="4" fill="#1b2340"/><rect x="22" y="6" width="16" height="20" rx="3" fill="#1b2340"/><rect x="25" y="9" width="10" height="8" rx="2" fill="#ffcf3f"/><rect x="6" y="6" width="8" height="12" fill="#1b2340"/><path d="M36 30l10 8H36z" fill="#ff5d5d"/><circle cx="11" cy="39" r="5" fill="#ff5d5d" stroke="#fff" stroke-width="2"/><circle cx="28" cy="39" r="5" fill="#ff5d5d" stroke="#fff" stroke-width="2"/></svg>',
    robot: '<svg viewBox="0 0 34 34"><line x1="17" y1="2" x2="17" y2="7" stroke="#1b2340" stroke-width="2"/><circle cx="17" cy="2.5" r="2.5" fill="#ff5d5d"/><rect x="6" y="7" width="22" height="16" rx="5" fill="#0f9488"/><circle cx="12.5" cy="15" r="3" fill="#fff"/><circle cx="21.5" cy="15" r="3" fill="#fff"/><circle cx="12.5" cy="15" r="1.4" fill="#1b2340"/><circle cx="21.5" cy="15" r="1.4" fill="#1b2340"/><rect x="10" y="24" width="14" height="7" rx="2" fill="#0f9488"/><path d="M17 34l-4-4h8z" fill="#ff5d5d"/></svg>',
    machine: '<svg viewBox="0 0 46 46"><path d="M4 4h12l-3 10H7z" fill="#0f9488"/><rect x="3" y="14" width="40" height="22" rx="5" fill="#1b2340"/><circle cx="14" cy="25" r="6" fill="#ffcf3f"/><path d="M14 19v12M8 25h12" stroke="#1b2340" stroke-width="2"/><circle cx="31" cy="25" r="4" fill="#ff5d5d"/><path d="M30 36h12l-2 8h-8z" fill="#ff5d5d"/></svg>',
    cutter: '<svg viewBox="0 0 46 46"><path d="M23 4c6 0 8 5 8 8 5-2 11 2 9 8-1 4-5 5-7 5 2 3 2 9-4 11-4 1-6-2-6-2s-2 3-6 2c-6-2-6-8-4-11-2 0-6-1-7-5-2-6 4-10 9-8 0-3 2-8 8-8z" fill="none" stroke="#7d86a6" stroke-width="4"/></svg>',
    doll: '<svg viewBox="0 0 26 26"><ellipse cx="13" cy="17" rx="9" ry="8" fill="#ff5d5d"/><circle cx="13" cy="8" r="6" fill="#ff5d5d"/><circle cx="13" cy="8" r="4" fill="#ffe1c4"/><circle cx="11.5" cy="7.5" r=".9" fill="#1b2340"/><circle cx="14.5" cy="7.5" r=".9" fill="#1b2340"/><ellipse cx="13" cy="18" rx="5" ry="4" fill="#ffcf3f"/></svg>',
    shelf: '<svg viewBox="0 0 26 26"><rect x="2" y="6" width="9" height="8" fill="#f2b45a"/><rect x="14" y="4" width="10" height="10" fill="#f2b45a"/><rect x="1" y="14" width="24" height="3" fill="#b97a25"/><rect x="3" y="17" width="3" height="7" fill="#b97a25"/><rect x="20" y="17" width="3" height="7" fill="#b97a25"/></svg>',
    lock: '<svg viewBox="0 0 16 16" width="14" height="14"><rect x="2" y="7" width="12" height="8" rx="2" fill="currentColor"/><path d="M5 7V5a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    switchT: '<svg viewBox="0 0 44 44"><path d="M4 40 L22 22 L40 4" stroke="#11895a" stroke-width="5" fill="none"/><path d="M22 22 L40 40" stroke="#9aa3c0" stroke-width="4" fill="none" stroke-dasharray="4 3"/><circle cx="22" cy="22" r="5" fill="#ffcf3f" stroke="#1b2340" stroke-width="2"/><text x="31" y="11" font-size="9" font-weight="800" fill="#11895a">T</text></svg>',
    switchF: '<svg viewBox="0 0 44 44"><path d="M4 40 L22 22 L40 40" stroke="#d12f3a" stroke-width="5" fill="none"/><path d="M22 22 L40 4" stroke="#9aa3c0" stroke-width="4" fill="none" stroke-dasharray="4 3"/><circle cx="22" cy="22" r="5" fill="#ffcf3f" stroke="#1b2340" stroke-width="2"/><text x="31" y="40" font-size="9" font-weight="800" fill="#d12f3a">F</text></svg>',
    chute: '<svg viewBox="0 0 44 44"><rect x="4" y="8" width="36" height="20" rx="5" fill="#1b2340"/><path d="M26 28h12l-4 14h-8z" fill="#11895a"/><circle cx="32" cy="38" r="4" fill="#ffcf3f"/><circle cx="14" cy="18" r="5" fill="#ffcf3f"/></svg>',
    print: '<svg viewBox="0 0 44 44"><rect x="8" y="4" width="28" height="12" fill="#fff" stroke="#1b2340" stroke-width="2"/><rect x="2" y="14" width="40" height="18" rx="4" fill="#1b2340"/><rect x="8" y="26" width="28" height="16" fill="#fff" stroke="#1b2340" stroke-width="2"/><path d="M12 32h20M12 37h14" stroke="#ff5d5d" stroke-width="2"/></svg>',
    flag: '<svg viewBox="0 0 44 44"><path d="M10 4v38" stroke="#1b2340" stroke-width="3"/><path d="M12 6h24l-6 8 6 8H12z" fill="#11895a"/></svg>',
    net: '<svg viewBox="0 0 44 44"><path d="M4 14 Q22 44 40 14" fill="#ffcf3f" fill-opacity=".35" stroke="#b97a25" stroke-width="2.5"/><path d="M10 18 Q22 36 34 18 M8 14 L22 38 M36 14 L22 38 M15 14 L18 34 M29 14 L26 34" fill="none" stroke="#b97a25" stroke-width="1.5"/><line x1="2" y1="14" x2="42" y2="14" stroke="#1b2340" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="22" r="5" fill="#ff5d5d"/><circle cx="20.5" cy="21" r="1" fill="#fff"/><circle cx="23.5" cy="21" r="1" fill="#fff"/></svg>',
    lap: '<svg viewBox="0 0 44 44"><ellipse cx="22" cy="24" rx="17" ry="12" fill="none" stroke="#0f9488" stroke-width="5"/><ellipse cx="22" cy="24" rx="17" ry="12" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="3 4"/><path d="M33 10 l6 4 -7 3z" fill="#0f9488"/><circle cx="22" cy="12" r="4" fill="#ff5d5d" stroke="#1b2340" stroke-width="1.5"/></svg>',
  };

  // ---------- error creatures ----------
  function monster(o) {
    const c = o.color, eyes = o.eyes || 2;
    let body;
    if (o.shape === 'square') body = `<rect x="14" y="22" width="72" height="64" rx="14" fill="${c}"/>`;
    else if (o.shape === 'tall') body = `<rect x="24" y="10" width="52" height="80" rx="26" fill="${c}"/>`;
    else if (o.shape === 'ring') body = `<circle cx="50" cy="54" r="36" fill="${c}"/><circle cx="50" cy="62" r="12" fill="var(--bg)"/>`;
    else body = `<path d="M50 14c26 0 38 18 38 40s-8 34-38 34-38-12-38-34 12-40 38-40z" fill="${c}"/>`;
    let eyeSvg = '';
    const ey = o.shape === 'tall' ? 36 : 44;
    const xs = eyes === 1 ? [50] : eyes === 3 ? [34, 50, 66] : [38, 62];
    xs.forEach(x => { eyeSvg += `<circle cx="${x}" cy="${ey}" r="9" fill="#fff"/><circle cx="${x + (o.look || 0)}" cy="${ey + 1}" r="4" fill="#1b2340"/>`; });
    if (o.brow) eyeSvg += `<path d="M${xs[0] - 10} ${ey - 14}l16 6M${xs[xs.length - 1] + 10} ${ey - 14}l-16 6" stroke="#1b2340" stroke-width="4" stroke-linecap="round"/>`;
    const my = ey + 24;
    const mouths = {
      frown: `<path d="M38 ${my + 6}q12-12 24 0" stroke="#1b2340" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      wavy: `<path d="M34 ${my}q4-6 8 0t8 0 8 0 8 0" stroke="#1b2340" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      o: `<ellipse cx="50" cy="${my}" rx="7" ry="9" fill="#1b2340"/>`,
      smile: `<path d="M38 ${my - 4}q12 12 24 0" stroke="#1b2340" stroke-width="4" fill="none" stroke-linecap="round"/>`,
      zz: `<path d="M40 ${my}h20" stroke="#1b2340" stroke-width="4" stroke-linecap="round"/>`,
    };
    const extras = {
      q: '<text x="74" y="22" font-size="28" font-weight="900" fill="#1b2340">?</text>',
      key: '<g transform="translate(74 6)"><circle cx="6" cy="6" r="6" fill="none" stroke="#1b2340" stroke-width="3"/><path d="M10 10l12 12M18 18l-4 4M22 22l-4 4" stroke="#1b2340" stroke-width="3"/></g>',
      half: '<path d="M50 14v76" stroke="#1b2340" stroke-width="3" stroke-dasharray="5 4"/><text x="18" y="88" font-size="16" font-weight="900" fill="#1b2340">1</text><text x="72" y="88" font-size="16" font-weight="900" fill="#1b2340">"a"</text>',
      end: '<rect x="80" y="70" width="18" height="16" rx="2" fill="none" stroke="#1b2340" stroke-width="3" stroke-dasharray="4 3"/>',
      steps: '<path d="M2 96h20v-10h20v-10h20" stroke="#1b2340" stroke-width="4" fill="none"/>',
      zzz: '<text x="70" y="22" font-size="18" font-weight="900" fill="#1b2340">z z</text>',
      tool: '<path d="M78 8l14 14-6 6-14-14z" fill="#1b2340"/>',
      doll: '<ellipse cx="88" cy="86" rx="8" ry="9" fill="#ff5d5d"/><ellipse cx="88" cy="74" rx="5" ry="5" fill="#ff5d5d"/>',
      pen: '<path d="M76 6l16 16-24 24-10 2 2-10z" fill="#ffcf3f" stroke="#1b2340" stroke-width="2"/>',
    };
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${body}${eyeSvg}${mouths[o.mouth || 'frown']}${extras[o.extra] || ''}</svg>`;
  }

  const CREATURES = {
    NameError: { name: 'Lost Lou', look: { color: '#b48cf0', eyes: 1, mouth: 'o', extra: 'q', look: 3 },
      say: m => { const n = (/name '(.+?)'/.exec(m) || [])[1]; return `I looked on every shelf for a box called <code>${esc(n || '?')}</code> and couldn't find one.`; },
      fix: m => { const n = (/name '(.+?)'/.exec(m) || [])[1] || 'it'; return `Check the spelling (capital letters count), or give ${esc(n)} a value on an earlier line, like <code>${esc(n)} = 0</code>. Text needs quote marks: <code>'${esc(n)}'</code>.`; } },
    TypeError: { name: 'Grumpy Mix', look: { color: '#ff8a3d', mouth: 'frown', brow: true, extra: 'half' },
      say: m => /'tuple' object does not support item assignment/.test(m) ? "This train is locked. A tuple's carriages can't be changed, so build a new tuple instead." : /does not support item assignment/.test(m) ? "This value is locked. You can't change its pieces in place, so make a new one." : /concatenate|unsupported operand/.test(m) ? "I won't glue a number and a piece of text together. They're different kinds of thing." : /not callable/.test(m) ? "That's a value, not a machine. Only functions can be called with ( )." : /not subscriptable/.test(m) ? "You asked for a box number, but this thing has no numbered boxes." : /missing|takes|argument/.test(m) ? "The machine got the wrong number of things through its input chute." : /not iterable/.test(m) ? "The robot can only walk along lists, strings, ranges and dictionaries, not a single number." : "Two kinds of value met that don't work together.",
      fix: m => /concatenate|\+: 'int' and 'str'|\+: 'str' and 'int'/.test(m) ? "Turn the number into text with <code>str(5)</code>, or the text into a number with <code>int('5')</code>. An f-string also works: <code>f\"age: {age}\"</code>." : /missing|takes/.test(m) ? 'Count the inputs in the def line and give the machine exactly that many.' : /not iterable/.test(m) ? 'To repeat a number of times, use <code>range(n)</code>.' : 'Check what kind of value each name holds. The little label under each box tells you.' },
    IndexError: { name: 'End-of-train Ida', look: { color: '#ff5d5d', mouth: 'wavy', extra: 'end', look: 4 },
      say: m => /empty/.test(m) ? "The train is empty, so there's no carriage to uncouple." : "I'm standing at the end of the train, and there's no carriage here.",
      fix: () => 'Carriages are numbered from 0, so a train of 3 has 0, 1 and 2. The last one is <code>len(train) - 1</code>, or simply <code>train[-1]</code>.' },
    KeyError: { name: 'Locksmith Kip', look: { color: '#3f7fe8', mouth: 'o', extra: 'key' },
      say: m => `There's no locker with the tag ${esc(m)}.`,
      fix: () => 'Check the tag spelling, or use <code>d.get(key, 0)</code> to get 0 when the locker is missing, or check first with <code>if key in d:</code>.' },
    ZeroDivisionError: { name: 'Zero the Hole', look: { color: '#7d86a6', shape: 'ring', mouth: 'o', eyes: 2 },
      say: () => "You asked me to share something among zero people. Nobody can do that, not even a computer.",
      fix: () => 'Make sure the number after / or // or % is not 0, for example <code>if count != 0:</code> before dividing.' },
    SyntaxError: { name: 'Grammar Gus', look: { color: '#ffcf3f', shape: 'square', eyes: 3, mouth: 'wavy', extra: 'pen' },
      say: m => `I can't read this line as Python: ${esc(m)}.`,
      fix: () => "Look for a missing colon at the end of if, for, while or def lines, a missing bracket or quote mark, or '=' where you meant '=='." },
    IndentationError: { name: 'Stair Sid', look: { color: '#2fd1c2', shape: 'tall', mouth: 'frown', extra: 'steps' },
      say: m => `The steps at the start of the lines don't line up: ${esc(m)}.`,
      fix: () => 'Lines inside an if, for, while or def move in by 4 spaces. Lines at the same level must start at exactly the same place.' },
    ValueError: { name: 'Picky Val', look: { color: '#e86ab0', mouth: 'frown', brow: true },
      say: m => `Right kind of thing, wrong value: ${esc(m)}.`,
      fix: () => "For example <code>int('12')</code> works but <code>int('twelve')</code> doesn't. Check the value you passed in." },
    AttributeError: { name: 'Toolbox Ty', look: { color: '#8bc34a', shape: 'square', mouth: 'o', extra: 'tool' },
      say: m => { const a = (/attribute '(.+?)'/.exec(m) || [])[1]; const t = (/'(.+?)' object/.exec(m) || [])[1]; return `A ${esc(t || 'value')} doesn't have a tool called <code>${esc(a || '?')}</code>.`; },
      fix: m => /'push'/.test(m) ? 'Python lists use <code>append</code>, not push.' : /'length'/.test(m) ? 'Use <code>len(thing)</code> to count.' : 'Check the spelling, and check what kind of value it is. Lists have append and pop, strings have upper and split, dictionaries have get and keys.' },
    RecursionError: { name: 'Endless Doll', look: { color: '#ff5d5d', mouth: 'o', extra: 'doll' },
      say: () => 'Each doll opened another doll, and it never reached the tiniest one.',
      fix: () => 'A function that calls itself needs a stopping case, like <code>if n == 0: return 1</code>, and each call must move closer to it.' },
    TooLong: { name: 'Sleepy Loop', look: { color: '#5a6390', mouth: 'zz', extra: 'zzz' },
      say: m => esc(m),
      fix: () => "In a while loop, make sure something inside changes the check, like <code>i += 1</code>, so it can become False." },
    AssertionError: { name: 'Checker Chip', look: { color: '#11895a', shape: 'square', mouth: 'frown' },
      say: m => `A check you wrote with assert turned out False: ${esc(m)}.`, fix: () => 'Print the values just before the assert to see what they really hold.' },
    NotHere: { name: 'Quiet Kiosk', look: { color: '#9aa3c0', shape: 'square', mouth: 'smile' },
      say: m => esc(m), fix: () => 'Write the value straight into the code, for example <code>name = "Asha"</code>.' },
    default: { name: 'Mystery Moth', look: { color: '#9aa3c0', mouth: 'wavy', extra: 'q' },
      say: m => esc(m), fix: () => 'Read the line the arrow points to and check each value.' },
  };
  // Swift errors: keyed by the kind Mini Swift gives each error
  const L = k => CREATURES[k].look;
  const SWC = {
    let: { name: 'Padlock Pam', look: { color: '#3f7fe8', mouth: 'frown', brow: true, extra: 'key' }, say: m => `This box is sealed: ${esc(m)}.`, fix: m => /mutating/.test(m) && /self/.test(m) ? 'A struct method that changes a property needs the word <code>mutating</code> in front: <code>mutating func up() { n += 1 }</code>.' : /parameter/.test(m) ? 'Parameters are constants. Make a var copy inside the function first: <code>var total = total</code>.' : 'Make it with <code>var</code> if it needs to change. Keep <code>let</code> for values that stay the same, like a birthday.' },
    type: { name: 'Grumpy Mix', look: L('TypeError'), say: m => `These types don't fit: ${esc(m)}.`, fix: () => 'Swift checks every type. Turn a value into the type you need first: <code>String(5)</code>, <code>Int("5")</code> or <code>Double(n)</code>.' },
    mix: { name: 'Twin Trouble', look: L('TypeError'), say: m => `${esc(m)}. Swift won't mix an Int and a Double, or a number and text, by itself.`, fix: m => /String/.test(m) ? 'Put numbers into text with <code>"\\(n) dice"</code>, or turn them into text with <code>String(n)</code>.' : 'Turn one into the other first: <code>Double(count) * price</code>, or <code>Int(price)</code> to cut off the decimals.' },
    optional: { name: 'Gift-box Gia', look: { color: '#ffcf3f', shape: 'square', mouth: 'o', extra: 'q' }, say: m => `This value is wrapped in a gift box (an optional), so it might be empty. ${esc(m)}.`, fix: () => 'Open it safely first: <code>if let n = n { ... }</code>, or give a backup value with <code>?? 0</code>. Use <code>!</code> only when you are sure it is not empty.' },
    nil: { name: 'Empty-box Eddie', look: { color: '#ff5d5d', shape: 'square', mouth: 'o', extra: 'end' }, say: () => 'The app crashed: you forced the gift box open with <code>!</code>, but it was empty (nil).', fix: () => 'Use <code>if let</code> or <code>??</code> instead of <code>!</code>, so an empty box can never crash the app.' },
    iflet: { name: 'Gift-box Gia', look: { color: '#ffcf3f', shape: 'square', mouth: 'o', extra: 'q' }, say: m => esc(m) + '.', fix: () => 'This value is never empty, so there is nothing to unwrap. Use it directly, or write a plain <code>if</code> check.' },
    force: { name: 'Gift-box Gia', look: { color: '#ffcf3f', shape: 'square', mouth: 'o', extra: 'q' }, say: m => esc(m) + '.', fix: () => 'Leave out the <code>!</code>: this value is not in a gift box.' },
    nilassign: { name: 'Empty-box Eddie', look: { color: '#ff5d5d', shape: 'square', mouth: 'o', extra: 'end' }, say: m => esc(m) + '.', fix: () => 'Only an optional can be empty. Add a <code>?</code> to the type: <code>var name: String? = nil</code>.' },
    index: { name: 'End-of-train Ida', look: L('IndexError'), say: m => `The app crashed: ${esc(m)}.`, fix: () => 'Positions start at 0, so an array of 3 has 0, 1 and 2. The last one is <code>list.count - 1</code>, or use <code>list.last</code>.' },
    empty: { name: 'End-of-train Ida', look: L('IndexError'), say: m => `The app crashed: ${esc(m)}.`, fix: () => 'Check first with <code>if !list.isEmpty</code>, or use <code>popLast()</code>, which gives nil when the array is empty.' },
    name: { name: 'Lost Lou', look: L('NameError'), say: m => `${esc(m)}: I looked everywhere and couldn't find it.`, fix: () => 'Make it first with <code>let</code> or <code>var</code>, and check the spelling (capital letters count). Something made inside <code>{ }</code> only lives inside those braces.' },
    redeclare: { name: 'Lost Lou', look: L('NameError'), say: m => esc(m) + '.', fix: () => 'Each name is made once. To change it later, leave out <code>var</code>: <code>a = 2</code>.' },
    uninit: { name: 'Lost Lou', look: L('NameError'), say: m => esc(m) + '.', fix: () => 'Give it a value before you use it.' },
    label: { name: 'Label Lila', look: L('AttributeError'), say: m => `The labels in this call don't match the function: ${esc(m)}.`, fix: () => 'Swift calls use the parameter names as labels, like <code>greet(name: "Asha")</code>. Put <code>_</code> before a parameter to call it without a label.' },
    return: { name: 'Chute Chad', look: { color: '#8bc34a', shape: 'tall', mouth: 'frown' }, say: m => esc(m) + '.', fix: () => 'A function with <code>-> Int</code> must return an Int on every path. A function without an arrow gives nothing back.' },
    guard: { name: 'Chute Chad', look: { color: '#8bc34a', shape: 'tall', mouth: 'frown' }, say: m => esc(m) + '.', fix: () => 'End the else part of a guard with <code>return</code> (or break, or continue in a loop).' },
    switch: { name: 'Switchboard Sam', look: { color: '#2fd1c2', shape: 'square', mouth: 'wavy' }, say: m => `${esc(m)}.`, fix: () => 'Add <code>default:</code> at the end to handle every other value.' },
    syntax: { name: 'Grammar Gus', look: L('SyntaxError'), say: m => `I can't read this as Swift: ${esc(m)}.`, fix: () => 'Look for a missing <code>{</code> or <code>}</code>, a missing quote mark, or missing <code>( )</code> after a function name.' },
    zero: { name: 'Zero the Hole', look: L('ZeroDivisionError'), say: () => 'The app crashed: you asked me to share among zero people.', fix: () => 'Check first: <code>if count != 0 { ... }</code>.' },
    member: { name: 'Toolbox Ty', look: L('AttributeError'), say: m => `${esc(m)}.`, fix: () => 'Check the spelling. Arrays have <code>count</code>, <code>append</code> and <code>first</code>. Strings have <code>count</code> and <code>uppercased()</code>.' },
    string: { name: 'Bead Bea', look: { color: '#e86ab0', mouth: 'o', extra: 'half' }, say: m => esc(m) + '.', fix: () => 'Use <code>Array(word)[0]</code> for letter 0, or <code>word.first</code>.' },
    init: { name: 'Cutter Cora', look: { color: '#c7a05a', shape: 'square', mouth: 'frown' }, say: m => esc(m) + '.', fix: () => 'Give every property a starting value, or write <code>init(...)</code> that sets each one with <code>self.name = name</code>.' },
    range: { name: 'Backwards Bo', look: L('ValueError'), say: m => `The app crashed: ${esc(m)}.`, fix: () => 'A range goes up: <code>1...5</code>. To count down, use <code>stride(from: 5, through: 1, by: -1)</code>.' },
    key: { name: 'Locksmith Kip', look: L('KeyError'), say: m => esc(m) + '.', fix: () => 'Each key can be in a dictionary only once.' },
    loop: { name: 'Sleepy Loop', look: L('TooLong'), say: m => esc(m), fix: () => 'In a while loop, change something inside so the check can become false, like <code>n -= 1</code>.' },
    recursion: { name: 'Endless Doll', look: L('RecursionError'), say: () => 'The app crashed: each doll opened another doll and never reached the tiniest one.', fix: () => 'A function that calls itself needs a stopping case, like <code>if n <= 1 { return 1 }</code>.' },
    nohere: { name: 'Quiet Kiosk', look: L('NotHere'), say: m => esc(m), fix: () => 'Write the value straight into the code, like <code>let name = "Asha"</code>.' },
    call: { name: 'Mystery Moth', look: L('default'), say: m => esc(m) + '.', fix: () => 'Only functions and types can be called with ( ).' },
    default: { name: 'Mystery Moth', look: L('default'), say: m => esc(m), fix: () => 'Read the line the arrow points to and check each value.' },
  };
  function creatureFor(type) { return CREATURES[type] || (type === 'TabError' ? CREATURES.IndentationError : CREATURES.default); }

  function creatureHTML(err) {
    const c = err.kind ? (SWC[err.kind] || SWC.default) : creatureFor(err.type);
    return `<div class="creature" role="alert"><button class="x" aria-label="Close" data-close>×</button>${monster(c.look)}<div><h4>${esc(c.name)} says hi</h4><div class="etype">${esc(err.kind ? (err.kind === 'loop' ? 'Stopped: too many steps' : err.type === 'Crash' ? 'Crash while running' : 'Swift error') : err.type === 'TooLong' ? 'Stopped: too many steps' : err.type)}${err.line ? ' on line ' + err.line : ''}</div><p>${c.say(err.msg || '')}</p><p class="fix">${c.fix(err.msg || '')}</p></div></div>`;
  }

  // ---------- values ----------
  function valShort(v) { return v ? v.r : ''; }
  function primHTML(v, name) {
    if (v.t === 'str' && v.v.length <= 12 && v.v.length > 0 && !/\n/.test(v.v)) {
      return `<span class="beads" title="${esc(v.r)}">${[...v.v].map((ch, i) => `<i class="bead${ch === ' ' ? ' sp' : ''}" data-i="${i}"${name ? ` data-tip="${esc(name)}[${i}] = '${esc(ch)}'" data-ty="str"` : ''}>${ch === ' ' ? '·' : esc(ch)}<small>${i}</small></i>`).join('')}</span>`;
    }
    return `<span class="chip t-${v.t}">${esc(v.r)}</span>`;
  }
  const isPrim = v => ['int', 'float', 'str', 'bool', 'none', 'range', 'other', 'exc', 'module'].includes(v.t);

  const LBL = (name, v) => `<div class="lbl">${esc(name)}${v.c ? ' ' + SVG.lock : ''}</div>`;
  function varHTML(name, v, key, opts) {
    const k = esc(key);
    if (isPrim(v)) {
      const ask = opts.ask === key;
      return `<div class="var box${v.opt || (v.t === 'none' && v.ty) ? ' opt' : ''}" data-k="${k}">${LBL(name, v)}<div class="slot${ask ? ' ask' : ''}" data-slot="${k}"${ask ? '' : ` data-tip="${esc(name)} = ${esc(v.r)}" data-ty="${esc(v.ty || (v.t === 'none' ? 'None' : v.t))}"`}>${ask ? '' : primHTML(v, name)}</div><div class="ty">${esc(v.ty || (v.t === 'none' ? 'None' : v.t))}</div></div>`;
    }
    if (v.t === 'list' || v.t === 'tuple') {
      const cars = v.items.map((x, i) => `<div class="car" data-i="${i}" data-tip="${esc(name)}[${i}] = ${esc(x.r)}" data-ty="${x.t}"><em>${i}</em><span>${esc(x.r)}</span></div>`).join('');
      return `<div class="var train${v.t === 'tuple' ? ' locked' : ''}" data-k="${k}"><div class="lbl">${esc(name)} ${v.t === 'tuple' || v.c ? SVG.lock : ''}</div><div class="rail"><div class="engine">${SVG.engine}</div>${cars || '<span class="empty">&nbsp;empty</span>'}${v.more ? `<span class="empty">+${v.more} more</span>` : ''}</div><div class="ty">${v.ty ? esc(v.ty) : v.t} · ${v.items.length + (v.more || 0)} ${v.t === 'tuple' || v.c ? 'locked carriages' : 'carriages'}</div></div>`;
    }
    if (v.t === 'dict') {
      const lk = v.items.map(([kk, x], i) => `<div class="locker" data-i="${i}" data-key="${esc(kk.r)}" data-tip="${esc(name)}[${esc(kk.r)}] = ${esc(x.r)}" data-ty="${x.t}"><b class="tag">${esc(kk.r)}</b><span>${esc(x.r)}</span></div>`).join('');
      return `<div class="var" data-k="${k}">${LBL(name, v)}<div class="lgrid">${lk || '<span class="empty">no lockers yet</span>'}</div><div class="ty">${v.ty ? esc(v.ty) : 'dict'} · ${v.items.length} lockers</div></div>`;
    }
    if (v.t === 'set') {
      return `<div class="var" data-k="${k}">${LBL(name, v)}<div class="bag">${v.items.map(x => `<span class="marble" data-tip="${esc(x.r)} is in ${esc(name)}" data-ty="${x.t}">${esc(x.r)}</span>`).join('') || '<span class="empty">empty bag</span>'}</div><div class="ty">set · no repeats, no order</div></div>`;
    }
    if (v.t === 'func') return `<div class="var" data-k="${k}"><div class="machine" data-tip="def ${esc(v.name)}(${esc(v.params.join(', '))})" data-ty="function">${SVG.machine}<div>${LBL(name, v)}<code>${v.sig ? esc(v.sig) : 'def ' + esc(v.name) + '(' + esc(v.params.join(', ')) + ')'}</code></div></div></div>`;
    if (v.t === 'class') return `<div class="var" data-k="${k}"><div class="cutter" data-tip="class ${esc(v.name)}: ${esc(v.methods.join(', ') || 'no methods')}" data-ty="class">${SVG.cutter}<div>${LBL(name, v)}<code>${v.kind ? esc(v.kind) + ' · ' : ''}cookie cutter: ${esc(v.methods.join(', ') || 'no methods')}</code></div></div></div>`;
    if (v.t === 'obj') return `<div class="var" data-k="${k}">${LBL(name, v)}<div class="cookie"><b>${esc(v.cls)}</b>${v.attrs.map(([a, x]) => `<div data-tip="${esc(name)}.${esc(a)} = ${esc(x.r)}" data-ty="${x.t}">${esc(a)}${x.c ? ' ' + SVG.lock : ''}: ${esc(x.r)}</div>`).join('') || '<div>plain cookie</div>'}</div><div class="ty">${v.kind === 'struct' ? 'struct ' + esc(v.cls) + ' · its own copy' : v.kind === 'class' ? 'class ' + esc(v.cls) + ' · shared, #' + v.id : 'object made by ' + esc(v.cls)}</div></div>`;
    if (v.t === 'nd') return `<div class="var" data-k="${k}">${LBL(name, v)}${trayHTML(v)}<div class="ty">ndarray · shape ${esc(v.shape.join(' × '))}</div></div>`;
    return `<div class="var box" data-k="${k}">${LBL(name, v)}<div class="slot">${primHTML(v)}</div></div>`;
  }
  function trayHTML(v) {
    const rows = v.shape.length === 1 ? [v.items] : v.items;
    const cols = Array.isArray(rows[0]) ? rows[0].length : 1;
    return `<div class="tray" style="grid-template-columns:repeat(${cols},auto)">${rows.flatMap(r => (Array.isArray(r) ? r : [r]).map(x => `<div class="egg">${esc(x && x.r !== undefined ? x.r : (Array.isArray(x) ? '[..]' : x))}</div>`)).join('')}</div>`;
  }

  let LANG = 'py';
  const TF = b => LANG === 'swift' ? (b ? 'true' : 'false') : (b ? 'True' : 'False');
  function bannerHTML(step, prev) {
    const ev = step.ev || {};
    const cur = step.frames[step.frames.length - 1];
    const val = n => { for (let i = step.frames.length - 1; i >= 0; i--) { const p = step.frames[i].vars.find(x => x[0] === n); if (p) return p[1].r; } return '?'; };
    switch (ev.kind) {
      case 'start': return [SVG.flag, 'Ready'];
      case 'end': return [SVG.flag, 'Finished'];
      case 'iter': return [SVG.robot, `Turn <b>${ev.index + 1}/${ev.total}</b>: ${(ev.names || []).map(n => `<code>${esc(n)}</code> = <code>${esc(val(n))}</code>`).join(', ')}`];
      case 'loopdone': return [SVG.robot, `Loop done: ${ev.total} turns`];
      case 'branch':
        if (ev.loop) return [SVG.lap, ev.result ? `Lap <b>${ev.turn}</b>: <code>${esc(ev.text)}</code> is <b>${TF(true)}</b>, so go round` : `<code>${esc(ev.text)}</code> is <b>${TF(false)}</b>, so leave the track after ${ev.turn} lap${ev.turn === 1 ? '' : 's'}`];
        return [ev.result ? SVG.switchT : SVG.switchF, LANG === 'swift' && /^case\b/.test(ev.text) ? `<code>${esc(ev.text)}</code> ${ev.result ? '<b>matches</b>' : 'does not match'}` : `<code>${esc(ev.text)}</code> is <b>${TF(ev.result)}</b>`];
      case 'else': return [SVG.switchF, LANG === 'swift' ? 'Nothing matched, so <b>else</b> or <b>default</b> runs' : 'All False, so <b>else</b> runs'];
      case 'call': return [SVG.machine, `<b>${esc(ev.name)}</b> starts${cur && cur.args ? ' with <code>' + esc(cur.args) + '</code>' : ''}${cur && cur.doll > 1 ? ` · doll ${cur.doll}` : ''}`];
      case 'return': return [SVG.chute, `<b>${esc(ev.name)}</b> returns <code>${esc(ev.value)}</code>`];
      case 'print': { const t = step.out.slice(prev ? prev.out.length : 0).trimEnd(); return [SVG.print, `Printed <code>${esc(t.length > 60 ? t.slice(0, 57) + '...' : t)}</code>`]; }
      case 'def': return [SVG.machine, `Built <b>${esc((ev.names || [])[0])}</b>`];
      case 'caught': return [SVG.net, `The safety net caught a <b>${esc(ev.type)}</b>${CREATURES[ev.type] ? ` (${esc(CREATURES[ev.type].name)})` : ''}, so <b>except</b> runs`];
      case 'error': return [SVG.flag, 'Stopped'];
      case 'assign': {
        const ns = (ev.names || []).filter((n, i, a) => a.indexOf(n) === i);
        if (!ns.length) return [SVG.shelf, 'Line ' + step.line];
        return [SVG.shelf, ns.map(n => `<code>${esc(n)}</code> = <code>${esc(val(n))}</code>`).join(', ')];
      }
      default: return step.line ? [SVG.shelf, 'Line ' + step.line] : null;
    }
  }

  function frameHTML(f, fi, n, opts) {
    const isMain = fi === 0;
    const vars = f.vars.map(([name, v]) => varHTML(name, v, fi + ':' + name, opts)).join('');
    const dollCls = f.doll > 1 || (opts.dolls && !isMain) ? ' doll' : '';
    return `<section class="frame${isMain ? '' : ' fn'}${dollCls}" data-f="${fi}"><header>${isMain ? SVG.shelf + ' Main' : (f.doll ? SVG.doll : SVG.machine) + ' <code>' + esc(f.name) + '</code>' + (f.doll > 1 ? ' · doll ' + f.doll : '')}${f.ret ? `<span class="ret">returns ${esc(f.ret.r)}</span>` : ''}</header><div class="vars">${vars || ''}</div></section>`;
  }

  // ---------- render ----------
  function render(el, step, prev, opts) {
    opts = opts || {};
    LANG = opts.lang || 'py';
    const animate = opts.animate !== false && prev;
    const banner = opts.ask ? [SVG.robot, 'Drag the right value into the empty box'] : bannerHTML(step, prev);
    const frames = step.frames.map((f, i) => frameHTML(f, i, step.frames.length, opts)).reverse().join('');
    const newOut = prev && step.out.length > prev.out.length ? prev.out.length : -1;
    const outHTML = step.out ? (newOut >= 0 ? esc(step.out.slice(0, newOut)) + '<span class="new">' + esc(step.out.slice(newOut)) + '</span>' : esc(step.out)) : '';
    const lineTag = step.line && opts.codeLine ? `<small class="b-line">Line ${step.line} · ${esc(opts.codeLine.trim())}</small>` : '';
    el.innerHTML = `<div class="town">${banner ? `<div class="banner pop">${banner[0]}<div class="b-text">${lineTag}${banner[1]}</div></div>` : '<div class="banner"><div class="b-text">&nbsp;</div></div>'}<div class="bin" title="Old values land here">${SVG.bin}<span>${opts.tossed || 0}</span></div><div class="frames">${frames}</div><div class="console"><b>Output</b><pre>${outHTML}</pre></div></div>`;
    const town = el.firstChild;
    let tossed = 0;
    if (animate) tossed = animateDiff(town, step, prev);
    placeRobot(town, step, opts);
    if (step.ev && step.ev.kind === 'error' && opts.error) {
      town.insertAdjacentHTML('beforeend', creatureHTML(opts.error));
      const x = town.querySelector('[data-close]');
      x.onclick = () => x.parentNode.remove();
    }
    const pre = town.querySelector('.console pre');
    pre.scrollTop = pre.scrollHeight;
    return tossed;
  }

  function findVar(step, fi, name) { const f = step.frames[fi]; if (!f) return null; const p = f.vars.find(x => x[0] === name); return p ? p[1] : null; }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  function animateDiff(town, step, prev) {
    let tossed = 0;
    const bin = town.querySelector('.bin');
    step.frames.forEach((f, fi) => {
      const pf = prev.frames[fi];
      if (!pf || pf.name !== f.name) { const fe = town.querySelector(`[data-f="${fi}"]`); if (fe) fe.classList.add('appear'); return; }
      f.vars.forEach(([name, v]) => {
        const old = findVar(prev, fi, name);
        const el = town.querySelector(`[data-k="${CSS.escape(fi + ':' + name)}"]`);
        if (!el) return;
        if (!old) { el.classList.add('appear'); return; }
        if (same(old, v)) return;
        if (isPrim(v) && isPrim(old)) {
          const slot = el.querySelector('.slot');
          if (!slot) return;
          const ghost = document.createElement('div');
          ghost.className = 'toss';
          ghost.innerHTML = primHTML(old);
          slot.firstElementChild && slot.firstElementChild.classList.add('drop');
          slot.appendChild(ghost);
          const a = slot.getBoundingClientRect(), b = bin.getBoundingClientRect();
          ghost.style.setProperty('--dx', (b.left + b.width / 2 - a.left - a.width / 2) + 'px');
          ghost.style.setProperty('--dy', (b.top + 10 - a.top) + 'px');
          ghost.addEventListener('animationend', () => ghost.remove());
          tossed++;
          return;
        }
        if ((v.t === 'list' || v.t === 'tuple') && (old.t === 'list' || old.t === 'tuple')) {
          const a = old.items, b = v.items;
          const cars = el.querySelectorAll('.car');
          if (b.length > a.length && a.every((x, i) => same(x, b[i]))) { for (let i = a.length; i < b.length; i++) cars[i] && cars[i].classList.add('slidein'); return; }
          if (b.length < a.length && b.every((x, i) => same(x, a[i]))) {
            const rail = el.querySelector('.rail');
            for (let i = b.length; i < a.length; i++) {
              const g = document.createElement('div');
              g.className = 'car roll';
              g.innerHTML = `<span>${esc(a[i].r)}</span>`;
              const last = rail.lastElementChild;
              g.style.left = (last ? last.offsetLeft + last.offsetWidth + 4 + (i - b.length) * 54 : 60) + 'px';
              g.style.bottom = '10px';
              rail.appendChild(g);
              g.addEventListener('animationend', () => g.remove());
            }
            return;
          }
          if (b.length < a.length && b.every((x, i) => same(x, a[i + a.length - b.length]))) { el.classList.add('flash'); return; }
          b.forEach((x, i) => { if (!same(x, a[i])) cars[i] && cars[i].classList.add(a[i] ? 'flash' : 'slidein'); });
          if (v.id !== old.id) el.classList.add('flash');
          return;
        }
        if (v.t === 'dict' && old.t === 'dict') {
          const ok = new Map(old.items.map(([kk, x]) => [kk.r, x]));
          el.querySelectorAll('.locker').forEach((lk, i) => {
            const [kk, x] = v.items[i];
            if (!ok.has(kk.r)) lk.classList.add('open');
            else if (!same(ok.get(kk.r), x)) lk.classList.add('flash');
          });
          if (old.items.length > v.items.length) el.classList.add('flash');
          return;
        }
        el.classList.add('flash');
      });
    });
    if (tossed) bin.classList.add('gulp');
    return tossed;
  }

  function placeRobot(town, step, opts) {
    const ev = step.ev || {};
    if (ev.kind !== 'iter' || !ev.src) { opts.robot = null; return; }
    let host = null;
    for (let fi = step.frames.length - 1; fi >= 0 && !host; fi--) host = town.querySelector(`[data-k="${CSS.escape(fi + ':' + ev.src)}"]`);
    if (!host) return;
    const target = host.querySelector(`.car[data-i="${ev.index}"], .locker[data-i="${ev.index}"], .bead[data-i="${ev.index}"]`);
    if (!target) return;
    const wrap = target.offsetParent || host;
    const r = document.createElement('div');
    r.className = 'robot';
    r.innerHTML = SVG.robot;
    const x = target.offsetLeft + target.offsetWidth / 2 - 17;
    const y = target.offsetTop - 36;
    const prevPos = opts.robot && opts.robot.src === ev.src ? opts.robot.x : x;
    r.style.left = prevPos + 'px';
    r.style.top = Math.max(-8, y) + 'px';
    if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';
    wrap.appendChild(r);
    requestAnimationFrame(() => requestAnimationFrame(() => { r.style.left = x + 'px'; }));
    opts.robot = { src: ev.src, x };
  }

  window.Town = { render, SVG, monster, CREATURES, SWC, creatureFor, creatureHTML, esc, isPrim, primHTML, varHTML, trayHTML };
})();
