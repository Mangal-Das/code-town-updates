/* Mini Swift: a small Swift interpreter written in JavaScript, for Code Town.
   It runs a teaching subset of Swift and records every step in the same shape as Mini Python,
   so the town can act out what each line did. It is not the real Swift compiler: it checks the
   common beginner mistakes (changing a let, mixing Int and Double, unwrapping nil, missing labels)
   as each line runs, and it has no Foundation or UIKit. SwiftUI views are drawn by swiftui.js. */
(function (root) {
  'use strict';

  class SwErr extends Error {
    constructor(kind, msg, line, crash) { super(msg); this.kind = kind; this.pmsg = msg; this.line = line; this.type = crash ? 'Crash' : 'Error'; }
  }
  class Unsupported extends Error {}
  let ID = 1;
  class SDouble { constructor(v) { this.v = v; } }
  class SOpt { constructor(v) { this.v = v; } }
  const NIL = { nil: true };
  class SArr { constructor(items, et) { this.items = items || []; this.et = et || null; this.id = ID++; } }
  class SDict { constructor(kt, vt) { this.m = new Map(); this.kt = kt || null; this.vt = vt || null; this.id = ID++; } }
  class STuple { constructor(items, labels) { this.items = items; this.labels = labels || items.map(() => null); } }
  class SRange { constructor(a, b, closed) { this.a = a; this.b = b; this.closed = closed; } }
  class SType { constructor(o) { Object.assign(this, o); this.id = ID++; } }     // struct, class or enum
  class SObj { constructor(t) { this.t = t; this.props = new Map(); this.id = ID++; } }
  class SEnum { constructor(t, name, raw) { this.t = t; this.name = name; this.raw = raw; } }
  class SFunc { constructor(o) { Object.assign(this, o); this.id = ID++; } }
  class SBound { constructor(self, fn) { this.self = self; this.fn = fn; } }
  class SNative { constructor(name, fn) { this.name = name; this.fn = fn; } }
  class SView { constructor(kind, o) { this.kind = kind; Object.assign(this, o); this.mods = this.mods || []; this.children = this.children || []; } }
  const Break = { sig: 'break' }, Continue = { sig: 'continue' };
  class Ret { constructor(v) { this.v = v; } }

  const isInt = v => typeof v === 'number';
  const isDbl = v => v instanceof SDouble;
  const D = x => new SDouble(x);
  const num = v => isDbl(v) ? v.v : v;

  // ---------- printing ----------
  function fmtD(x) {
    if (!isFinite(x)) return isNaN(x) ? 'nan' : (x > 0 ? 'inf' : '-inf');
    if (Number.isInteger(x) && Math.abs(x) < 1e16) return x.toFixed(1);
    const s = String(x);
    return s.replace('e+', 'e+').replace(/^(-?\d)e/, '$1.0e');
  }
  function desc(v) {
    if (v === NIL || v === undefined || v === null) return 'nil';
    if (typeof v === 'string') return v;
    if (typeof v === 'boolean') return String(v);
    if (isInt(v)) return String(v);
    if (isDbl(v)) return fmtD(v.v);
    if (v instanceof SOpt) return 'Optional(' + dbg(v.v) + ')';
    if (v instanceof SArr) return '[' + v.items.map(dbg).join(', ') + ']';
    if (v instanceof SDict) return v.m.size ? '[' + [...v.m.values()].map(([k, x]) => dbg(k) + ': ' + dbg(x)).join(', ') + ']' : '[:]';
    if (v instanceof STuple) return '(' + v.items.map((x, i) => (v.labels[i] ? v.labels[i] + ': ' : '') + dbg(x)).join(', ') + ')';
    if (v instanceof SRange) return v.a + (v.closed ? '...' : '..<') + v.b;
    if (v instanceof SEnum) return v.name;
    if (v instanceof SObj) {
      if (v.t.kind === 'class') return v.t.name;
      return v.t.name + '(' + [...v.props].filter(([k]) => !v.t.computed.has(k)).map(([k, b]) => k + ': ' + dbg(b.v)).join(', ') + ')';
    }
    if (v instanceof SType) return v.name;
    if (v instanceof SFunc || v instanceof SBound || v instanceof SNative) return '(Function)';
    if (v instanceof SView) return v.kind;
    return String(v);
  }
  function dbg(v) {
    if (typeof v === 'string') return '"' + v.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n') + '"';
    return desc(v);
  }

  // ---------- types ----------
  function typeOf(v) {
    if (v === NIL) return 'nil';
    if (typeof v === 'string') return 'String';
    if (typeof v === 'boolean') return 'Bool';
    if (isInt(v)) return 'Int';
    if (isDbl(v)) return 'Double';
    if (v instanceof SOpt) return typeOf(v.v) + '?';
    if (v instanceof SArr) return '[' + (v.et || (v.items.length ? typeOf(v.items[0]) : 'Any')) + ']';
    if (v instanceof SDict) { const f = [...v.m.values()][0]; return '[' + (v.kt || (f ? typeOf(f[0]) : 'Any')) + ': ' + (v.vt || (f ? typeOf(f[1]) : 'Any')) + ']'; }
    if (v instanceof STuple) return '(' + v.items.map(typeOf).join(', ') + ')';
    if (v instanceof SRange) return v.closed ? 'ClosedRange<Int>' : 'Range<Int>';
    if (v instanceof SObj || v instanceof SEnum) return v.t.name;
    if (v instanceof SType) return v.name + '.Type';
    if (v instanceof SFunc || v instanceof SBound || v instanceof SNative) return 'function';
    if (v instanceof SView) return 'some View';
    return 'Any';
  }
  const baseT = t => t && t.endsWith('?') ? t.slice(0, -1) : t;
  const isOptT = t => !!t && t.endsWith('?');
  function sameType(want, got) {
    if (!want || want === 'Any' || got === 'Any' || want === got) return true;
    if (/Any/.test(got)) return true;
    if (want.replace(/\s/g, '') === got.replace(/\s/g, '')) return true;
    if (want === 'Character' && got === 'String') return true;
    if (want === 'some View' || want === 'View') return true;
    return false;
  }
  // a copy for value types (arrays, dictionaries, structs); classes are shared
  function copy(v) {
    if (v instanceof SArr) { const a = new SArr(v.items.map(copy), v.et); return a; }
    if (v instanceof SDict) { const d = new SDict(v.kt, v.vt); for (const [h, [k, x]] of v.m) d.m.set(h, [k, copy(x)]); return d; }
    if (v instanceof SObj && v.t.kind === 'struct') { const o = new SObj(v.t); for (const [k, b] of v.props) o.props.set(k, { v: copy(b.v), type: b.type, isLet: b.isLet }); return o; }
    if (v instanceof SOpt) return new SOpt(copy(v.v));
    if (v instanceof STuple) return new STuple(v.items.map(copy), v.labels);
    return v;
  }
  function hashkey(v, line) {
    if (typeof v === 'string') return 's' + v;
    if (isInt(v)) return 'n' + v;
    if (isDbl(v)) return 'n' + v.v;
    if (typeof v === 'boolean') return 'b' + v;
    if (v instanceof SEnum) return 'e' + v.t.name + '.' + v.name;
    throw new SwErr('type', "type '" + typeOf(v) + "' can't be used as a dictionary key here", line);
  }
  function eq(a, b) {
    if (a === NIL || b === NIL) return a === b;
    if (a instanceof SOpt) a = a.v;
    if (b instanceof SOpt) b = b.v;
    if ((isInt(a) || isDbl(a)) && (isInt(b) || isDbl(b))) return num(a) === num(b);
    if (a instanceof SArr && b instanceof SArr) return a.items.length === b.items.length && a.items.every((x, i) => eq(x, b.items[i]));
    if (a instanceof SEnum && b instanceof SEnum) return a.t === b.t && a.name === b.name;
    if (a instanceof STuple && b instanceof STuple) return a.items.length === b.items.length && a.items.every((x, i) => eq(x, b.items[i]));
    if (a instanceof SDict && b instanceof SDict) return a.m.size === b.m.size && [...a.m].every(([h, [, x]]) => b.m.has(h) && eq(x, b.m.get(h)[1]));
    if (a instanceof SObj && b instanceof SObj) return a.t.kind === 'class' ? a === b : [...a.props].every(([k, p]) => eq(p.v, b.props.get(k).v));
    return a === b;
  }

  // ---------- tokenizer ----------
  const KW = new Set(['let', 'var', 'func', 'return', 'if', 'else', 'guard', 'switch', 'case', 'default', 'for', 'in', 'while', 'repeat', 'break', 'continue', 'struct', 'class', 'enum', 'init', 'self', 'true', 'false', 'nil', 'mutating', 'static', 'override', 'super', 'import', 'fallthrough', 'where', 'is', 'as', 'some', 'private', 'public', 'fileprivate', 'internal', 'final', 'lazy', 'weak', 'protocol', 'extension', 'throws', 'try', 'do', 'catch', 'throw', 'inout', 'defer']);
  const OPS = ['...', '..<', '===', '!==', '==', '!=', '<=', '>=', '&&', '||', '??', '->', '+=', '-=', '*=', '/=', '%=', '+', '-', '*', '/', '%', '=', '<', '>', '!', '?', '.', ',', ':', ';', '(', ')', '[', ']', '{', '}', '&', '|', '^', '~', '@', '#', '\\'];
  function tokenize(src) {
    const toks = [];
    let i = 0, line = 1, nl = true, sp = true;
    const push = (t, v, ex) => { toks.push(Object.assign({ t, v, line, nl, sp }, ex || {})); nl = false; sp = false; };
    const err = m => new SwErr('syntax', m, line);
    while (i < src.length) {
      const c = src[i];
      if (c === '\n') { line++; nl = true; sp = true; i++; continue; }
      if (c === ' ' || c === '\t' || c === '\r') { sp = true; i++; continue; }
      if (src.startsWith('//', i)) { while (i < src.length && src[i] !== '\n') i++; continue; }
      if (src.startsWith('/*', i)) { const j = src.indexOf('*/', i + 2); if (j < 0) throw err('this /* comment never ends: add */'); for (let k = i; k < j; k++) if (src[k] === '\n') { line++; nl = true; } i = j + 2; sp = true; continue; }
      if (/[0-9]/.test(c)) {
        let j = i; while (j < src.length && /[0-9_]/.test(src[j])) j++;
        let isD = false;
        if (src[j] === '.' && /[0-9]/.test(src[j + 1] || '')) { isD = true; j++; while (j < src.length && /[0-9_]/.test(src[j])) j++; }
        if (/[eE]/.test(src[j] || '') && /[0-9+-]/.test(src[j + 1] || '')) { isD = true; j += 2; while (j < src.length && /[0-9]/.test(src[j])) j++; }
        const s = src.slice(i, j).replace(/_/g, '');
        push('num', isD ? parseFloat(s) : parseInt(s, 10), { dbl: isD }); i = j; continue;
      }
      if (/[A-Za-z_]/.test(c) || (c === '$' && /[0-9A-Za-z_]/.test(src[i + 1] || '')) || (c === '@' && /[A-Za-z]/.test(src[i + 1] || ''))) {
        let j = i + 1; while (j < src.length && /[A-Za-z0-9_]/.test(src[j])) j++;
        const w = src.slice(i, j);
        if (c === '@') push('attr', w); else if (c === '`') push('id', w); else push(KW.has(w) ? 'kw' : 'id', w);
        i = j; continue;
      }
      if (c === '"') {
        const multi = src.startsWith('"""', i);
        let j = i + (multi ? 3 : 1);
        if (multi) { while (src[j] === ' ') j++; if (src[j] === '\n') { j++; line++; } }
        const parts = []; let cur = '';
        const startLine = line;
        for (;;) {
          if (j >= src.length) throw new SwErr('syntax', 'this text has no closing quote mark "', startLine);
          const ch = src[j];
          if (!multi && ch === '\n') throw new SwErr('syntax', 'this text has no closing quote mark " on its line', startLine);
          if (multi && src.startsWith('"""', j)) { cur = cur.replace(/\n[ \t]*$/, ''); j += 3; break; }
          if (!multi && ch === '"') { j++; break; }
          if (ch === '\\') {
            const n = src[j + 1];
            if (n === '(') {
              let k = j + 2, depth = 1, inStr = false;
              while (k < src.length && depth) { const q = src[k]; if (q === '"') inStr = !inStr; else if (!inStr && q === '(') depth++; else if (!inStr && q === ')') depth--; if (q === '\n' && !multi) break; k++; }
              if (depth) throw new SwErr('syntax', 'the \\( in this text has no closing )', line);
              if (cur) parts.push(cur); cur = '';
              parts.push({ e: src.slice(j + 2, k - 1), line });
              j = k; continue;
            }
            const map = { n: '\n', t: '\t', '"': '"', '\\': '\\', "'": "'", '0': '\0' };
            if (map[n] === undefined) throw new SwErr('syntax', 'invalid escape \\' + n + ' in text', line);
            cur += map[n]; j += 2; continue;
          }
          if (ch === '\n') line++;
          cur += ch; j++;
        }
        if (cur || !parts.length) parts.push(cur);
        push('str', parts, { line: startLine }); i = j; continue;
      }
      const op = OPS.find(o => src.startsWith(o, i));
      if (!op) throw err("I don't know the symbol " + c);
      push('op', op); i += op.length;
    }
    toks.push({ t: 'eof', v: '', line, nl: true, sp: true });
    return toks;
  }

  // ---------- parser ----------
  function parse(src, lineBase) {
    const T = tokenize(src);
    if (lineBase) T.forEach(t => { t.line += lineBase - 1; });
    let p = 0, noTrail = 0;
    const peek = (k) => T[p + (k || 0)];
    const next = () => T[p++];
    const isOp = (v, k) => { const t = peek(k); return t.t === 'op' && t.v === v; };
    const isKw = (v, k) => { const t = peek(k); return t.t === 'kw' && t.v === v; };
    const err = (m, t) => new SwErr('syntax', m, (t || peek()).line);
    const want = (v, m) => { if (isOp(v) || isKw(v)) return next(); throw err(m || ('expected ' + v + ' here')); };
    const ident = (m) => { const t = peek(); if (t.t === 'id' || (t.t === 'kw' && ['self', 'init'].includes(t.v) === false && /^[a-z]/.test(t.v) && false)) return next().v; if (t.t === 'id') return next().v; throw err(m || 'expected a name here'); };
    const endStmt = () => { if (isOp(';')) { next(); return; } const t = peek(); if (t.t === 'eof' || isOp('}') || t.nl) return; throw err('two statements on one line need a ; between them, or put each on its own line'); };
    const MODS = ['private', 'public', 'fileprivate', 'internal', 'final', 'lazy', 'weak'];

    function parseType() {
      let t;
      if (isKw('some')) { next(); t = 'some ' + parseType(); return t; }
      if (isOp('[')) {
        next(); const a = parseType();
        if (isOp(':')) { next(); const b = parseType(); want(']'); t = '[' + a + ': ' + b + ']'; }
        else { want(']'); t = '[' + a + ']'; }
      } else if (isOp('(')) {
        next(); const items = [];
        while (!isOp(')')) { if (peek().t === 'id' && isOp(':', 1)) { next(); next(); } items.push(parseType()); if (isOp(',')) next(); else break; }
        want(')');
        t = '(' + items.join(', ') + ')';
        if (isOp('->')) { next(); t += ' -> ' + parseType(); }
      } else {
        const n = peek();
        if (n.t !== 'id' && !(n.t === 'kw' && n.v === 'Self')) throw err('expected a type name like Int or String here');
        next(); t = n.v;
        if (isOp('<') && !peek().sp) {
          next(); const args = [parseType()]; while (isOp(',')) { next(); args.push(parseType()); } want('>');
          if (t === 'Array') t = '[' + args[0] + ']'; else if (t === 'Dictionary') t = '[' + args[0] + ': ' + args[1] + ']'; else if (t === 'Optional') t = args[0] + '?'; else t += '<' + args.join(', ') + '>';
        }
        while (isOp('.') && peek(1).t === 'id') { next(); t += '.' + next().v; }
      }
      while ((isOp('?') || isOp('!')) && !peek().sp) { next(); t += '?'; }
      if (isOp('->')) { next(); t = t + ' -> ' + parseType(); }
      return t;
    }

    function block() {
      want('{', 'expected { to start the block');
      const body = [];
      while (!isOp('}')) { if (peek().t === 'eof') throw err('this block has no closing }'); const s = stmt(); if (s) body.push(s); }
      next();
      return body;
    }

    function params() {
      want('(');
      const ps = [];
      while (!isOp(')')) {
        let label, name;
        const a = next();
        if (a.t !== 'id' && a.t !== 'kw') throw err('expected a parameter name', a);
        if (peek().t === 'id' || (peek().t === 'kw' && !isOp(':'))) { label = a.v === '_' ? null : a.v; name = next().v; } else { label = a.v; name = a.v; }
        want(':', 'a parameter needs a type, like ' + name + ': Int');
        if (isKw('inout')) next();
        const type = parseType();
        let def = null;
        if (isOp('=')) { next(); def = expr(); }
        ps.push({ label, name, type, def });
        if (isOp(',')) next(); else break;
      }
      want(')');
      return ps;
    }

    function funcDecl(mods) {
      const line = next().line;
      const nt = next();
      if (nt.t !== 'id' && nt.t !== 'op') throw err('expected a function name after func', nt);
      const name = nt.v;
      const ps = params();
      if (isKw('throws')) next();
      let ret = null;
      if (isOp('->')) { next(); ret = parseType(); }
      const body = block();
      return { k: 'func', name, params: ps, ret, body, line, mutating: mods.has('mutating'), isStatic: mods.has('static'), override: mods.has('override') };
    }

    function typeDecl(kind) {
      const line = next().line;
      const name = ident('expected a name after ' + kind);
      let supers = [], rawType = null;
      if (isOp(':')) { next(); supers.push(parseType()); while (isOp(',')) { next(); supers.push(parseType()); } }
      if (kind === 'enum' && supers.length && ['Int', 'String', 'Double', 'Character'].includes(supers[0])) rawType = supers[0];
      want('{', 'expected { after ' + kind + ' ' + name);
      const members = [];
      const cases = [];
      while (!isOp('}')) {
        if (peek().t === 'eof') throw err(kind + ' ' + name + ' has no closing }');
        const mods = new Set(), attrs = [];
        for (;;) {
          if (peek().t === 'attr') { attrs.push(next().v); continue; }
          if (peek().t === 'kw' && ['mutating', 'static', 'override', ...MODS].includes(peek().v)) { mods.add(next().v); continue; }
          break;
        }
        if (isKw('case') && kind === 'enum') {
          next();
          for (;;) {
            const cn = ident('expected a case name');
            let raw;
            if (isOp('=')) { next(); raw = primary(); }
            if (isOp('(')) throw new Unsupported('enum cases with values inside them');
            cases.push({ name: cn, raw });
            if (isOp(',')) { next(); continue; }
            break;
          }
          endStmt(); continue;
        }
        if (isKw('func')) { members.push(funcDecl(mods)); continue; }
        if (isKw('init')) {
          const l = next().line;
          if (isOp('?')) next();
          const ps = params();
          members.push({ k: 'init', params: ps, body: block(), line: l });
          continue;
        }
        if (isKw('var') || isKw('let')) { const d = decl(mods, attrs); members.push(d); continue; }
        if (isKw('struct') || isKw('class') || isKw('enum')) { members.push(typeDecl(peek().v)); continue; }
        throw err('I expected var, let, func or init inside ' + kind + ' ' + name);
      }
      next();
      return { k: 'type', kind, name, supers, rawType, members, cases, line };
    }

    function decl(mods, attrs) {
      const kwTok = next(), kw = kwTok.v, line = kwTok.line;
      const out = [];
      for (;;) {
        let pat;
        if (isOp('(')) { next(); const names = []; while (!isOp(')')) { names.push(ident()); if (isOp(',')) next(); } next(); pat = names; }
        else pat = ident('expected a name after ' + kw);
        let type = null, init = null, getter = null;
        if (isOp(':')) { next(); type = parseType(); }
        if (isOp('=')) { next(); init = expr(); }
        else if (isOp('{') && type) {
          // computed property: var area: Int { w * h }  (or with get { })
          next();
          if (peek().t === 'id' && peek().v === 'get' && isOp('{', 1)) { next(); getter = block(); while (!isOp('}')) next(); next(); }
          else { p--; getter = block(); }
          if (kw === 'let') throw err('a computed property must be declared with var, not let');
        }
        out.push({ pat, type, init, getter });
        if (isOp(',') && !getter) { next(); continue; }
        break;
      }
      if (!out[0].getter) endStmt();
      return { k: 'decl', kw, items: out, line, isStatic: mods && mods.has('static'), attrs: attrs || [] };
    }

    function conds() {
      const cs = [];
      noTrail++;
      for (;;) {
        if (isKw('let') || isKw('var')) {
          const kw = next().v; const name = ident();
          let type = null; if (isOp(':')) { next(); type = parseType(); }
          let e;
          if (isOp('=')) { next(); e = expr(); } else e = { k: 'name', id: name, line: peek().line };
          cs.push({ k: 'bind', kw, name, type, e });
        } else if (isKw('case')) throw new Unsupported('if case');
        else cs.push({ k: 'bool', e: expr() });
        if (isOp(',')) { next(); continue; }
        break;
      }
      noTrail--;
      return cs;
    }

    function pattern() {
      // switch patterns: _ , let x, .name, value, range, (a, b)
      const line = peek().line;
      if (peek().t === 'id' && peek().v === '_' ) { next(); return { k: 'any', line }; }
      if (isKw('let') || isKw('var')) { next(); if (isOp('(')) { const p2 = pattern(); return markBind(p2); } return { k: 'bind', name: ident(), line }; }
      if (isOp('(')) {
        next(); const items = [];
        while (!isOp(')')) { items.push(pattern()); if (isOp(',')) next(); else break; }
        want(')');
        return { k: 'tuple', items, line };
      }
      noTrail++;
      const e = expr();
      noTrail--;
      return { k: 'val', e, line };
    }
    function markBind(pt) {
      if (pt.k === 'val' && pt.e.k === 'name') return { k: 'bind', name: pt.e.id, line: pt.line };
      if (pt.k === 'tuple') return { k: 'tuple', items: pt.items.map(markBind), line: pt.line };
      return pt;
    }

    function stmt() {
      const t = peek(), line = t.line;
      if (isOp(';')) { next(); return null; }
      const mods = new Set(), attrs = [];
      while (peek().t === 'attr') attrs.push(next().v);
      while (peek().t === 'kw' && ['mutating', 'static', 'override', ...MODS].includes(peek().v)) mods.add(next().v);
      if (isOp('#') && peek(1).t === 'id') { next(); next(); if (isOp('(')) { next(); args(')'); } if (isOp('{')) block(); return null; }
      const t2 = peek();
      if (t2.t === 'kw') {
        switch (t2.v) {
          case 'import': next(); ident('expected a module name after import'); endStmt(); return { k: 'import', line };
          case 'let': case 'var': return decl(mods, attrs);
          case 'func': return funcDecl(mods);
          case 'struct': case 'class': case 'enum': return typeDecl(t2.v);
          case 'protocol': case 'extension': throw new Unsupported(t2.v);
          case 'do': case 'try': case 'throw': case 'defer': throw new Unsupported(t2.v);
          case 'if': {
            next();
            const clauses = [{ conds: conds(), body: block(), line }];
            let orelse = null, elseLine = null;
            while (isKw('else')) {
              elseLine = next().line;
              if (isKw('if')) { const l = next().line; clauses.push({ conds: conds(), body: block(), line: l }); }
              else { orelse = block(); break; }
            }
            return { k: 'if', clauses, orelse, elseLine, line };
          }
          case 'guard': {
            next(); const cs = conds(); want('else', 'guard needs else, like: guard x > 0 else { return }'); const body = block();
            return { k: 'guard', conds: cs, body, line };
          }
          case 'switch': {
            next(); noTrail++; const subj = expr(); noTrail--;
            want('{');
            const cases = [];
            while (!isOp('}')) {
              const cl = peek().line;
              if (isKw('case')) {
                next(); const pats = [pattern()];
                while (isOp(',')) { next(); pats.push(pattern()); }
                let where = null; if (isKw('where')) { next(); where = expr(); }
                want(':', 'a case needs a : after its values');
                const body = [];
                while (!isKw('case') && !isKw('default') && !isOp('}')) { const s = stmt(); if (s) body.push(s); }
                if (!body.length) throw new SwErr('syntax', "'case' label in a 'switch' must have at least one statement (write break if it should do nothing)", cl);
                cases.push({ pats, where, body, line: cl });
              } else if (isKw('default')) {
                next(); want(':');
                const body = [];
                while (!isKw('case') && !isKw('default') && !isOp('}')) { const s = stmt(); if (s) body.push(s); }
                if (!body.length) throw new SwErr('syntax', "'default' label in a 'switch' must have at least one statement", cl);
                cases.push({ def: true, body, line: cl });
              } else throw err('inside a switch, each part starts with case or default');
            }
            next();
            return { k: 'switch', subj, cases, line };
          }
          case 'for': {
            next();
            let pat;
            if (isOp('(')) { next(); const names = []; while (!isOp(')')) { names.push(next().v); if (isOp(',')) next(); } next(); pat = names; }
            else { const n = next(); pat = n.v; }
            want('in', 'a for loop needs in, like: for x in list');
            noTrail++; const iter = expr(); let where = null; if (isKw('where')) { next(); where = expr(); } noTrail--;
            return { k: 'for', pat, iter, where, body: block(), line };
          }
          case 'while': { next(); const cs = conds(); return { k: 'while', conds: cs, body: block(), line }; }
          case 'repeat': { next(); const body = block(); want('while', 'repeat { } needs while after it'); noTrail++; const c = expr(); noTrail--; return { k: 'repeat', body, cond: c, line }; }
          case 'break': next(); endStmt(); return { k: 'break', line };
          case 'continue': next(); endStmt(); return { k: 'continue', line };
          case 'fallthrough': next(); endStmt(); return { k: 'fallthrough', line };
          case 'return': {
            next();
            let e = null;
            if (!isOp('}') && !peek().nl && !isOp(';') && peek().t !== 'eof') e = expr();
            endStmt();
            return { k: 'return', e, line };
          }
          default: break;
        }
      }
      const e = expr();
      if (peek().t === 'op' && ['=', '+=', '-=', '*=', '/=', '%='].includes(peek().v)) {
        const op = next().v; const v = expr(); endStmt();
        return { k: 'assign', target: e, op, v, line };
      }
      endStmt();
      return { k: 'expr', e, line };
    }

    // ----- expressions -----
    function expr() { return ternary(); }
    function ternary() {
      const c = orE();
      if (isOp('?') && peek().sp) { next(); const a = ternary(); want(':', 'the ? needs a : too, like: x > 0 ? "yes" : "no"'); const b = ternary(); return { k: 'tern', c, a, b, line: c.line }; }
      return c;
    }
    const binLevel = (ops, nextF, opt) => function self() {
      let l = nextF();
      for (;;) {
        const t = peek();
        if (t.t === 'op' && ops.includes(t.v) && !(t.nl && !opt)) { next(); const r = opt === 'right' ? self() : nextF(); l = { k: 'bin', op: t.v, l, r, line: t.line }; }
        else if ((t.t === 'kw') && ops.includes(t.v)) { next(); const ty = parseType(); l = { k: t.v === 'is' ? 'is' : 'as', e: l, type: ty, line: t.line }; }
        else return l;
      }
    };
    const mulE = binLevel(['*', '/', '%'], unary);
    const addE = binLevel(['+', '-'], mulE);
    function rangeE() { let l = addE(); if (isOp('...') || isOp('..<')) { const t = next(); if (peek().nl || isOp(')') || isOp(']') || isOp(',')) return { k: 'rangeFrom', l, line: t.line }; const r = addE(); l = { k: 'range', closed: t.v === '...', l, r, line: t.line }; } return l; }
    const castE = binLevel(['is', 'as'], rangeE);
    const nilE = binLevel(['??'], castE, 'right');
    const cmpE = binLevel(['==', '!=', '<', '>', '<=', '>=', '===', '!=='], nilE);
    const andE = binLevel(['&&'], cmpE, 'nl');
    const orE = binLevel(['||'], andE, 'nl');
    function unary() {
      const t = peek();
      if (t.t === 'op' && (t.v === '-' || t.v === '!' || t.v === '+') ) { next(); const e = unary(); return { k: 'un', op: t.v, e, line: t.line }; }
      if (t.t === 'op' && t.v === '...' ) { next(); return { k: 'rangeTo', r: addE(), line: t.line }; }
      return postfix(primary());
    }
    function args(close) {
      const out = [];
      while (!isOp(close)) {
        const t = peek();
        let label = null;
        if ((t.t === 'id' || t.t === 'kw') && isOp(':', 1) && !(t.t === 'kw' && ['true', 'false', 'nil', 'self'].includes(t.v))) { label = next().v; next(); }
        if (peek().t === 'op' && ['<', '>', '+', '-', '*', '==', '<=', '>='].includes(peek().v) && (isOp(close, 1) || isOp(',', 1))) out.push({ label, e: { k: 'opfn', op: next().v, line: t.line } });
        else out.push({ label, e: expr() });
        if (isOp(',')) next(); else break;
      }
      want(close, 'expected ' + close + ' to close the list of values');
      return out;
    }
    function postfix(e) {
      for (;;) {
        const t = peek();
        if (t.t === 'op' && t.v === '(' && !t.nl) { next(); e = { k: 'call', f: e, args: args(')'), line: t.line }; continue; }
        if (t.t === 'op' && t.v === '[' && !t.nl) { next(); e = { k: 'sub', v: e, args: args(']'), line: t.line }; continue; }
        if (t.t === 'op' && t.v === '.' ) {
          const n = peek(1);
          if (n.t === 'id' || n.t === 'kw' || n.t === 'num') { next(); next(); e = { k: 'mem', v: e, name: String(n.v), line: n.line }; continue; }
        }
        if (t.t === 'op' && t.v === '?' && !t.sp && isOp('.', 1)) { next(); next(); const n = next(); e = { k: 'mem', v: e, name: n.v, opt: true, line: n.line }; continue; }
        if (t.t === 'op' && t.v === '!' && !t.sp) { next(); e = { k: 'force', e, line: t.line }; continue; }
        if (t.t === 'op' && t.v === '{' && !noTrail && !t.nl && (e.k === 'call' || e.k === 'mem' || e.k === 'name')) {
          const c = closure();
          if (e.k === 'call') e.args.push({ label: null, e: c, trailing: true });
          else e = { k: 'call', f: e, args: [{ label: null, e: c, trailing: true }], line: t.line };
          continue;
        }
        return e;
      }
    }
    function closure() {
      const line = want('{').line;
      // look for "params in" at the start
      let ps = null, ret = null;
      let j = p, depth = 0, ok = false;
      while (j < T.length) {
        const q = T[j];
        if (q.t === 'kw' && q.v === 'in' && depth === 0) { ok = true; break; }
        if (q.t === 'op' && (q.v === '(' || q.v === '[')) depth++;
        else if (q.t === 'op' && (q.v === ')' || q.v === ']')) depth--;
        else if (!(q.t === 'id' || (q.t === 'op' && [',', ':', '->', '?', '<', '>', '.'].includes(q.v)))) break;
        j++;
      }
      if (ok) {
        ps = [];
        const paren = isOp('(');
        if (paren) next();
        while (!isKw('in') && !isOp(')') && !isOp('->')) { const n = next().v; let type = null; if (isOp(':')) { next(); type = parseType(); } ps.push({ label: null, name: n, type }); if (isOp(',')) next(); }
        if (paren) want(')');
        if (isOp('->')) { next(); ret = parseType(); }
        want('in');
      }
      const body = [];
      while (!isOp('}')) { if (peek().t === 'eof') throw err('this closure has no closing }'); const s = stmt(); if (s) body.push(s); }
      next();
      return { k: 'closure', params: ps, ret, body, line };
    }
    function primary() {
      const t = next();
      const line = t.line;
      if (t.t === 'num') return { k: 'num', v: t.v, dbl: t.dbl, line };
      if (t.t === 'str') return { k: 'str', parts: t.v.map(x => typeof x === 'string' ? x : { e: parse(x.e, x.line)[0].e, line: x.line }), line };
      if (t.t === 'kw') {
        if (t.v === 'true' || t.v === 'false') return { k: 'bool', v: t.v === 'true', line };
        if (t.v === 'nil') return { k: 'nil', line };
        if (t.v === 'self') return { k: 'name', id: 'self', line };
        if (t.v === 'super') return { k: 'super', line };
        if (t.v === 'init') return { k: 'name', id: 'init', line };
      }
      if (t.t === 'id') return { k: 'name', id: t.v, line };
      if (t.t === 'op') {
        if (t.v === '(') {
          if (isOp(')')) { next(); return { k: 'tuple', items: [], labels: [], line }; }
          const items = [], labels = [];
          noTrail++;
          const save = noTrail; noTrail = 0;
          while (!isOp(')')) {
            let lab = null;
            if (peek().t === 'id' && isOp(':', 1)) { lab = next().v; next(); }
            items.push(expr()); labels.push(lab);
            if (isOp(',')) next(); else break;
          }
          noTrail = save; noTrail--;
          want(')', 'expected ) here');
          if (items.length === 1 && !labels[0]) return { k: 'paren', e: items[0], line };
          return { k: 'tuple', items, labels, line };
        }
        if (t.v === '[') {
          const save = noTrail; noTrail = 0;
          if (isOp(':') && isOp(']', 1)) { next(); next(); noTrail = save; return { k: 'dict', pairs: [], line }; }
          if (isOp(']')) { next(); noTrail = save; return { k: 'arr', items: [], line }; }
          const first = expr();
          if (isOp(':')) {
            next(); const pairs = [[first, expr()]];
            while (isOp(',')) { next(); if (isOp(']')) break; const k = expr(); want(':', 'each item in a dictionary needs key: value'); pairs.push([k, expr()]); }
            want(']', 'expected ] to close the dictionary'); noTrail = save;
            return { k: 'dict', pairs, line };
          }
          const items = [first];
          while (isOp(',')) { next(); if (isOp(']')) break; items.push(expr()); }
          want(']', 'expected ] to close the array'); noTrail = save;
          return { k: 'arr', items, line };
        }
        if (t.v === '{') { p--; const save = noTrail; noTrail = 0; const c = closure(); noTrail = save; return c; }
        if (t.v === '.' && (peek().t === 'id' || peek().t === 'kw')) { const n = next(); return { k: 'imem', name: n.v, line }; }
      }
      if (t.t === 'eof') throw new SwErr('syntax', 'the code ended too early: something is missing at the end', line);
      throw new SwErr('syntax', "I didn't expect " + (t.t === 'kw' ? t.v : t.t === 'op' ? t.v : 'this') + ' here', line);
    }

    const body = [];
    while (peek().t !== 'eof') {
      if (isOp('}')) throw err('there is an extra } here with no { to match');
      const s = stmt(); if (s) body.push(s);
    }
    return body;
  }

  // ---------- the interpreter ----------
  class Scope { constructor(parent) { this.vars = new Map(); this.parent = parent; } }

  const isLitNum = n => n && (n.k === 'num' || (n.k === 'un' && n.op === '-' && isLitNum(n.e)) || (n.k === 'paren' && isLitNum(n.e)) || (n.k === 'bin' && ['+', '-', '*', '/'].includes(n.op) && isLitNum(n.l) && isLitNum(n.r)));
  const isIntLit = n => isLitNum(n) && !hasDbl(n);
  function hasDbl(n) { if (!n) return false; if (n.k === 'num') return n.dbl; if (n.k === 'un' || n.k === 'paren') return hasDbl(n.e); if (n.k === 'bin') return hasDbl(n.l) || hasDbl(n.r); return false; }

  class Interp {
    constructor(src, opts) {
      this.src = src;
      this.lines = src.replace(/\r\n?/g, '\n').split('\n');
      this.steps = []; this.out = '';
      this.maxSteps = (opts && opts.maxSteps) || 3000;
      this.stack = []; this.curLine = 0;
      this.types = new Map();
      this.global = new Scope(null);
      this.natives = this.makeNatives();
      this.quiet = 0; this.quietSteps = 0;
      this.rand = (opts && opts.rand) || Math.random;
    }
    run() {
      const res = { steps: this.steps, error: null, engine: 'swift', out: '' };
      let ast;
      try { ast = parse(this.src); }
      catch (e) {
        if (e instanceof Unsupported) { res.unsupported = e.message; return res; }
        if (e instanceof SwErr) { res.error = { type: e.type, kind: e.kind, msg: e.pmsg, line: e.line }; this.steps.push({ line: e.line, ev: { kind: 'error' }, frames: [], out: '' }); return res; }
        throw e;
      }
      const main = { name: 'Main', base: this.global, scope: this.global };
      this.stack = [main];
      this.record(0, { kind: 'start' });
      try {
        // types and functions can be used before the line that defines them, like real Swift
        ast.forEach(s => { if (s.k === 'type') this.defineType(s, this.global, true); });
        this.block(ast, main, true);
        this.record(this.curLine, { kind: 'end' });
        this.ast = ast;
      } catch (e) {
        if (e instanceof SwErr) { res.error = { type: e.type, kind: e.kind, msg: e.pmsg, line: e.line || this.curLine }; this.recordRaw(res.error.line, { kind: 'error' }); }
        else if (e instanceof Unsupported) res.unsupported = e.message;
        else if (e === Break || e === Continue) { res.error = { type: 'Error', kind: 'syntax', msg: "'" + e.sig + "' is only allowed inside a loop or switch", line: this.curLine }; }
        else if (e instanceof Ret) { res.error = { type: 'Error', kind: 'syntax', msg: "return can only be used inside a function", line: this.curLine }; }
        else if (e instanceof RangeError) { res.error = { type: 'Crash', kind: 'recursion', msg: 'the function kept calling itself and never stopped', line: this.curLine }; this.recordRaw(this.curLine, { kind: 'error' }); }
        else throw e;
      }
      res.out = this.out;
      res.interp = this;
      return res;
    }

    // --- tracing ---
    ser(b, name) {
      const v = b.v;
      const ty = b.type || typeOf(v);
      const s = serV(v, 0);
      s.ty = ty; if (b.isLet) s.c = true;
      return s;
    }
    snapshot() {
      return this.stack.map(f => {
        const scopes = []; let sc = f.scope;
        while (sc) { scopes.unshift(sc); if (sc === f.base) break; sc = sc.parent; }
        const vars = [];
        const seen = new Map();
        for (const sc2 of scopes) for (const [k, b] of sc2.vars) {
          if (b.hidden || b.v === undefined) continue;
          let nm = k;
          if (seen.has(k)) nm = k + (isOptT(seen.get(k).type) && !isOptT(b.type) ? ' (unwrapped)' : ' (inside)');
          seen.set(k, b);
          vars.push([nm, this.ser(b, nm)]);
        }
        const fr = { name: f.name, vars };
        if (f.args) fr.args = f.args;
        if (f.doll) fr.doll = f.doll;
        if (f.ret !== undefined) fr.ret = serV(f.ret, 0);
        return fr;
      });
    }
    recordRaw(line, ev) { if (this.quiet) return; this.steps.push({ line, ev, frames: this.snapshot(), out: this.out }); }
    record(line, ev) {
      this.curLine = line;
      if (this.quiet) { if (++this.quietSteps > 20000) throw new SwErr('loop', 'This kept going for too long, so the town stopped it. A loop may never end.', line, true); return; }
      this.recordRaw(line, ev);
      if (this.steps.length > this.maxSteps) throw new SwErr('loop', 'This program kept going for more than ' + this.maxSteps + ' steps, so the town stopped it. A loop may never end.', line, true);
    }
    lineText(n) { return (this.lines[n - 1] || '').trim(); }

    // --- names ---
    find(name, sc) { while (sc) { if (sc.vars.has(name)) return sc.vars.get(name); sc = sc.parent; } return null; }
    lookup(name, f, line) {
      if (name[0] === '$' && !/^\$\d/.test(name)) { const pb = f.self instanceof SObj ? f.self.props.get(name.slice(1)) : null; if (!pb) throw new SwErr('name', "cannot find '" + name + "' in scope: a $ binding needs an @State property called " + name.slice(1), line); return { binding: true, b: pb }; }
      const b = this.find(name, f.scope);
      if (b) { if (b.v === undefined) throw new SwErr('uninit', "constant '" + name + "' used before being given a value", line); return b.v; }
      if (f.self && f.self instanceof SObj) { const pb = this.propGet(f.self, name, line, true); if (pb !== undefined) return pb; }
      if (this.types.has(name)) return this.types.get(name);
      if (this.natives.has(name)) return this.natives.get(name);
      throw new SwErr('name', "cannot find '" + name + "' in scope", line);
    }
    declare(sc, name, v, type, isLet, line) {
      if (sc.vars.has(name) && !sc.vars.get(name).hidden) throw new SwErr('redeclare', "invalid redeclaration of '" + name + "': there is already a " + (sc.vars.get(name).isLet ? 'let' : 'var') + " called " + name + " here", line);
      sc.vars.set(name, { v, type, isLet });
    }

    // fit a value to a declared type: wrap optionals, turn Int literals into Doubles, check the rest
    fit(v, type, node, line, what) {
      if (!type) return v;
      if (v instanceof SFunc || v instanceof SNative || v instanceof SBound) return v;
      if (isOptT(type)) {
        if (v === NIL) return NIL;
        if (v instanceof SOpt) { this.fit(v.v, baseT(type), null, line, what); return v; }
        return new SOpt(this.fit(v, baseT(type), node, line, what));
      }
      if (v === NIL) throw new SwErr('nilassign', "'nil' cannot be given to " + what + " of type '" + type + "': only an optional like " + type + "? can hold nil", line);
      if (v instanceof SOpt) throw new SwErr('optional', "value of optional type '" + typeOf(v) + "' must be unwrapped to a value of type '" + type + "'", line);
      if (type === 'Double' && isInt(v) && (!node || isIntLit(node) || node.k === 'arr')) return D(v);
      if (/^\[/.test(type) && v instanceof SArr && !/:/.test(type)) { const et = type.slice(1, -1); v.et = et; v.items = v.items.map(x => this.fit(x, et, null, line, 'an item')); return v; }
      if (/^\[.*:.*\]$/.test(type) && v instanceof SDict) { const m = /^\[(.*?): (.*)\]$/.exec(type); v.kt = m[1]; v.vt = m[2]; for (const [h, kv] of v.m) kv[1] = this.fit(kv[1], m[2], null, line, 'a value'); return v; }
      const got = typeOf(v);
      if (!sameType(type, got)) throw new SwErr('type', "cannot convert value of type '" + got + "' to " + (what === 'a parameter' ? 'expected argument' : 'specified') + " type '" + type + "'", line);
      return v;
    }

    block(stmts, f, noScope) {
      if (!noScope) f.scope = new Scope(f.scope);
      const sc = f.scope;
      try {
        // functions in this block can be called before their line
        for (const s of stmts) if (s.k === 'func') this.defineFunc(s, f, sc, true);
        for (const s of stmts) this.exec(s, f);
      } finally { if (!noScope) f.scope = sc.parent; }
    }

    exec(s, f) {
      const line = s.line;
      switch (s.k) {
        case 'import': this.record(line, { kind: 'line' }); return;
        case 'expr': {
          const before = this.out;
          const e = s.e;
          const v = this.ev(e, f);
          if (e.k === 'call' && this.viewItems && (v instanceof SView)) this.viewItems.push(v);
          this.record(line, { kind: this.out !== before ? 'print' : 'line' });
          return;
        }
        case 'decl': {
          const names = [];
          for (const it of s.items) {
            if (it.getter) continue;
            let v;
            if (it.init) v = this.ev(it.init, f);
            if (Array.isArray(it.pat)) {
              if (!(v instanceof STuple) || v.items.length !== it.pat.length) throw new SwErr('type', 'the left side has ' + it.pat.length + ' names but the right side is not a tuple of ' + it.pat.length + ' values', line);
              it.pat.forEach((n, i) => { this.declare(f.scope, n, copy(v.items[i]), typeOf(v.items[i]), s.kw === 'let', line); names.push(n); });
              continue;
            }
            if (v === undefined) {
              if (!it.type) throw new SwErr('type', "'" + it.pat + "' needs a type or a starting value, like var " + it.pat + ': Int', line);
              this.declare(f.scope, it.pat, isOptT(it.type) && s.kw === 'var' ? NIL : undefined, it.type, s.kw === 'let', line);
              names.push(it.pat); continue;
            }
            if (v === NIL && !it.type) { if (it.init.k === 'nil') throw new SwErr('nilassign', "'nil' needs a type: write var " + it.pat + ': String? = nil', line); this.declare(f.scope, it.pat, NIL, this.optTypeOf(it.init, f), s.kw === 'let', line); names.push(it.pat); continue; }
            if (v instanceof SArr && !v.items.length && !it.type && !v.et) throw new SwErr('type', 'an empty array needs a type: write var ' + it.pat + ': [Int] = []', line);
            if (v instanceof SDict && !v.m.size && !it.type && !v.kt) throw new SwErr('type', 'an empty dictionary needs a type: write var ' + it.pat + ': [String: Int] = [:]', line);
            v = this.fit(copy(v), it.type, it.init, line, s.kw === 'let' ? 'a constant' : 'a variable');
            this.declare(f.scope, it.pat, v, it.type || typeOf(v), s.kw === 'let', line);
            names.push(it.pat);
          }
          this.record(line, { kind: 'assign', names });
          return;
        }
        case 'assign': {
          this.assign(s, f);
          this.record(line, { kind: 'assign', names: this.rootName(s.target) ? [this.rootName(s.target)] : [] });
          return;
        }
        case 'func': this.record(line, { kind: 'def', names: [s.name] }); return;
        case 'type': if (!this.types.has(s.name) || this.types.get(s.name).decl !== s) this.defineType(s, f.scope); this.record(line, { kind: 'def', names: [s.name] }); return;
        case 'if': {
          for (const cl of s.clauses) {
            f.scope = new Scope(f.scope);
            const sc = f.scope;
            let ok;
            try {
              ok = this.conds(cl.conds, f, cl.line);
              this.record(cl.line, { kind: 'branch', text: this.lineText(cl.line).replace(/\{\s*$/, '').replace(/^\}\s*else\s*/, ''), result: ok });
              if (ok) { this.block(cl.body, f); return; }
            } finally { f.scope = sc.parent; }
          }
          if (s.orelse) { this.record(s.elseLine || line, { kind: 'else' }); this.block(s.orelse, f); }
          return;
        }
        case 'guard': {
          const ok = this.conds(s.conds, f, line, true);
          this.record(line, { kind: 'branch', text: this.lineText(line).replace(/\{.*$/, ''), result: ok });
          if (!ok) {
            let left = false;
            try { this.block(s.body, f); } catch (e) { left = true; throw e; } finally { if (!left) throw new SwErr('guard', "the else part of a guard must leave: end it with return, break or continue", line); }
          }
          return;
        }
        case 'switch': return this.doSwitch(s, f);
        case 'for': return this.doFor(s, f);
        case 'while': {
          let turn = 0;
          for (;;) {
            f.scope = new Scope(f.scope); const sc = f.scope;
            try {
              const c = this.conds(s.conds, f, line);
              this.record(line, { kind: 'branch', loop: true, turn: c ? ++turn : turn, text: this.lineText(line).replace(/\{\s*$/, ''), result: c });
              if (!c) break;
              try { this.block(s.body, f); } catch (e) { if (e === Break) break; if (e !== Continue) throw e; }
            } finally { f.scope = sc.parent; }
          }
          return;
        }
        case 'repeat': {
          let turn = 0;
          for (;;) {
            turn++;
            try { this.block(s.body, f); } catch (e) { if (e === Break) break; if (e !== Continue) throw e; }
            const c = this.truth(this.ev(s.cond, f), s.line);
            this.record(s.line, { kind: 'branch', loop: true, turn: c ? turn : turn, text: 'repeat ... while ' + this.lineText(this.endLine(s)).replace(/^\}\s*while\s*/, ''), result: c });
            if (!c) break;
          }
          return;
        }
        case 'break': this.record(line, { kind: 'line' }); throw Break;
        case 'continue': this.record(line, { kind: 'line' }); throw Continue;
        case 'fallthrough': this.record(line, { kind: 'line' }); throw { sig: 'fallthrough' };
        case 'return': {
          const v = s.e ? this.ev(s.e, f) : null;
          this.record(line, { kind: 'line' });
          throw new Ret(v, s.e);
        }
        default: throw new Unsupported(s.k);
      }
    }
    endLine(s) { let l = s.line; const walk = n => { if (n && typeof n === 'object') { if (n.line > l) l = n.line; Object.values(n).forEach(x => { if (Array.isArray(x)) x.forEach(walk); else if (x && typeof x === 'object') walk(x); }); } }; walk(s); return l; }

    optTypeOf(n, f) {
      try {
        if (n.k === 'call' && n.f.k === 'name' && ['Int', 'Double', 'Bool'].includes(n.f.id)) return n.f.id + '?';
        if (n.k === 'sub') { const t = typeOf(this.ev(n.v, f)); const m = /^\[.*?: (.*)\]$/.exec(t); if (m) return m[1] + '?'; }
        if (n.k === 'mem' || (n.k === 'call' && n.f.k === 'mem')) { const mm = n.k === 'mem' ? n : n.f; const t = typeOf(this.ev(mm.v, f)); const m = /^\[(.*)\]$/.exec(t); if (m && !/:/.test(m[1])) return m[1] + '?'; }
      } catch (e) { /* fall through */ }
      return 'Optional';
    }
    truth(v, line) {
      if (typeof v === 'boolean') return v;
      if (v instanceof SOpt || v === NIL) throw new SwErr('optional', "an optional can't be used as true or false: compare it with nil, like x != nil, or unwrap it with if let", line);
      throw new SwErr('type', "type '" + typeOf(v) + "' cannot be used as a boolean: Swift needs a real true or false, like x > 0", line);
    }
    conds(cs, f, line, isGuard) {
      for (const c of cs) {
        if (c.k === 'bool') { if (!this.truth(this.ev(c.e, f), line)) return false; continue; }
        const v = this.ev(c.e, f);
        if (!(v instanceof SOpt) && v !== NIL) throw new SwErr('iflet', "initializer for conditional binding must have Optional type, not '" + typeOf(v) + "': if let only unwraps optionals", line);
        if (v === NIL) return false;
        const sc = isGuard ? f.scope : f.scope;
        sc.vars.set(c.name, { v: copy(v.v), type: c.type || typeOf(v.v), isLet: c.kw === 'let' });
      }
      return true;
    }

    doSwitch(s, f) {
      const v = this.ev(s.subj, f);
      const line = s.line;
      const hasDef = s.cases.some(c => c.def);
      if (!hasDef) {
        let exhaustive = false;
        if (v instanceof SEnum) { const names = new Set(); s.cases.forEach(c => (c.pats || []).forEach(p2 => { if (p2.k === 'val' && (p2.e.k === 'imem' || p2.e.k === 'mem')) names.add(p2.e.name); if (p2.k === 'any' || p2.k === 'bind') exhaustive = true; })); if (v.t.cases.every(c => names.has(c.name))) exhaustive = true; }
        else if (typeof v === 'boolean') { const vals = new Set(); s.cases.forEach(c => (c.pats || []).forEach(p2 => { if (p2.k === 'val' && p2.e.k === 'bool') vals.add(p2.e.v); })); exhaustive = vals.size === 2; }
        if (s.cases.some(c => (c.pats || []).some(p2 => (p2.k === 'any' || p2.k === 'bind') && !c.where))) exhaustive = true;
        if (!exhaustive) throw new SwErr('switch', 'switch must be exhaustive: add a default: case for every other value', line);
      }
      let fall = false;
      for (let ci = 0; ci < s.cases.length; ci++) {
        const c = s.cases[ci];
        f.scope = new Scope(f.scope); const sc = f.scope;
        try {
          let hit = fall || !!c.def;
          if (!hit) for (const pt of c.pats) { if (this.match(pt, v, f, line)) { hit = true; break; } }
          if (hit && c.where && !fall) hit = this.truth(this.ev(c.where, f), c.line);
          if (c.def) this.record(c.line, { kind: hit && !fall ? 'else' : 'line' });
          else this.record(c.line, { kind: 'branch', text: this.lineText(c.line).replace(/:\s*$/, '') + '  (' + desc(v) + ')', result: hit });
          if (!hit) continue;
          try { this.block(c.body, f, true); }
          catch (e) { if (e === Break) return; if (e && e.sig === 'fallthrough') { fall = true; continue; } throw e; }
          return;
        } finally { f.scope = sc.parent; }
      }
    }
    match(pt, v, f, line) {
      if (pt.k === 'any') return true;
      if (pt.k === 'bind') { f.scope.vars.set(pt.name, { v: copy(v), type: typeOf(v), isLet: true }); return true; }
      if (pt.k === 'tuple') { if (!(v instanceof STuple) || v.items.length !== pt.items.length) return false; return pt.items.every((p2, i) => this.match(p2, v.items[i], f, line)); }
      const e = pt.e;
      if (e.k === 'imem' && v instanceof SEnum) { if (!v.t.cases.some(c => c.name === e.name)) throw new SwErr('member', "type '" + v.t.name + "' has no member '" + e.name + "'", line); return v.name === e.name; }
      const pv = this.ev(e, f);
      if (pv instanceof SRange) { if (!(isInt(v) || isDbl(v))) return false; const x = num(v); return x >= pv.a && (pv.closed ? x <= pv.b : x < pv.b); }
      if ((typeof pv) !== (typeof v) && !(isDbl(pv) || isDbl(v))) throw new SwErr('type', "expression pattern of type '" + typeOf(pv) + "' cannot match values of type '" + typeOf(v) + "'", line);
      return eq(pv, v);
    }

    iterate(v, line) {
      if (v instanceof SArr) return v.items.map(copy);
      if (v instanceof SRange) { if (v.b < v.a && v.closed) throw new SwErr('range', "Range requires lowerBound <= upperBound: " + v.a + '...' + v.b + " can't be made. To count down, use stride(from: " + v.a + ', through: ' + v.b + ', by: -1)', line, true); const o = []; for (let i = v.a; v.closed ? i <= v.b : i < v.b; i++) o.push(i); return o; }
      if (typeof v === 'string') return [...v];
      if (v instanceof SDict) return [...v.m.values()].map(([k, x]) => new STuple([k, copy(x)], ['key', 'value']));
      if (v instanceof SOpt) throw new SwErr('optional', "value of optional type '" + typeOf(v) + "' must be unwrapped before a for loop can walk it", line);
      throw new SwErr('type', "for-in loop requires '" + typeOf(v) + "' to be a sequence: loop over an array, a range like 1...5, a string or a dictionary", line);
    }
    doFor(s, f) {
      const line = s.line;
      const v = this.ev(s.iter, f);
      const items = this.iterate(v, line);
      const src = s.iter.k === 'name' ? s.iter.id : (s.iter.k === 'call' && s.iter.f.k === 'mem' && s.iter.f.name === 'enumerated' && s.iter.f.v.k === 'name' ? s.iter.f.v.id : null);
      const names = Array.isArray(s.pat) ? s.pat : [s.pat];
      for (let i = 0; i < items.length; i++) {
        f.scope = new Scope(f.scope); const sc = f.scope;
        try {
          const it = items[i];
          if (Array.isArray(s.pat)) {
            if (!(it instanceof STuple) || it.items.length !== s.pat.length) throw new SwErr('type', 'each item here is not a pair, so it cannot be split into (' + s.pat.join(', ') + ')', line);
            s.pat.forEach((n, j) => { if (n !== '_') sc.vars.set(n, { v: it.items[j], type: typeOf(it.items[j]), isLet: true }); });
          } else if (s.pat !== '_') sc.vars.set(s.pat, { v: it, type: typeOf(it), isLet: true });
          if (s.where && !this.truth(this.ev(s.where, f), line)) { this.record(line, { kind: 'branch', text: 'where ' + this.lineText(line).replace(/^.*\bwhere\b\s*/, '').replace(/\{\s*$/, ''), result: false }); continue; }
          this.record(line, { kind: 'iter', src, index: i, total: items.length, names: names.filter(n => n !== '_') });
          try { this.block(s.body, f); } catch (e) { if (e === Break) return; if (e !== Continue) throw e; }
        } finally { f.scope = sc.parent; }
      }
      this.record(line, { kind: 'loopdone', src, total: items.length });
    }

    rootName(t) { if (!t) return null; if (t.k === 'name') return t.id; if (t.k === 'mem' || t.k === 'sub') return this.rootName(t.v); if (t.k === 'force' || t.k === 'paren') return this.rootName(t.e); return null; }

    // find a binding for an assignable place: returns { get(), set(v), type, isLet, desc }
    place(t, f, line, forMutation) {
      if (t.k === 'paren') return this.place(t.e, f, line, forMutation);
      if (t.k === 'name') {
        let b = this.find(t.id, f.scope);
        if (!b && f.self instanceof SObj) { const pb = this.propBinding(f.self, t.id); if (pb) return this.propPlace(f, { k: 'name', id: 'self' }, f.self, t.id, pb, line); }
        if (!b) throw new SwErr('name', "cannot find '" + t.id + "' in scope", line);
        return { b, name: t.id, get: () => b.v, set: v => { b.v = v; }, type: b.type, isLet: b.isLet, what: t.id === 'self' ? "'self'" : "'" + t.id + "'", param: b.param, selfImm: b.selfImm };
      }
      if (t.k === 'mem') {
        const owner = this.place(t.v, f, line, true);
        const o = owner.get();
        if (o instanceof SObj) {
          const pb = this.propBinding(o, t.name);
          if (!pb) throw new SwErr('member', "value of type '" + o.t.name + "' has no member '" + t.name + "'", line);
          const pl = this.propPlace(f, t.v, o, t.name, pb, line);
          if (o.t.kind === 'struct' && owner.isLet) { pl.isLet = true; pl.viaLet = owner; }
          return pl;
        }
        throw new SwErr('member', "can't change " + t.name + ' on a value of type ' + typeOf(o), line);
      }
      if (t.k === 'sub') {
        const owner = this.place(t.v, f, line, true);
        const o = owner.get();
        const args = t.args.map(a => this.ev(a.e, f));
        if (o instanceof SArr) {
          const i = args[0];
          if (!isInt(i)) throw new SwErr('type', "an array position must be an Int, not '" + typeOf(i) + "'", line);
          return { get: () => { if (i < 0 || i >= o.items.length) throw idxErr(i, o, line); return o.items[i]; }, set: v => { if (i < 0 || i >= o.items.length) throw idxErr(i, o, line); o.items[i] = v; }, type: o.et || (o.items[0] !== undefined ? typeOf(o.items[0]) : null), isLet: owner.isLet, what: owner.what, viaLet: owner.isLet ? owner : null, param: owner.param, selfImm: owner.selfImm };
        }
        if (o instanceof SDict) {
          const k = args[0], h = hashkey(k, line);
          const dflt = t.args[1] && t.args[1].label === 'default' ? args[1] : undefined;
          return { dict: true, get: () => o.m.has(h) ? o.m.get(h)[1] : (dflt !== undefined ? dflt : NIL), set: v => { if (v === NIL) o.m.delete(h); else o.m.set(h, [k, v]); }, type: o.vt, isLet: owner.isLet, what: owner.what, viaLet: owner.isLet ? owner : null, param: owner.param, selfImm: owner.selfImm, optional: dflt === undefined };
        }
        throw new SwErr('type', "value of type '" + typeOf(o) + "' has no subscripts", line);
      }
      if (t.k === 'force') { const pl = this.place(t.e, f, line, true); return Object.assign({}, pl, { get: () => { const v = pl.get(); if (v === NIL) throw nilErr(line); return v instanceof SOpt ? v.v : v; }, set: v => pl.set(new SOpt(v)), type: baseT(pl.type) }); }
      throw new SwErr('syntax', "can't assign to this: the left side of = must be a variable, a property or an item", line);
    }
    propBinding(o, name) { let t = o.t; return o.props.get(name) || null; }
    propPlace(f, ownerNode, o, name, pb, line) {
      const inNonMut = f.self === o && f.immutableSelf;
      return { get: () => pb.v, set: v => { pb.v = v; }, type: pb.type, isLet: pb.isLet || (inNonMut && !pb.state), what: "'" + name + "'", prop: true, propLet: pb.isLet, selfImm: inNonMut };
    }
    lockedMsg(pl, verb) {
      if (pl.selfImm) return "cannot " + verb + ": 'self' is immutable. Mark the function mutating to let it change the struct's properties";
      if (pl.param) return "cannot " + verb + ": " + pl.what + " is a parameter, and parameters are let constants. Copy it first: var " + pl.name + " = " + pl.name;
      if (pl.viaLet && !pl.propLet) return "cannot " + verb + ": " + pl.viaLet.what + " is a 'let' constant, so nothing inside it can change";
      return "cannot " + verb + ": " + pl.what + " is a 'let' constant. Use var if it needs to change";
    }
    assign(s, f) {
      const line = s.line;
      const pl = this.place(s.target, f, line);
      const v0 = this.ev(s.v, f);
      if (pl.isLet) {
        if (!(pl.b && pl.b.v === undefined && s.op === '=')) throw new SwErr('let', this.lockedMsg(pl, 'assign to value'), line);
      }
      let v;
      if (s.op === '=') v = v0;
      else {
        const cur = pl.get();
        if (cur === NIL || cur instanceof SOpt) throw new SwErr('optional', "value of optional type '" + typeOf(cur) + "' must be unwrapped before using " + s.op, line);
        if (s.op === '+=' && cur instanceof SArr) { const add = this.ev(s.v, f); if (!(add instanceof SArr)) throw new SwErr('type', "to add one item to an array use append, or += [item] with square brackets", line); v = new SArr(cur.items.concat(add.items.map(copy)), cur.et); pl.set(v); return; }
        v = this.binop(s.op[0], cur, v0, s.target, s.v, line);
      }
      if (pl.dict) { if (v !== NIL) v = this.fit(copy(v), pl.type, s.v, line, 'a value'); pl.set(v); return; }
      v = this.fit(copy(v), pl.type, s.op === '=' ? s.v : null, line, pl.prop ? 'a property' : 'a variable');
      pl.set(v);
    }

    // --- expressions ---
    ev(e, f) {
      const line = e.line;
      switch (e.k) {
        case 'num': return e.dbl ? D(e.v) : e.v;
        case 'bool': return e.v;
        case 'nil': return NIL;
        case 'str': return e.parts.map(p2 => typeof p2 === 'string' ? p2 : desc(this.ev(p2.e, f))).join('');
        case 'name': return this.lookup(e.id, f, line);
        case 'paren': return this.ev(e.e, f);
        case 'tuple': return new STuple(e.items.map(x => copy(this.ev(x, f))), e.labels);
        case 'arr': {
          const items = e.items.map(x => copy(this.ev(x, f)));
          if (items.length) {
            const anyD = items.some(isDbl), allNum = items.every(x => isInt(x) || isDbl(x));
            if (anyD && allNum) { e.items.forEach((x, i) => { if (isInt(items[i])) { if (!isIntLit(x)) throw new SwErr('type', "this array mixes Int and Double: turn the Int into a Double with Double(x)", line); items[i] = D(items[i]); } }); }
            else { const t0 = typeOf(items[0]); if (items.some(x => typeOf(x) !== t0 && !(x instanceof SObj || x instanceof SEnum))) throw new SwErr('type', "heterogeneous collection literal: an array holds one type only, but this mixes " + [...new Set(items.map(typeOf))].join(' and '), line); }
          }
          return new SArr(items);
        }
        case 'dict': {
          const d = new SDict();
          for (const [ke, ve] of e.pairs) { const k = this.ev(ke, f); const h = hashkey(k, line); if (d.m.has(h)) throw new SwErr('key', 'dictionary literal has the key ' + dbg(k) + ' twice', line, true); d.m.set(h, [k, copy(this.ev(ve, f))]); }
          return d;
        }
        case 'range': case 'rangeFrom': case 'rangeTo': {
          const a = e.l ? this.ev(e.l, f) : null, b = e.r ? this.ev(e.r, f) : null;
          if ((a !== null && !isInt(a)) || (b !== null && !isInt(b))) throw new SwErr('type', 'a range like 1...5 needs whole numbers (Int) at both ends', line);
          if (e.k === 'range') { if (b < a) throw new SwErr('range', 'Range requires lowerBound <= upperBound: ' + a + (e.closed ? '...' : '..<') + b + ' is backwards', line, true); return new SRange(a, b, e.closed); }
          const closed = e.k === 'rangeTo';
          return { partial: true, toR: len => new SRange(a === null ? 0 : a, b === null ? len : b, b === null ? false : closed) };
        }
        case 'un': {
          const v = this.ev(e.e, f);
          if (e.op === '!') return !this.truth(v, line);
          if (v instanceof SOpt || v === NIL) throw new SwErr('optional', "value of optional type '" + typeOf(v) + "' must be unwrapped first", line);
          if (isInt(v)) return e.op === '-' ? -v : v;
          if (isDbl(v)) return D(e.op === '-' ? -v.v : v.v);
          throw new SwErr('type', "unary operator '" + e.op + "' cannot be applied to '" + typeOf(v) + "'", line);
        }
        case 'force': {
          const v = this.ev(e.e, f);
          if (v === NIL) throw nilErr(line);
          if (!(v instanceof SOpt)) throw new SwErr('force', "cannot force unwrap value of non-optional type '" + typeOf(v) + "': the ! is only for optionals", line);
          return v.v;
        }
        case 'tern': return this.truth(this.ev(e.c, f), line) ? this.ev(e.a, f) : this.ev(e.b, f);
        case 'bin': {
          if (e.op === '&&') return this.truth(this.ev(e.l, f), line) && this.truth(this.ev(e.r, f), line);
          if (e.op === '||') return this.truth(this.ev(e.l, f), line) || this.truth(this.ev(e.r, f), line);
          if (e.op === '??') { const l = this.ev(e.l, f); if (l === NIL) return this.ev(e.r, f); if (!(l instanceof SOpt)) return l; return l.v; }
          return this.binop(e.op, this.ev(e.l, f), this.ev(e.r, f), e.l, e.r, line);
        }
        case 'is': { const v = this.ev(e.e, f); return typeOf(v) === e.type || (v instanceof SObj && this.isSub(v.t, e.type)); }
        case 'as': { const v = this.ev(e.e, f); return v; }
        case 'closure': return new SFunc({ name: 'closure', params: e.params, ret: e.ret, body: e.body, env: f.scope, self: f.self, isClosure: true, line });
        case 'opfn': return new SNative(e.op, (a) => this.binop(e.op, a[0].v, a[1].v, null, null, line));
        case 'imem': {
          const hits = [...this.types.values()].filter(t => t.kind === 'enum' && t.cases.some(c => c.name === e.name));
          if (hits.length) return this.enumCase(hits[0], e.name, line);
          const C = { red: 1, blue: 1, green: 1, orange: 1, yellow: 1, pink: 1, purple: 1, white: 1, black: 1, gray: 1, primary: 1, secondary: 1, largeTitle: 2, title: 2, title2: 2, headline: 2, body: 2, caption: 2, subheadline: 2, footnote: 2, bold: 3, center: 4, leading: 4, trailing: 4, top: 4, bottom: 4, infinity: 5 };
          if (C[e.name]) return new SEnum({ name: ['', 'Color', 'Font', 'Weight', 'Alignment', 'CGFloat'][C[e.name]], cases: [] }, e.name);
          if (e.name === 'system') return new SNative('system', a => new SEnum({ name: 'Font', cases: [] }, 'size:' + num(a[0].v) + (a.some(x => x.label === 'weight' && x.v && x.v.name === 'bold') ? ':bold' : '')));
          if ([...this.types.values()].some(t => t.kind === 'enum')) throw new SwErr('member', "I can't find a case called ." + e.name + ' in your enums', line);
          return new SEnum({ name: 'Style', cases: [] }, e.name);
        }
        case 'mem': return this.member(e, f);
        case 'sub': {
          const o = this.ev(e.v, f);
          const args = e.args.map(a => this.ev(a.e, f));
          return this.subscript(o, args, e, line);
        }
        case 'super': return { sup: true };
        case 'call': return this.callExpr(e, f);
        default: throw new Unsupported(e.k);
      }
    }
    subscript(o, args, e, line) {
      if (o instanceof SOpt || o === NIL) throw new SwErr('optional', "value of optional type '" + typeOf(o) + "' must be unwrapped before using [ ]", line);
      if (o instanceof SArr) {
        const i = args[0];
        if (i && i.partial) { const r = i.toR(o.items.length); if (r.a < 0 || (r.closed ? r.b + 1 : r.b) > o.items.length) throw new SwErr('index', 'Array index is out of range: the array has ' + o.items.length + ' items', line, true); return new SArr(o.items.slice(r.a, r.closed ? r.b + 1 : r.b).map(copy), o.et); }
        if (i instanceof SRange) { if (i.a < 0 || (i.closed ? i.b + 1 : i.b) > o.items.length) throw new SwErr('index', 'Array index is out of range: the array has ' + o.items.length + ' items', line, true); return new SArr(o.items.slice(i.a, i.closed ? i.b + 1 : i.b).map(copy), o.et); }
        if (!isInt(i)) throw new SwErr('type', "an array position must be an Int, not '" + typeOf(i) + "'", line);
        if (i < 0 || i >= o.items.length) throw idxErr(i, o, line);
        return o.items[i];
      }
      if (o instanceof SDict) {
        const h = hashkey(args[0], line);
        if (o.m.has(h)) { const v = o.m.get(h)[1]; return e.args[1] && e.args[1].label === 'default' ? v : new SOpt(v); }
        if (e.args[1] && e.args[1].label === 'default') return args[1];
        return NIL;
      }
      if (typeof o === 'string') throw new SwErr('string', "a String can't be read with a number like word[0] in Swift. Use Array(word)[0], or word.first", line);
      throw new SwErr('type', "value of type '" + typeOf(o) + "' has no subscripts", line);
    }

    binop(op, a, b, ln, rn, line) {
      if (op === '==' || op === '!=') {
        if ((a instanceof SOpt || a === NIL) !== (b instanceof SOpt || b === NIL) && a !== NIL && b !== NIL) { /* Swift lets T == T? */ }
        const r = eq(a, b); return op === '==' ? r : !r;
      }
      if (op === '===' || op === '!==') { const r = a === b; return op === '===' ? r : !r; }
      if (a instanceof SOpt || a === NIL || b instanceof SOpt || b === NIL) {
        const o = (a instanceof SOpt || a === NIL) ? a : b;
        throw new SwErr('optional', "value of optional type '" + (o === NIL ? 'nil' : typeOf(o)) + "' must be unwrapped to use " + op + ". Use if let, ?? or !", line);
      }
      const ta = typeOf(a), tb = typeOf(b);
      if ((isInt(a) || isDbl(a)) && (isInt(b) || isDbl(b))) {
        if (isInt(a) !== isInt(b)) {
          if (isInt(a) && ln && isIntLit(ln)) a = D(a);
          else if (isInt(b) && rn && isIntLit(rn)) b = D(b);
          else throw new SwErr('mix', "binary operator '" + op + "' cannot be applied to operands of type '" + ta + "' and '" + tb + "'", line);
        }
        if (isInt(a)) {
          switch (op) {
            case '+': return a + b; case '-': return a - b; case '*': return a * b;
            case '/': if (b === 0) throw new SwErr('zero', 'Division by zero', line, true); return Math.trunc(a / b);
            case '%': if (b === 0) throw new SwErr('zero', 'Division by zero in remainder operation', line, true); return a % b;
            case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b;
          }
        } else {
          const x = a.v, y = b.v;
          switch (op) {
            case '+': return D(x + y); case '-': return D(x - y); case '*': return D(x * y); case '/': return D(x / y);
            case '%': throw new SwErr('type', "'%' is unavailable for Double: use x.truncatingRemainder(dividingBy: y)", line);
            case '<': return x < y; case '>': return x > y; case '<=': return x <= y; case '>=': return x >= y;
          }
        }
      }
      if (typeof a === 'string' && typeof b === 'string') {
        if (op === '+') return a + b;
        if (op === '<') return a < b; if (op === '>') return a > b; if (op === '<=') return a <= b; if (op === '>=') return a >= b;
      }
      if (a instanceof SArr && b instanceof SArr && op === '+') return new SArr(a.items.concat(b.items).map(copy), a.et);
      throw new SwErr('mix', "binary operator '" + op + "' cannot be applied to operands of type '" + ta + "' and '" + tb + "'", line);
    }

    enumCase(t, name, line) {
      const c = t.cases.find(x => x.name === name);
      if (!c) throw new SwErr('member', "type '" + t.name + "' has no member '" + name + "'", line);
      return new SEnum(t, name, c.rawV);
    }
    isSub(t, name) { while (t) { if (t.name === name) return true; t = t.sup; } return false; }

    member(e, f) {
      const line = e.line;
      if (e.v.k === 'super') { const m = this.method(f.cls && f.cls.sup, e.name); if (!m) throw new SwErr('member', "the parent class has no '" + e.name + "'", line); return new SBound(f.self, m); }
      let o = this.ev(e.v, f);
      if (!e.opt && inChain(e.v)) { if (o === NIL) return NIL; if (o instanceof SOpt) { const r = this.memberOf(o.v, e, f, line); return r instanceof SOpt || r === NIL || r instanceof SBound || r instanceof SNative ? r : new SOpt(r); } }
      if (e.opt) { if (o === NIL) return NIL; if (!(o instanceof SOpt)) throw new SwErr('optional', "cannot use optional chaining on non-optional value of type '" + typeOf(o) + "'", line); const r = this.memberOf(o.v, e, f, line); return r instanceof SOpt || r === NIL || r instanceof SBound || r instanceof SNative ? r : new SOpt(r); }
      return this.memberOf(o, e, f, line);
    }
    memberOf(o, e, f, line) {
      const name = e.name;
      if (o instanceof SOpt || o === NIL) throw new SwErr('optional', "value of optional type '" + typeOf(o) + "' must be unwrapped to refer to member '" + name + "'. Use ?. or if let", line);
      if (o instanceof SType) {
        if (o.kind === 'enum' && o.cases.some(c => c.name === name)) return this.enumCase(o, name, line);
        if (o.kind === 'enum' && name === 'allCases') return new SArr(o.cases.map(c => new SEnum(o, c.name, c.rawV)), o.name);
        if (o.statics.has(name)) return o.statics.get(name).v;
        const sm = o.smethods.get(name);
        if (sm) return sm instanceof SNative ? sm : new SBound(o, sm);
        throw new SwErr('member', "type '" + o.name + "' has no member '" + name + "'", line);
      }
      if (o instanceof SObj) {
        const pb = o.props.get(name);
        if (pb) return pb.v;
        const cg = this.computedGet(o, name, line);
        if (cg !== undefined) return cg;
        const m = this.method(o.t, name);
        if (m) return new SBound(o, m);
        throw new SwErr('member', "value of type '" + o.t.name + "' has no member '" + name + "'", line);
      }
      if (o instanceof SEnum) {
        if (name === 'rawValue') { if (o.raw === undefined) throw new SwErr('member', "enum '" + o.t.name + "' has no raw values: write enum " + o.t.name + ': Int', line); return o.raw; }
        const m = o.t.methods && this.method(o.t, name); if (m) return new SBound(o, m);
        const cg = o.t.computedDecl && o.t.computedDecl.get(name); if (cg) return this.runGetter(o, cg, line);
      }
      if (o instanceof STuple) {
        const i = /^\d+$/.test(name) ? +name : o.labels.indexOf(name);
        if (i < 0 || i >= o.items.length) throw new SwErr('member', "this tuple has no part called ." + name, line);
        return o.items[i];
      }
      if (o instanceof SView) return new SNative('modifier', args => { const v = new SView(o.kind, Object.assign({}, o)); v.mods = o.mods.concat([[name, args]]); return v; });
      return this.builtinMember(o, name, e, f, line);
    }
    computedGet(o, name, line) { const g = o.t.computedDecl.get(name); if (!g) return undefined; return this.runGetter(o, g, line); }
    runGetter(o, g, line) {
      const fr = { name: o.t.name + '.' + g.name, base: null, self: o, immutableSelf: true, cls: o.t };
      const sc = new Scope(this.global); fr.base = sc; fr.scope = sc;
      sc.vars.set('self', { v: o, type: o.t.name, isLet: true, hidden: true, selfImm: true });
      this.quiet++;
      try { return this.runBody(g.body, fr, g.type, g.line, 'computed property'); } finally { this.quiet--; }
    }
    method(t, name) { while (t) { if (t.methods.has(name)) return t.methods.get(name); t = t.sup; } return null; }
    propGet(o, name) { const b = o.props.get(name); if (b) return b.v; const g = o.t.computedDecl.get(name); if (g) return this.runGetter(o, g, this.curLine); return undefined; }

    builtinMember(o, name, e, f, line) {
      const self = this;
      const mut = (fn) => new SNative(name, (args, call) => { const pl = call && call.recv ? call.recv : null; if (pl && pl.isLet) throw new SwErr('let', self.lockedMsg(pl, "use mutating member '" + name + "'"), line); return fn(args); });
      const arg = (args, i, lab) => { const a = args[i]; if (!a) throw new SwErr('label', name + ' needs more values here', line); if (lab !== undefined && a.label !== lab) throw new SwErr('label', lab ? "missing argument label '" + lab + ":' in call to " + name : "extraneous argument label '" + a.label + ":' in call to " + name, line); return a.v; };
      const fnArg = (args, i) => { const a = args[i]; if (!a || !(a.v instanceof SFunc || a.v instanceof SNative || a.v instanceof SBound)) throw new SwErr('type', name + ' needs a closure here, like { $0 * 2 }', line); return a.v; };
      const call1 = (fn, ...vals) => this.callFn(fn, vals.map(v => ({ label: null, v })), line);
      if (o instanceof SArr) {
        const it = o.items;
        switch (name) {
          case 'count': return it.length;
          case 'isEmpty': return it.length === 0;
          case 'first': return it.length ? new SOpt(it[0]) : NIL;
          case 'last': return it.length ? new SOpt(it[it.length - 1]) : NIL;
          case 'indices': return new SRange(0, it.length, false);
          case 'append': return mut(args => { if (args[0].label === 'contentsOf') { const b = args[0].v; if (!(b instanceof SArr)) throw new SwErr('type', 'append(contentsOf:) needs an array', line); b.items.forEach(x => it.push(this.fit(copy(x), o.et || (it[0] !== undefined ? typeOf(it[0]) : null), null, line, 'an item'))); return null; } const v = arg(args, 0, null); if (v instanceof SArr && !(o.et && o.et.startsWith('['))) throw new SwErr('type', "to add a whole array use append(contentsOf:) or +=", line); it.push(this.fit(copy(v), o.et || (it[0] !== undefined ? typeOf(it[0]) : null), args[0].node, line, 'an item')); return null; });
          case 'insert': return mut(args => { const v = arg(args, 0, null), i = arg(args, 1, 'at'); if (i < 0 || i > it.length) throw idxErr(i, o, line); it.splice(i, 0, this.fit(copy(v), o.et || (it[0] !== undefined ? typeOf(it[0]) : null), args[0].node, line, 'an item')); return null; });
          case 'remove': return mut(args => { const i = arg(args, 0, 'at'); if (i < 0 || i >= it.length) throw idxErr(i, o, line); return it.splice(i, 1)[0]; });
          case 'removeLast': return mut(() => { if (!it.length) throw new SwErr('empty', "Can't remove last element from an empty collection", line, true); return it.pop(); });
          case 'removeFirst': return mut(() => { if (!it.length) throw new SwErr('empty', "Can't remove first element from an empty collection", line, true); return it.shift(); });
          case 'popLast': return mut(() => it.length ? new SOpt(it.pop()) : NIL);
          case 'removeAll': return mut(args => { if (args.length) { const fn = fnArg(args, 0); for (let i = it.length - 1; i >= 0; i--) if (this.truth(call1(fn, it[i]), line)) it.splice(i, 1); } else it.length = 0; return null; });
          case 'contains': return new SNative(name, args => args[0].label === 'where' || args[0].v instanceof SFunc ? it.some(x => this.truth(call1(args[0].v, x), line)) : it.some(x => eq(x, args[0].v)));
          case 'firstIndex': return new SNative(name, args => { const i = args[0].label === 'where' ? it.findIndex(x => this.truth(call1(args[0].v, x), line)) : it.findIndex(x => eq(x, arg(args, 0, 'of'))); return i < 0 ? NIL : new SOpt(i); });
          case 'sorted': return new SNative(name, args => new SArr(this.sortItems(it.map(copy), args, line), o.et));
          case 'sort': return mut(args => { const s = this.sortItems(it.slice(), args, line); it.splice(0, it.length, ...s); return null; });
          case 'reversed': return new SNative(name, () => new SArr(it.slice().reverse().map(copy), o.et));
          case 'reverse': return mut(() => { it.reverse(); return null; });
          case 'shuffled': return new SNative(name, () => { const a = it.map(copy); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return new SArr(a, o.et); });
          case 'shuffle': return mut(() => { for (let i = it.length - 1; i > 0; i--) { const j = Math.floor(this.rand() * (i + 1)); [it[i], it[j]] = [it[j], it[i]]; } return null; });
          case 'randomElement': return new SNative(name, () => it.length ? new SOpt(it[Math.floor(this.rand() * it.length)]) : NIL);
          case 'map': return new SNative(name, args => { const fn = fnArg(args, 0); return new SArr(it.map(x => copy(call1(fn, x)))); });
          case 'compactMap': return new SNative(name, args => { const fn = fnArg(args, 0); return new SArr(it.map(x => call1(fn, x)).filter(x => x !== NIL).map(x => x instanceof SOpt ? x.v : x)); });
          case 'filter': return new SNative(name, args => { const fn = fnArg(args, 0); return new SArr(it.filter(x => this.truth(call1(fn, x), line)).map(copy), o.et); });
          case 'reduce': return new SNative(name, args => { let acc = args[0].v; const fn = fnArg(args, 1); it.forEach(x => { acc = call1(fn, acc, x); }); return acc; });
          case 'forEach': return new SNative(name, args => { const fn = fnArg(args, 0); it.forEach(x => call1(fn, x)); return null; });
          case 'min': case 'max': return new SNative(name, () => { if (!it.length) return NIL; let b = it[0]; it.forEach(x => { if (name === 'min' ? num(x) < num(b) || (typeof x === 'string' && x < b) : num(x) > num(b) || (typeof x === 'string' && x > b)) b = x; }); return new SOpt(b); });
          case 'joined': return new SNative(name, args => { if (it.some(x => typeof x !== 'string')) throw new SwErr('type', 'joined only works on an array of Strings', line); return it.join(args[0] ? arg(args, 0, 'separator') : ''); });
          case 'enumerated': return new SNative(name, () => new SArr(it.map((x, i) => new STuple([i, copy(x)], ['offset', 'element']))));
          case 'swapAt': return mut(args => { const i = args[0].v, j = args[1].v; if (i < 0 || i >= it.length) throw idxErr(i, o, line); if (j < 0 || j >= it.length) throw idxErr(j, o, line); [it[i], it[j]] = [it[j], it[i]]; return null; });
          case 'prefix': return new SNative(name, args => new SArr(it.slice(0, args[0].v).map(copy), o.et));
          case 'suffix': return new SNative(name, args => new SArr(it.slice(Math.max(0, it.length - args[0].v)).map(copy), o.et));
          case 'dropFirst': return new SNative(name, args => new SArr(it.slice(args.length ? args[0].v : 1).map(copy), o.et));
          case 'dropLast': return new SNative(name, args => new SArr(it.slice(0, it.length - (args.length ? args[0].v : 1)).map(copy), o.et));
          case 'allSatisfy': return new SNative(name, args => it.every(x => this.truth(call1(fnArg(args, 0), x), line)));
          case 'append(contentsOf:)': break;
        }
        throw new SwErr('member', "value of type '" + typeOf(o) + "' has no member '" + name + "'" + (name === 'length' || name === 'size' ? '. Use .count' : name === 'push' ? '. Use .append' : ''), line);
      }
      if (o instanceof SDict) {
        switch (name) {
          case 'count': return o.m.size;
          case 'isEmpty': return o.m.size === 0;
          case 'keys': return new SArr([...o.m.values()].map(x => x[0]), o.kt);
          case 'values': return new SArr([...o.m.values()].map(x => copy(x[1])), o.vt);
          case 'removeValue': return mut(args => { const h = hashkey(arg(args, 0, 'forKey'), line); if (!o.m.has(h)) return NIL; const v = o.m.get(h)[1]; o.m.delete(h); return new SOpt(v); });
          case 'updateValue': return mut(args => { const v = args[0].v, k = arg(args, 1, 'forKey'), h = hashkey(k, line); const old = o.m.has(h) ? new SOpt(o.m.get(h)[1]) : NIL; o.m.set(h, [k, copy(v)]); return old; });
          case 'removeAll': return mut(() => { o.m.clear(); return null; });
          case 'sorted': return new SNative(name, args => new SArr(this.sortItems([...o.m.values()].map(([k, v]) => new STuple([k, copy(v)], ['key', 'value'])), args, line)));
          case 'first': return o.m.size ? new SOpt(new STuple([...[...o.m.values()][0]], ['key', 'value'])) : NIL;
          case 'forEach': return new SNative(name, args => { [...o.m.values()].forEach(([k, v]) => call1(args[0].v, new STuple([k, v], ['key', 'value']))); return null; });
          case 'mapValues': return new SNative(name, args => { const d = new SDict(o.kt); for (const [h, [k, v]] of o.m) d.m.set(h, [k, call1(args[0].v, v)]); return d; });
          case 'filter': return new SNative(name, args => { const d = new SDict(o.kt, o.vt); for (const [h, [k, v]] of o.m) if (this.truth(call1(args[0].v, new STuple([k, v], ['key', 'value'])), line)) d.m.set(h, [k, copy(v)]); return d; });
        }
        throw new SwErr('member', "value of type '" + typeOf(o) + "' has no member '" + name + "'", line);
      }
      if (typeof o === 'string') {
        switch (name) {
          case 'count': return [...o].length;
          case 'isEmpty': return o.length === 0;
          case 'first': return o.length ? new SOpt([...o][0]) : NIL;
          case 'last': return o.length ? new SOpt([...o].pop()) : NIL;
          case 'uppercased': return new SNative(name, () => o.toUpperCase());
          case 'lowercased': return new SNative(name, () => o.toLowerCase());
          case 'capitalized': return o.replace(/\b\w/g, c => c.toUpperCase());
          case 'hasPrefix': return new SNative(name, a => o.startsWith(a[0].v));
          case 'hasSuffix': return new SNative(name, a => o.endsWith(a[0].v));
          case 'contains': return new SNative(name, a => o.includes(a[0].v));
          case 'reversed': return new SNative(name, () => { const r = new SArr([...o].reverse(), 'Character'); r.chars = true; return r; });
          case 'split': return new SNative(name, a => new SArr(o.split(arg(a, 0, 'separator')).filter(x => x !== ''), 'String'));
          case 'replacingOccurrences': return new SNative(name, a => o.split(arg(a, 0, 'of')).join(arg(a, 1, 'with')));
          case 'trimmingCharacters': return new SNative(name, () => o.trim());
          case 'dropFirst': return new SNative(name, a => [...o].slice(a.length ? a[0].v : 1).join(''));
          case 'dropLast': return new SNative(name, a => { const c = [...o]; return c.slice(0, c.length - (a.length ? a[0].v : 1)).join(''); });
          case 'prefix': return new SNative(name, a => [...o].slice(0, a[0].v).join(''));
          case 'suffix': return new SNative(name, a => { const c = [...o]; return c.slice(Math.max(0, c.length - a[0].v)).join(''); });
          case 'sorted': return new SNative(name, () => new SArr([...o].sort(), 'Character'));
          case 'map': return new SNative(name, a => new SArr([...o].map(ch => call1(a[0].v, ch))));
          case 'filter': return new SNative(name, a => [...o].filter(ch => this.truth(call1(a[0].v, ch), line)).join(''));
          case 'append': return mut(a => { throw new SwErr('string', 'to add to a String, write word += "more"', line); });
          case 'isNumber': case 'isLetter': case 'isUppercase': case 'isLowercase': case 'isWhitespace':
            return ({ isNumber: /^\d$/, isLetter: /^\p{L}$/u, isUppercase: /^\p{Lu}$/u, isLowercase: /^\p{Ll}$/u, isWhitespace: /^\s$/ })[name].test(o);
        }
        throw new SwErr('member', "value of type 'String' has no member '" + name + "'" + (name === 'length' ? '. Use .count' : name === 'upper' || name === 'toUpperCase' ? '. Use .uppercased()' : ''), line);
      }
      if (isInt(o) || isDbl(o)) {
        const x = num(o);
        switch (name) {
          case 'isMultiple': return new SNative(name, a => x % arg(a, 0, 'of') === 0);
          case 'rounded': return new SNative(name, () => D(Math.round(x)));
          case 'squareRoot': return new SNative(name, () => D(Math.sqrt(x)));
          case 'truncatingRemainder': return new SNative(name, a => D(x % num(arg(a, 0, 'dividingBy'))));
          case 'magnitude': return isInt(o) ? Math.abs(x) : D(Math.abs(x));
          case 'isEven': break;
          case 'description': return desc(o);
        }
        throw new SwErr('member', "value of type '" + typeOf(o) + "' has no member '" + name + "'", line);
      }
      if (o instanceof SRange) {
        switch (name) {
          case 'count': return Math.max(0, (o.closed ? o.b + 1 : o.b) - o.a);
          case 'contains': return new SNative(name, a => { const v = num(a[0].v); return v >= o.a && (o.closed ? v <= o.b : v < o.b); });
          case 'reversed': return new SNative(name, () => new SArr(this.iterate(o, line).reverse(), 'Int'));
          case 'map': return new SNative(name, a => new SArr(this.iterate(o, line).map(x => copy(call1(a[0].v, x)))));
          case 'filter': return new SNative(name, a => new SArr(this.iterate(o, line).filter(x => this.truth(call1(a[0].v, x), line)), 'Int'));
          case 'reduce': return new SNative(name, a => { let acc = a[0].v; this.iterate(o, line).forEach(x => { acc = call1(a[1].v, acc, x); }); return acc; });
          case 'forEach': return new SNative(name, a => { this.iterate(o, line).forEach(x => call1(a[0].v, x)); return null; });
          case 'lowerBound': return o.a;
          case 'upperBound': return o.b;
        }
      }
      if (typeof o === 'boolean' && name === 'toggle') return mut(() => { const pl = this.lastRecv; if (pl) pl.set(!pl.get()); return null; });
      throw new SwErr('member', "value of type '" + typeOf(o) + "' has no member '" + name + "'", line);
    }
    sortItems(items, args, line) {
      let cmp;
      if (args.length) {
        const fn = args[0].v;
        cmp = (a, b) => (this.truth(this.callFn(fn, [{ label: null, v: a }, { label: null, v: b }], line), line) ? -1 : this.truth(this.callFn(fn, [{ label: null, v: b }, { label: null, v: a }], line), line) ? 1 : 0);
      } else {
        if (items.some(x => !(isInt(x) || isDbl(x) || typeof x === 'string'))) throw new SwErr('type', 'sorted() without a rule needs numbers or Strings. For other things give a rule: sorted { $0.score < $1.score }', line);
        cmp = (a, b) => (typeof a === 'string' ? (a < b ? -1 : a > b ? 1 : 0) : num(a) - num(b));
      }
      return items.map((x, i) => [x, i]).sort((p2, q) => cmp(p2[0], q[0]) || p2[1] - q[1]).map(x => x[0]);
    }

    callExpr(e, f) {
      const line = e.line;
      // evaluate the thing being called, keeping track of the receiver for mutating methods
      let fn, recv = null;
      if (e.f.k === 'mem' && !e.f.opt && e.f.v.k !== 'super') {
        const ownerVal = this.ev(e.f.v, f);
        try { recv = this.place(e.f.v, f, line, true); } catch (err) { recv = null; }
        fn = this.memberOf(ownerVal, e.f, f, line);
        if (typeof ownerVal === 'boolean' && e.f.name === 'toggle') { if (!recv) throw new SwErr('let', 'toggle needs a variable', line); if (recv.isLet) throw new SwErr('let', this.lockedMsg(recv, "use mutating member 'toggle'"), line); recv.set(!ownerVal); return null; }
      } else fn = this.ev(e.f, f);
      const args = e.args.map(a => ({ label: a.label, v: this.ev(a.e, f), node: a.e, trailing: a.trailing }));
      const chained = e.f.k === 'mem' && (e.f.opt || inChain(e.f.v));
      if (chained && fn === NIL) return NIL;
      let r;
      if (fn instanceof SNative) { this.lastRecv = recv; r = fn.fn(args, { recv, line }); }
      else r = this.callFn(fn, args, line, { recv, node: e, frame: f });
      if (chained && r !== null && r !== NIL && !(r instanceof SOpt)) r = new SOpt(r);
      return r;
    }

    checkLabels(fnName, params, args, line) {
      // match argument labels to parameters, in order, with defaults allowed to be skipped
      const out = []; let ai = 0;
      for (const pp of params) {
        const a = args[ai];
        if (a && (a.label === pp.label || (a.trailing && pp.type && /->/.test(pp.type)))) { out.push(a); ai++; continue; }
        if (pp.def) { out.push(null); continue; }
        if (!a) throw new SwErr('label', "missing argument for parameter " + (pp.label ? "'" + pp.label + ":'" : '#' + (out.length + 1)) + ' in call to ' + fnName, line);
        if (pp.label && !a.label) throw new SwErr('label', "missing argument label '" + pp.label + ":' in call. Write " + fnName + '(' + pp.label + ': ...)', line);
        if (!pp.label && a.label) throw new SwErr('label', "extraneous argument label '" + a.label + ":' in call: this parameter has _ before it, so leave the label out", line);
        throw new SwErr('label', "incorrect argument label in call (have '" + a.label + ":', expected '" + pp.label + ":')", line);
      }
      if (ai < args.length) throw new SwErr('label', 'extra argument in call to ' + fnName + ': it takes ' + params.length + ' value' + (params.length === 1 ? '' : 's'), line);
      return out;
    }

    callFn(fn, args, line, ctx) {
      ctx = ctx || {};
      if (fn instanceof SNative) return fn.fn(args, { recv: ctx.recv, line });
      if (fn instanceof SType) return fn.conv ? fn.conv(args) : this.construct(fn, args, line, ctx);
      if (fn instanceof SBound) {
        if (fn.self instanceof SType) return this.invoke(fn.fn, args, line, { self: fn.self, isStatic: true });
        // a mutating method on a struct kept in a let can't run
        if (fn.fn.mutating && fn.self instanceof SObj && fn.self.t.kind === 'struct' && ctx.recv && ctx.recv.isLet) throw new SwErr('let', this.lockedMsg(ctx.recv, "use mutating member '" + fn.fn.name + "'"), line);
        return this.invoke(fn.fn, args, line, { self: fn.self });
      }
      if (fn instanceof SFunc) return this.invoke(fn, args, line, { self: fn.self });
      throw new SwErr('call', "cannot call value of non-function type '" + typeOf(fn) + "'", line);
    }

    invoke(fn, args, line, o) {
      if (this.stack.length > 150) throw new SwErr('recursion', 'the function kept calling itself and never stopped', line, true);
      const sc = new Scope(fn.env || this.global);
      const self = o.self;
      let params = fn.params;
      if (fn.isClosure) {
        if (!params) { // shorthand $0, $1
          args.forEach((a, i) => sc.vars.set('$' + i, { v: copy(a.v), type: typeOf(a.v), isLet: true, param: true }));
        } else {
          if (args.length !== params.length) throw new SwErr('label', 'this closure takes ' + params.length + ' value' + (params.length === 1 ? '' : 's') + ' but was given ' + args.length, line);
          params.forEach((pp, i) => sc.vars.set(pp.name, { v: this.fit(copy(args[i].v), pp.type, args[i].node, line, 'a parameter'), type: pp.type || typeOf(args[i].v), isLet: true, param: true }));
        }
      } else {
        const matched = this.checkLabels(fn.name, params, args, line);
        params.forEach((pp, i) => {
          const a = matched[i];
          const v = a ? this.fit(copy(a.v), pp.type, a.node, line, 'a parameter') : this.fit(this.ev(pp.def, { scope: this.global, base: this.global }), pp.type, pp.def, line, 'a parameter');
          sc.vars.set(pp.name, { v, type: pp.type, isLet: true, param: true });
        });
      }
      const isStructSelf = self instanceof SObj && self.t.kind === 'struct';
      if (self instanceof SObj || self instanceof SEnum) sc.vars.set('self', { v: self, type: self.t.name, isLet: !fn.mutating, hidden: self instanceof SEnum, selfImm: isStructSelf && !fn.mutating && !fn.isInit });
      const same = this.stack.filter(x => x.fn === fn).length;
      const nm = fn.isClosure ? 'closure' : (self instanceof SObj || self instanceof SEnum ? (fn.isInit ? self.t.name + '.init' : self.t.name + '.' + fn.name) : fn.name);
      const fr = { name: nm, base: sc, scope: sc, fn, self: fn.isClosure ? fn.self : self, immutableSelf: isStructSelf && !fn.mutating && !fn.isInit, cls: fn.owner || null, args: [...sc.vars].filter(([k, b]) => !b.hidden).map(([k, b]) => k + ': ' + dbg(b.v)).join(', '), doll: same + 1 };
      const single = fn.body.length === 1 && fn.body[0].k === 'expr';
      if (fn.isClosure && !params && fn.body.length <= 1) { /* keep $0 closures quiet, they run inside map or filter */ }
      this.stack.push(fr);
      const callerLine = this.curLine;
      const quietClosure = fn.isClosure && single;
      if (quietClosure) this.quiet++;
      let ret;
      try {
        if (!quietClosure) this.record(fn.line, { kind: 'call', name: nm });
        ret = this.runBody(fn.body, fr, fn.isInit ? null : fn.ret, fn.line, fn.isClosure ? 'closure' : 'function', !fn.ret && !fn.isClosure);
        fr.ret = ret === null || ret === undefined ? undefined : ret;
        if (!quietClosure) this.record(this.curLine, { kind: 'return', name: nm, value: ret === null || ret === undefined ? '()' : dbg(ret) });
      } finally {
        if (quietClosure) this.quiet--;
        this.stack.pop();
        this.curLine = callerLine;
      }
      return ret;
    }

    runBody(body, fr, retType, line, what, isVoid) {
      const single = body.length === 1 && body[0].k === 'expr';
      if (single && (retType || what === 'closure' || what === 'computed property')) {
        const v = this.ev(body[0].e, fr);
        this.record(body[0].line, { kind: 'line' });
        return retType ? this.fit(v, retType, body[0].e, body[0].line, 'the return value') : v;
      }
      try { this.block(body, fr, true); }
      catch (e) {
        if (e instanceof Ret) {
          if (isVoid && e.v !== null && e.v !== undefined) throw new SwErr('return', "unexpected non-void return value in void function: add -> " + typeOf(e.v) + ' after the ( ) to say what it gives back', this.curLine);
          if (retType && (e.v === null || e.v === undefined) && retType !== 'Void') throw new SwErr('return', "non-void function should return a value of type '" + retType + "'", this.curLine);
          return retType ? this.fit(e.v, retType, null, this.curLine, 'the return value') : e.v;
        }
        throw e;
      }
      if (retType && retType !== 'Void' && retType !== '()') throw new SwErr('return', "missing return in " + what + " expected to return '" + retType + "'", line);
      return null;
    }

    defineFunc(s, f, sc, early) {
      if (early && sc.vars.has(s.name) && sc.vars.get(s.name).v instanceof SFunc && sc.vars.get(s.name).v.decl === s) return;
      const fn = new SFunc({ name: s.name, params: s.params, ret: s.ret, body: s.body, env: sc, line: s.line, decl: s, mutating: s.mutating });
      sc.vars.set(s.name, { v: fn, type: 'func', isLet: true });
    }

    defineType(s, sc) {
      if (this.types.has(s.name) && this.types.get(s.name).decl === s) return this.types.get(s.name);
      const t = new SType({ name: s.name, kind: s.kind, decl: s, methods: new Map(), smethods: new Map(), statics: new Map(), stored: [], computed: new Set(), computedDecl: new Map(), inits: [], cases: [], sup: null });
      if (s.kind === 'class' && s.supers.length && this.types.has(s.supers[0]) && this.types.get(s.supers[0]).kind === 'class') t.sup = this.types.get(s.supers[0]);
      if (s.kind === 'class' && s.supers.length && !t.sup && /^[A-Z]/.test(s.supers[0]) && !['Identifiable', 'ObservableObject', 'Equatable', 'Hashable', 'Codable', 'CustomStringConvertible', 'Comparable'].includes(s.supers[0])) throw new SwErr('name', "cannot find type '" + s.supers[0] + "' in scope: define class " + s.supers[0] + ' first', s.line);
      if (s.kind === 'enum') {
        let nextRaw = 0;
        t.cases = s.cases.map(c => { let raw; if (s.rawType === 'Int') { raw = c.raw ? c.raw.v : nextRaw; nextRaw = raw + 1; } else if (s.rawType === 'String') raw = c.raw ? c.raw.parts.join('') : c.name; else if (s.rawType === 'Double') raw = c.raw ? D(c.raw.v) : undefined; return { name: c.name, rawV: raw }; });
      }
      for (const m of s.members) {
        if (m.k === 'func') {
          const fn = new SFunc({ name: m.name, params: m.params, ret: m.ret, body: m.body, env: sc, line: m.line, mutating: m.mutating || s.kind === 'class', owner: t });
          if (m.mutating && s.kind !== 'struct' && s.kind !== 'enum') throw new SwErr('syntax', "'mutating' is only for structs and enums: class methods can always change their properties", m.line);
          (m.isStatic ? t.smethods : t.methods).set(m.name, fn);
        } else if (m.k === 'init') {
          t.inits.push(new SFunc({ name: 'init', params: m.params, body: m.body, env: sc, line: m.line, isInit: true, mutating: true, owner: t }));
        } else if (m.k === 'decl') {
          for (const it of m.items) {
            if (it.getter) { t.computed.add(it.pat); t.computedDecl.set(it.pat, { name: it.pat, body: it.getter, type: it.type, line: m.line }); continue; }
            if (m.isStatic) { const v = it.init ? this.fit(this.ev(it.init, { scope: sc, base: sc }), it.type, it.init, m.line, 'a property') : undefined; t.statics.set(it.pat, { v, type: it.type || typeOf(v), isLet: m.kw === 'let' }); continue; }
            t.stored.push({ name: it.pat, type: it.type, init: it.init, isLet: m.kw === 'let', line: m.line, state: m.attrs.includes('@State') || m.attrs.includes('@Published') });
          }
        } else if (m.k === 'type') this.defineType(m, sc);
      }
      if (s.kind === 'class' && !t.inits.length) {
        const need = t.stored.filter(p2 => !p2.init && !isOptT(p2.type));
        if (need.length && !t.sup) throw new SwErr('init', "class '" + s.name + "' has no initializers: give " + need.map(x => x.name).join(' and ') + " starting values, or write an init", s.line);
      }
      this.types.set(s.name, t);
      return t;
    }

    construct(t, args, line, ctx) {
      if (t.kind === 'enum') {
        if (args.length === 1 && args[0].label === 'rawValue') { const c = t.cases.find(c2 => eq(c2.rawV, args[0].v)); return c ? new SOpt(new SEnum(t, c.name, c.rawV)) : NIL; }
        throw new SwErr('call', "an enum value is made with a dot, like " + t.name + '.' + (t.cases[0] ? t.cases[0].name : 'name'), line);
      }
      const o = new SObj(t);
      // stored properties with starting values, parent class first
      const chain = []; for (let c = t; c; c = c.sup) chain.unshift(c);
      for (const c of chain) for (const p2 of c.stored) {
        let v;
        if (p2.init) v = this.fit(copy(this.ev(p2.init, { scope: this.global, base: this.global })), p2.type, p2.init, p2.line, 'a property');
        else if (isOptT(p2.type) && !p2.isLet) v = NIL;
        o.props.set(p2.name, { v, type: p2.type || (v !== undefined ? typeOf(v) : null), isLet: p2.isLet, state: p2.state });
      }
      let init = t.inits.length ? this.pickInit(t.inits, args, t, line) : null;
      if (!init && t.kind === 'class') { for (let c = t.sup; c && !init; c = c.sup) if (c.inits.length) init = this.pickInit(c.inits, args, t, line); }
      if (init) {
        // let properties may be set once inside init
        const lets = [...o.props].filter(([, b]) => b.isLet && b.v === undefined);
        lets.forEach(([, b]) => { b.isLet = false; b.wasLet = true; });
        this.invoke(init, args, line, { self: o });
        [...o.props].forEach(([k, b]) => { if (b.wasLet) { b.isLet = true; delete b.wasLet; } });
      } else {
        if (t.kind === 'class' && args.length) throw new SwErr('init', "class '" + t.name + "' has no init that takes values: write an init(...) inside the class", line);
        // memberwise init for structs: every stored property, in order, by label; ones with starting values may be left out
        const ps = t.stored.filter(p2 => !(p2.isLet && p2.init)).map(p2 => ({ label: p2.name, name: p2.name, type: p2.type || (o.props.get(p2.name).type), def: p2.init || (isOptT(p2.type) ? { k: 'nil', line } : null) }));
        const matched = this.checkLabels(t.name, ps, args, line);
        ps.forEach((pp, i) => { const a = matched[i]; if (a) o.props.get(pp.name).v = this.fit(copy(a.v), pp.type, a.node, line, 'a property'); if (o.props.get(pp.name).type === null) o.props.get(pp.name).type = typeOf(o.props.get(pp.name).v); });
      }
      for (const [k, b] of o.props) if (b.v === undefined) throw new SwErr('init', "return from initializer without giving '" + k + "' a value: every property needs a value when " + t.name + ' is made', line);
      return o;
    }
    pickInit(inits, args, t, line) {
      if (inits.length === 1) return inits[0];
      for (const i of inits) { try { this.checkLabels('init', i.params, args, line); return i; } catch (e) { /* try next */ } }
      return inits[0];
    }

    makeNatives() {
      const m = new Map();
      const def = (n, fn) => m.set(n, new SNative(n, fn));
      const self = this;
      def('print', (args) => {
        let sep = ' ', term = '\n';
        const vals = [];
        for (const a of args) { if (a.label === 'separator') sep = a.v; else if (a.label === 'terminator') term = a.v; else vals.push(a.v); }
        self.out += vals.map(desc).join(sep) + term;
        return null;
      });
      def('min', a => a.reduce((b, x) => num(x.v) < num(b) ? x.v : b, a[0].v));
      def('max', a => a.reduce((b, x) => num(x.v) > num(b) ? x.v : b, a[0].v));
      def('abs', a => isDbl(a[0].v) ? D(Math.abs(a[0].v.v)) : Math.abs(a[0].v));
      def('sqrt', a => D(Math.sqrt(num(a[0].v))));
      def('pow', a => D(Math.pow(num(a[0].v), num(a[1].v))));
      def('floor', a => D(Math.floor(num(a[0].v))));
      def('ceil', a => D(Math.ceil(num(a[0].v))));
      def('round', a => D(Math.round(num(a[0].v))));
      def('stride', a => {
        const from = num(a[0].v), to = num(a[1].v), by = num(a[2].v), thr = a[1].label === 'through';
        if (by === 0) throw new SwErr('range', 'stride by 0 would never end', this.curLine, true);
        const o = []; const isD = a.some(x => isDbl(x.v));
        for (let x = from; by > 0 ? (thr ? x <= to + 1e-9 : x < to - 1e-9) : (thr ? x >= to - 1e-9 : x > to + 1e-9); x += by) o.push(isD ? D(+x.toFixed(10)) : x);
        return new SArr(o, isD ? 'Double' : 'Int');
      });
      def('type', a => typeOf(a[0].v));
      def('zip', a => new SArr(a[0].v.items.slice(0, Math.min(a[0].v.items.length, a[1].v.items.length)).map((x, i) => new STuple([x, a[1].v.items[i]]))));
      def('readLine', () => { throw new SwErr('nohere', 'readLine() needs a keyboard, which this page cannot show. Give the value directly instead, like let age = 15', self.curLine); });
      // type names used as functions: Int("12"), String(5), Double(3)
      const conv = (name, fn) => { const t = new SType({ name, kind: 'builtin', methods: new Map(), smethods: new Map(), statics: new Map(), stored: [], computed: new Set(), computedDecl: new Map(), inits: [], cases: [], conv: fn }); m.set(name, t); return t; };
      const IntT = conv('Int', a => { const v = a[0].v; if (typeof v === 'string') { return /^[+-]?\d+$/.test(v) ? new SOpt(parseInt(v, 10)) : NIL; } if (isDbl(v)) return Math.trunc(v.v); if (typeof v === 'boolean') throw new SwErr('type', 'Int(true) does not work in Swift: use b ? 1 : 0', self.curLine); if (v instanceof SOpt) throw new SwErr('optional', 'unwrap the optional before turning it into an Int', self.curLine); return v; });
      IntT.smethods.set('random', new SNative('random', a => { const r = a[0].v; if (!(r instanceof SRange)) throw new SwErr('type', 'Int.random needs a range, like Int.random(in: 1...6)', self.curLine); const hi = r.closed ? r.b : r.b - 1; return r.a + Math.floor(self.rand() * (hi - r.a + 1)); }));
      IntT.statics.set('max', { v: 9223372036854775807, type: 'Int' }); IntT.statics.set('min', { v: -9223372036854775808, type: 'Int' });
      const DblT = conv('Double', a => { const v = a[0].v; if (typeof v === 'string') return /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(v.trim()) ? new SOpt(D(parseFloat(v))) : NIL; if (v instanceof SOpt) throw new SwErr('optional', 'unwrap the optional before turning it into a Double', self.curLine); return D(num(v)); });
      DblT.smethods.set('random', new SNative('random', a => { const r = a[0].v; return D(r.a + self.rand() * (r.b - r.a)); }));
      DblT.statics.set('pi', { v: D(Math.PI), type: 'Double' });
      conv('String', a => { const v = a[0].v; if (v instanceof SArr) return v.items.map(desc).join(''); return desc(v); });
      conv('Bool', a => { const v = a[0].v; if (typeof v === 'string') return v === 'true' ? new SOpt(true) : v === 'false' ? new SOpt(false) : NIL; return v; });
      conv('Character', a => a[0].v);
      conv('Array', a => a.length ? new SArr(self.iterate(a[0].v, self.curLine)) : new SArr([]));
      conv('Float', a => D(num(a[0].v)));
      conv('CGFloat', a => D(num(a[0].v)));
      m.get('Bool').smethods.set('random', new SNative('random', () => self.rand() < 0.5));
      // SwiftUI building blocks (drawn by swiftui.js)
      const V = (kind, fn) => def(kind, (a) => fn(a));
      const closureKids = (c) => {
        if (!c) return [];
        const saved = self.viewItems; self.viewItems = [];
        try { const r = self.callFn(c, [], self.curLine); return self.viewItems.length ? self.viewItems : (r instanceof SView ? [r] : []); } finally { self.viewItems = saved; }
      };
      V('Text', a => new SView('Text', { text: desc(a[0] ? a[0].v : '') }));
      V('Image', a => new SView('Image', { name: a[0] ? desc(a[0].v) : '', system: a[0] && a[0].label === 'systemName' }));
      V('Button', a => { const text = a.find(x => x.label === null && !(x.v instanceof SFunc)); let act = a.find(x => x.label === 'action'); let labelFn = a.find(x => x.label === 'label'); const tr = a.find(x => x.trailing); if (act && tr && !labelFn) labelFn = tr; if (!act) act = tr || a.find(x => x.v instanceof SFunc && x !== labelFn); return new SView('Button', { text: text ? desc(text.v) : '', action: act ? act.v : null, children: labelFn ? closureKids(labelFn.v) : [] }); });
      V('TextField', a => new SView('TextField', { text: desc(a[0].v), bind: a[1] ? a[1].v : null }));
      ['VStack', 'HStack', 'ZStack', 'List', 'Form', 'Group', 'NavigationStack', 'NavigationView', 'ScrollView', 'Section'].forEach(k => V(k, a => { const c = a.find(x => x.v instanceof SFunc); const opts = {}; a.forEach(x => { if (x.label) opts[x.label] = x.v; }); return new SView(k, { children: closureKids(c && c.v), opts }); }));
      ['Spacer', 'Divider'].forEach(k => V(k, () => new SView(k, {})));
      ['Circle', 'Rectangle', 'Capsule'].forEach(k => V(k, () => new SView(k, {})));
      V('RoundedRectangle', a => new SView('RoundedRectangle', { r: a[0] ? num(a[0].v) : 10 }));
      V('Toggle', a => new SView('Toggle', { text: desc(a[0].v), bind: a[1] ? a[1].v : null }));
      V('ForEach', a => { const src = a[0].v, fn = a.find(x => x.v instanceof SFunc).v; const items = self.iterate(src, self.curLine); const kids = []; items.forEach(x => { const saved = self.viewItems; self.viewItems = []; try { self.callFn(fn, [{ label: null, v: x }], self.curLine); kids.push(...self.viewItems); } finally { self.viewItems = saved; } }); return new SView('Group', { children: kids }); });
      const Color = new SType({ name: 'Color', kind: 'builtin', methods: new Map(), smethods: new Map(), statics: new Map(), stored: [], computed: new Set(), computedDecl: new Map(), inits: [], cases: [], conv: a => new SEnum({ name: 'Color', cases: [] }, 'custom') });
      ['red', 'blue', 'green', 'orange', 'yellow', 'pink', 'purple', 'white', 'black', 'gray', 'teal', 'mint', 'indigo', 'cyan', 'brown', 'primary', 'secondary'].forEach(c => Color.statics.set(c, { v: new SEnum({ name: 'Color', cases: [] }, c), type: 'Color' }));
      m.set('Color', Color);
      return m;
    }
  }
  function inChain(n) { if (!n) return false; if (n.k === 'mem') return !!n.opt || inChain(n.v); if (n.k === 'call') return inChain(n.f); if (n.k === 'sub') return inChain(n.v); return false; }
  function idxErr(i, o, line) { return new SwErr('index', 'Index out of range: position ' + i + ' does not exist. This array has ' + o.items.length + ' item' + (o.items.length === 1 ? '' : 's') + ', numbered 0 to ' + (o.items.length - 1), line, true); }
  function nilErr(line) { return new SwErr('nil', 'Unexpectedly found nil while unwrapping an Optional value', line, true); }

  // ---------- values for the town ----------
  function serV(v, d) {
    const R = (() => { const r = dbg(v); return r.length > 80 ? r.slice(0, 77) + '...' : r; })();
    if (v === NIL || v === null || v === undefined) return { t: 'none', r: 'nil' };
    if (typeof v === 'boolean') return { t: 'bool', v, r: R };
    if (isInt(v)) return { t: 'int', v, r: R };
    if (isDbl(v)) return { t: 'float', v: v.v, r: R };
    if (typeof v === 'string') return { t: 'str', v: v.length > 200 ? v.slice(0, 200) : v, r: R };
    if (v instanceof SOpt) { const s = serV(v.v, d); s.opt = true; return s; }
    if (d > 3) return { t: 'other', r: R };
    if (v instanceof SArr) return { t: 'list', id: v.id, items: v.items.slice(0, 40).map(x => serV(x, d + 1)), more: Math.max(0, v.items.length - 40), r: R };
    if (v instanceof STuple) return { t: 'tuple', items: v.items.map(x => serV(x, d + 1)), r: R };
    if (v instanceof SDict) return { t: 'dict', id: v.id, items: [...v.m.values()].slice(0, 30).map(([k, x]) => [serV(k, d + 1), serV(x, d + 1)]), r: R };
    if (v instanceof SFunc) return { t: 'func', name: v.name, params: (v.params || []).map(p2 => p2.name), sig: v.isClosure ? '{ ' + ((v.params || []).map(p2 => p2.name).join(', ') || '$0') + ' in ... }' : 'func ' + v.name + '(' + v.params.map(p2 => (p2.label === null ? '_ ' : p2.label !== p2.name ? p2.label + ' ' : '') + p2.name + ': ' + p2.type).join(', ') + ')' + (v.ret ? ' -> ' + v.ret : ''), r: R };
    if (v instanceof SType) return { t: 'class', name: v.name, methods: [...v.methods.keys()], sig: v.kind + ' ' + v.name, kind: v.kind, r: R };
    if (v instanceof SObj) return { t: 'obj', id: v.id, cls: v.t.name, kind: v.t.kind, attrs: [...v.props].map(([k, b]) => { const s = serV(b.v, d + 1); if (b.isLet) s.c = true; return [k, s]; }), r: R };
    if (v instanceof SEnum) return { t: 'other', r: '.' + v.name, enumv: true };
    if (v instanceof SRange) return { t: 'range', r: R };
    if (v instanceof SView) return { t: 'other', r: v.kind };
    return { t: 'other', r: R };
  }

  function run(src, opts) { return new Interp(src, opts).run(); }

  const api = { run, parse, tokenize, SwErr, desc, dbg, typeOf, NIL, SView, SFunc, SObj, SOpt, Interp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiniSwift = api;
})(typeof window !== 'undefined' ? window : globalThis);
