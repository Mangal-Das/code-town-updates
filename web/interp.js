/* Mini Python: a small Python interpreter written in JavaScript.
   It runs a teaching subset of Python and records every step,
   so the town can animate what each line did. */
(function (root) {
  'use strict';

  class PyErr extends Error {
    constructor(type, msg, line) { super(msg); this.type = type; this.pmsg = msg; this.line = line; }
  }
  class Unsupported extends Error {}
  class PyFloat { constructor(v) { this.v = v; } }
  let ID = 1;
  class PyList { constructor(items) { this.items = items || []; this.id = ID++; } }
  class PyTuple { constructor(items) { this.items = items || []; } }
  class PyDict { constructor() { this.m = new Map(); this.id = ID++; } }
  class PySet { constructor() { this.m = new Map(); this.id = ID++; } }
  class PyFunc { constructor(o) { Object.assign(this, o); this.id = ID++; } }
  class PyBuiltin { constructor(name, fn) { this.name = name; this.fn = fn; } }
  class PyType { constructor(name) { this.name = name; } }
  class PyClass { constructor(name) { this.name = name; this.attrs = new Map(); this.id = ID++; } }
  class PyObj { constructor(cls) { this.cls = cls; this.attrs = new Map(); this.id = ID++; } }
  class PyBound { constructor(self, fn) { this.self = self; this.fn = fn; } }
  class PyRange { constructor(a, b, c) { this.a = a; this.b = b; this.c = c; } }
  class PyExc { constructor(type, msg) { this.type = type; this.msg = msg; } }

  const Break = { sig: 'break' }, Continue = { sig: 'continue' };
  class Ret { constructor(v) { this.v = v; } }

  // ---------- value helpers ----------
  const isInt = v => typeof v === 'number' || typeof v === 'boolean';
  const isNum = v => isInt(v) || v instanceof PyFloat;
  const nv = v => typeof v === 'boolean' ? (v ? 1 : 0) : (v instanceof PyFloat ? v.v : v);
  const F = x => new PyFloat(x);

  function typeName(v) {
    if (v === null || v === undefined) return 'NoneType';
    if (typeof v === 'boolean') return 'bool';
    if (typeof v === 'number') return 'int';
    if (typeof v === 'string') return 'str';
    if (v instanceof PyFloat) return 'float';
    if (v instanceof PyList) return 'list';
    if (v instanceof PyTuple) return 'tuple';
    if (v instanceof PyDict) return 'dict';
    if (v instanceof PySet) return 'set';
    if (v instanceof PyFunc) return 'function';
    if (v instanceof PyBuiltin) return 'builtin_function_or_method';
    if (v instanceof PyClass || v instanceof PyType) return 'type';
    if (v instanceof PyObj) return v.cls.name;
    if (v instanceof PyBound) return 'method';
    if (v instanceof PyRange) return 'range';
    if (v instanceof PyExc) return v.type;
    return 'object';
  }

  function fmtFloat(x) {
    if (x === Infinity) return 'inf';
    if (x === -Infinity) return '-inf';
    if (Number.isNaN(x)) return 'nan';
    if (Number.isInteger(x) && Math.abs(x) < 1e16) return x.toFixed(1);
    let s = String(x);
    if (s.includes('e')) s = s.replace(/e([+-])(\d)$/, 'e$10$2');
    return s;
  }

  function strRepr(s) {
    let q = "'";
    if (s.includes("'") && !s.includes('"')) q = '"';
    let body = s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/\t/g, '\\t');
    if (q === "'") body = body.replace(/'/g, "\\'");
    return q + body + q;
  }

  function repr(v, depth) {
    depth = depth || 0;
    if (depth > 6) return '...';
    if (v === null || v === undefined) return 'None';
    if (v === true) return 'True';
    if (v === false) return 'False';
    if (typeof v === 'number') return String(v);
    if (v instanceof PyFloat) return fmtFloat(v.v);
    if (typeof v === 'string') return strRepr(v);
    if (v instanceof PyList) return '[' + v.items.map(x => repr(x, depth + 1)).join(', ') + ']';
    if (v instanceof PyTuple) return v.items.length === 1 ? '(' + repr(v.items[0], depth + 1) + ',)' : '(' + v.items.map(x => repr(x, depth + 1)).join(', ') + ')';
    if (v instanceof PyDict) return '{' + [...v.m.values()].map(([k, x]) => repr(k, depth + 1) + ': ' + repr(x, depth + 1)).join(', ') + '}';
    if (v instanceof PySet) return v.m.size ? '{' + [...v.m.values()].map(x => repr(x, depth + 1)).join(', ') + '}' : 'set()';
    if (v instanceof PyFunc) return '<function ' + v.name + '>';
    if (v instanceof PyBuiltin) return '<built-in function ' + v.name + '>';
    if (v instanceof PyType) return "<class '" + v.name + "'>";
    if (v instanceof PyClass) return "<class '__main__." + v.name + "'>";
    if (v instanceof PyObj) return '<' + v.cls.name + ' object>';
    if (v instanceof PyBound) return '<bound method ' + v.fn.name + '>';
    if (v instanceof PyRange) return 'range(' + v.a + ', ' + v.b + (v.c !== 1 ? ', ' + v.c : '') + ')';
    if (v instanceof PyExc) return v.type + '(' + strRepr(v.msg) + ')';
    return String(v);
  }

  function truthy(v) {
    if (v === null || v === undefined || v === false) return false;
    if (v === true) return true;
    if (typeof v === 'number') return v !== 0;
    if (v instanceof PyFloat) return v.v !== 0;
    if (typeof v === 'string') return v.length > 0;
    if (v instanceof PyList || v instanceof PyTuple) return v.items.length > 0;
    if (v instanceof PyDict || v instanceof PySet) return v.m.size > 0;
    if (v instanceof PyRange) return rangeLen(v) > 0;
    return true;
  }

  function hashkey(v, line) {
    if (v === null) return 'N';
    if (isNum(v)) return 'n' + nv(v);
    if (typeof v === 'string') return 's' + v;
    if (v instanceof PyTuple) return 't(' + v.items.map(x => hashkey(x, line)).join(',') + ')';
    if (v instanceof PyObj || v instanceof PyFunc || v instanceof PyClass) return 'o' + v.id;
    throw new PyErr('TypeError', "unhashable type: '" + typeName(v) + "'", line);
  }

  function eq(a, b) {
    if (isNum(a) && isNum(b)) return nv(a) === nv(b);
    if (typeof a === 'string' || typeof b === 'string') return a === b;
    if (a === null || b === null) return a === b;
    if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) {
      return a.items.length === b.items.length && a.items.every((x, i) => eq(x, b.items[i]));
    }
    if (a instanceof PyDict && b instanceof PyDict) {
      if (a.m.size !== b.m.size) return false;
      for (const [k, [, x]] of a.m) { if (!b.m.has(k) || !eq(x, b.m.get(k)[1])) return false; }
      return true;
    }
    if (a instanceof PySet && b instanceof PySet) {
      if (a.m.size !== b.m.size) return false;
      for (const k of a.m.keys()) if (!b.m.has(k)) return false;
      return true;
    }
    return a === b;
  }

  function rangeLen(r) {
    if (r.c > 0) return Math.max(0, Math.ceil((r.b - r.a) / r.c));
    return Math.max(0, Math.ceil((r.a - r.b) / -r.c));
  }

  function sliceIdx(len, lo, hi, st, line) {
    st = st === null ? 1 : st;
    if (st === 0) throw new PyErr('ValueError', 'slice step cannot be zero', line);
    let start, stop;
    if (st > 0) {
      start = lo === null ? 0 : (lo < 0 ? Math.max(0, lo + len) : Math.min(lo, len));
      stop = hi === null ? len : (hi < 0 ? Math.max(0, hi + len) : Math.min(hi, len));
    } else {
      start = lo === null ? len - 1 : (lo < 0 ? Math.max(-1, lo + len) : Math.min(lo, len - 1));
      stop = hi === null ? -1 : (hi < 0 ? Math.max(-1, hi + len) : Math.min(hi, len - 1));
    }
    const out = [];
    if (st > 0) for (let i = start; i < stop; i += st) out.push(i);
    else for (let i = start; i > stop; i += st) out.push(i);
    return out;
  }

  function cmpVals(op, a, b, line) {
    if (isNum(a) && isNum(b)) { a = nv(a); b = nv(b); }
    else if (typeof a === 'string' && typeof b === 'string') { /* compare strings */ }
    else if ((a instanceof PyList && b instanceof PyList) || (a instanceof PyTuple && b instanceof PyTuple)) {
      const n = Math.min(a.items.length, b.items.length);
      for (let i = 0; i < n; i++) {
        if (!eq(a.items[i], b.items[i])) return cmpVals(op, a.items[i], b.items[i], line);
      }
      a = a.items.length; b = b.items.length;
    } else {
      throw new PyErr('TypeError', "'" + op + "' not supported between instances of '" + typeName(a) + "' and '" + typeName(b) + "'", line);
    }
    switch (op) { case '<': return a < b; case '>': return a > b; case '<=': return a <= b; default: return a >= b; }
  }

  // ---------- tokenizer ----------
  const KEYWORDS = new Set(['False', 'None', 'True', 'and', 'as', 'assert', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield']);
  const OPS = ['**=', '//=', '==', '!=', '<=', '>=', '//', '**', '+=', '-=', '*=', '/=', '%=', '->', '+', '-', '*', '/', '%', '<', '>', '=', '(', ')', '[', ']', '{', '}', ',', ':', '.', ';', '@', '&', '|', '^', '~'];

  function tokenize(src) {
    const lines = src.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
    const toks = [];
    const indents = [0];
    let depth = 0;
    const openers = [];
    let li = 0;
    while (li < lines.length) {
      let line = lines[li];
      const ln = li + 1;
      li++;
      let pos = 0;
      if (depth === 0) {
        const tr = line.trim();
        if (tr === '' || tr.startsWith('#')) continue;
        const ind = line.length - line.trimStart().length;
        const top = indents[indents.length - 1];
        if (ind > top) { indents.push(ind); toks.push({ t: 'INDENT', line: ln }); }
        else if (ind < top) {
          while (ind < indents[indents.length - 1]) { indents.pop(); toks.push({ t: 'DEDENT', line: ln }); }
          if (ind !== indents[indents.length - 1]) throw new PyErr('IndentationError', 'unindent does not match any outer indentation level', ln);
        }
        pos = ind;
      }
      let cont = false;
      while (pos < line.length) {
        const ch = line[pos];
        if (ch === ' ') { pos++; continue; }
        if (ch === '#') break;
        if (ch === '\\' && pos === line.length - 1) { cont = true; pos++; break; }
        // strings
        const sm = /^([fFrRbBuU]{0,2})('''|"""|'|")/.exec(line.slice(pos));
        if (sm && (sm[1] === '' || /^[A-Za-z]+$/.test(sm[1]))) {
          const prefix = sm[1].toLowerCase();
          const q = sm[2];
          let j = pos + sm[0].length;
          let val = '';
          const raw = prefix.includes('r');
          let closed = false;
          for (;;) {
            if (j >= line.length) {
              if (q.length === 3 && li < lines.length) { val += '\n'; line = lines[li]; li++; j = 0; continue; }
              break;
            }
            const c = line[j];
            if (c === '\\' && !raw && j + 1 < line.length) {
              const n = line[j + 1];
              const map = { n: '\n', t: '\t', '\\': '\\', "'": "'", '"': '"', '0': '\0' };
              val += map[n] !== undefined ? map[n] : '\\' + n;
              j += 2; continue;
            }
            if (line.startsWith(q, j)) { j += q.length; closed = true; break; }
            val += c; j++;
          }
          if (!closed) throw new PyErr('SyntaxError', 'this text has no closing quote mark (unterminated string)', ln);
          toks.push({ t: 'STR', v: val, f: prefix.includes('f'), line: ln });
          pos = j; continue;
        }
        const nm = /^(\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/.exec(line.slice(pos));
        if (nm && /[\d.]/.test(ch)) {
          if (!(ch === '.' && !/\d/.test(line[pos + 1] || ''))) {
            const s = nm[1].replace(/_/g, '');
            const isF = /[.eE]/.test(s);
            toks.push({ t: 'NUM', v: Number(s), f: isF, line: ln });
            pos += nm[1].length; continue;
          }
        }
        const idm = /^[A-Za-z_][A-Za-z0-9_]*/.exec(line.slice(pos));
        if (idm) { toks.push({ t: 'NAME', v: idm[0], line: ln }); pos += idm[0].length; continue; }
        const op = OPS.find(o => line.startsWith(o, pos));
        if (op) {
          if ('([{'.includes(op)) { depth++; openers.push({ op, line: ln }); }
          if (')]}'.includes(op)) {
            depth--;
            const o = openers.pop();
            if (!o || '([{'.indexOf(o.op) !== ')]}'.indexOf(op)) throw new PyErr('SyntaxError', "this '" + op + "' doesn't match an opening bracket", ln);
          }
          toks.push({ t: 'OP', v: op, line: ln });
          pos += op.length; continue;
        }
        if (ch === '!' ) throw new PyErr('SyntaxError', "Python writes 'not' or '!=' here, not a lone '!'", ln);
        throw new PyErr('SyntaxError', "invalid character '" + ch + "'", ln);
      }
      if (depth === 0 && !cont && toks.length && toks[toks.length - 1].t !== 'NEWLINE' && toks[toks.length - 1].t !== 'INDENT' && toks[toks.length - 1].t !== 'DEDENT') {
        toks.push({ t: 'NEWLINE', line: ln });
      }
    }
    if (depth > 0) { const o = openers[openers.length - 1]; throw new PyErr('SyntaxError', "'" + o.op + "' was never closed", o.line); }
    const last = toks.length ? toks[toks.length - 1].line : 1;
    if (toks.length && toks[toks.length - 1].t !== 'NEWLINE') toks.push({ t: 'NEWLINE', line: last });
    while (indents.length > 1) { indents.pop(); toks.push({ t: 'DEDENT', line: last }); }
    toks.push({ t: 'EOF', line: last });
    return toks;
  }

  // ---------- parser ----------
  function parse(src) {
    const toks = tokenize(src);
    let p = 0;
    const peek = (o) => toks[p + (o || 0)];
    const next = () => toks[p++];
    const isOp = (v, o) => { const t = peek(o); return t.t === 'OP' && t.v === v; };
    const isKw = (v, o) => { const t = peek(o); return t.t === 'NAME' && t.v === v; };
    function syn(msg, t) { t = t || peek(); throw new PyErr('SyntaxError', msg, t.line); }
    function expectOp(v, msg) { if (!isOp(v)) syn(msg || "expected '" + v + "'"); return next(); }
    function expectName() { const t = peek(); if (t.t !== 'NAME' || KEYWORDS.has(t.v)) syn('expected a name here'); p++; return t.v; }

    function file() {
      const body = [];
      while (peek().t !== 'EOF') {
        if (peek().t === 'NEWLINE') { p++; continue; }
        if (peek().t === 'INDENT') throw new PyErr('IndentationError', 'unexpected indent (this line starts further in than it should)', peek().line);
        body.push(...statement());
      }
      return body;
    }

    function block(kw, line) {
      if (!isOp(':')) syn("expected ':' at the end of the " + kw + " line");
      p++;
      if (peek().t !== 'NEWLINE') { return simpleLine(); }
      p++;
      if (peek().t !== 'INDENT') throw new PyErr('IndentationError', "expected an indented block after '" + kw + "' statement on line " + line, peek().line);
      p++;
      const body = [];
      while (peek().t !== 'DEDENT' && peek().t !== 'EOF') {
        if (peek().t === 'NEWLINE') { p++; continue; }
        if (peek().t === 'INDENT') throw new PyErr('IndentationError', 'unexpected indent (this line starts further in than it should)', peek().line);
        body.push(...statement());
      }
      if (peek().t === 'DEDENT') p++;
      return body;
    }

    function statement() {
      const t = peek();
      if (t.t === 'NAME') {
        switch (t.v) {
          case 'if': return [ifStmt()];
          case 'while': { p++; const test = expr(); const body = block('while', t.line); let orelse = []; if (isKw('else')) { const e = next(); orelse = block('else', e.line); } return [{ k: 'while', test, body, orelse, line: t.line }]; }
          case 'for': {
            p++;
            const target = targetList();
            if (!isKw('in')) syn("expected 'in' in the for line");
            p++;
            const iter = testlist();
            const body = block('for', t.line);
            let orelse = []; if (isKw('else')) { const e = next(); orelse = block('else', e.line); }
            return [{ k: 'for', target, iter, body, orelse, line: t.line }];
          }
          case 'def': {
            p++;
            const name = expectName();
            expectOp('(', "expected '(' after the function name");
            const params = paramList(')');
            expectOp(')');
            if (isOp('->')) { p++; expr(); }
            const body = block('def', t.line);
            return [{ k: 'def', name, params, body, line: t.line }];
          }
          case 'class': {
            p++;
            const name = expectName();
            const bases = [];
            if (isOp('(')) { p++; while (!isOp(')')) { bases.push(expr()); if (isOp(',')) p++; } p++; }
            const body = block('class', t.line);
            return [{ k: 'class', name, bases, body, line: t.line }];
          }
          case 'try': {
            p++;
            const body = block('try', t.line);
            const handlers = [];
            let fin = [];
            while (isKw('except')) {
              const et = next();
              let type = null, as = null;
              if (!isOp(':')) {
                type = expr();
                if (isKw('as')) { p++; as = expectName(); }
              }
              handlers.push({ type, as, body: block('except', et.line), line: et.line });
            }
            if (isKw('else')) { const e = next(); handlers.orelse = block('else', e.line); }
            if (isKw('finally')) { const e = next(); fin = block('finally', e.line); }
            if (!handlers.length && !fin.length) syn("a 'try' needs an 'except' part");
            return [{ k: 'try', body, handlers, fin, line: t.line }];
          }
          case 'elif': case 'else': case 'except':
            syn("this '" + t.v + "' has no matching 'if' or 'try' above it");
          case 'with': case 'yield': case 'nonlocal': case 'async': case 'await':
            throw new Unsupported(t.v);
        }
      }
      return simpleLine();
    }

    function ifStmt() {
      const t = next();
      const tests = [];
      const test = expr();
      tests.push({ test, body: block('if', t.line), line: t.line });
      let orelse = null;
      while (isKw('elif')) { const e = next(); const c = expr(); tests.push({ test: c, body: block('elif', e.line), line: e.line }); }
      if (isKw('else')) { const e = next(); orelse = { body: block('else', e.line), line: e.line }; }
      return { k: 'if', tests, orelse, line: t.line };
    }

    function simpleLine() {
      const out = [simple()];
      while (isOp(';')) { p++; if (peek().t === 'NEWLINE') break; out.push(simple()); }
      if (peek().t !== 'NEWLINE') {
        if (isOp('=')) syn("you can't put '=' here");
        syn('invalid syntax: Python did not expect "' + (peek().v || peek().t) + '" here');
      }
      p++;
      return out;
    }

    function simple() {
      const t = peek();
      const line = t.line;
      if (t.t === 'NAME') {
        switch (t.v) {
          case 'pass': p++; return { k: 'pass', line };
          case 'break': p++; return { k: 'break', line };
          case 'continue': p++; return { k: 'continue', line };
          case 'return': p++; return { k: 'return', value: peek().t === 'NEWLINE' || isOp(';') ? null : testlist(), line };
          case 'global': { p++; const names = [expectName()]; while (isOp(',')) { p++; names.push(expectName()); } return { k: 'global', names, line }; }
          case 'del': { p++; const targets = [expr()]; while (isOp(',')) { p++; targets.push(expr()); } return { k: 'del', targets, line }; }
          case 'import': case 'from': throw new Unsupported('import');
          case 'assert': { p++; const test = expr(); let msg = null; if (isOp(',')) { p++; msg = expr(); } return { k: 'assert', test, msg, line }; }
          case 'raise': { p++; const e = peek().t === 'NEWLINE' ? null : expr(); return { k: 'raise', e, line }; }
        }
      }
      const e = testlist();
      if (isOp('=')) {
        const targets = [e];
        let value;
        while (isOp('=')) { p++; value = testlist(); targets.push(value); }
        targets.pop();
        for (const tg of targets) checkTarget(tg);
        return { k: 'assign', targets, value, line };
      }
      const aug = ['+=', '-=', '*=', '/=', '//=', '%=', '**='];
      if (peek().t === 'OP' && aug.includes(peek().v)) {
        const op = next().v.slice(0, -1);
        checkTarget(e);
        const value = testlist();
        return { k: 'aug', target: e, op, value, line };
      }
      return { k: 'expr', e, line };
    }

    function checkTarget(e) {
      if (e.k === 'name' || e.k === 'sub' || e.k === 'attr') return;
      if (e.k === 'tuple' || e.k === 'list') { e.elts.forEach(checkTarget); return; }
      if (e.k === 'call') syn("you can't give a value to a function call. Did you mean '==' to compare?");
      if (e.k === 'num' || e.k === 'str' || e.k === 'const') syn("you can't give a value to a fixed value like this. The name goes on the left of '='");
      syn("you can't give a value to this. Put a name on the left of '='");
    }

    function targetList() {
      const first = bitor();
      if (!isOp(',')) return first;
      const elts = [first];
      while (isOp(',')) { p++; if (isKw('in')) break; elts.push(bitor()); }
      return { k: 'tuple', elts };
    }

    function paramList(close) {
      const params = [];
      while (!isOp(close) && !(close === ':' && isOp(':'))) {
        let star = '';
        if (isOp('*')) { p++; star = '*'; }
        else if (isOp('**')) { p++; star = '**'; }
        const name = expectName();
        if (isOp(':') && close === ')') { p++; expr(); }
        let def = null;
        if (isOp('=')) { p++; def = expr(); }
        params.push({ name, def, star });
        if (isOp(',')) p++; else break;
      }
      return params;
    }

    function testlist() {
      const first = expr();
      if (!isOp(',')) return first;
      const elts = [first];
      while (isOp(',')) {
        p++;
        if (peek().t === 'NEWLINE' || isOp('=') || isOp(')') || isOp(';')) break;
        elts.push(expr());
      }
      return { k: 'tuple', elts };
    }

    function expr() {
      if (isKw('lambda')) {
        p++;
        const params = paramList(':');
        expectOp(':');
        const body = expr();
        return { k: 'lambda', params, body };
      }
      const e = orExpr();
      if (isKw('if')) {
        p++;
        const test = orExpr();
        if (!isKw('else')) syn("this one-line if needs an 'else' part");
        p++;
        const orelse = expr();
        return { k: 'ifexp', test, body: e, orelse };
      }
      return e;
    }
    function orExpr() { let l = andExpr(); while (isKw('or')) { p++; l = { k: 'bool', op: 'or', l, r: andExpr() }; } return l; }
    function andExpr() { let l = notExpr(); while (isKw('and')) { p++; l = { k: 'bool', op: 'and', l, r: notExpr() }; } return l; }
    function notExpr() { if (isKw('not')) { p++; return { k: 'not', e: notExpr() }; } return comparison(); }
    function comparison() {
      const items = [bitor()];
      const ops = [];
      for (;;) {
        const t = peek();
        let op = null;
        if (t.t === 'OP' && ['<', '>', '==', '>=', '<=', '!='].includes(t.v)) { op = t.v; p++; }
        else if (isKw('in')) { op = 'in'; p++; }
        else if (isKw('not') && isKw('in', 1)) { op = 'not in'; p += 2; }
        else if (isKw('is')) { p++; if (isKw('not')) { p++; op = 'is not'; } else op = 'is'; }
        else if (t.t === 'OP' && t.v === '=' && false) { op = '='; }
        if (!op) break;
        ops.push(op); items.push(bitor());
      }
      return ops.length ? { k: 'cmp', ops, items } : items[0];
    }
    function bitor() { let l = arith(); while (isOp('|') || isOp('&') || isOp('^')) { const op = next().v; l = { k: 'bin', op, l, r: arith() }; } return l; }
    function arith() { let l = term(); while (isOp('+') || isOp('-')) { const op = next().v; l = { k: 'bin', op, l, r: term() }; } return l; }
    function term() { let l = factor(); while (isOp('*') || isOp('/') || isOp('//') || isOp('%') || isOp('@')) { const op = next().v; l = { k: 'bin', op, l, r: factor() }; } return l; }
    function factor() { if (isOp('-') || isOp('+') || isOp('~')) { const op = next().v; return { k: 'unary', op, e: factor() }; } return power(); }
    function power() { const b = postfix(); if (isOp('**')) { p++; return { k: 'bin', op: '**', l: b, r: factor() }; } return b; }
    function postfix() {
      let e = atom();
      for (;;) {
        if (isOp('(')) {
          const line = next().line;
          const args = [], kwargs = [];
          while (!isOp(')')) {
            if (peek().t === 'NAME' && isOp('=', 1)) { const n = next().v; p++; kwargs.push([n, expr()]); }
            else if (isOp('*')) { p++; args.push({ k: 'star', e: expr() }); }
            else {
              const a = expr();
              if (isKw('for')) { args.push(compTail(a, 'gen', ')')); break; }
              args.push(a);
            }
            if (isOp(',')) p++; else break;
          }
          expectOp(')', "expected ')' to close this function call");
          e = { k: 'call', f: e, args, kwargs, line };
        } else if (isOp('[')) {
          p++;
          const idx = subscript();
          expectOp(']', "expected ']'");
          e = { k: 'sub', v: e, idx };
        } else if (isOp('.')) {
          p++;
          const t = peek();
          if (t.t !== 'NAME') syn('expected a name after the dot');
          p++;
          e = { k: 'attr', v: e, name: t.v };
        } else break;
      }
      return e;
    }
    function subscript() {
      const part = () => (isOp(':') || isOp(']') ? null : expr());
      const lo = part();
      if (!isOp(':')) {
        if (isOp(',')) { const elts = [lo]; while (isOp(',')) { p++; if (isOp(']')) break; elts.push(subscriptPart()); } return { k: 'tuple', elts }; }
        return lo;
      }
      p++;
      const hi = part();
      let step = null;
      if (isOp(':')) { p++; step = part(); }
      return { k: 'slice', lo, hi, step };
    }
    function subscriptPart() {
      const lo = isOp(':') ? null : expr();
      if (!isOp(':')) return lo;
      p++;
      const hi = isOp(':') || isOp(']') || isOp(',') ? null : expr();
      return { k: 'slice', lo, hi, step: null };
    }
    function compTail(elt, kind, close, val) {
      const gens = [];
      while (isKw('for')) {
        p++;
        const target = targetList();
        if (!isKw('in')) syn("expected 'in'");
        p++;
        const iter = orExpr();
        const ifs = [];
        while (isKw('if')) { p++; ifs.push(orExprNoTernary()); }
        gens.push({ target, iter, ifs });
      }
      return { k: 'comp', kind, elt, val, gens };
    }
    function orExprNoTernary() { return orExpr(); }
    function atom() {
      const t = peek();
      if (t.t === 'NUM') { p++; return { k: 'num', v: t.v, f: t.f }; }
      if (t.t === 'STR') {
        p++;
        const parts = [t];
        while (peek().t === 'STR') parts.push(next());
        if (parts.some(x => x.f)) {
          const segs = [];
          for (const x of parts) { if (x.f) segs.push(...fparts(x.v, x.line)); else segs.push(x.v); }
          return { k: 'fstr', segs };
        }
        return { k: 'str', v: parts.map(x => x.v).join('') };
      }
      if (t.t === 'NAME') {
        if (t.v === 'True') { p++; return { k: 'const', v: true }; }
        if (t.v === 'False') { p++; return { k: 'const', v: false }; }
        if (t.v === 'None') { p++; return { k: 'const', v: null }; }
        if (KEYWORDS.has(t.v)) syn("'" + t.v + "' is a Python keyword, so it can't be used here");
        p++;
        return { k: 'name', id: t.v, line: t.line };
      }
      if (t.t === 'OP') {
        if (t.v === '(') {
          p++;
          if (isOp(')')) { p++; return { k: 'tuple', elts: [] }; }
          const first = expr();
          if (isKw('for')) { const c = compTail(first, 'gen'); expectOp(')'); return c; }
          if (isOp(')')) { p++; return { k: 'paren', e: first }; }
          const elts = [first];
          while (isOp(',')) { p++; if (isOp(')')) break; elts.push(expr()); }
          expectOp(')', "expected ')'");
          return { k: 'tuple', elts };
        }
        if (t.v === '[') {
          p++;
          if (isOp(']')) { p++; return { k: 'list', elts: [] }; }
          const first = expr();
          if (isKw('for')) { const c = compTail(first, 'list'); expectOp(']'); return c; }
          const elts = [first];
          while (isOp(',')) { p++; if (isOp(']')) break; elts.push(expr()); }
          expectOp(']', "expected ']' to close this list");
          return { k: 'list', elts };
        }
        if (t.v === '{') {
          p++;
          if (isOp('}')) { p++; return { k: 'dict', pairs: [] }; }
          const first = expr();
          if (isOp(':')) {
            p++;
            const v = expr();
            if (isKw('for')) { const c = compTail(first, 'dict', '}', v); expectOp('}'); return c; }
            const pairs = [[first, v]];
            while (isOp(',')) { p++; if (isOp('}')) break; const k = expr(); expectOp(':'); pairs.push([k, expr()]); }
            expectOp('}', "expected '}' to close this dictionary");
            return { k: 'dict', pairs };
          }
          if (isKw('for')) { const c = compTail(first, 'set'); expectOp('}'); return c; }
          const elts = [first];
          while (isOp(',')) { p++; if (isOp('}')) break; elts.push(expr()); }
          expectOp('}', "expected '}' to close this set");
          return { k: 'set', elts };
        }
      }
      if (t.t === 'NEWLINE') syn('this line ends too early. Something is missing at the end');
      if (t.t === 'INDENT' || t.t === 'DEDENT') syn('invalid syntax');
      syn("invalid syntax: Python did not expect '" + t.v + "' here");
    }

    function fparts(s, line) {
      const segs = [];
      let buf = '';
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        if (c === '{' && s[i + 1] === '{') { buf += '{'; i++; continue; }
        if (c === '}' && s[i + 1] === '}') { buf += '}'; i++; continue; }
        if (c === '{') {
          if (buf) { segs.push(buf); buf = ''; }
          let j = i + 1, d = 0, inner = '';
          while (j < s.length && !(s[j] === '}' && d === 0)) { if (s[j] === '{' || s[j] === '[' || s[j] === '(') d++; if (s[j] === ']' || s[j] === ')') d--; inner += s[j]; j++; }
          if (j >= s.length) throw new PyErr('SyntaxError', "f-string: expecting '}'", line);
          let fmt = '';
          const m = /^(.*?)(?:![rs])?(?::([^:\]\)]*))?$/.exec(inner);
          let ex = inner;
          if (m && m[2] !== undefined && !/[\[(]/.test(m[2])) { ex = m[1]; fmt = m[2]; }
          let selfDoc = false;
          if (/=\s*$/.test(ex) && !/[=!<>]=\s*$/.test(ex)) { selfDoc = true; ex = ex.replace(/=\s*$/, ''); }
          const sub = parse(ex.trim());
          if (sub.length !== 1 || sub[0].k !== 'expr') throw new PyErr('SyntaxError', 'f-string: bad expression', line);
          segs.push({ e: sub[0].e, fmt, label: selfDoc ? ex.trim() + '=' : '' });
          i = j;
          continue;
        }
        buf += c;
      }
      if (buf) segs.push(buf);
      return segs;
    }

    return file();
  }

  // ---------- interpreter ----------
  const BUILTIN_ERRS = ['Exception', 'ValueError', 'TypeError', 'IndexError', 'KeyError', 'ZeroDivisionError', 'NameError', 'AttributeError', 'RuntimeError', 'AssertionError'];

  class Interp {
    constructor(src, opts) {
      this.src = src;
      this.lines = src.replace(/\r\n?/g, '\n').split('\n');
      this.steps = [];
      this.out = '';
      this.maxSteps = (opts && opts.maxSteps) || 2500;
      this.globals = new Map();
      this.stack = [];
      this.curLine = 0;
      this.builtins = this.makeBuiltins();
    }

    run() {
      let ast;
      const res = { steps: this.steps, error: null, engine: 'mini', out: '' };
      try { ast = parse(this.src); }
      catch (e) {
        if (e instanceof Unsupported) { res.unsupported = e.message; return res; }
        if (e instanceof PyErr) { res.error = { type: e.type, msg: e.pmsg, line: e.line }; this.steps.push({ line: e.line, ev: { kind: 'error' }, frames: [], out: '' }); return res; }
        throw e;
      }
      const g = { name: 'Main', vars: this.globals, parent: null, globalNames: new Set() };
      this.stack = [g];
      this.record(0, { kind: 'start' });
      try { this.block(ast, g); this.record(this.curLine, { kind: 'end' }); }
      catch (e) {
        if (e instanceof PyErr) {
          res.error = { type: e.type, msg: e.pmsg, line: e.line || this.curLine };
          this.recordRaw(res.error.line, { kind: 'error' });
        } else if (e instanceof Unsupported) {
          res.unsupported = e.message;
        } else if (e === Break || e === Continue) {
          res.error = { type: 'SyntaxError', msg: "'" + e.sig + "' can only be used inside a loop", line: this.curLine };
        } else if (e instanceof Ret) {
          res.error = { type: 'SyntaxError', msg: "'return' can only be used inside a function", line: this.curLine };
        } else if (e instanceof RangeError) {
          res.error = { type: 'RecursionError', msg: 'maximum recursion depth exceeded', line: this.curLine };
          this.recordRaw(this.curLine, { kind: 'error' });
        } else throw e;
      }
      res.out = this.out;
      return res;
    }

    // --- tracing ---
    snapshot() {
      return this.stack.map(f => {
        const vars = [];
        for (const [k, v] of f.vars) vars.push([k, ser(v, 0, this)]);
        const fr = { name: f.name, vars };
        if (f.args) fr.args = f.args;
        if (f.doll) fr.doll = f.doll;
        if (f.ret !== undefined) fr.ret = ser(f.ret, 0, this);
        return fr;
      });
    }
    recordRaw(line, ev) { this.steps.push({ line, ev, frames: this.snapshot(), out: this.out }); }
    record(line, ev) {
      this.curLine = line;
      this.recordRaw(line, ev);
      if (this.steps.length > this.maxSteps) throw new PyErr('TooLong', 'This program kept going for more than ' + this.maxSteps + ' steps, so the town stopped it. A loop may never end.', line);
    }
    lineText(n) { return (this.lines[n - 1] || '').trim(); }

    // --- names ---
    lookup(name, f, line) {
      let fr = f;
      while (fr) {
        if (fr.vars.has(name) && !(fr.globalNames && fr.globalNames.has(name))) return fr.vars.get(name);
        fr = fr.parent;
      }
      if (this.globals.has(name)) return this.globals.get(name);
      if (this.builtins.has(name)) return this.builtins.get(name);
      if (name === 'input') throw new PyErr('NotHere', 'input() needs a keyboard prompt, which this page cannot show. Give the value directly instead, like age = 15', line);
      throw new PyErr('NameError', "name '" + name + "' is not defined", line);
    }
    setName(name, v, f) {
      if (f.globalNames && f.globalNames.has(name)) this.globals.set(name, v);
      else f.vars.set(name, v);
    }

    assignTo(t, v, f, line) {
      if (t.k === 'name') return this.setName(t.id, v, f);
      if (t.k === 'paren') return this.assignTo(t.e, v, f, line);
      if (t.k === 'tuple' || t.k === 'list') {
        const items = this.iterate(v, line);
        if (items.length !== t.elts.length) {
          throw new PyErr('ValueError', items.length > t.elts.length ? 'too many values to unpack (expected ' + t.elts.length + ')' : 'not enough values to unpack (expected ' + t.elts.length + ', got ' + items.length + ')', line);
        }
        t.elts.forEach((e, i) => this.assignTo(e, items[i], f, line));
        return;
      }
      if (t.k === 'sub') {
        const obj = this.ev(t.v, f);
        if (t.idx && t.idx.k === 'slice' && obj instanceof PyList) {
          const lo = t.idx.lo ? nv(this.ev(t.idx.lo, f)) : null, hi = t.idx.hi ? nv(this.ev(t.idx.hi, f)) : null;
          const idx = sliceIdx(obj.items.length, lo, hi, null, line);
          const start = idx.length ? idx[0] : (lo === null ? 0 : Math.min(Math.max(lo < 0 ? lo + obj.items.length : lo, 0), obj.items.length));
          obj.items.splice(start, idx.length, ...this.iterate(v, line));
          return;
        }
        return this.setitem(obj, this.ev(t.idx, f), v, line);
      }
      if (t.k === 'attr') {
        const obj = this.ev(t.v, f);
        if (obj instanceof PyObj || obj instanceof PyClass) { obj.attrs.set(t.name, v); return; }
        throw new PyErr('AttributeError', "'" + typeName(obj) + "' object has no attribute '" + t.name + "'", line);
      }
      throw new PyErr('SyntaxError', 'cannot assign to this', line);
    }

    // --- statements ---
    block(stmts, f) { for (const s of stmts) this.exec(s, f); }

    exec(s, f) {
      this.curLine = s.line || this.curLine;
      const line = s.line;
      switch (s.k) {
        case 'expr': {
          const before = this.out;
          this.ev(s.e, f);
          this.record(line, { kind: this.out !== before ? 'print' : 'line' });
          return;
        }
        case 'assign': {
          const v = this.ev(s.value, f);
          for (const t of s.targets) this.assignTo(t, v, f, line);
          this.record(line, { kind: 'assign', names: s.targets.flatMap(namesOf) });
          return;
        }
        case 'aug': {
          const cur = this.ev(s.target, f);
          const rhs = this.ev(s.value, f);
          let nvv;
          if (s.op === '+' && cur instanceof PyList) { cur.items.push(...this.iterate(rhs, line)); nvv = cur; }
          else nvv = this.binop(s.op, cur, rhs, line);
          this.assignTo(s.target, nvv, f, line);
          this.record(line, { kind: 'assign', names: namesOf(s.target) });
          return;
        }
        case 'if': {
          for (const br of s.tests) {
            this.curLine = br.line;
            const c = truthy(this.ev(br.test, f));
            this.record(br.line, { kind: 'branch', text: this.lineText(br.line), result: c });
            if (c) { this.block(br.body, f); return; }
          }
          if (s.orelse) { this.record(s.orelse.line, { kind: 'else' }); this.block(s.orelse.body, f); }
          return;
        }
        case 'while': {
          let turn = 0;
          for (;;) {
            this.curLine = line;
            const c = truthy(this.ev(s.test, f));
            this.record(line, { kind: 'branch', loop: true, turn: c ? ++turn : turn, text: this.lineText(line), result: c });
            if (!c) break;
            try { this.block(s.body, f); }
            catch (e) { if (e === Break) return; if (e === Continue) continue; throw e; }
          }
          this.block(s.orelse, f);
          return;
        }
        case 'for': {
          const itv = this.ev(s.iter, f);
          const items = this.iterate(itv, line);
          const src = s.iter.k === 'name' ? s.iter.id : (s.iter.k === 'call' && s.iter.f.k === 'name' && s.iter.f.id === 'enumerate' && s.iter.args[0] && s.iter.args[0].k === 'name' ? s.iter.args[0].id : null);
          for (let i = 0; i < items.length; i++) {
            this.curLine = line;
            this.assignTo(s.target, items[i], f, line);
            this.record(line, { kind: 'iter', src, index: i, total: items.length, names: namesOf(s.target) });
            try { this.block(s.body, f); }
            catch (e) { if (e === Break) return; if (e === Continue) continue; throw e; }
          }
          this.record(line, { kind: 'loopdone', src, total: items.length });
          this.block(s.orelse, f);
          return;
        }
        case 'break': this.record(line, { kind: 'line' }); throw Break;
        case 'continue': this.record(line, { kind: 'line' }); throw Continue;
        case 'pass': this.record(line, { kind: 'line' }); return;
        case 'def': {
          const fn = new PyFunc({ name: s.name, params: s.params, body: s.body, line, defFrame: f.parent || f.name !== 'Main' ? f : null, interp: this });
          fn.defaults = s.params.map(pp => pp.def ? this.ev(pp.def, f) : undefined);
          this.setName(s.name, fn, f);
          this.record(line, { kind: 'def', names: [s.name] });
          return;
        }
        case 'class': {
          const cls = new PyClass(s.name);
          cls.bases = s.bases.map(b => this.ev(b, f));
          const tmp = { name: s.name, vars: new Map(), parent: f, globalNames: new Set() };
          for (const st of s.body) {
            if (st.k === 'def') {
              const fn = new PyFunc({ name: st.name, params: st.params, body: st.body, line: st.line, defFrame: null, interp: this });
              fn.defaults = st.params.map(pp => pp.def ? this.ev(pp.def, f) : undefined);
              cls.attrs.set(st.name, fn);
            } else if (st.k === 'assign') {
              const v = this.ev(st.value, f);
              for (const t of st.targets) if (t.k === 'name') cls.attrs.set(t.id, v);
            } else if (st.k === 'pass' || (st.k === 'expr' && st.e.k === 'str')) { /* docstring */ }
            else this.exec(st, tmp);
          }
          this.setName(s.name, cls, f);
          this.record(line, { kind: 'def', names: [s.name] });
          return;
        }
        case 'return': {
          const v = s.value ? this.ev(s.value, f) : null;
          this.curLine = line;
          throw new Ret(v);
        }
        case 'global': s.names.forEach(n => f.globalNames.add(n)); this.record(line, { kind: 'line' }); return;
        case 'del': {
          for (const t of s.targets) {
            if (t.k === 'name') {
              if (!f.vars.has(t.id)) throw new PyErr('NameError', "name '" + t.id + "' is not defined", line);
              f.vars.delete(t.id);
            } else if (t.k === 'sub') {
              const obj = this.ev(t.v, f), k = this.ev(t.idx, f);
              if (obj instanceof PyList) { const i = this.normIdx(obj.items.length, k, line, 'list assignment'); obj.items.splice(i, 1); }
              else if (obj instanceof PyDict) { const h = hashkey(k, line); if (!obj.m.has(h)) throw new PyErr('KeyError', repr(k), line); obj.m.delete(h); }
              else throw new PyErr('TypeError', "'" + typeName(obj) + "' object doesn't support item deletion", line);
            }
          }
          this.record(line, { kind: 'assign' });
          return;
        }
        case 'assert': {
          if (!truthy(this.ev(s.test, f))) throw new PyErr('AssertionError', s.msg ? this.toStr(this.ev(s.msg, f)) : 'the check after assert was False', line);
          this.record(line, { kind: 'line' });
          return;
        }
        case 'raise': {
          let v = s.e ? this.ev(s.e, f) : null;
          if (v instanceof PyType) v = new PyExc(v.name, '');
          if (v instanceof PyExc) throw new PyErr(v.type, v.msg, line);
          throw new PyErr('TypeError', 'exceptions must derive from BaseException', line);
        }
        case 'try': {
          try { this.block(s.body, f); if (s.handlers.orelse) this.block(s.handlers.orelse, f); }
          catch (e) {
            if (!(e instanceof PyErr) || e.type === 'TooLong') throw e;
            const h = s.handlers.find(h => {
              if (!h.type) return true;
              const t = this.ev(h.type, f);
              const types = t instanceof PyTuple ? t.items : [t];
              return types.some(x => x instanceof PyType && (x.name === e.type || x.name === 'Exception'));
            });
            if (!h) throw e;
            if (h.as) this.setName(h.as, new PyExc(e.type, e.pmsg), f);
            this.record(h.line, { kind: 'caught', type: e.type, msg: e.pmsg });
            this.block(h.body, f);
          } finally {
            if (s.fin.length) this.block(s.fin, f);
          }
          return;
        }
      }
      throw new PyErr('SyntaxError', 'unknown statement', line);
    }

    // --- calls ---
    call(fn, args, kwargs, line) {
      kwargs = kwargs || [];
      if (fn instanceof PyBuiltin) return fn.fn(args, kwargs, line);
      if (fn instanceof PyBound) return this.call(fn.fn, [fn.self, ...args], kwargs, line);
      if (fn instanceof PyType) {
        const b = this.builtins.get(fn.name);
        if (b instanceof PyBuiltin) return b.fn(args, kwargs, line);
        if (BUILTIN_ERRS.includes(fn.name)) return new PyExc(fn.name, args.length ? this.toStr(args[0]) : '');
      }
      if (fn instanceof PyClass) {
        const obj = new PyObj(fn);
        const init = this.clsGet(fn, '__init__');
        if (init) this.call(init, [obj, ...args], kwargs, line);
        else if (args.length) throw new PyErr('TypeError', fn.name + '() takes no arguments', line);
        return obj;
      }
      if (fn instanceof PyFunc) {
        if (this.stack.length > 120) throw new PyErr('RecursionError', 'maximum recursion depth exceeded (the function kept calling itself and never stopped)', line);
        const vars = new Map();
        const params = fn.params;
        const pos = params.filter(pp => !pp.star);
        const star = params.find(pp => pp.star === '*');
        const shown = fn.isMethod ? pos.length - 1 : pos.length;
        if (args.length > pos.length && !star) {
          throw new PyErr('TypeError', fn.name + '() takes ' + plural(pos.length, 'positional argument') + ' but ' + args.length + (args.length === 1 ? ' was' : ' were') + ' given', line);
        }
        pos.forEach((pp, i) => { if (i < args.length) vars.set(pp.name, args[i]); });
        if (star) vars.set(star.name, new PyTuple(args.slice(pos.length)));
        for (const [k, v] of kwargs) {
          if (!pos.some(pp => pp.name === k)) throw new PyErr('TypeError', fn.name + "() got an unexpected keyword argument '" + k + "'", line);
          vars.set(k, v);
        }
        const missing = [];
        pos.forEach(pp => {
          if (!vars.has(pp.name)) {
            const d = fn.defaults[params.indexOf(pp)];
            if (d !== undefined) vars.set(pp.name, d); else missing.push(pp.name);
          }
        });
        if (missing.length) throw new PyErr('TypeError', fn.name + '() missing ' + missing.length + ' required positional argument' + (missing.length > 1 ? 's' : '') + ': ' + missing.map(m => "'" + m + "'").join(' and '), line);
        void shown;
        if (fn.isLambda) {
          const fr = { name: 'lambda', vars, parent: fn.defFrame, globalNames: new Set() };
          return this.ev(fn.body, fr);
        }
        const same = this.stack.filter(x => x.name === fn.name).length;
        const fr = { name: fn.name, vars, parent: fn.defFrame, globalNames: new Set(), args: [...vars].map(([k, v]) => k + '=' + repr(v)).join(', '), doll: same + 1 };
        this.stack.push(fr);
        const callerLine = this.curLine;
        this.record(fn.line, { kind: 'call', name: fn.name });
        let ret = null;
        try { this.block(fn.body, fr); }
        catch (e) { if (e instanceof Ret) ret = e.v; else { throw e; } }
        fr.ret = ret;
        this.record(this.curLine, { kind: 'return', name: fn.name, value: repr(ret) });
        this.stack.pop();
        this.curLine = callerLine;
        return ret;
      }
      throw new PyErr('TypeError', "'" + typeName(fn) + "' object is not callable", line);
    }

    clsGet(cls, name) {
      if (cls.attrs.has(name)) return cls.attrs.get(name);
      for (const b of cls.bases || []) { if (b instanceof PyClass) { const v = this.clsGet(b, name); if (v !== undefined) return v; } }
      return undefined;
    }

    toStr(v) {
      if (typeof v === 'string') return v;
      if (v instanceof PyObj) {
        const m = this.clsGet(v.cls, '__str__') || this.clsGet(v.cls, '__repr__');
        if (m) return this.toStr(this.call(m, [v], [], this.curLine));
      }
      if (v instanceof PyExc) return v.msg;
      return repr(v);
    }

    // --- expressions ---
    ev(e, f) {
      switch (e.k) {
        case 'num': return e.f ? F(e.v) : e.v;
        case 'str': return e.v;
        case 'const': return e.v;
        case 'paren': return this.ev(e.e, f);
        case 'fstr': return e.segs.map(s => typeof s === 'string' ? s : s.label + this.format(this.ev(s.e, f), s.fmt, s.label)).join('');
        case 'name': return this.lookup(e.id, f, e.line || this.curLine);
        case 'list': return new PyList(this.evItems(e.elts, f));
        case 'tuple': return new PyTuple(this.evItems(e.elts, f));
        case 'set': { const s = new PySet(); for (const x of this.evItems(e.elts, f)) s.m.set(hashkey(x, this.curLine), x); return s; }
        case 'dict': { const d = new PyDict(); for (const [k, v] of e.pairs) { const kv = this.ev(k, f); d.m.set(hashkey(kv, this.curLine), [kv, this.ev(v, f)]); } return d; }
        case 'bin': return this.binop(e.op, this.ev(e.l, f), this.ev(e.r, f), this.curLine);
        case 'unary': {
          const v = this.ev(e.e, f);
          if (!isNum(v)) throw new PyErr('TypeError', "bad operand type for unary " + e.op + ": '" + typeName(v) + "'", this.curLine);
          if (e.op === '-') return v instanceof PyFloat ? F(-v.v) : -nv(v);
          if (e.op === '~') return ~nv(v);
          return v instanceof PyFloat ? v : nv(v);
        }
        case 'not': return !truthy(this.ev(e.e, f));
        case 'bool': {
          const l = this.ev(e.l, f);
          if (e.op === 'and') return truthy(l) ? this.ev(e.r, f) : l;
          return truthy(l) ? l : this.ev(e.r, f);
        }
        case 'cmp': {
          let l = this.ev(e.items[0], f);
          for (let i = 0; i < e.ops.length; i++) {
            const r = this.ev(e.items[i + 1], f);
            if (!this.compare(e.ops[i], l, r)) return false;
            l = r;
          }
          return true;
        }
        case 'ifexp': return truthy(this.ev(e.test, f)) ? this.ev(e.body, f) : this.ev(e.orelse, f);
        case 'call': {
          const fn = this.ev(e.f, f);
          const args = [];
          for (const a of e.args) { if (a.k === 'star') args.push(...this.iterate(this.ev(a.e, f), e.line)); else args.push(this.ev(a, f)); }
          const kwargs = e.kwargs.map(([k, v]) => [k, this.ev(v, f)]);
          this.curLine = e.line || this.curLine;
          return this.call(fn, args, kwargs, e.line);
        }
        case 'sub': {
          const v = this.ev(e.v, f);
          if (e.idx.k === 'slice') {
            const g = x => x ? (() => { const r = this.ev(x, f); if (r === null) return null; if (!isInt(r)) throw new PyErr('TypeError', 'slice indices must be integers', this.curLine); return nv(r); })() : null;
            return this.getslice(v, g(e.idx.lo), g(e.idx.hi), g(e.idx.step));
          }
          return this.getitem(v, this.ev(e.idx, f), this.curLine);
        }
        case 'attr': return this.getattr(this.ev(e.v, f), e.name, this.curLine);
        case 'lambda': {
          const fn = new PyFunc({ name: '<lambda>', params: e.params, body: e.body, isLambda: true, defFrame: f, interp: this });
          fn.defaults = e.params.map(pp => pp.def ? this.ev(pp.def, f) : undefined);
          return fn;
        }
        case 'comp': return this.comp(e, f);
        case 'star': throw new PyErr('SyntaxError', "can't use starred expression here", this.curLine);
      }
      throw new PyErr('SyntaxError', 'unknown expression', this.curLine);
    }
    evItems(elts, f) {
      const out = [];
      for (const x of elts) { if (x.k === 'star') out.push(...this.iterate(this.ev(x.e, f), this.curLine)); else out.push(this.ev(x, f)); }
      return out;
    }

    comp(e, f) {
      const fr = { name: 'comp', vars: new Map(), parent: f, globalNames: new Set() };
      const results = [];
      const keys = [];
      const loop = (gi) => {
        if (gi === e.gens.length) {
          if (e.kind === 'dict') { keys.push(this.ev(e.elt, fr)); results.push(this.ev(e.val, fr)); }
          else results.push(this.ev(e.elt, fr));
          return;
        }
        const g = e.gens[gi];
        for (const it of this.iterate(this.ev(g.iter, fr), this.curLine)) {
          this.assignTo(g.target, it, fr, this.curLine);
          if (g.ifs.every(c => truthy(this.ev(c, fr)))) loop(gi + 1);
        }
      };
      loop(0);
      if (e.kind === 'set') { const s = new PySet(); results.forEach(x => s.m.set(hashkey(x, this.curLine), x)); return s; }
      if (e.kind === 'dict') { const d = new PyDict(); results.forEach((x, i) => d.m.set(hashkey(keys[i], this.curLine), [keys[i], x])); return d; }
      return new PyList(results);
    }

    format(v, fmt, label) {
      if (!fmt) return label ? repr(v) : this.toStr(v);
      const m = /^([<>^]?)(\d*)(,?)(?:\.(\d+))?([dfs%e]?)$/.exec(fmt);
      if (!m) return this.toStr(v);
      let s;
      const [, align, width, comma, prec, type] = m;
      if (type === 'f' || (prec !== undefined && type === '')) { if (!isNum(v)) throw new PyErr('ValueError', "Unknown format code 'f' for object of type '" + typeName(v) + "'", this.curLine); s = nv(v).toFixed(prec !== undefined ? +prec : 6); }
      else if (type === '%') s = (nv(v) * 100).toFixed(prec !== undefined ? +prec : 6) + '%';
      else if (type === 'e') s = nv(v).toExponential(prec !== undefined ? +prec : 6).replace(/e([+-])(\d)$/, 'e$10$2');
      else if (type === 'd') { if (!isInt(v)) throw new PyErr('ValueError', "Unknown format code 'd' for object of type '" + typeName(v) + "'", this.curLine); s = String(nv(v)); }
      else s = this.toStr(v);
      if (comma) s = s.replace(/^(-?\d+)/, d => d.replace(/\B(?=(\d{3})+(?!\d))/g, ','));
      const w = +width || 0;
      if (s.length < w) {
        const pad = w - s.length;
        const a = align || (isNum(v) ? '>' : '<');
        if (a === '>') s = ' '.repeat(pad) + s;
        else if (a === '^') s = ' '.repeat(Math.floor(pad / 2)) + s + ' '.repeat(Math.ceil(pad / 2));
        else s = s + ' '.repeat(pad);
      }
      return s;
    }

    binop(op, a, b, line) {
      if (isNum(a) && isNum(b)) {
        const fl = a instanceof PyFloat || b instanceof PyFloat;
        const x = nv(a), y = nv(b);
        const mk = r => fl ? F(r) : r;
        switch (op) {
          case '+': return mk(x + y);
          case '-': return mk(x - y);
          case '*': return mk(x * y);
          case '/': if (y === 0) throw new PyErr('ZeroDivisionError', 'division by zero', line); return F(x / y);
          case '//': if (y === 0) throw new PyErr('ZeroDivisionError', 'integer division or modulo by zero', line); return mk(Math.floor(x / y));
          case '%': if (y === 0) throw new PyErr('ZeroDivisionError', 'integer division or modulo by zero', line); return mk(((x % y) + y) % y);
          case '**': if (!fl && y >= 0) return Math.pow(x, y); return F(Math.pow(x, y));
          case '&': return x & y; case '|': return x | y; case '^': return x ^ y;
        }
      }
      if (op === '+') {
        if (typeof a === 'string' && typeof b === 'string') return a + b;
        if (a instanceof PyList && b instanceof PyList) return new PyList([...a.items, ...b.items]);
        if (a instanceof PyTuple && b instanceof PyTuple) return new PyTuple([...a.items, ...b.items]);
        if (typeof a === 'string') throw new PyErr('TypeError', 'can only concatenate str (not "' + typeName(b) + '") to str', line);
        if (a instanceof PyList) throw new PyErr('TypeError', 'can only concatenate list (not "' + typeName(b) + '") to list', line);
      }
      if (op === '*') {
        if (typeof a === 'string' && isInt(b)) return a.repeat(Math.max(0, nv(b)));
        if (isInt(a) && typeof b === 'string') return b.repeat(Math.max(0, nv(a)));
        if (a instanceof PyList && isInt(b)) { let r = []; for (let i = 0; i < nv(b); i++) r = r.concat(a.items); return new PyList(r); }
        if (isInt(a) && b instanceof PyList) return this.binop('*', b, a, line);
      }
      if (a instanceof PySet && b instanceof PySet && '|&-^'.includes(op)) {
        const s = new PySet();
        if (op === '|') { a.m.forEach((v, k) => s.m.set(k, v)); b.m.forEach((v, k) => s.m.set(k, v)); }
        if (op === '&') a.m.forEach((v, k) => { if (b.m.has(k)) s.m.set(k, v); });
        if (op === '-') a.m.forEach((v, k) => { if (!b.m.has(k)) s.m.set(k, v); });
        if (op === '^') { a.m.forEach((v, k) => { if (!b.m.has(k)) s.m.set(k, v); }); b.m.forEach((v, k) => { if (!a.m.has(k)) s.m.set(k, v); }); }
        return s;
      }
      if (a instanceof PyObj) {
        const names = { '+': '__add__', '-': '__sub__', '*': '__mul__', '/': '__truediv__' };
        const m = this.clsGet(a.cls, names[op]);
        if (m) return this.call(m, [a, b], [], line);
      }
      throw new PyErr('TypeError', "unsupported operand type(s) for " + op + ": '" + typeName(a) + "' and '" + typeName(b) + "'", line);
    }

    compare(op, a, b) {
      const line = this.curLine;
      switch (op) {
        case '==': return eq(a, b);
        case '!=': return !eq(a, b);
        case 'is': return a === b || (a === null && b === null);
        case 'is not': return !(a === b || (a === null && b === null));
        case 'in': return this.contains(b, a, line);
        case 'not in': return !this.contains(b, a, line);
        default: return cmpVals(op, a, b, line);
      }
    }

    contains(c, x, line) {
      if (typeof c === 'string') {
        if (typeof x !== 'string') throw new PyErr('TypeError', "'in <string>' requires string as left operand, not " + typeName(x), line);
        return c.includes(x);
      }
      if (c instanceof PyList || c instanceof PyTuple) return c.items.some(y => eq(y, x));
      if (c instanceof PyDict || c instanceof PySet) return c.m.has(hashkey(x, line));
      if (c instanceof PyRange) return this.iterate(c, line).some(y => eq(y, x));
      throw new PyErr('TypeError', "argument of type '" + typeName(c) + "' is not iterable", line);
    }

    normIdx(len, k, line, what) {
      if (!isInt(k)) throw new PyErr('TypeError', what.split(' ')[0] + ' indices must be integers or slices, not ' + typeName(k), line);
      let i = nv(k);
      if (i < 0) i += len;
      if (i < 0 || i >= len) throw new PyErr('IndexError', what + ' index out of range', line);
      return i;
    }

    getitem(v, k, line) {
      if (v instanceof PyList) return v.items[this.normIdx(v.items.length, k, line, 'list')];
      if (v instanceof PyTuple) return v.items[this.normIdx(v.items.length, k, line, 'tuple')];
      if (typeof v === 'string') return v[this.normIdx(v.length, k, line, 'string')];
      if (v instanceof PyRange) { const it = this.iterate(v, line); return it[this.normIdx(it.length, k, line, 'range object')]; }
      if (v instanceof PyDict) {
        const h = hashkey(k, line);
        if (!v.m.has(h)) throw new PyErr('KeyError', repr(k), line);
        return v.m.get(h)[1];
      }
      throw new PyErr('TypeError', "'" + typeName(v) + "' object is not subscriptable", line);
    }
    getslice(v, lo, hi, st) {
      const line = this.curLine;
      if (typeof v === 'string') return sliceIdx(v.length, lo, hi, st, line).map(i => v[i]).join('');
      if (v instanceof PyList) return new PyList(sliceIdx(v.items.length, lo, hi, st, line).map(i => v.items[i]));
      if (v instanceof PyTuple) return new PyTuple(sliceIdx(v.items.length, lo, hi, st, line).map(i => v.items[i]));
      if (v instanceof PyRange) { const it = this.iterate(v, line); return new PyList(sliceIdx(it.length, lo, hi, st, line).map(i => it[i])); }
      throw new PyErr('TypeError', "'" + typeName(v) + "' object is not subscriptable", line);
    }
    setitem(v, k, x, line) {
      if (v instanceof PyList) { v.items[this.normIdx(v.items.length, k, line, 'list assignment')] = x; return; }
      if (v instanceof PyDict) { v.m.set(hashkey(k, line), [k, x]); return; }
      if (v instanceof PyObj) { const m = this.clsGet(v.cls, '__setitem__'); if (m) { this.call(m, [v, k, x], [], line); return; } }
      throw new PyErr('TypeError', "'" + typeName(v) + "' object does not support item assignment", line);
    }

    iterate(v, line) {
      if (v instanceof PyList || v instanceof PyTuple) return v.items.slice();
      if (typeof v === 'string') return [...v];
      if (v instanceof PyDict) return [...v.m.values()].map(p => p[0]);
      if (v instanceof PySet) return [...v.m.values()];
      if (v instanceof PyRange) {
        const n = rangeLen(v);
        if (n > 100000) throw new PyErr('TooLong', 'That range is huge, so the town stopped it. Try a smaller number.', line);
        const out = []; for (let i = 0; i < n; i++) out.push(v.a + i * v.c); return out;
      }
      throw new PyErr('TypeError', "'" + typeName(v) + "' object is not iterable", line);
    }

    getattr(v, name, line) {
      if (v instanceof PyObj) {
        if (v.attrs.has(name)) return v.attrs.get(name);
        const m = this.clsGet(v.cls, name);
        if (m instanceof PyFunc) { m.isMethod = true; return new PyBound(v, m); }
        if (m !== undefined) return m;
        throw new PyErr('AttributeError', "'" + v.cls.name + "' object has no attribute '" + name + "'", line);
      }
      if (v instanceof PyClass) {
        const m = this.clsGet(v, name);
        if (m !== undefined) return m;
        throw new PyErr('AttributeError', "type object '" + v.name + "' has no attribute '" + name + "'", line);
      }
      const table = this.methods(v, line);
      if (table && table[name]) return new PyBuiltin(name, (a, k, l) => table[name](a, k, l));
      throw new PyErr('AttributeError', "'" + typeName(v) + "' object has no attribute '" + name + "'", line);
    }

    sortKey(items, kw, line) {
      const key = kw.find(([n]) => n === 'key');
      const rev = kw.find(([n]) => n === 'reverse');
      const keyed = items.map(x => [key && key[1] !== null ? this.call(key[1], [x], [], line) : x, x]);
      keyed.sort((p1, p2) => (eq(p1[0], p2[0]) ? 0 : (cmpVals('<', p1[0], p2[0], line) ? -1 : 1)));
      const out = keyed.map(p => p[1]);
      if (rev && truthy(rev[1])) out.reverse();
      return out;
    }

    methods(v, line) {
      const I = this;
      if (v instanceof PyList) return {
        append: ([x]) => { v.items.push(x); return null; },
        pop: ([i]) => {
          if (!v.items.length) throw new PyErr('IndexError', 'pop from empty list', line);
          const k = i === undefined ? v.items.length - 1 : I.normIdx(v.items.length, i, line, 'pop');
          return v.items.splice(k, 1)[0];
        },
        insert: ([i, x]) => { let k = nv(i); if (k < 0) k = Math.max(0, k + v.items.length); v.items.splice(Math.min(k, v.items.length), 0, x); return null; },
        remove: ([x]) => { const k = v.items.findIndex(y => eq(y, x)); if (k < 0) throw new PyErr('ValueError', 'list.remove(x): x not in list', line); v.items.splice(k, 1); return null; },
        index: ([x]) => { const k = v.items.findIndex(y => eq(y, x)); if (k < 0) throw new PyErr('ValueError', repr(x) + ' is not in list', line); return k; },
        count: ([x]) => v.items.filter(y => eq(y, x)).length,
        sort: (a, kw) => { v.items = I.sortKey(v.items, kw, line); return null; },
        reverse: () => { v.items.reverse(); return null; },
        extend: ([x]) => { v.items.push(...I.iterate(x, line)); return null; },
        clear: () => { v.items = []; return null; },
        copy: () => new PyList(v.items.slice()),
      };
      if (v instanceof PyDict) return {
        keys: () => new PyList([...v.m.values()].map(p => p[0])),
        values: () => new PyList([...v.m.values()].map(p => p[1])),
        items: () => new PyList([...v.m.values()].map(p => new PyTuple([p[0], p[1]]))),
        get: ([k, d]) => { const h = hashkey(k, line); return v.m.has(h) ? v.m.get(h)[1] : (d === undefined ? null : d); },
        pop: ([k, d]) => { const h = hashkey(k, line); if (!v.m.has(h)) { if (d !== undefined) return d; throw new PyErr('KeyError', repr(k), line); } const r = v.m.get(h)[1]; v.m.delete(h); return r; },
        update: ([o]) => { if (o instanceof PyDict) o.m.forEach((p, h) => v.m.set(h, p)); return null; },
        setdefault: ([k, d]) => { const h = hashkey(k, line); if (!v.m.has(h)) v.m.set(h, [k, d === undefined ? null : d]); return v.m.get(h)[1]; },
        clear: () => { v.m.clear(); return null; },
        copy: () => { const d = new PyDict(); v.m.forEach((p, h) => d.m.set(h, p)); return d; },
      };
      if (v instanceof PySet) return {
        add: ([x]) => { v.m.set(hashkey(x, line), x); return null; },
        remove: ([x]) => { const h = hashkey(x, line); if (!v.m.has(h)) throw new PyErr('KeyError', repr(x), line); v.m.delete(h); return null; },
        discard: ([x]) => { v.m.delete(hashkey(x, line)); return null; },
        pop: () => { const [h, x] = v.m.entries().next().value || []; if (h === undefined) throw new PyErr('KeyError', "'pop from an empty set'", line); v.m.delete(h); return x; },
        union: ([o]) => I.binop('|', v, I.toSet(o, line), line),
        intersection: ([o]) => I.binop('&', v, I.toSet(o, line), line),
        difference: ([o]) => I.binop('-', v, I.toSet(o, line), line),
      };
      if (typeof v === 'string') {
        const s = v;
        const needStr = (x, fn) => { if (typeof x !== 'string') throw new PyErr('TypeError', 'must be str, not ' + typeName(x), line); return x; };
        return {
          upper: () => s.toUpperCase(), lower: () => s.toLowerCase(),
          title: () => s.toLowerCase().replace(/(^|[^A-Za-z])([a-z])/g, (m, a, b) => a + b.toUpperCase()),
          capitalize: () => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(),
          strip: ([c]) => c ? s.replace(new RegExp('^[' + esc(c) + ']+|[' + esc(c) + ']+$', 'g'), '') : s.trim(),
          lstrip: () => s.trimStart(), rstrip: () => s.trimEnd(),
          split: ([sep, n]) => new PyList(sep === undefined || sep === null ? s.trim().split(/\s+/).filter(Boolean) : (sep === '' ? (() => { throw new PyErr('ValueError', 'empty separator', line); })() : s.split(needStr(sep)))),
          join: ([it]) => I.iterate(it, line).map(x => { if (typeof x !== 'string') throw new PyErr('TypeError', 'sequence item: expected str instance, ' + typeName(x) + ' found', line); return x; }).join(s),
          replace: ([a, b]) => s.split(needStr(a)).join(needStr(b)),
          find: ([x]) => s.indexOf(needStr(x)),
          index: ([x]) => { const k = s.indexOf(needStr(x)); if (k < 0) throw new PyErr('ValueError', 'substring not found', line); return k; },
          count: ([x]) => needStr(x) === '' ? s.length + 1 : s.split(x).length - 1,
          startswith: ([x]) => s.startsWith(needStr(x)), endswith: ([x]) => s.endsWith(needStr(x)),
          isdigit: () => /^\d+$/.test(s), isalpha: () => /^[A-Za-z]+$/.test(s), isupper: () => s !== s.toLowerCase() && s === s.toUpperCase(), islower: () => s !== s.toUpperCase() && s === s.toLowerCase(),
          zfill: ([n]) => s.padStart(nv(n), '0'), center: ([n]) => { const w = nv(n), pad = Math.max(0, w - s.length); return ' '.repeat(Math.floor(pad / 2)) + s + ' '.repeat(Math.ceil(pad / 2)); },
          format: (a, kw) => { let i = 0; return s.replace(/\{(\w*)\}/g, (m, n) => { if (n === '') return I.toStr(a[i++]); if (/^\d+$/.test(n)) return I.toStr(a[+n]); const p = kw.find(([k]) => k === n); return p ? I.toStr(p[1]) : m; }); },
        };
      }
      return null;
    }

    toSet(o, line) { if (o instanceof PySet) return o; const s = new PySet(); this.iterate(o, line).forEach(x => s.m.set(hashkey(x, line), x)); return s; }

    makeBuiltins() {
      const I = this;
      const B = new Map();
      const def = (name, fn) => B.set(name, new PyBuiltin(name, fn));
      def('print', (args, kw) => {
        const sep = kw.find(([k]) => k === 'sep'), end = kw.find(([k]) => k === 'end');
        I.out += args.map(a => I.toStr(a)).join(sep ? I.toStr(sep[1]) : ' ') + (end ? I.toStr(end[1]) : '\n');
        if (I.out.length > 20000) I.out = I.out.slice(-20000);
        return null;
      });
      def('len', ([x], kw, line) => {
        if (typeof x === 'string') return x.length;
        if (x instanceof PyList || x instanceof PyTuple) return x.items.length;
        if (x instanceof PyDict || x instanceof PySet) return x.m.size;
        if (x instanceof PyRange) return rangeLen(x);
        throw new PyErr('TypeError', "object of type '" + typeName(x) + "' has no len()", line);
      });
      def('range', (a, kw, line) => {
        a.forEach(x => { if (!isInt(x)) throw new PyErr('TypeError', "'" + typeName(x) + "' object cannot be interpreted as an integer", line); });
        const n = a.map(nv);
        if (n.length === 1) return new PyRange(0, n[0], 1);
        if (n[2] === 0) throw new PyErr('ValueError', 'range() arg 3 must not be zero', line);
        return new PyRange(n[0], n[1], n.length > 2 ? n[2] : 1);
      });
      def('str', ([x]) => x === undefined ? '' : I.toStr(x));
      def('int', ([x, base], kw, line) => {
        if (x === undefined) return 0;
        if (typeof x === 'string') {
          const t = x.trim().replace(/_/g, '');
          const b = base === undefined ? 10 : nv(base);
          const ok = b === 10 ? /^[+-]?\d+$/.test(t) : t.length > 0 && !isNaN(parseInt(t, b));
          if (!ok) throw new PyErr('ValueError', "invalid literal for int() with base " + b + ": " + repr(x), line);
          return parseInt(t, b);
        }
        if (isNum(x)) return Math.trunc(nv(x));
        throw new PyErr('TypeError', "int() argument must be a string or a number, not '" + typeName(x) + "'", line);
      });
      def('float', ([x], kw, line) => {
        if (x === undefined) return F(0);
        if (typeof x === 'string') {
          const t = x.trim().toLowerCase();
          if (t === 'inf' || t === 'infinity') return F(Infinity);
          if (t === 'nan') return F(NaN);
          if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/.test(t)) throw new PyErr('ValueError', 'could not convert string to float: ' + repr(x), line);
          return F(Number(t));
        }
        if (isNum(x)) return F(nv(x));
        throw new PyErr('TypeError', "float() argument must be a string or a real number, not '" + typeName(x) + "'", line);
      });
      def('bool', ([x]) => x === undefined ? false : truthy(x));
      def('list', ([x], kw, line) => new PyList(x === undefined ? [] : I.iterate(x, line)));
      def('tuple', ([x], kw, line) => new PyTuple(x === undefined ? [] : I.iterate(x, line)));
      def('set', ([x], kw, line) => x === undefined ? new PySet() : I.toSet(x, line));
      def('dict', ([x], kw, line) => {
        const d = new PyDict();
        if (x instanceof PyDict) x.m.forEach((p, h) => d.m.set(h, p));
        else if (x !== undefined) I.iterate(x, line).forEach(p => { const it = I.iterate(p, line); d.m.set(hashkey(it[0], line), [it[0], it[1]]); });
        kw.forEach(([k, v]) => d.m.set(hashkey(k, line), [k, v]));
        return d;
      });
      def('sum', ([x, start], kw, line) => I.iterate(x, line).reduce((a, b) => I.binop('+', a, b, line), start === undefined ? 0 : start));
      const minmax = (name, better) => (args, kw, line) => {
        const items = args.length === 1 ? I.iterate(args[0], line) : args;
        if (!items.length) throw new PyErr('ValueError', name + '() arg is an empty sequence', line);
        const key = kw.find(([k]) => k === 'key');
        const kf = x => key ? I.call(key[1], [x], [], line) : x;
        let best = items[0], bk = kf(best);
        for (const x of items.slice(1)) { const k = kf(x); if (cmpVals(better, k, bk, line)) { best = x; bk = k; } }
        return best;
      };
      def('min', minmax('min', '<'));
      def('max', minmax('max', '>'));
      def('abs', ([x], kw, line) => { if (!isNum(x)) throw new PyErr('TypeError', "bad operand type for abs(): '" + typeName(x) + "'", line); return x instanceof PyFloat ? F(Math.abs(x.v)) : Math.abs(nv(x)); });
      def('round', ([x, n]) => {
        const v = nv(x);
        const bank = r => { const f = Math.floor(r), d = r - f; if (Math.abs(d - 0.5) < 1e-9) return f % 2 === 0 ? f : f + 1; return Math.round(r); };
        if (n === undefined || n === null) return bank(v);
        const m = Math.pow(10, nv(n));
        return F(Math.round(v * m) / m);
      });
      def('sorted', ([x], kw, line) => new PyList(I.sortKey(I.iterate(x, line), kw, line)));
      def('reversed', ([x], kw, line) => new PyList(I.iterate(x, line).reverse()));
      def('enumerate', ([x, s], kw, line) => { const st = s === undefined ? 0 : nv(s); return new PyList(I.iterate(x, line).map((v, i) => new PyTuple([i + st, v]))); });
      def('zip', (args, kw, line) => { const its = args.map(a => I.iterate(a, line)); const n = Math.min(...its.map(a => a.length)); const out = []; for (let i = 0; i < n; i++) out.push(new PyTuple(its.map(a => a[i]))); return new PyList(out); });
      def('map', ([fn, ...its], kw, line) => { const a = its.map(x => I.iterate(x, line)); const n = Math.min(...a.map(x => x.length)); const out = []; for (let i = 0; i < n; i++) out.push(I.call(fn, a.map(x => x[i]), [], line)); return new PyList(out); });
      def('filter', ([fn, it], kw, line) => new PyList(I.iterate(it, line).filter(x => truthy(fn === null ? x : I.call(fn, [x], [], line)))));
      def('any', ([x], kw, line) => I.iterate(x, line).some(truthy));
      def('all', ([x], kw, line) => I.iterate(x, line).every(truthy));
      def('chr', ([x]) => String.fromCharCode(nv(x)));
      def('ord', ([x], kw, line) => { if (typeof x !== 'string' || x.length !== 1) throw new PyErr('TypeError', 'ord() expected a character', line); return x.charCodeAt(0); });
      def('pow', ([a, b]) => I.binop('**', a, b, I.curLine));
      def('divmod', ([a, b], kw, line) => new PyTuple([I.binop('//', a, b, line), I.binop('%', a, b, line)]));
      def('type', ([x]) => x instanceof PyObj ? x.cls : new PyType(typeName(x)));
      def('isinstance', ([x, t]) => { const ts = t instanceof PyTuple ? t.items : [t]; return ts.some(tt => (tt instanceof PyType && (tt.name === typeName(x) || (tt.name === 'int' && typeof x === 'boolean'))) || (tt instanceof PyClass && x instanceof PyObj && (x.cls === tt || (x.cls.bases || []).includes(tt)))); });
      def('id', ([x]) => (x && x.id) || 1000);
      for (const n of ['int', 'float', 'str', 'bool', 'list', 'tuple', 'dict', 'set']) { const b = B.get(n); const t = new PyType(n); t.fn = b.fn; B.set(n, t); this['_b_' + n] = b; }
      for (const e of BUILTIN_ERRS) B.set(e, new PyType(e));
      return B;
    }
  }

  // PyType call support: builtins like int(...) are stored as PyType so isinstance works.
  const origCall = Interp.prototype.call;
  Interp.prototype.call = function (fn, args, kwargs, line) {
    if (fn instanceof PyType && fn.fn) return fn.fn(args, kwargs || [], line);
    return origCall.call(this, fn, args, kwargs, line);
  };

  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function esc(s) { return s.replace(/[\]\\^-]/g, '\\$&'); }
  function namesOf(t) {
    if (!t) return [];
    if (t.k === 'name') return [t.id];
    if (t.k === 'tuple' || t.k === 'list') return t.elts.flatMap(namesOf);
    if (t.k === 'sub' || t.k === 'attr') return namesOf(t.v);
    if (t.k === 'paren') return namesOf(t.e);
    return [];
  }

  // ---------- serialize a value for the town ----------
  function ser(v, d, I) {
    const r = repr(v);
    const R = r.length > 80 ? r.slice(0, 77) + '...' : r;
    if (v === null || v === undefined) return { t: 'none', r: 'None' };
    if (typeof v === 'boolean') return { t: 'bool', v, r: R };
    if (typeof v === 'number') return { t: 'int', v, r: R };
    if (v instanceof PyFloat) return { t: 'float', v: v.v, r: R };
    if (typeof v === 'string') return { t: 'str', v: v.length > 200 ? v.slice(0, 200) : v, r: R };
    if (d > 3) return { t: 'other', r: R };
    if (v instanceof PyList) return { t: 'list', id: v.id, items: v.items.slice(0, 40).map(x => ser(x, d + 1, I)), more: Math.max(0, v.items.length - 40), r: R };
    if (v instanceof PyTuple) return { t: 'tuple', items: v.items.slice(0, 40).map(x => ser(x, d + 1, I)), r: R };
    if (v instanceof PyDict) return { t: 'dict', id: v.id, items: [...v.m.values()].slice(0, 30).map(([k, x]) => [ser(k, d + 1, I), ser(x, d + 1, I)]), r: R };
    if (v instanceof PySet) return { t: 'set', id: v.id, items: [...v.m.values()].slice(0, 30).map(x => ser(x, d + 1, I)), r: R };
    if (v instanceof PyFunc) return { t: 'func', name: v.name, params: v.params.map(p => p.name), r: R };
    if (v instanceof PyClass) return { t: 'class', name: v.name, methods: [...v.attrs.keys()], r: R };
    if (v instanceof PyObj) return { t: 'obj', id: v.id, cls: v.cls.name, attrs: [...v.attrs].map(([k, x]) => [k, ser(x, d + 1, I)]), r: I ? safeStr(I, v) : R };
    if (v instanceof PyRange) return { t: 'range', r: R };
    if (v instanceof PyExc) return { t: 'exc', r: R };
    return { t: 'other', r: R };
  }
  function safeStr(I, v) {
    const m = I.clsGet(v.cls, '__str__') || I.clsGet(v.cls, '__repr__');
    if (!m) return '<' + v.cls.name + ' object>';
    return '<' + v.cls.name + ' object>';
  }

  function run(src, opts) {
    const I = new Interp(src, opts);
    return I.run();
  }

  const api = { run, parse, tokenize, PyErr };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.MiniPy = api;
})(typeof window !== 'undefined' ? window : globalThis);
