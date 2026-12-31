/* Real Python engine: loads Pyodide (CPython in the browser) only when needed,
   and records each line with sys.settrace in the same step format as Mini Python. */
(function (root) {
  'use strict';
  // In the Mac app, real Python is bundled next to the page. On the web it comes from the CDN.
  const PYODIDE_URL = (typeof location !== 'undefined' && location.protocol === 'app:') ? new URL('pyodide/', location.href).href : 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
  let loading = null;

  const TRACER = String.raw`
import sys, json, io, traceback, builtins

MAXSTEPS = 2500

def _ser(v, d=0):
    try:
        r = repr(v)
    except Exception:
        r = '<object>'
    if len(r) > 80:
        r = r[:77] + '...'
    t = type(v).__name__
    if v is None: return {'t': 'none', 'r': 'None'}
    if isinstance(v, bool): return {'t': 'bool', 'v': v, 'r': r}
    if isinstance(v, int): return {'t': 'int', 'v': v if abs(v) < 2**53 else float(v), 'r': r}
    if isinstance(v, float): return {'t': 'float', 'v': v if v == v and abs(v) != float('inf') else 0, 'r': r}
    if isinstance(v, str): return {'t': 'str', 'v': v[:200], 'r': r}
    if d > 3: return {'t': 'other', 'r': r}
    if t == 'ndarray':
        try:
            lst = v.tolist()
            return {'t': 'nd', 'shape': list(v.shape), 'dtype': str(v.dtype), 'items': _nd(lst, d), 'r': r}
        except Exception:
            return {'t': 'other', 'r': r}
    if isinstance(v, list): return {'t': 'list', 'id': id(v), 'items': [_ser(x, d+1) for x in v[:40]], 'more': max(0, len(v)-40), 'r': r}
    if isinstance(v, tuple): return {'t': 'tuple', 'items': [_ser(x, d+1) for x in v[:40]], 'r': r}
    if isinstance(v, dict): return {'t': 'dict', 'id': id(v), 'items': [[_ser(k, d+1), _ser(x, d+1)] for k, x in list(v.items())[:30]], 'r': r}
    if isinstance(v, (set, frozenset)): return {'t': 'set', 'id': id(v), 'items': [_ser(x, d+1) for x in list(v)[:30]], 'r': r}
    if t == 'function': return {'t': 'func', 'name': v.__name__, 'params': list(v.__code__.co_varnames[:v.__code__.co_argcount]), 'r': r}
    if isinstance(v, type): return {'t': 'class', 'name': v.__name__, 'methods': [k for k in v.__dict__ if not k.startswith('__') or k == '__init__'], 'r': r}
    if t == 'module': return {'t': 'module', 'r': '<module ' + v.__name__ + '>'}
    if hasattr(v, '__dict__') and type(v).__module__ == '__main__':
        return {'t': 'obj', 'id': id(v), 'cls': t, 'attrs': [[k, _ser(x, d+1)] for k, x in list(vars(v).items())[:20]], 'r': r}
    return {'t': 'other', 'r': r}

def _nd(lst, d):
    if isinstance(lst, list):
        return [_nd(x, d) for x in lst[:12]]
    return _ser(lst, 9)

def _compare(got, want):
    import numpy as np
    if isinstance(want, str) or isinstance(got, str):
        return str(got).strip() == str(want).strip()
    if isinstance(want, (list, tuple)) and want and all(isinstance(w, np.ndarray) for w in want):
        if not isinstance(got, (list, tuple)) or len(got) != len(want):
            return False
        return all(_compare(a, b) for a, b in zip(got, want))
    if isinstance(want, np.dtype) or isinstance(got, np.dtype):
        try:
            return np.dtype(got) == np.dtype(want)
        except Exception:
            return False
    try:
        g = np.asarray(got)
        w = np.asarray(want)
    except Exception:
        return got == want
    if g.shape != w.shape:
        return False
    if w.dtype.kind in 'biuf' and g.dtype.kind in 'biuf':
        return bool(np.allclose(g, w, rtol=1e-6, atol=1e-9))
    return bool(np.array_equal(g, w))

def _shape_of(v):
    try:
        import numpy as np
        return tuple(np.asarray(v).shape)
    except Exception:
        return None

def _run(code, prelude='', check=''):
    steps = []
    out = io.StringIO()
    frames_seen = {}
    last = {}
    stack = []

    def snap():
        fr = []
        for f in stack:
            vs = []
            for k, v in list(f.f_locals.items()):
                if k.startswith('_'):
                    continue
                if type(v).__name__ == 'module' and f.f_code.co_name == '<module>':
                    continue
                vs.append([k, _ser(v)])
            name = 'Main' if f.f_code.co_name == '<module>' else f.f_code.co_name
            item = {'name': name, 'vars': vs}
            fr.append(item)
        return fr

    def rec(line, ev):
        steps.append({'line': line, 'ev': ev, 'frames': snap(), 'out': out.getvalue()})
        if len(steps) > MAXSTEPS:
            raise TimeoutError('This program kept going for more than %d steps, so the town stopped it. A loop may never end.' % MAXSTEPS)

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != '<user>':
            return None
        if event == 'call':
            if frame.f_code.co_name != '<module>' and not (frame.f_code.co_flags & 1):
                return None
            stack.append(frame)
            if frame.f_code.co_name != '<module>':
                rec(frame.f_code.co_firstlineno, {'kind': 'call', 'name': frame.f_code.co_name})
            last[id(frame)] = None
            return tracer
        if event == 'line':
            prev = last.get(id(frame))
            if prev is not None:
                rec(prev, {'kind': 'line'})
            last[id(frame)] = frame.f_lineno
        elif event == 'return':
            prev = last.get(id(frame))
            if frame.f_code.co_name == '<module>':
                if prev is not None:
                    rec(prev, {'kind': 'end'})
            else:
                st = snap()
                if st:
                    st[-1]['ret'] = _ser(arg)
                steps.append({'line': prev or frame.f_lineno, 'ev': {'kind': 'return', 'name': frame.f_code.co_name, 'value': _ser(arg)['r']}, 'frames': st, 'out': out.getvalue()})
            if stack and stack[-1] is frame:
                stack.pop()
        return tracer

    err = None
    g = {'__name__': '__main__', '__builtins__': builtins}
    old = sys.stdout
    try:
        c = compile(code, '<user>', 'exec')
    except SyntaxError as e:
        return json.dumps({'steps': [{'line': e.lineno or 1, 'ev': {'kind': 'error'}, 'frames': [], 'out': ''}], 'error': {'type': type(e).__name__, 'msg': e.msg, 'line': e.lineno or 1}, 'out': ''})
    sys.stdout = out
    if prelude:
        # The question's given data: run before the traced code, so it shows as boxes but takes no steps.
        try:
            exec(compile(prelude, '<given>', 'exec'), g)
        except BaseException as e:
            sys.stdout = old
            return json.dumps({'steps': [{'line': 0, 'ev': {'kind': 'error'}, 'frames': [], 'out': ''}], 'error': {'type': type(e).__name__, 'msg': 'The given data could not be set up: ' + str(e), 'line': 0}, 'out': ''})
    first = [{'name': 'Main', 'vars': [[k, _ser(v)] for k, v in g.items() if not k.startswith('_') and type(v).__name__ != 'module']}]
    steps.append({'line': 0, 'ev': {'kind': 'start'}, 'frames': first, 'out': ''})
    sys.settrace(tracer)
    try:
        exec(c, g)
    except BaseException as e:
        sys.settrace(None)
        line = 0
        tb = e.__traceback__
        while tb is not None:
            if tb.tb_frame.f_code.co_filename == '<user>':
                line = tb.tb_lineno
            tb = tb.tb_next
        typ = 'TooLong' if isinstance(e, TimeoutError) else type(e).__name__
        msg = str(e)
        err = {'type': typ, 'msg': msg, 'line': line}
        if steps and steps[-1]['ev']['kind'] == 'end':
            steps.pop()
        prevf = steps[-1]['frames'] if steps else []
        steps.append({'line': line, 'ev': {'kind': 'error'}, 'frames': snap() if stack else prevf, 'out': out.getvalue()})
    finally:
        sys.settrace(None)
        sys.stdout = old
    result = None
    if check and err is None:
        # The automatic check: compares your variables with the answer worked out from a fresh copy of the data.
        ns = {'g': g, 'prelude': prelude, 'out': out.getvalue(), '_compare': _compare, '_shape_of': _shape_of}
        try:
            exec(check, ns)
            result = ns.get('result')
        except BaseException as e:
            result = [False, 'Your variable could not be checked: ' + type(e).__name__ + ': ' + str(e)]
    return json.dumps({'steps': steps, 'error': err, 'out': out.getvalue(), 'check': result})
`;

  async function load(onStatus) {
    if (loading) return loading;
    loading = (async () => {
      if (typeof loadPyodide === 'undefined') {
        onStatus && onStatus(PYODIDE_URL.startsWith('app:') ? 'Starting real Python...' : 'Downloading real Python (about 10 MB, only the first time)...');
        await new Promise((res, rej) => {
          const s = document.createElement('script');
          s.src = PYODIDE_URL + 'pyodide.js';
          s.onload = res; s.onerror = () => rej(new Error('Could not download real Python'));
          document.head.appendChild(s);
        });
      }
      onStatus && onStatus('Starting real Python...');
      const py = await loadPyodide({ indexURL: PYODIDE_URL });
      py.runPython(TRACER);
      return py;
    })();
    loading.catch(() => { loading = null; });
    return loading;
  }

  async function run(code, onStatus, extra) {
    const py = await load(onStatus);
    const prelude = (extra && extra.prelude) || '', check = (extra && extra.check) || '';
    const all = prelude + '\n' + code + '\n' + check;
    if (/^\s*(import|from)\s/m.test(all)) {
      onStatus && onStatus('Fetching libraries like NumPy...');
      await py.loadPackagesFromImports(all);
    }
    onStatus && onStatus('');
    const fn = py.globals.get('_run');
    const res = JSON.parse(fn(code, prelude, check));
    fn.destroy && fn.destroy();
    res.engine = 'real';
    return res;
  }

  const api = { run, load, TRACER };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RealPy = api;
})(typeof window !== 'undefined' ? window : globalThis);
