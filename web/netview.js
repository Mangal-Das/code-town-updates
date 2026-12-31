/* Code Town: draws the neural networks that your own code describes.
   It reads your variables (inputs, weights, biases, layer values, loss) at the step on the timeline,
   and draws those exact networks: layers and neurons from your lists, each weight as a line whose
   thickness and colour show its value, neuron values lighting up as your code works them out,
   the loss, and the weights changing as your training loop runs. Tap anything to see its number.
   Several networks are drawn one by one under their own names. When one network's output feeds
   another, they are drawn joined; when outputs are added together, a joining node shows the sum. */
(function () {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isNum = v => typeof v === 'number' && isFinite(v);
  const isNums = v => Array.isArray(v) && v.length > 0 && v.every(isNum);
  const isGrid = v => Array.isArray(v) && v.length > 0 && v.every(isNums) && v.every(r => r.length === v[0].length);
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const f = v => !isNum(v) ? String(v) : Number.isInteger(v) ? String(v) : String(+v.toFixed(Math.abs(v) >= 100 ? 1 : 3));
  const T = m => m[0].map((_, c) => m.map(r => r[c]));
  const same = (a, b) => isNums(a) && isNums(b) && a.length === b.length && a.every((v, i) => Math.abs(v - b[i]) <= 1e-9 * Math.max(1, Math.abs(v)));

  // the role a name plays, and which network it belongs to
  const ROLE = '(weights|weight|ws|w|W|biases|bias|bs|b|B|inputs|input|inp|xs|x|hidden|hid|h|outputs|output|out)';
  const PATS = [
    [new RegExp(`^${ROLE}(\\d*)$`), m => ['', m[1], m[2]]],
    [new RegExp(`^${ROLE}(\\d*)_([A-Za-z]\\w*)$`), m => [m[3], m[1], m[2]]],
    [new RegExp(`^${ROLE}(\\d+)([a-z])$`), m => [m[3], m[1], m[2]]],
    [new RegExp(`^([A-Za-z]\\w*?)_${ROLE}(\\d*)$`), m => [m[1], m[2], m[3]]],
  ];
  const kindOf = r => /^(w|W|ws|weights?)$/.test(r) ? 'w' : /^(b|B|bs|bias|biases)$/.test(r) ? 'b' : /^(x|xs|inp|inputs?)$/.test(r) ? 'x' : /^(h|hid|hidden)$/.test(r) ? 'h' : 'o';
  function parse(k) { for (const [re, fn] of PATS) { const m = k.match(re); if (m) { const [grp, role, n] = fn(m); return { grp, kind: kindOf(role), n: n === '' ? 0 : +n }; } } return null; }
  const OUTN = /^(y_hat|yhat|pred|prediction|y_pred|p|guess)$/i;
  const LOSS = /^(loss|mse|cost|error)$/i, LOSSES = /^(losses|errors|costs|history|loss_history)$/i;
  const LOOKS = /\b(weight|weights|bias|neuron|neurons|hidden|layer|layers|network|net|W1|w1|w2)\b/;

  // Build one network from its parts
  function build(name, parts, act) {
    const ws = parts.ws.slice().sort((a, b) => a[0] - b[0]);
    let prev = parts.x ? parts.x.length : null;
    const layers = [];
    for (const [n, v, nm] of ws) {
      let M = null;
      if (prev === null) prev = isGrid(v) ? v[0].length : isNums(v) ? v.length : 1;
      if (isGrid(v)) { if (v[0].length === prev) M = v; else if (v.length === prev) M = T(v); }
      else if (isNums(v)) { if (v.length === prev) M = [v]; else if (prev === 1) M = v.map(q => [q]); }
      else if (isNum(v) && prev === 1) M = [[v]];
      if (!M) { if (layers.length) break; continue; }
      const out = M.length, bb = parts.bs[n];
      let bias = bb ? (isNum(bb[0]) ? [bb[0]] : bb[0]) : null;
      if (bias && bias.length !== out) bias = null;
      const tr = isGrid(v) && M !== v;
      const names = M.map((r, j) => r.map((_, i) => isGrid(v) ? (tr ? `${nm}[${i}][${j}]` : `${nm}[${j}][${i}]`) : isNums(v) ? (M.length === 1 ? `${nm}[${i}]` : `${nm}[${j}]`) : nm));
      layers.push({ M, names, bias });
      prev = out;
    }
    if (!layers.length) return null;
    const sizes = [parts.x ? parts.x.length : layers[0].M[0].length, ...layers.map(L => L.M.length)];
    return { name, x: parts.x, xName: parts.xName, layers, sizes, act, hs: parts.hs, outs: parts.outs };
  }
  // Work out each layer's values from the input, and attach your own layer variables where they match.
  function forward(net, x) {
    const gate = z => net.act === 'relu' ? Math.max(0, z) : net.act === 'sigmoid' ? 1 / (1 + Math.exp(-z)) : z;
    const vals = [x || null];
    net.layers.forEach((L, li) => {
      const inp = vals[li];
      if (!inp) { vals.push(null); return; }
      const last = li === net.layers.length - 1;
      vals.push(L.M.map((r, j) => { const z = r.reduce((t, w, i) => t + w * inp[i], 0) + (L.bias ? L.bias[j] : 0); return last && net.act === 'relu' ? z : gate(z); }));
    });
    net.vals = vals;
    net.mine = net.sizes.map(() => null);
    (net.hs || []).forEach(([n, v, nm]) => { const li = Math.max(1, Math.min(n || 1, net.layers.length)); if (v.length <= net.sizes[li]) net.mine[li] = { name: nm, v }; });
    (net.outs || []).forEach(([v, nm]) => { const last = net.layers.length; if (v.length <= net.sizes[last]) net.mine[last] = { name: nm, v }; });
  }
  const outOf = net => { const L = net.sizes.length - 1, m = net.mine[L]; return m && m.v.length === net.sizes[L] ? m.v : net.vals[L]; };

  function detect(g, code) {
    g = g || {}; code = code || '';
    const keys = Object.keys(g);
    const act = /max\s*\(\s*0|relu/i.test(code) ? 'relu' : /sigmoid|2\.718|math\.exp|\bexp\s*\(/i.test(code) ? 'sigmoid' : null;
    const groups = {}, used = new Set();
    let dictNets = false;
    const grp = k => (groups[k] = groups[k] || { ws: [], bs: {}, hs: [], outs: [], x: null, xName: null });
    const take = (gname, k, v, label) => {
      const p = parse(k); if (!p) return false;
      const G = grp(gname === null ? p.grp : gname), nm = label || k;
      if (p.kind === 'w' && (isNum(v) || isNums(v) || isGrid(v))) G.ws.push([p.n, v, nm]);
      else if (p.kind === 'b' && (isNum(v) || isNums(v))) G.bs[p.n] = [v, nm];
      else if (p.kind === 'x' && !G.x) { if (isNums(v)) { G.x = v; G.xName = nm; } else if (isGrid(v)) { G.x = v[0]; G.xName = nm + '[0]'; } else if (isNum(v)) { G.x = [v]; G.xName = nm; } else return false; }
      else if (p.kind === 'h' && Array.isArray(v) && v.every(isNum)) G.hs.push([p.n, v, nm]);
      else if (p.kind === 'o' && (isNum(v) || (Array.isArray(v) && v.every(isNum)))) G.outs.push([isNum(v) ? [v] : v, nm]);
      else return false;
      return true;
    };
    // networks kept inside a dictionary or an object, like net = {'W1': ..., 'b1': ...}
    for (const k of keys) if (isObj(g[k]) && Object.keys(g[k]).some(q => { const p = parse(q); return p && p.kind === 'w'; })) {
      for (const [q, v] of Object.entries(g[k])) take(k, q, v, `${k}['${q}']`);
      used.add(k); dictNets = true;
    }
    for (const k of keys) if (!used.has(k)) { if (take(null, k, g[k])) used.add(k); }
    // numbered inputs and weights, like x1, x2 with w1, w2, make one neuron
    const xi = keys.filter(k => /^x\d+$/.test(k) && isNum(g[k])).sort((a, b) => +a.slice(1) - +b.slice(1));
    const wi = keys.filter(k => /^w\d+$/.test(k) && isNum(g[k])).sort((a, b) => +a.slice(1) - +b.slice(1));
    if (xi.length >= 2 && wi.length === xi.length && groups['']) {
      const G = groups[''];
      G.x = xi.map(k => g[k]); G.xName = xi.join(', ');
      G.ws = G.ws.filter(w => !wi.includes(w[2])); G.ws.push([1, wi.map(k => g[k]), wi.join(', ')]);
      if (isNum(g.b)) G.bs[1] = [g.b, 'b'];
      G.single = wi;
    }
    for (const k of keys) if (OUTN.test(k) && !used.has(k) && isNum(g[k]) && groups['']) groups[''].outs.push([[g[k]], k]);
    const looks = dictNets || LOOKS.test(code) || keys.some(k => { const p = parse(k); return p && p.kind === 'w' && k.length > 1; });
    // build every network that has weights
    const nets = [];
    for (const [name, G] of Object.entries(groups)) {
      if (!G.ws.length) continue;
      const n = build(name, G, act);
      if (!n) continue;
      n.ownX = !!G.x;
      if (G.single) n.layers[0].names = [G.single];
      nets.push(n);
    }
    if (!nets.length) {
      if (!looks) return null;
      const anyW = keys.some(k => { const p = parse(k); return p && p.kind === 'w'; }), anyX = keys.some(k => { const p = parse(k); return p && p.kind === 'x'; });
      return { missing: anyW ? (anyX ? 'I can see weights, but their sizes don\'t match the inputs yet. Each neuron needs one weight for each input.' : 'I can see weights. Now make the inputs, a list called x, so I know where the network starts.') : anyX ? 'I can see the inputs. Now give the network some weights, like W1 = [[0.4, -0.6], [0.7, 0.2]], one row for each neuron.' : 'This looks like a network. Make the inputs (a list x) and the weights (a list or grid W1) and I\'ll draw it.' };
    }
    if (!looks && !nets.some(n => n.ownX)) return null;
    // values: first the networks with their own input
    nets.forEach(n => { if (n.ownX) forward(n, n.x); });
    // a network without its own input is fed by another network's output of the right size, or by the shared x
    const links = [];
    nets.forEach(n => {
      if (n.ownX) { const src = nets.find(a => a !== n && a.vals && same(outOf(a), n.x)); if (src) links.push([src, n]); return; }
      const shared = groups[''] && groups[''].x && groups[''].x.length === n.sizes[0] && n.name ? groups[''] : null;
      let src = nets.find(a => a !== n && a.vals && a.sizes[a.sizes.length - 1] === n.sizes[0] && !links.some(l => l[0] === a));
      // when the shared input also fits, join only if a line of code uses this network's weights with the other's output
      if (src && shared) {
        const myW = n.layers[0].names.flat()[0].replace(/\[.*$/, ''), theirs = [src.name, ...src.mine.filter(Boolean).map(m => m.name), ...keys.filter(k => same(isNum(g[k]) ? [g[k]] : g[k], outOf(src)))].filter(Boolean);
        const used2 = code.split('\n').some(ln => ln.includes(myW) && theirs.some(t => new RegExp('\\b' + t.replace(/[^\w]/g, '') + '\\b').test(ln)));
        if (!used2) src = null;
      }
      if (src) { n.x = outOf(src); n.xName = `${src.name || 'first network'} output`; forward(n, n.x); links.push([src, n]); }
      else if (shared) { n.x = shared.x; n.xName = shared.xName; forward(n, n.x); }
      else forward(n, null);
    });
    // a ReLU on the last layer too: use it when your own variables show it
    if (act === 'relu') nets.forEach(n => { const L = n.sizes.length - 1, raw = n.vals[L]; if (!raw || n.mine[L]) return; const gated = raw.map(v => Math.max(0, v)); if (!same(gated, raw) && keys.some(k => same(isNum(g[k]) ? [g[k]] : g[k], gated))) n.vals[L] = gated; });
    // chains: join A then B into one drawing
    let chains = nets.map(n => [n]);
    links.forEach(([a, b]) => { const ca = chains.find(c => c[c.length - 1] === a), cb = chains.find(c => c[0] === b); if (ca && cb && ca !== cb) { ca.push(...cb); chains = chains.filter(c => c !== cb); } });
    // added together: a variable equal to the sum (or the average) of two or more chains' outputs
    const merges = [];
    if (chains.length > 1) {
      const outs = chains.map(c => outOf(c[c.length - 1]));
      for (const k of keys) {
        if (used.has(k)) continue;
        const v = isNum(g[k]) ? [g[k]] : isNums(g[k]) ? g[k] : null;
        if (!v) continue;
        const idx = outs.map((o, i) => (o && o.length === v.length ? i : -1)).filter(i => i >= 0);
        if (idx.length < 2) continue;
        // only a variable your code builds by adding or averaging, like total = y[0] + c[0]
        const rhs = (code.split('\n').map(ln => ln.match(new RegExp('^\\s*' + k + '\\s*=(.*)$'))).filter(Boolean).pop() || [])[1] || '';
        if (!/\+|\bsum\s*\(|mean|average/.test(rhs)) continue;
        const sum = v.map((_, j) => idx.reduce((t, i) => t + outs[i][j], 0));
        const how = same(sum, v) ? 'add' : same(sum.map(s => s / idx.length), v) ? 'average' : null;
        if (how) { merges.push({ name: k, v, from: idx, how }); break; }
      }
    }
    let loss = null, lossName = null, losses = null;
    for (const k of keys) { if (LOSS.test(k) && isNum(g[k])) { loss = g[k]; lossName = k; } if (LOSSES.test(k) && isNums(g[k])) losses = g[k]; }
    const strong = looks || nets.length > 1 || nets.some(n => n.layers.length > 1 || n.layers.some(l => l.M.length > 1 || l.M[0].length > 1));
    return { chains, merges, act, loss, lossName, losses, strong, nets };
  }

  // ---------- drawing ----------
  function wAt(scene, netName, li, j, i) {
    if (!scene || scene.missing) return undefined;
    const n = scene.nets.find(q => q.name === netName);
    return n && n.layers[li] && n.layers[li].M[j] ? n.layers[li].M[j][i] : undefined;
  }
  // One chain of networks as SVG, placed at (ox, oy). Returns the SVG, its size and where its outputs are.
  function chainSVG(chain, prev, ox, oy, wMax) {
    const cols = [];
    chain.forEach((n, ni) => n.sizes.forEach((_, li) => { if (ni > 0 && li === 0) return; cols.push({ net: n, li }); }));
    const L = cols.length, maxN = Math.max(...cols.map(c => c.net.sizes[c.li]));
    const Wd = Math.max(360, 130 * L), Hd = Math.max(180, 66 * maxN + 76);
    const colX = k => ox + 56 + k * ((Wd - 112) / Math.max(1, L - 1));
    const rowY = (k, j) => { const n = cols[k].net.sizes[cols[k].li]; return oy + 26 + (Hd - 76) / 2 + (j - (n - 1) / 2) * Math.min(66, (Hd - 96) / Math.max(1, n - 1)); };
    const named = chain.length > 1 || !!chain[0].name;
    let s = '', k0 = 0;
    chain.forEach((n, ni) => {
      const start = ni === 0 ? 0 : k0, end = start + n.layers.length;
      n.layers.forEach((Lr, li) => Lr.M.forEach((r, j) => r.forEach((w, i) => {
        const x1 = colX(start + li), y1 = rowY(start + li, i), x2 = colX(start + li + 1), y2 = rowY(start + li + 1, j);
        const pw = wAt(prev, n.name, li, j, i), moved = isNum(pw) && Math.abs(pw - w) > 1e-12;
        const tip = `${Lr.names[j][i]} = ${f(w)}${moved ? ` (was ${f(pw)})` : ''}`;
        s += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="nvw ${w < 0 ? 'neg' : 'pos'}${moved ? ' moved' : ''}" style="stroke-width:${(1.5 + Math.abs(w) / wMax * 9).toFixed(1)}" data-tip="${esc(tip)}"><title>${esc(tip)}</title></line>`;
        if (n.sizes[li] * n.sizes[li + 1] <= 6) { const t = 0.62; s += `<text x="${(x1 + (x2 - x1) * t).toFixed(1)}" y="${(y1 + (y2 - y1) * t - 7).toFixed(1)}" class="nvwt" text-anchor="middle">${esc(f(w))}</text>`; }
      })));
      if (named) {
        const a = colX(start), b = colX(end);
        s += `<text x="${((a + b) / 2).toFixed(1)}" y="${oy + 13}" class="nvname" text-anchor="middle">${esc(n.name || 'network')}</text><line x1="${a.toFixed(1)}" y1="${oy + 20}" x2="${b.toFixed(1)}" y2="${oy + 20}" class="nvbr"/>`;
      }
      if (ni > 0) s += `<line x1="${colX(start).toFixed(1)}" y1="${oy + 38}" x2="${colX(start).toFixed(1)}" y2="${oy + Hd - 34}" class="nvjoin"/><text x="${colX(start).toFixed(1)}" y="${oy + 33}" class="nvb" text-anchor="middle">feeds into ${esc(n.name || 'next')}</text>`;
      k0 = end;
    });
    const outPts = [];
    cols.forEach((c, k) => {
      const n = c.net, li = c.li, cnt = n.sizes[li], last = k === L - 1;
      const userVars = n.mine.some(Boolean);
      for (let j = 0; j < cnt; j++) {
        const cx = colX(k), cy = rowY(k, j), my = n.mine[li], mineV = my && my.v[j];
        const v = isNum(mineV) ? mineV : n.vals[li] ? n.vals[li][j] : undefined;
        const lit = li === 0 ? isNum(v) : isNum(mineV) || (!userVars && isNum(v) && li === n.sizes.length - 1);
        const name = li === 0 ? (n.xName && n.xName.includes(', ') ? n.xName.split(', ')[j] : `${n.xName || 'x'}[${j}]`) : my ? `${my.name}${my.v.length > 1 || cnt > 1 ? `[${j}]` : ''}` : `${n.name ? n.name + ' ' : ''}layer ${li} neuron ${j}`;
        const b = li > 0 && n.layers[li - 1].bias ? n.layers[li - 1].bias[j] : undefined;
        const tip = `${name} = ${isNum(v) ? f(v) : 'not worked out yet'}${isNum(b) ? `, bias ${f(b)}` : ''}`;
        const cls = k === 0 ? 'in' : last ? 'out' : 'hid', off = isNum(v) && v <= 0 && n.act === 'relu' && li > 0 && li < n.sizes.length - 1;
        s += `<g class="nvn ${cls}${lit ? ' lit' : ''}${off ? ' off' : ''}" data-tip="${esc(tip)}"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="23"/><text x="${cx.toFixed(1)}" y="${(cy + 5).toFixed(1)}" text-anchor="middle">${isNum(v) ? esc(f(v)) : '·'}</text><title>${esc(tip)}</title></g>`;
        if (isNum(b)) s += `<text x="${cx.toFixed(1)}" y="${(cy + 37).toFixed(1)}" class="nvb" text-anchor="middle">bias ${esc(f(b))}</text>`;
        if (last) outPts.push([cx + 23, cy]);
      }
      s += `<text x="${colX(k).toFixed(1)}" y="${oy + Hd - 4}" class="nvl" text-anchor="middle">${k === 0 ? 'inputs' : last ? 'output' : 'hidden'}</text>`;
    });
    return { s, w: Wd, h: Hd, outPts };
  }

  function draw(el, scene, prev) {
    if (!scene) { el.innerHTML = '<p class="pnote">Write a small network in plain Python (inputs x, weights W1, biases b1) and it will appear here.</p>'; return; }
    if (scene.missing) { el.innerHTML = `<p class="nvmiss">${esc(scene.missing)}</p>`; return; }
    const wMax = Math.max(1e-9, ...scene.nets.flatMap(n => n.layers.flatMap(l => l.M.flat().map(Math.abs))));
    const merge = scene.merges[0];
    let body = '', W = 0, y = 0;
    const blocks = scene.chains.map(c => { const r = chainSVG(c, prev, 0, y, wMax); y += r.h + 16; W = Math.max(W, r.w); return r; });
    blocks.forEach(b => { body += b.s; });
    const H = y;
    if (merge) {
      const mx = W + 80, my = H / 2 - 8;
      merge.from.forEach(i => blocks[i].outPts.forEach(([x, yy]) => { body += `<path d="M${x.toFixed(1)} ${yy.toFixed(1)} C${(x + 60).toFixed(1)} ${yy.toFixed(1)} ${(mx - 70).toFixed(1)} ${my.toFixed(1)} ${(mx - 27).toFixed(1)} ${my.toFixed(1)}" class="nvmerge"/>`; }));
      const tip = `${merge.name} = ${merge.v.map(f).join(', ')} (${merge.how === 'add' ? 'the outputs added together' : 'the average of the outputs'})`;
      body += `<g class="nvn out lit" data-tip="${esc(tip)}"><circle cx="${mx}" cy="${my}" r="26"/><text x="${mx}" y="${my + 5}" text-anchor="middle">${esc(merge.v.length === 1 ? f(merge.v[0]) : merge.v.length + ' values')}</text><title>${esc(tip)}</title></g>`;
      body += `<text x="${mx}" y="${my - 36}" class="nvname" text-anchor="middle">${esc(merge.name)}</text><text x="${mx}" y="${my + 46}" class="nvb" text-anchor="middle">${merge.how === 'add' ? 'added together' : 'averaged'}</text>`;
      W = mx + 40;
    }
    const one = scene.chains.length === 1 && scene.chains[0].length === 1;
    const title = one ? `${scene.chains[0][0].name ? scene.chains[0][0].name + ': ' : 'Your network: '}${scene.chains[0][0].sizes.join(' → ')}` : `Your networks: ${scene.chains.map(c => c.map(n => n.name || 'network').join(' → ')).join(' and ')}${merge ? ` → ${merge.name}` : ''}`;
    const gate = scene.act ? `<span class="nvtag">gate: ${scene.act === 'relu' ? 'ReLU' : 'sigmoid'}</span>` : '';
    const lossBit = isNum(scene.loss) ? `<span class="nvtag bad">${esc(scene.lossName)} = ${esc(f(scene.loss))}</span>` : '';
    const moved = prev && !prev.missing && scene.nets.some(n => n.layers.some((Lr, li) => Lr.M.some((r, j) => r.some((w, i) => { const p = wAt(prev, n.name, li, j, i); return isNum(p) && Math.abs(p - w) > 1e-12; }))));
    let curve = '';
    if (scene.losses && scene.losses.length > 1) {
      const ls = scene.losses, mx = Math.max(...ls), mn = Math.min(0, ...ls), w = 240, h = 60;
      const pts = ls.map((v, i) => `${(i / (ls.length - 1) * w).toFixed(1)},${(h - (v - mn) / ((mx - mn) || 1) * h).toFixed(1)}`).join(' ');
      curve = `<div class="nvcurve"><b>Loss while training</b><svg viewBox="-4 -4 ${w + 8} ${h + 8}"><polyline points="${pts}" class="nvlc"/></svg><span>${ls.length} rounds, last ${esc(f(ls[ls.length - 1]))}</span></div>`;
    }
    el.innerHTML = `<div class="nvhead"><b>${esc(title)}</b>${gate}${lossBit}${moved ? '<span class="nvtag good">weights just changed</span>' : ''}</div>
      <svg class="nvsvg" viewBox="-4 -4 ${W + 8} ${H + 8}" role="img" aria-label="${esc(title)}">${body}</svg>
      <div class="nvtip" aria-live="polite">Tap a neuron or a line to see its number. Green lines push up, red lines push down, thicker means stronger.</div>${curve}`;
    const tipEl = el.querySelector('.nvtip');
    el.querySelectorAll('[data-tip]').forEach(n => n.addEventListener('click', () => { el.querySelectorAll('.nvsel').forEach(q => q.classList.remove('nvsel')); n.classList.add('nvsel'); tipEl.textContent = n.getAttribute('data-tip'); }));
  }

  window.NetView = { detect, draw, parse };
})();
