/* Code Town: a small SwiftUI preview. It finds struct ContentView: View in your code, builds its body
   with Mini Swift, and draws it on a phone. Buttons run their action and the screen redraws, so @State
   works the way it does on a real iPhone. It knows the common views (Text, Image, Button, VStack, HStack,
   ZStack, Spacer, shapes, Toggle, TextField, List) and modifiers (font, bold, foregroundColor, background,
   padding, frame, cornerRadius, fill, opacity). */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COLORS = { red: '#ff3b30', orange: '#ff9500', yellow: '#ffcc00', green: '#34c759', mint: '#00c7be', teal: '#30b0c7', cyan: '#32ade6', blue: '#007aff', indigo: '#5856d6', purple: '#af52de', pink: '#ff2d55', brown: '#a2845e', white: '#ffffff', black: '#000000', gray: '#8e8e93', primary: '#1c1c1e', secondary: '#8e8e93', clear: 'transparent' };
  const FONTS = { largeTitle: 34, title: 28, title2: 22, title3: 20, headline: 17, body: 17, callout: 16, subheadline: 15, footnote: 13, caption: 12, caption2: 11 };
  const SYMBOLS = { 'star.fill': '★', star: '☆', 'heart.fill': '♥', heart: '♡', 'sun.max': '☀', 'sun.max.fill': '☀', moon: '☾', 'moon.fill': '☾', 'bolt.fill': '⚡', checkmark: '✓', 'checkmark.circle.fill': '✓', xmark: '✕', plus: '+', minus: '−', 'arrow.right': '→', 'arrow.left': '←', 'house.fill': '⌂', 'person.fill': '●', 'music.note': '♪', 'cloud.fill': '☁', 'flame.fill': '▲', globe: '◍', 'gamecontroller.fill': '◆' };
  function colorOf(v) { if (!v) return null; const n = v.name || ''; return COLORS[n] || null; }
  function dice(n, size, color) {
    const P = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] }[n] || [];
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="dice showing ${n}"><rect x="4" y="4" width="92" height="92" rx="18" fill="#fff" stroke="${color || '#1c1c1e'}" stroke-width="6"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${color || '#1c1c1e'}"/>`).join('')}</svg>`;
  }
  function modsOf(v) {
    const m = { pad: null, font: null, bold: false, color: null, bg: null, w: null, h: null, r: null, fill: null, op: null, title: null, italic: false, shadow: false, border: null };
    for (const [name, args] of v.mods || []) {
      const a0 = args[0] ? args[0].v : null;
      const lab = k => { const x = args.find(y => y.label === k); return x ? x.v : null; };
      const n = x => x == null ? null : (typeof x === 'number' ? x : x.v !== undefined && typeof x.v === 'number' ? x.v : null);
      switch (name) {
        case 'padding': m.pad = args.length ? (n(args[args.length - 1].v) ?? 16) : 16; break;
        case 'font': if (a0 && a0.name) { const s = /^size:(\d+)/.exec(a0.name); m.font = s ? +s[1] : FONTS[a0.name] || 17; if (/bold/.test(a0.name)) m.bold = true; } break;
        case 'bold': case 'fontWeight': m.bold = true; break;
        case 'italic': m.italic = true; break;
        case 'foregroundColor': case 'foregroundStyle': case 'tint': m.color = colorOf(a0); break;
        case 'background': m.bg = colorOf(a0); break;
        case 'fill': m.fill = colorOf(a0); break;
        case 'frame': m.w = n(lab('width')) ?? m.w; m.h = n(lab('height')) ?? m.h; if (lab('maxWidth')) m.w = 'max'; break;
        case 'cornerRadius': case 'clipShape': m.r = n(a0) ?? 12; break;
        case 'opacity': m.op = n(a0); break;
        case 'navigationTitle': m.title = a0; break;
        case 'shadow': m.shadow = true; break;
        case 'border': m.border = colorOf(a0) || '#1c1c1e'; break;
      }
    }
    return m;
  }
  function styleOf(m, extra) {
    const s = [];
    if (m.pad != null) s.push(`padding:${m.pad}px`);
    if (m.font) s.push(`font-size:${m.font}px`);
    if (m.bold) s.push('font-weight:700');
    if (m.italic) s.push('font-style:italic');
    if (m.color) s.push(`color:${m.color}`);
    if (m.bg) s.push(`background:${m.bg}`);
    if (m.w === 'max') s.push('align-self:stretch'); else if (m.w) s.push(`width:${m.w}px`);
    if (m.h) s.push(`height:${m.h}px`);
    if (m.r != null) s.push(`border-radius:${m.r}px`);
    if (m.op != null) s.push(`opacity:${m.op}`);
    if (m.shadow) s.push('box-shadow:0 3px 10px rgba(0,0,0,.18)');
    if (m.border) s.push(`outline:2px solid ${m.border}`);
    return (extra || []).concat(s).join(';');
  }

  let uid = 0;
  function html(v, ctx) {
    if (!v || !v.kind) return '';
    const m = modsOf(v);
    if (m.title) ctx.title = m.title;
    const kids = () => (v.children || []).map(c => html(c, ctx)).join('');
    const sp = v.opts && v.opts.spacing != null ? (typeof v.opts.spacing === 'number' ? v.opts.spacing : v.opts.spacing.v) : 8;
    switch (v.kind) {
      case 'Text': return `<span class="sui-text" style="${styleOf(m)}">${esc(v.text)}</span>`;
      case 'Image': {
        const size = m.w || m.h || m.font || 44;
        const d = /die\.face\.(\d)/.exec(v.name) || /^dice?-?(\d)$/i.exec(v.name);
        if (d) return `<span class="sui-img" style="${styleOf(Object.assign({}, m, { w: null, h: null, color: null, font: null }))}">${dice(+d[1], size, m.color)}</span>`;
        const sym = SYMBOLS[v.name];
        if (sym) return `<span class="sui-img sui-sym" style="${styleOf(Object.assign({}, m, { w: null, h: null }), [`font-size:${size}px`])}">${sym}</span>`;
        return `<span class="sui-img sui-ph" style="${styleOf(m, [`min-width:${size}px`, `min-height:${size}px`])}" title="An image named ${esc(v.name)}">${esc(v.name || 'image')}</span>`;
      }
      case 'Button': { const id = 'b' + (uid++); ctx.actions[id] = v; return `<button class="sui-btn" data-sui="${id}" style="${styleOf(m)}">${v.children && v.children.length ? kids() : esc(v.text)}</button>`; }
      case 'VStack': case 'List': case 'Form': case 'Section': case 'ScrollView': case 'NavigationStack': case 'NavigationView': case 'Group':
        return `<div class="sui-v${v.kind === 'List' || v.kind === 'Form' ? ' sui-list' : ''}" style="${styleOf(m, [`gap:${sp}px`])}">${kids()}</div>`;
      case 'HStack': return `<div class="sui-h" style="${styleOf(m, [`gap:${sp}px`])}">${kids()}</div>`;
      case 'ZStack': return `<div class="sui-z" style="${styleOf(m)}">${kids()}</div>`;
      case 'Spacer': return '<div class="sui-spacer"></div>';
      case 'Divider': return '<hr class="sui-div">';
      case 'Circle': case 'Rectangle': case 'Capsule': case 'RoundedRectangle': {
        const w = m.w && m.w !== 'max' ? m.w : 80, h = m.h || (v.kind === 'Capsule' ? 40 : w);
        const r = v.kind === 'Circle' ? '50%' : v.kind === 'Capsule' ? '999px' : v.kind === 'RoundedRectangle' ? (v.r || 10) + 'px' : '0';
        return `<div class="sui-shape" style="width:${w}px;height:${h}px;border-radius:${r};background:${m.fill || m.color || '#1c1c1e'};${m.op != null ? 'opacity:' + m.op : ''}"></div>`;
      }
      case 'Toggle': { const id = 't' + (uid++); ctx.toggles[id] = v; const on = v.bind && v.bind.b && v.bind.b.v === true; return `<label class="sui-toggle" style="${styleOf(m)}"><span>${esc(v.text)}</span><input type="checkbox" data-suit="${id}"${on ? ' checked' : ''}><i></i></label>`; }
      case 'TextField': { const id = 'f' + (uid++); ctx.fields[id] = v; const val = v.bind && v.bind.b ? v.bind.b.v : ''; return `<input class="sui-field" data-suif="${id}" placeholder="${esc(v.text)}" value="${esc(val)}" style="${styleOf(m)}">`; }
    }
    return `<div class="sui-v">${kids()}</div>`;
  }

  // find struct ContentView: View (or the first struct with a body) and keep one copy of it while the code stays the same
  function findView(I) {
    const all = [...I.types.values()].filter(t => t.kind === 'struct' && (t.decl.supers.includes('View') || t.computedDecl.has('body')));
    return all.find(t => t.name === 'ContentView') || all[0] || null;
  }

  function draw(el, g, ctx) {
    requestAnimationFrame(() => fit(el));
    const res = ctx.res;
    if (ctx.empty) { el.innerHTML = frame('<p class="sui-note">Write a SwiftUI view on the left, like<br><code>struct ContentView: View</code>,<br>and it appears here.</p>'); return; }
    if (!res || !res.interp) { el.innerHTML = frame('<p class="sui-note">Fix the error on the left to see the phone.</p>'); return; }
    if (res.error && !res.interp.types.size) { el.innerHTML = frame('<p class="sui-note">Fix the error on the left to see the phone.</p>'); return; }
    const I = res.interp;
    const T = findView(I);
    if (!T) { el.innerHTML = frame('<p class="sui-note">No view yet. Add<br><code>struct ContentView: View {<br>&nbsp;&nbsp;var body: some View {<br>&nbsp;&nbsp;&nbsp;&nbsp;Text("Hello")<br>&nbsp;&nbsp;}<br>}</code></p>'); return; }
    const key = ctx.code;
    if (!el._sui || el._sui.key !== key) {
      let obj;
      try { I.quiet++; obj = I.construct(T, [], T.decl.line, {}); } catch (e) { el.innerHTML = frame(`<p class="sui-note sui-err">${esc(e.pmsg || e.message)}</p>`); return; } finally { I.quiet--; }
      el._sui = { key, I, obj, log: [] };
    }
    paint(el);
  }
  function paint(el) {
    const st = el._sui, I = st.I;
    let body, err = null;
    I.quiet++; I.quietSteps = 0;
    try { body = I.computedGet(st.obj, 'body', st.obj.t.decl.line); } catch (e) { err = e; } finally { I.quiet--; }
    if (err) { el.innerHTML = frame(`<p class="sui-note sui-err">${esc(err.pmsg || err.message)}${err.line ? ' (line ' + err.line + ')' : ''}</p>`); return; }
    if (body === undefined) { el.innerHTML = frame('<p class="sui-note">Give ContentView a <code>var body: some View { ... }</code></p>'); return; }
    const c = { actions: {}, toggles: {}, fields: {}, title: null };
    uid = 0;
    const inner = html(body, c);
    const state = [...st.obj.props].filter(([, b]) => b.state).map(([k, b]) => `<code>${esc(k)} = ${esc(MiniSwift.dbg(b.v))}</code>`).join(' ');
    el.innerHTML = frame((c.title ? `<div class="sui-title">${esc(MiniSwift.desc(c.title))}</div>` : '') + `<div class="sui-root">${inner}</div>`) +
      `<div class="sui-under">${state ? `<div class="sui-state">@State: ${state}</div>` : ''}${st.log.length ? `<div class="sui-log">${st.log.slice(-3).map(esc).join('<br>')}</div>` : '<div class="sui-log">Tap a button on the phone.</div>'}</div>`;
    fit(el);
    el.querySelectorAll('[data-sui]').forEach(b => b.onclick = () => {
      const v = c.actions[b.dataset.sui];
      if (!v.action) { st.log.push('This button has no action yet.'); paint(el); return; }
      const before = new Map([...st.obj.props].map(([k, p]) => [k, MiniSwift.dbg(p.v)]));
      I.quiet++; I.quietSteps = 0;
      try { I.callFn(v.action, [], v.action.line); }
      catch (e) { st.log.push('Error: ' + (e.pmsg || e.message) + (e.line ? ' (line ' + e.line + ')' : '')); }
      finally { I.quiet--; }
      const changed = [...st.obj.props].filter(([k, p]) => MiniSwift.dbg(p.v) !== before.get(k)).map(([k, p]) => `${k} is now ${MiniSwift.dbg(p.v)}`);
      st.log.push(`Tapped "${v.text || 'button'}"` + (changed.length ? ': ' + changed.join(', ') : ''));
      paint(el);
    });
    el.querySelectorAll('[data-suit]').forEach(x => x.onchange = () => { const v = c.toggles[x.dataset.suit]; if (v.bind && v.bind.b) { v.bind.b.v = x.checked; st.log.push(`Switched "${v.text}" ${x.checked ? 'on' : 'off'}`); } paint(el); });
    el.querySelectorAll('[data-suif]').forEach(x => x.onchange = () => { const v = c.fields[x.dataset.suif]; if (v.bind && v.bind.b) { v.bind.b.v = x.value; st.log.push(`Typed "${x.value}"`); } paint(el); });
  }
  // size the phone to the space beside the editor, so the whole screen and its buttons stay in view
  function fit(el) {
    const card = el.closest && el.closest('.stagecard'), ph = el.querySelector && el.querySelector('.phone'), wrap = el.querySelector && el.querySelector('.phonewrap');
    if (!card || !ph || !wrap) return;
    const under = el.querySelector('.sui-under');
    const h = card.clientHeight - 70 - (under ? under.offsetHeight : 0), w = card.clientWidth - 30;
    const k = Math.max(0.4, Math.min(1, h / 692, w / 320));
    ph.style.transform = `scale(${k.toFixed(3)})`;
    wrap.style.width = (320 * k) + 'px'; wrap.style.height = (692 * k) + 'px';
  }
  function frame(inner) { return `<div class="phonewrap"><div class="phone" role="img" aria-label="iPhone preview"><div class="phone-notch"></div><div class="phone-screen">${inner}</div></div></div>`; }

  window.SwiftUIPreview = { draw };
})();
