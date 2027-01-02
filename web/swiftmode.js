/* Code Town: Swift colours for the CodeMirror editor. It uses the same word kinds as the Python
   mode (keyword, builtin, def, variable, string, number, comment), so the Aa colour picker works for Swift too. */
(function () {
  'use strict';
  if (!window.CodeMirror) return;
  const KW = new Set(['let', 'var', 'func', 'return', 'if', 'else', 'guard', 'switch', 'case', 'default', 'for', 'in', 'while', 'repeat', 'break', 'continue', 'struct', 'class', 'enum', 'init', 'self', 'Self', 'true', 'false', 'nil', 'mutating', 'static', 'override', 'super', 'import', 'fallthrough', 'where', 'is', 'as', 'some', 'private', 'public', 'fileprivate', 'internal', 'final', 'lazy', 'weak', 'protocol', 'extension', 'throws', 'try', 'do', 'catch', 'throw', 'inout', 'defer']);
  const BI = new Set(['print', 'min', 'max', 'abs', 'sqrt', 'pow', 'stride', 'zip', 'Int', 'Double', 'String', 'Bool', 'Character', 'Array', 'Dictionary', 'Float', 'Text', 'Image', 'Button', 'VStack', 'HStack', 'ZStack', 'Spacer', 'Color', 'List', 'Toggle', 'ForEach', 'Circle', 'Rectangle', 'RoundedRectangle', 'View']);
  CodeMirror.defineMode('swift', function () {
    function tokenString(stream, state) {
      let esc = false, ch;
      while ((ch = stream.next()) != null) {
        if (ch === '"' && !esc) { state.inStr = false; break; }
        if (esc && ch === '(') { state.inStr = false; state.interp = 1; return 'string'; }
        esc = !esc && ch === '\\';
      }
      return 'string';
    }
    return {
      startState: () => ({ inStr: false, inComment: false, interp: 0, afterDef: false, depth: 0 }),
      token(stream, state) {
        if (state.inComment) { if (stream.match(/^.*?\*\//)) state.inComment = false; else stream.skipToEnd(); return 'comment'; }
        if (state.inStr) return tokenString(stream, state);
        if (stream.eatSpace()) return null;
        if (stream.match('//')) { stream.skipToEnd(); return 'comment'; }
        if (stream.match('/*')) { state.inComment = true; return 'comment'; }
        if (state.interp) { const ch = stream.peek(); if (ch === '(') state.interp++; if (ch === ')') { state.interp--; if (!state.interp) { stream.next(); state.inStr = true; return 'string'; } } }
        if (stream.match('"')) { state.inStr = true; return tokenString(stream, state); }
        if (stream.match(/^\d[\d_]*(\.\d[\d_]*)?([eE][+-]?\d+)?/)) return 'number';
        if (stream.match(/^@\w+/)) return 'keyword';
        if (stream.match(/^\$\d+/)) return 'variable';
        if (stream.match(/^[A-Za-z_]\w*/)) {
          const w = stream.current();
          if (state.afterDef) { state.afterDef = false; return 'def'; }
          if (KW.has(w)) { if (['func', 'struct', 'class', 'enum'].includes(w)) state.afterDef = true; return 'keyword'; }
          if (BI.has(w)) return 'builtin';
          if (/^[A-Z]/.test(w)) return 'builtin';
          return 'variable';
        }
        const c = stream.next();
        if (c === '{' || c === '(' || c === '[') state.depth++;
        else if ((c === '}' || c === ')' || c === ']') && state.depth > 0) state.depth--;
        return 'operator';
      },
      indent(state, textAfter) { return Math.max(0, state.depth - (/^\s*[}\])]/.test(textAfter) ? 1 : 0)) * 4; },
      electricInput: /^\s*[}\])]$/,
      lineComment: '//',
    };
  });
  CodeMirror.defineMIME('text/x-swift', 'swift');
})();
