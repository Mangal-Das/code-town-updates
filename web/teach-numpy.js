/* Code Town: the teaching part of the NumPy course.
   For each docs page, every function, method and attribute it covers, one by one:
   what it does, its main parameters, what it gives back, and a worked example.
   The outputs shown under each example come from running it in real Python (teach-out.js). */
(function () {
  'use strict';
  // I(name, what it does, [[parameter, meaning]...], what it returns, example code, options)
  const I = (n, what, params, ret, code, opt) => Object.assign({ n, what, params: params || [], ret: ret || '', code }, opt || {});

  const TEACH = {
    // ================= Beginners' guide =================
    array: [
      I('import numpy as np', 'Loads the NumPy library and gives it the short name `np`. Every NumPy name is then written as `np.something`.', [], 'Nothing; it makes the name np available.', `import numpy as np
print(np.__version__)`),
      I('np.ndarray', 'The array type itself, short for "N-dimensional array". Every NumPy array is an ndarray: a grid of values that all have the same type.', [], 'It is a type, used with isinstance or type().', `import numpy as np
a = np.array([1, 2, 3])
print(type(a))
print(isinstance(a, np.ndarray))`),
      I('np.array(object, dtype=None)', 'Makes an array from a Python list (or a list of lists for 2D). It copies the data into one block of memory.', [['object', 'a list, a list of lists, or another array'], ['dtype', 'optional: the type of every value, like int or float']], 'A new ndarray.', `import numpy as np
a = np.array([72, 85, 90])
grid = np.array([[1, 2, 3], [4, 5, 6]])
print(a)
print(grid)`),
      I('Lists versus arrays', 'A list can hold anything and grows easily. An array holds one type, uses less memory and does maths on every value at once: `a * 2` doubles each value, while `list * 2` repeats the list.', [], '', `import numpy as np
marks = [10, 20, 30]
print(marks * 2)
print(np.array(marks) * 2)`),
    ],
    fundamentals: [
      I('a[i]', 'Gets one value by its position. Positions start at 0, and negative positions count from the end: -1 is the last.', [['i', 'a whole number, from 0 up to len(a) - 1, or negative']], 'One value (a NumPy scalar).', `import numpy as np
a = np.array([5, 8, 2, 9, 4])
print(a[0], a[2], a[-1])`),
      I('a[start:stop:step]', 'A slice: the values from start up to, but not including, stop. step jumps over values. Any part can be left out.', [['start', 'first position, default 0'], ['stop', 'position to stop before, default the end'], ['step', 'how far to jump, default 1']], 'A view of those values (it shares memory with a).', `import numpy as np
a = np.array([5, 8, 2, 9, 4, 7])
print(a[1:4])
print(a[:3])
print(a[::2])`),
      I('a[i] = value', 'Changes one value in place. Arrays are mutable, unlike tuples and strings.', [], 'Nothing; a itself changes.', `import numpy as np
a = np.array([5, 8, 2])
a[1] = 99
print(a)`),
      I('a[row, col]', 'In a 2D array, picks one cell: row first, then column, in one pair of brackets.', [['row', 'which row'], ['col', 'which column']], 'One value.', `import numpy as np
grid = np.array([[1, 2, 3], [4, 5, 6]])
print(grid[1, 2])
print(grid[0, -1])`),
      I('Views share memory', 'A slice is a view: changing it changes the original array too.', [], '', `import numpy as np
a = np.array([1, 2, 3, 4])
part = a[1:3]
part[0] = 100
print(a)`),
    ],
    attributes: [
      I('a.ndim', 'How many dimensions (axes) the array has: 1 for a row, 2 for a table, 3 for a stack of tables.', [], 'A whole number.', `import numpy as np
a = np.array([1, 2, 3])
grid = np.array([[1, 2], [3, 4]])
print(a.ndim, grid.ndim)`),
      I('a.shape', 'The length of each dimension, as a tuple. A table of 2 rows and 3 columns has shape (2, 3).', [], 'A tuple of whole numbers.', `import numpy as np
grid = np.array([[1, 2, 3], [4, 5, 6]])
print(grid.shape)`),
      I('a.size', 'How many values the array holds in total. It is all the numbers in the shape multiplied together.', [], 'A whole number.', `import numpy as np
grid = np.array([[1, 2, 3], [4, 5, 6]])
print(grid.size)`),
      I('a.dtype', 'The type of every value in the array, like int64 (whole numbers) or float64 (decimals).', [], 'A dtype object; str(a.dtype) gives its name.', `import numpy as np
print(np.array([1, 2]).dtype)
print(np.array([1.5, 2.0]).dtype)
print(np.array([True, False]).dtype)`),
      I('a.itemsize', 'How many bytes one value takes. int64 and float64 take 8 bytes each.', [], 'A whole number of bytes.', `import numpy as np
a = np.array([1, 2, 3])
print(a.itemsize, a.nbytes)`),
    ],
    create: [
      I('np.zeros(shape, dtype=float)', 'Makes an array filled with 0.', [['shape', 'a number for 1D, or a tuple like (2, 3)'], ['dtype', 'optional type, default float64']], 'A new array of zeros.', `import numpy as np
print(np.zeros(3))
print(np.zeros((2, 3), dtype=int))`),
      I('np.ones(shape, dtype=float)', 'Makes an array filled with 1.', [['shape', 'a number or a tuple'], ['dtype', 'optional type']], 'A new array of ones.', `import numpy as np
print(np.ones(4))
print(np.ones((2, 2), dtype=np.int64))`),
      I('np.empty(shape)', 'Makes an array without setting its values, so it holds whatever was in memory. It is fast, but fill it before you use it.', [['shape', 'a number or a tuple']], 'A new array with unset values.', `import numpy as np
e = np.empty(3)
e[:] = 7
print(e)`),
      I('np.arange(start, stop, step)', 'Counts like Python range, but gives an array. stop is not included.', [['start', 'first value, default 0'], ['stop', 'stop before this value'], ['step', 'gap between values, default 1']], 'A 1D array.', `import numpy as np
print(np.arange(5))
print(np.arange(2, 10, 3))`),
      I('np.linspace(start, stop, num=50, endpoint=True)', 'Gives num values evenly spaced from start to stop. Unlike arange, stop is included unless endpoint=False.', [['start', 'first value'], ['stop', 'last value'], ['num', 'how many values'], ['endpoint', 'False leaves out stop']], 'A 1D array of floats.', `import numpy as np
print(np.linspace(0, 10, num=5))
print(np.linspace(0, 10, num=5, endpoint=False))`),
      I('dtype=', 'Most array makers take dtype to choose the type of the values.', [], '', `import numpy as np
x = np.ones(3, dtype=np.int64)
print(x, x.dtype)`),
    ],
    sort: [
      I('np.sort(a, axis=-1)', 'Gives a sorted copy, smallest first. The original stays as it was. On a 2D array it sorts along the last axis (each row) unless you give axis.', [['a', 'the array'], ['axis', 'which axis to sort along; None sorts everything as one row']], 'A new sorted array.', `import numpy as np
a = np.array([7, 2, 9, 4])
print(np.sort(a))
grid = np.array([[3, 1], [2, 5]])
print(np.sort(grid, axis=0))`),
      I('a.sort()', 'Sorts the array in place, changing a itself.', [], 'Nothing.', `import numpy as np
a = np.array([7, 2, 9])
a.sort()
print(a)`),
      I('np.argsort(a)', 'Gives the positions that would sort the array: the position of the smallest value first.', [['a', 'the array']], 'An array of positions.', `import numpy as np
a = np.array([30, 10, 20])
print(np.argsort(a))`),
      I('np.lexsort(keys)', 'Sorts by several keys at once. The last key is the main one, and earlier keys break ties.', [['keys', 'a tuple of arrays']], 'An array of positions.', `import numpy as np
surname = np.array(['Das', 'Roy', 'Das'])
first = np.array(['Ria', 'Ali', 'Asha'])
order = np.lexsort((first, surname))
print(order)`),
      I('np.searchsorted(a, v)', 'In a sorted array, finds where v would go to keep it sorted.', [['a', 'a sorted array'], ['v', 'the value (or values) to place']], 'A position (or positions).', `import numpy as np
a = np.array([10, 20, 30])
print(np.searchsorted(a, 25))`),
      I('np.partition(a, k)', 'Moves the k-th smallest value to position k, with smaller values before it and larger after, in no particular order. Faster than a full sort.', [['a', 'the array'], ['k', 'the position']], 'A new array.', `import numpy as np
a = np.array([9, 1, 8, 2, 7])
print(np.partition(a, 2))`),
      I('np.concatenate((a1, a2, ...), axis=0)', 'Joins arrays end to end. On 2D arrays, axis=0 adds rows and axis=1 adds columns.', [['(a1, a2)', 'a tuple of arrays'], ['axis', 'the axis to join along']], 'A new array.', `import numpy as np
a = np.array([1, 2])
b = np.array([3, 4])
print(np.concatenate((a, b)))
x = np.array([[1, 2], [3, 4]])
y = np.array([[5, 6]])
print(np.concatenate((x, y), axis=0))`),
      I('Removing values', 'Arrays have a fixed size, so removing means making a new array. A slice or a mask keeps the values you want; np.delete leaves out positions.', [], '', `import numpy as np
a = np.array([1, 2, 3, 4])
print(np.delete(a, 1))
print(a[a != 3])`),
    ],
    shape: [
      I('a.ndim', 'Number of axes. A 3D array of shape (2, 3, 4) has ndim 3.', [], 'A whole number.', `import numpy as np
boxes = np.zeros((2, 3, 4))
print(boxes.ndim)`),
      I('a.shape', 'One number per axis. For (2, 3, 4): 2 blocks, each with 3 rows of 4 values. You can pick from it like any tuple.', [], 'A tuple.', `import numpy as np
boxes = np.zeros((2, 3, 4))
print(boxes.shape, boxes.shape[0], boxes.shape[-1])`),
      I('a.size', 'Total number of values: the numbers in the shape multiplied.', [], 'A whole number.', `import numpy as np
boxes = np.zeros((2, 3, 4))
print(boxes.size, 2 * 3 * 4)`),
      I('len(a)', 'Python\'s len gives the length of the first axis only.', [], 'A whole number.', `import numpy as np
boxes = np.zeros((2, 3, 4))
print(len(boxes))`),
    ],
    reshape: [
      I('a.reshape(shape)', 'Gives the same values with a new shape. The total number of values must stay the same. One size can be -1, meaning "work it out".', [['shape', 'the new shape, as numbers or a tuple']], 'A view when possible, otherwise a copy.', `import numpy as np
a = np.arange(6)
print(a.reshape(2, 3))
print(a.reshape(3, -1))`),
      I('np.reshape(a, newshape, order="C")', 'The same as a.reshape, written as a function. order="C" fills row by row (the default) and order="F" fills column by column.', [['a', 'the array'], ['newshape', 'a tuple'], ['order', '"C" by rows, "F" by columns']], 'A new view or copy.', `import numpy as np
a = np.arange(1, 7)
print(np.reshape(a, (2, 3), order="C"))
print(np.reshape(a, (2, 3), order="F"))`),
      I('Shapes that do not fit', 'If the new shape needs a different number of values, NumPy stops with a ValueError.', [], '', `import numpy as np
a = np.arange(6)
try:
    a.reshape(4, 2)
except ValueError as e:
    print(e)`),
    ],
    newaxis: [
      I('np.newaxis', 'Adds a new axis of length 1 wherever you put it inside the brackets. It is another name for None.', [], 'A view with one more dimension.', `import numpy as np
a = np.array([1, 2, 3])
row = a[np.newaxis, :]
col = a[:, np.newaxis]
print(row.shape, col.shape)
print(col)`),
      I('np.expand_dims(a, axis)', 'Adds a new axis of length 1 at the position axis.', [['a', 'the array'], ['axis', 'where the new axis goes']], 'A view with one more dimension.', `import numpy as np
a = np.array([1, 2, 3])
print(np.expand_dims(a, axis=0).shape)
print(np.expand_dims(a, axis=1).shape)`),
    ],
    masks: [
      I('Comparisons on arrays', 'A check like `a > 5` tests every value and gives an array of True and False.', [], 'A bool array.', `import numpy as np
a = np.array([3, 8, 1, 9])
print(a > 5)`),
      I('a[mask]', 'Boolean indexing: keeps only the values where the mask is True. The result is 1D.', [['mask', 'a bool array of the same shape']], 'A new 1D array (a copy).', `import numpy as np
a = np.array([3, 8, 1, 9, 6])
print(a[a > 5])
print(a[a % 2 == 0])`),
      I('& | ~', 'Combine masks with & (and), | (or) and ~ (not). Put brackets round each check.', [], 'A bool array.', `import numpy as np
a = np.array([3, 8, 1, 9, 6])
print(a[(a > 2) & (a < 9)])
print(a[(a < 2) | (a > 8)])
print(a[~(a > 5)])`),
      I('np.nonzero(a)', 'Gives the positions of the values that are not zero (or True). For a 2D array it gives a tuple: the row positions and the column positions.', [['a', 'an array, often a mask']], 'A tuple of arrays, one per axis.', `import numpy as np
a = np.array([3, 8, 1, 9])
print(np.nonzero(a > 5))
grid = np.array([[1, 7], [9, 2]])
rows, cols = np.nonzero(grid > 5)
print(rows, cols)`),
      I('Slicing 2D arrays', 'Give a slice for each axis: `grid[0:2, 1:]` takes rows 0 and 1, columns from 1 on.', [], 'A view.', `import numpy as np
grid = np.array([[1, 2, 3], [4, 5, 6], [7, 8, 9]])
print(grid[0:2, 1:])`),
    ],
    existing: [
      I('Slicing an existing array', 'A slice makes a new array from part of an old one, without copying.', [], 'A view.', `import numpy as np
a = np.arange(1, 11)
print(a[3:8])`),
      I('np.vstack((a, b))', 'Stacks arrays on top of each other, as rows.', [['(a, b)', 'a tuple of arrays with the same number of columns']], 'A new array.', `import numpy as np
a = np.array([[1, 1], [2, 2]])
b = np.array([[3, 3], [4, 4]])
print(np.vstack((a, b)))`),
      I('np.hstack((a, b))', 'Puts arrays side by side, as columns.', [['(a, b)', 'a tuple of arrays with the same number of rows']], 'A new array.', `import numpy as np
a = np.array([[1, 1], [2, 2]])
b = np.array([[3, 3], [4, 4]])
print(np.hstack((a, b)))`),
      I('np.hsplit(a, n)', 'Cuts an array into n equal pieces by columns. Give a tuple instead of n to cut after those columns.', [['a', 'the array'], ['n', 'how many pieces, or a tuple of cut points']], 'A list of arrays.', `import numpy as np
x = np.arange(1, 13).reshape(2, 6)
print(np.hsplit(x, 3))
print(np.hsplit(x, (3, 4)))`),
      I('a.view()', 'Makes a new array object that looks at the same data. Changing the view changes the original.', [], 'A view.', `import numpy as np
a = np.array([1, 2, 3])
b = a.view()
b[0] = 99
print(a)`),
      I('a.copy()', 'Makes a full copy with its own data. Changing the copy leaves the original alone.', [], 'A new array.', `import numpy as np
a = np.array([1, 2, 3])
c = a.copy()
c[0] = 99
print(a, c)`),
    ],
    operations: [
      I('+ - * /', 'Arithmetic on two arrays of the same shape works value by value.', [], 'A new array.', `import numpy as np
a = np.array([1, 2, 3])
b = np.array([10, 20, 30])
print(a + b, b - a, a * b, b / a)`),
      I('a.sum(axis=None)', 'Adds up the values. With no axis it adds everything. axis=0 adds down each column and axis=1 adds across each row.', [['axis', 'None, 0 or 1 (for 2D)']], 'A number, or an array of sums.', `import numpy as np
grid = np.array([[1, 2, 3], [4, 5, 6]])
print(grid.sum())
print(grid.sum(axis=0))
print(grid.sum(axis=1))`),
    ],
    broadcasting: [
      I('Array and a number', 'A single number is stretched over the whole array, so `a * 1.6` multiplies every value.', [], 'A new array.', `import numpy as np
miles = np.array([1.0, 2.0])
print(miles * 1.6)`),
      I('Different shapes', 'When shapes differ, NumPy stretches the one with size 1 to match. A row of 3 values works with any grid that has 3 columns.', [], 'A new array.', `import numpy as np
grid = np.array([[1, 2, 3], [4, 5, 6]])
row = np.array([10, 20, 30])
print(grid + row)`),
      I('When it fails', 'If the sizes don\'t match and neither is 1, NumPy stops with a ValueError.', [], '', `import numpy as np
try:
    np.array([1, 2, 3]) + np.array([1, 2])
except ValueError as e:
    print(e)`),
    ],
    more: [
      I('a.max(axis=None)', 'The largest value, or the largest along an axis.', [['axis', 'optional']], 'A number or an array.', `import numpy as np
grid = np.array([[4, 9], [7, 2]])
print(grid.max(), grid.max(axis=0), grid.max(axis=1))`),
      I('a.min(axis=None)', 'The smallest value, or the smallest along an axis.', [['axis', 'optional']], 'A number or an array.', `import numpy as np
grid = np.array([[4, 9], [7, 2]])
print(grid.min(), grid.min(axis=1))`),
      I('a.sum(axis=None)', 'The total.', [['axis', 'optional']], 'A number or an array.', `import numpy as np
print(np.array([1, 2, 3]).sum())`),
      I('a.mean(axis=None)', 'The average: the total divided by how many values there are.', [['axis', 'optional']], 'A float or an array of floats.', `import numpy as np
grid = np.array([[2, 4], [6, 8]])
print(grid.mean(), grid.mean(axis=0))`),
      I('a.prod(axis=None)', 'All the values multiplied together.', [['axis', 'optional']], 'A number or an array.', `import numpy as np
print(np.array([1, 2, 3, 4]).prod())`),
      I('a.std(axis=None)', 'The standard deviation: how spread out the values are around the mean.', [['axis', 'optional']], 'A float or an array.', `import numpy as np
print(np.array([2, 4, 4, 4, 5, 5, 7, 9]).std())`),
    ],
    matrices: [
      I('np.array(list of rows)', 'A matrix is a 2D array, made from a list of rows.', [], 'A 2D array.', `import numpy as np
m = np.array([[1, 2], [3, 4], [5, 6]])
print(m)`),
      I('m[r, c], m[a:b, c:d], m[:, c]', 'Index and slice each axis: one cell, a block, or a whole column.', [], 'A value or a view.', `import numpy as np
m = np.array([[1, 2], [3, 4], [5, 6]])
print(m[0, 1])
print(m[1:3])
print(m[:, 0])`),
      I('m.max(axis=...)', 'Summaries work on matrices too, with axis=0 for columns and axis=1 for rows.', [], 'An array.', `import numpy as np
m = np.array([[1, 2], [5, 3], [4, 6]])
print(m.max(axis=0), m.max(axis=1))`),
      I('Matrix arithmetic', 'Two matrices of the same shape add value by value, and a single row broadcasts over every row.', [], 'A new array.', `import numpy as np
data = np.array([[1, 2], [3, 4]])
ones = np.ones((2, 2))
print(data + ones)
print(data * np.array([10, 100]))`),
      I('np.ones((r, c)), np.zeros((r, c)), rng.random((r, c))', 'Give a shape tuple to make a matrix of ones, zeros or random numbers.', [], 'A 2D array.', `import numpy as np
print(np.zeros((2, 3)))
rng = np.random.default_rng(0)
print(rng.random((2, 2)))`),
    ],
    random: [
      I('np.random.default_rng(seed=None)', 'Makes a random number generator. The same seed always gives the same numbers, which makes results repeatable.', [['seed', 'optional whole number']], 'A Generator object.', `import numpy as np
rng = np.random.default_rng(42)
print(type(rng).__name__)`),
      I('rng.integers(low, high=None, size=None, endpoint=False)', 'Random whole numbers from low up to, but not including, high. With one number it means 0 up to that number. endpoint=True includes high.', [['low', 'smallest possible value'], ['high', 'stop before this'], ['size', 'how many, or a shape tuple'], ['endpoint', 'True to include high']], 'An array of whole numbers (or one number).', `import numpy as np
rng = np.random.default_rng(42)
print(rng.integers(1, 7, size=5))
print(rng.integers(5, size=(2, 4)))`),
      I('rng.random(size=None)', 'Random decimals between 0 (included) and 1 (not included).', [['size', 'how many, or a shape tuple']], 'An array of floats.', `import numpy as np
rng = np.random.default_rng(42)
print(rng.random(3))`),
    ],
    unique: [
      I('np.unique(a)', 'Each different value once, sorted.', [['a', 'the array']], 'An array.', `import numpy as np
a = np.array([11, 11, 12, 13, 14, 15, 16, 17, 12, 13, 11, 14, 18, 19, 20])
print(np.unique(a))`),
      I('return_index=True', 'Also gives the position where each unique value first appears.', [], 'A tuple: (values, positions).', `import numpy as np
a = np.array([11, 11, 12, 13, 12])
values, first = np.unique(a, return_index=True)
print(values, first)`),
      I('return_counts=True', 'Also gives how many times each unique value appears.', [], 'A tuple: (values, counts).', `import numpy as np
a = np.array([11, 11, 12, 13, 12, 11])
values, counts = np.unique(a, return_counts=True)
print(values, counts)`),
      I('axis=0', 'On a 2D array, finds the unique rows instead of single values. axis=1 finds unique columns.', [], 'An array of rows.', `import numpy as np
grid = np.array([[1, 2], [3, 4], [1, 2]])
print(np.unique(grid, axis=0))`),
    ],
    transpose: [
      I('a.T', 'The transpose: rows become columns. A (2, 3) array becomes (3, 2).', [], 'A view.', `import numpy as np
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.T)
print(m.T.shape)`),
      I('a.transpose(axes=None)', 'The same as .T. For more dimensions, axes gives the new order of the axes.', [['axes', 'optional tuple of axis numbers']], 'A view.', `import numpy as np
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.transpose())
cube = np.zeros((2, 3, 4))
print(cube.transpose(2, 0, 1).shape)`),
      I('a.reshape(c, r) is not the transpose', 'Reshaping keeps the values in reading order, so it is different from swapping rows and columns.', [], '', `import numpy as np
m = np.array([[1, 2, 3], [4, 5, 6]])
print(m.reshape(3, 2))
print(m.T)`),
    ],
    flip: [
      I('np.flip(a, axis=None)', 'Reverses the order of values. With no axis it reverses every axis. axis=0 turns rows upside down; axis=1 reverses inside each row.', [['a', 'the array'], ['axis', 'optional axis to reverse']], 'A view, reversed.', `import numpy as np
print(np.flip(np.array([1, 2, 3, 4])))
m = np.array([[1, 2, 3], [4, 5, 6]])
print(np.flip(m))
print(np.flip(m, axis=0))
print(np.flip(m, axis=1))`),
      I('Reverse one row or column', 'Flip a slice and assign it back to reverse just one part.', [], '', `import numpy as np
m = np.array([[1, 2], [3, 4], [5, 6]])
m[:, 1] = np.flip(m[:, 1])
print(m)`),
    ],
    flatten: [
      I('a.flatten()', 'Lays the array out as one row, reading row by row. It always makes a copy.', [], 'A new 1D array.', `import numpy as np
m = np.array([[1, 2], [3, 4]])
f = m.flatten()
f[0] = 99
print(f)
print(m)`),
      I('a.ravel()', 'Also lays it out as one row, but gives a view when it can, so changes show up in the original.', [], 'A 1D view (or copy if needed).', `import numpy as np
m = np.array([[1, 2], [3, 4]])
r = m.ravel()
r[0] = 99
print(r)
print(m)`),
    ],
    help: [
      I('help(object)', 'Prints the docstring: the instructions that come with a function, including its parameters and examples.', [['object', 'a function, method or module, without brackets after it']], 'Nothing; it prints.', `import numpy as np
help(np.max)`, { long: true }),
      I('object.__doc__', 'The same docstring as text, so you can print part of it.', [], 'A string.', `import numpy as np
print(np.max.__doc__.splitlines()[1])`),
      I('? and ?? (IPython and Jupyter)', 'In Jupyter or Colab, `np.max?` shows the docstring and `np.max??` shows the source code too. They only work there, not in plain Python.', [], '', `# In Colab or Jupyter you would type:
# np.max?
print("Use help() in plain Python")`),
    ],
    formulas: [
      I('Formulas as array maths', 'A formula like mean squared error, the average of (prediction - label) squared, is one line with arrays.', [], 'A number.', `import numpy as np
predictions = np.array([1, 1, 2])
labels = np.array([1, 2, 3])
error = (1 / 3) * np.sum(np.square(predictions - labels))
print(error)
print(np.mean((predictions - labels) ** 2))`),
      I('np.square(x), np.sqrt(x), np.abs(x)', 'Square, square root and absolute value of every value.', [['x', 'an array']], 'A new array.', `import numpy as np
x = np.array([-3, 4])
print(np.square(x), np.sqrt(np.square(x)), np.abs(x))`),
    ],
    save: [
      I('np.save(file, arr)', 'Saves one array to a binary .npy file. .npy is added if the name lacks it.', [['file', 'the file name'], ['arr', 'the array']], 'Nothing; it writes the file.', `import numpy as np
a = np.array([1, 2, 3])
np.save("filename", a)
print(np.load("filename.npy"))`),
      I('np.load(file)', 'Reads a .npy file back into an array, or a .npz file into a dictionary-like object.', [['file', 'the file name']], 'An array, or an NpzFile for .npz.', `import numpy as np
np.save("nums", np.arange(4))
b = np.load("nums.npy")
print(b)`),
      I('np.savez(file, name=arr, ...)', 'Saves several arrays in one .npz file. Name each one so you can get it back by name. np.savez_compressed does the same with a smaller file.', [['file', 'the file name'], ['name=arr', 'each array with a name']], 'Nothing.', `import numpy as np
np.savez("both", a=np.array([1, 2]), b=np.array([3, 4]))
data = np.load("both.npz")
print(data.files)
print(data["b"])`),
      I('np.savetxt(fname, X, delimiter=" ", fmt="%.18e", header="")', 'Saves an array as plain text, one row per line. delimiter="," makes a CSV file.', [['fname', 'file name'], ['X', '1D or 2D array'], ['delimiter', 'what goes between values'], ['fmt', 'number format, like "%d" or "%.2f"'], ['header', 'a first line']], 'Nothing.', `import numpy as np
m = np.array([[1, 2], [3, 4]])
np.savetxt("table.csv", m, delimiter=",", fmt="%d", header="a,b")
print(open("table.csv").read())`),
      I('np.loadtxt(fname, delimiter=None, skiprows=0)', 'Reads a plain text table back into an array.', [['fname', 'file name'], ['delimiter', 'what separates values'], ['skiprows', 'lines to skip at the top']], 'An array of floats by default.', `import numpy as np
np.savetxt("t.csv", np.array([[1, 2], [3, 4]]), delimiter=",")
print(np.loadtxt("t.csv", delimiter=","))`),
      I('np.genfromtxt', 'A more flexible reader for text tables with missing values or names. The fundamentals part on I/O covers it in full.', [], 'An array.', `import numpy as np
from io import StringIO
print(np.genfromtxt(StringIO("1,2\\n3,"), delimiter=","))`),
    ],
    plot: [
      I('import matplotlib.pyplot as plt', 'Loads Matplotlib\'s plotting tools under the short name plt.', [], '', `import matplotlib.pyplot as plt
print(plt.__name__)`),
      I('plt.plot(y) and plt.plot(x, y, style)', 'Draws a line through the values. With x and y it uses x across and y up. A style like "o" draws dots and "r--" a red dashed line.', [['x', 'optional positions across'], ['y', 'the values'], ['style', 'optional, like "o" or "r--"']], 'A list of line objects.', `import numpy as np
import matplotlib.pyplot as plt
a = np.array([2, 1, 5, 7, 4, 6, 8, 14, 10, 9, 18, 20, 22])
lines = plt.plot(a)
print(len(lines), lines[0].get_ydata()[:4])`),
      I('np.linspace for smooth curves', 'Use linspace for many evenly spaced x values, then plot a function of them.', [], '', `import numpy as np
import matplotlib.pyplot as plt
x = np.linspace(0, 5, 20)
y = np.linspace(0, 10, 20)
plt.plot(x, y, "purple")
plt.plot(x, y, "o")
print(len(plt.gca().get_lines()))`),
      I('3D surfaces: np.meshgrid and plot_surface', 'np.meshgrid turns two 1D arrays into two grids of coordinates. A 3D axis made with add_subplot(projection="3d") can draw a surface with plot_surface.', [], '', `import numpy as np
import matplotlib.pyplot as plt
X, Y = np.meshgrid(np.arange(-2, 3), np.arange(-2, 3))
Z = np.sqrt(X ** 2 + Y ** 2)
fig = plt.figure()
ax = fig.add_subplot(projection="3d")
ax.plot_surface(X, Y, Z)
print(X.shape, Z[2, 2])`),
    ],

    // ================= NumPy fundamentals =================
    'f-creation': [
      I('Six ways to make arrays', 'From Python lists, with NumPy\'s own makers, by copying or joining arrays, by reading files, from raw bytes, and from other libraries such as SciPy and pandas, which give back NumPy arrays.', [], '', `import numpy as np
print(np.array([[1, 2], [3, 4]]))`),
      I('np.array with dtype', 'Choose the type when you make the array. Values that don\'t fit a small type wrap around or raise an error.', [['dtype', 'like np.int8 or float']], 'A new array.', `import numpy as np
a = np.array([127, 128, 129], dtype=np.int16)
print(a, a.dtype)`),
      I('np.arange and np.linspace', '1D makers: arange steps by a gap, linspace spreads a count of values between two ends.', [], '', `import numpy as np
print(np.arange(2, 3, 0.25))
print(np.linspace(1., 4., 6))`),
      I('np.eye(N, M=None, k=0)', 'A 2D array with 1s on a diagonal and 0s elsewhere. With one number it is the identity matrix. k moves the diagonal up (positive) or down.', [['N', 'rows'], ['M', 'optional columns'], ['k', 'which diagonal']], 'A 2D array of floats.', `import numpy as np
print(np.eye(3))
print(np.eye(3, 5, k=1))`),
      I('np.diag(v, k=0)', 'Given a 1D list, builds a square matrix with it on the diagonal. Given a 2D array, reads its diagonal.', [['v', '1D values or a 2D array'], ['k', 'which diagonal']], 'A 2D or 1D array.', `import numpy as np
print(np.diag([1, 2, 3]))
print(np.diag(np.array([[1, 2], [3, 4]])))`),
      I('np.vander(x, N=None)', 'The Vandermonde matrix: each column is a power of x, highest power first. Useful for fitting curves.', [['x', '1D values'], ['N', 'how many columns']], 'A 2D array.', `import numpy as np
print(np.vander(np.array([1, 2, 3, 5]), 3))`),
      I('np.zeros, np.ones', 'Any shape: give a tuple.', [], '', `import numpy as np
print(np.zeros((2, 3, 2)).shape)
print(np.ones((2, 3)))`),
      I('np.random.default_rng(seed).random(shape)', 'Random decimals in any shape.', [], '', `import numpy as np
print(np.random.default_rng(42).random((2, 3)))`),
      I('np.indices(dimensions)', 'For a shape, gives one grid per axis holding each cell\'s position along that axis.', [['dimensions', 'a shape tuple']], 'An array with one extra first axis.', `import numpy as np
print(np.indices((3, 3)))`),
      I('np.copy(a), a.copy()', 'A full copy. Without it, a slice shares memory with the original.', [], 'A new array.', `import numpy as np
a = np.array([1, 2, 3, 4])
b = a[:2].copy()
b += 1
print(a, b)`),
      I('np.block(list of lists)', 'Builds a big array from smaller blocks, laid out the way you write the lists.', [['blocks', 'a list of rows, each a list of arrays']], 'A new array.', `import numpy as np
A = np.ones((2, 2))
B = np.eye(2)
C = np.zeros((2, 2))
D = np.diag((-3, -4))
print(np.block([[A, B], [C, D]]))`),
      I('np.vstack, np.hstack', 'Join along rows or columns.', [], '', `import numpy as np
print(np.vstack((np.array([1, 2]), np.array([3, 4]))))`),
      I('Reading from disk', 'Standard binary formats need other libraries (h5py for HDF5, Astropy for FITS). For plain text, np.loadtxt and np.genfromtxt read tables.', [], '', `import numpy as np
from io import StringIO
print(np.loadtxt(StringIO("x,y\\n0,0\\n1,1\\n2,4"), delimiter=",", skiprows=1))`),
      I('a.tofile(file) and np.fromfile(file, dtype)', 'Write and read raw bytes, with no shape or type saved, so you must give the dtype when reading back.', [['dtype', 'the type the bytes hold']], 'An array.', `import numpy as np
np.arange(5, dtype=np.int32).tofile("raw.bin")
print(np.fromfile("raw.bin", dtype=np.int32))`),
    ],
    'f-indexing': [
      I('x[obj]', 'Three kinds of indexing: basic (numbers, slices, ..., newaxis), advanced (lists and arrays of positions or True/False), and field access for structured arrays.', [], '', `import numpy as np
x = np.arange(10)
print(x[2], x[-2])`),
      I('Single element indexing', 'One number per axis, starting at 0. On a 2D array, x[1, -1] is row 1, last column. x[0] alone gives the whole first row.', [], 'A value, or a row (view).', `import numpy as np
x = np.arange(10).reshape(2, 5)
print(x[1, 3], x[1, -1])
print(x[0])`),
      I('Slicing and striding: start:stop:step', 'Works on every axis. A negative step goes backwards. Slices always give views.', [], 'A view.', `import numpy as np
x = np.arange(10)
print(x[1:7:2])
print(x[-3:3:-1])
print(x[5:])
y = np.arange(36).reshape(6, 6)
print(y[0::2, 1::2])`),
      I('Ellipsis: ...', 'Stands for as many full slices (:) as needed, so x[..., 0] means "position 0 of the last axis, for everything else".', [], 'A view.', `import numpy as np
x = np.arange(24).reshape(2, 3, 4)
print(x[..., 0])
print(x[..., 0].shape)`),
      I('np.newaxis / None', 'Adds an axis of length 1 at that place in the index. Handy for broadcasting, like making every pair of sums.', [], 'A view.', `import numpy as np
x = np.arange(5)
print(x[:, np.newaxis] + x[np.newaxis, :])`),
      I('Integer array indexing', 'A list or array of positions picks those values, in that order, repeats allowed. Advanced indexing always makes a copy.', [], 'A new array (copy).', `import numpy as np
x = np.arange(10, 1, -1)
print(x)
print(x[np.array([3, 3, 1, 8])])
print(x[[3, -1]])`),
      I('Pairs of positions: x[rows, cols]', 'Give a position array for each axis; they are paired up, element by element.', [], 'A new array.', `import numpy as np
y = np.arange(35).reshape(5, 7)
print(y[np.array([0, 2, 4]), np.array([0, 1, 2])])
print(y[np.array([0, 2, 4]), 1])`),
      I('np.ix_(rows, cols)', 'Builds an index that takes every row in rows with every column in cols, a sub-grid, instead of pairs.', [], 'A tuple of arrays.', `import numpy as np
x = np.arange(12).reshape(4, 3)
print(x[np.ix_([0, 3], [0, 2])])`),
      I('Boolean array indexing', 'A True/False mask keeps the matching values. `~np.isnan(x)` drops missing values, and you can assign through a mask.', [], 'A new 1D array (copy).', `import numpy as np
x = np.array([1., -1., -2., 3, np.nan])
print(x[~np.isnan(x)])
x[x < 0] += 20
print(x)`),
      I('np.isnan(x)', 'True where a value is nan ("not a number", often used for missing data).', [['x', 'an array']], 'A bool array.', `import numpy as np
print(np.isnan(np.array([1.0, np.nan, 3.0])))`),
      I('Combining advanced and basic indexing', 'You can mix them, like a list of rows with a slice of columns.', [], 'A new array.', `import numpy as np
y = np.arange(35).reshape(5, 7)
print(y[np.array([0, 2, 4]), 1:3])`),
      I('Field access', 'For structured arrays, x["name"] gives one field. The structured arrays part covers this in full.', [], 'A view.', `import numpy as np
x = np.zeros((2,), dtype=[("a", np.int32), ("b", np.float64)])
print(x["a"].dtype, x["b"].shape)`),
      I('x.flat', 'An iterator that walks the array as one long row (row by row). You can index it and assign through it.', [], 'A flat iterator.', `import numpy as np
x = np.arange(12).reshape(3, 4)
print(x.flat[5])
x.flat[[1, 2]] = 0
print(x)`),
      I('Assigning to indexed arrays', 'x[idx] = value writes into the array. The value is cast to the array\'s type, so a decimal put into an int array is cut. With repeated positions, x[idx] += 1 adds only once per position.', [], 'Nothing; x changes.', `import numpy as np
x = np.arange(10)
x[2:7] = 1
print(x)
x = np.arange(0, 50, 10)
x[np.array([1, 1, 3, 1])] += 1
print(x)
a = np.array([1, 2])
a[0] = 9.7
print(a)`),
      I('Variable numbers of indices: slice() and Ellipsis', 'In a program you can build an index as a tuple, with slice(start, stop) for a colon and Ellipsis for ....', [], '', `import numpy as np
z = np.arange(81).reshape(3, 3, 3, 3)
indices = (1, Ellipsis, 1)
print(z[indices])
print(z[1, slice(0, 2), 0, 0])`),
      I('x[()]', 'An empty index on a 0-dimensional array gives back its single value.', [], 'A scalar.', `import numpy as np
z = np.array(5)
print(z.ndim, z[()])`),
    ],
    'f-io': [
      I('np.genfromtxt(fname, delimiter=None, ...)', 'Reads a text table into an array, and can cope with missing values. fname can be a file name, a list of lines, or text wrapped in StringIO.', [['fname', 'file name, list of strings, or StringIO'], ['delimiter', 'what separates the columns'], ['dtype', 'float by default; None works it out per column']], 'An array.', `import numpy as np
from io import StringIO
data = "1, 2, 3\\n4, 5, 6"
print(np.genfromtxt(StringIO(data), delimiter=","))`),
      I('Defining the input: StringIO', 'StringIO from the io module makes text behave like an open file.', [], '', `from io import StringIO
f = StringIO("a\\nb")
print(f.readline().strip())`),
      I('delimiter as widths', 'For fixed-width columns, give delimiter a number or a list of widths instead of a character.', [], '', `import numpy as np
from io import StringIO
data = "  1  2  3\\n  4  5 67\\n890123  4"
print(np.genfromtxt(StringIO(data), delimiter=3))
print(np.genfromtxt(StringIO("123456789\\n   4  7 9"), delimiter=(4, 3, 2)))`),
      I('autostrip=True', 'Removes spaces around each value.', [], '', `import numpy as np
from io import StringIO
data = "1, abc , 2\\n 3, xxx, 4"
print(np.genfromtxt(StringIO(data), delimiter=",", dtype="|U5", autostrip=True))`),
      I('comments="#"', 'Anything after # on a line is ignored, and whole comment lines are skipped.', [], '', `import numpy as np
from io import StringIO
data = "# comment line\\n1, 2\\n3, 4  # end comment"
print(np.genfromtxt(StringIO(data), delimiter=",", comments="#"))`),
      I('skip_header and skip_footer', 'Skip lines at the top or bottom.', [['skip_header', 'lines to skip at the start'], ['skip_footer', 'lines to skip at the end']], '', `import numpy as np
from io import StringIO
data = "\\n".join(str(i) for i in range(10))
print(np.genfromtxt(StringIO(data), skip_header=3, skip_footer=5))`),
      I('usecols', 'Choose columns by number (negative counts from the end) or by name.', [['usecols', 'a tuple of column numbers or names']], '', `import numpy as np
from io import StringIO
data = "1 2 3\\n4 5 6"
print(np.genfromtxt(StringIO(data), usecols=(0, -1)))`),
      I('dtype', 'A single type for everything, a list of types per column, or None to let NumPy work it out per column (which gives a structured array).', [], '', `import numpy as np
from io import StringIO
data = "1, 2.5, abc\\n4, 5.0, xyz"
a = np.genfromtxt(StringIO(data), delimiter=",", dtype=None, encoding=None)
print(a)
print(a.dtype)`),
      I('names', 'names=True takes field names from the first line; or give your own list. Then the result works like a table you can ask for columns by name.', [], 'A structured array.', `import numpy as np
from io import StringIO
data = "a b c\\n1 2 3\\n4 5 6"
t = np.genfromtxt(StringIO(data), names=True)
print(t.dtype.names)
print(t["b"])`),
      I('converters', 'A dictionary of functions that change a column\'s text before it becomes a number, like reading "45%" as 0.45.', [], '', `import numpy as np
from io import StringIO
data = "1, 2.3%, 45.\\n6, 78.9%, 0"
conv = lambda x: float(x.strip(b"%")) / 100.
print(np.genfromtxt(StringIO(data), delimiter=",", converters={1: conv}))`),
      I('missing_values and filling_values', 'missing_values says which text means "missing"; filling_values says what to put there instead (nan by default for floats).', [], '', `import numpy as np
from io import StringIO
data = "N/A, 2, 3\\n4, ,???"
print(np.genfromtxt(StringIO(data), delimiter=",", missing_values={0: "N/A", 2: "???"}, filling_values=0))`),
      I('usemask=True', 'Gives a masked array that marks which values were missing.', [], 'A masked array.', `import numpy as np
from io import StringIO
m = np.genfromtxt(StringIO("1,,3\\n4,5,"), delimiter=",", usemask=True)
print(m)
print(m.mask)`),
    ],
    'f-types': [
      I('Choosing a dtype', 'Give dtype when making an array, as a NumPy type (np.uint8) or a short code ("f" for float32, "i" for int32).', [], '', `import numpy as np
z = np.arange(3, dtype=np.uint8)
print(z, z.dtype)
print(np.array([1, 2, 3], dtype="f").dtype)`),
      I('a.astype(dtype)', 'Makes a copy converted to another type. Decimals turned into ints are cut, not rounded.', [['dtype', 'the new type']], 'A new array.', `import numpy as np
z = np.array([1.7, 2.2, -3.9])
print(z.astype(int))
print(z.astype(np.float16).dtype)`),
      I('np.issubdtype(dtype, kind)', 'Asks whether a dtype belongs to a family, like np.integer or np.floating.', [['dtype', 'a dtype'], ['kind', 'a family such as np.integer, np.floating, np.number']], 'True or False.', `import numpy as np
d = np.dtype(int)
print(np.issubdtype(d, np.integer))
print(np.issubdtype(d, np.floating))`),
      I('Numerical types', 'bool, int (signed), uint (no minus sign), float and complex. The number is the bits per value: int8 holds -128 to 127, uint8 holds 0 to 255, float64 is the usual decimal.', [], '', `import numpy as np
for t in (np.int8, np.uint8, np.float32, np.complex128):
    print(np.dtype(t).name, np.dtype(t).itemsize, "bytes")`),
      I('String and bytes types', 'Fixed-width text "U5" (up to 5 letters) and bytes "S5". Longer values are cut short.', [], '', `import numpy as np
a = np.array(["hello", "world!"], dtype="U5")
print(a)
print(np.array([b"abc"]).dtype)`),
      I('C type names', 'Names like np.intc, np.int_ and np.longdouble follow the computer\'s C types and can differ between machines. Sized names like np.int32 are the same everywhere.', [], '', `import numpy as np
print(np.dtype(np.intc).itemsize, np.dtype(np.int32).itemsize)`),
      I('Array scalars and .item()', 'Picking one value gives a NumPy scalar (like np.int64), not a Python int. int(), float() or .item() turn it into a plain Python value.', [], 'A NumPy scalar.', `import numpy as np
a = np.array([1, 2, 3])
print(type(a[0]))
print(type(a[0].item()), type(int(a[0])))`),
      I('Overflow', 'Fixed-size integers wrap around when they run out of room, without an error in array maths.', [], '', `import numpy as np
print(np.power(100, 8, dtype=np.int64))
print(np.power(100, 8, dtype=np.int32))`),
      I('np.iinfo(type) and np.finfo(type)', 'The limits of an integer type (min, max), and of a float type (max, smallest gap eps).', [], 'An info object.', `import numpy as np
print(np.iinfo(np.int8).min, np.iinfo(np.int8).max)
print(np.iinfo(np.int64).max)
print(np.finfo(np.float32).eps)`),
      I('Floating point precision and np.isclose(a, b)', 'Decimals are stored in binary with tiny rounding errors, so 0.3 - 0.2 - 0.1 is not exactly 0. np.isclose compares with a small allowance.', [['a, b', 'numbers or arrays'], ['rtol, atol', 'how much difference to allow']], 'True/False (or a bool array).', `import numpy as np
print(0.3 - 0.2 - 0.1)
print(0.3 - 0.2 - 0.1 == 0)
print(np.isclose(0.3 - 0.2 - 0.1, 0))`),
      I('np.longdouble', 'Extended precision floats. How much extra you get depends on the computer, and turning them into Python floats loses the extra.', [], '', `import numpy as np
print(np.finfo(np.longdouble).bits >= 64)`),
    ],
    'f-broadcasting': [
      I('Broadcasting', 'NumPy treats arrays of different shapes as if the smaller one were repeated to fit, without actually copying it.', [], '', `import numpy as np
a = np.array([1.0, 2.0, 3.0])
print(a * 2.0)`),
      I('The general rule', 'Compare shapes starting from the right. Each pair of sizes must be equal, or one of them must be 1. Missing sizes on the left count as 1.', [], '', `import numpy as np
image = np.ones((256, 256, 3))
scale = np.array([1, 2, 3])
print((image * scale).shape)`),
      I('np.broadcast_shapes(*shapes)', 'Works out the shape you get when the given shapes are broadcast, or raises an error if they can\'t be.', [['shapes', 'two or more shape tuples']], 'A shape tuple.', `import numpy as np
print(np.broadcast_shapes((8, 1, 6, 1), (7, 1, 5)))
print(np.broadcast_shapes((5, 4), (1,)))`),
      I('Broadcastable arrays', 'Shapes (4, 3) and (3,) work; (4, 3) and (4,) don\'t, unless you turn the second into a column (4, 1).', [], '', `import numpy as np
a = np.array([[0.0], [10.0], [20.0], [30.0]])
b = np.array([1.0, 2.0, 3.0])
print(a + b)
try:
    np.ones((4, 3)) + np.array([1, 2, 3, 4])
except ValueError as e:
    print(e)`),
      I('Outer operations with np.newaxis', 'Making one array a column and the other a row gives every combination.', [], '', `import numpy as np
a = np.array([0.0, 10.0, 20.0, 30.0])
b = np.array([1.0, 2.0, 3.0])
print(a[:, np.newaxis] + b)`),
      I('Example: vector quantization', 'To find which code is nearest to an observation, subtract the observation from every code at once, square, add along each row, and take the smallest.', [], '', `import numpy as np
observation = np.array([111.0, 188.0])
codes = np.array([[102.0, 203.0], [132.0, 193.0], [45.0, 155.0], [57.0, 173.0]])
diff = codes - observation
dist = np.sqrt(np.sum(diff ** 2, axis=-1))
print(dist)
print(np.argmin(dist))`),
      I('np.argmin(a), np.argmax(a)', 'The position of the smallest or largest value.', [['axis', 'optional']], 'A position.', `import numpy as np
print(np.argmin(np.array([5, 2, 8])), np.argmax(np.array([5, 2, 8])))`),
    ],
    'f-copies': [
      I('View', 'A view looks at the same data with a different shape or start point. Changing it changes the original.', [], '', `import numpy as np
x = np.arange(10)
y = x[1:3]
x[1:3] = [10, 11]
print(x)
print(y)`),
      I('a.view()', 'Forces a view.', [], 'A view.', `import numpy as np
x = np.arange(3)
v = x.view()
v[0] = 7
print(x)`),
      I('Copy and a.copy()', 'A copy has its own data, so changes don\'t reach the original.', [], 'A new array.', `import numpy as np
x = np.arange(4)
c = x.copy()
c[0] = 100
print(x, c)`),
      I('Basic indexing gives views', 'Numbers and slices give views.', [], '', `import numpy as np
x = np.arange(9).reshape(3, 3)
y = x[1]
y[0] = 99
print(x)`),
      I('Advanced indexing gives copies', 'Lists of positions and masks give copies. But assigning through them, x[[1, 2]] = 0, does change x.', [], '', `import numpy as np
x = np.arange(9)
y = x[[1, 3, 6]]
y[0] = 100
print(x)
x[[1, 3, 6]] = 0
print(x)`),
      I('reshape, ravel and flatten', 'reshape and ravel give views when they can; flatten always copies. x.reshape(-1) is a way to ask for a view.', [], '', `import numpy as np
x = np.ones((2, 3))
y = x.T
print(y.ravel().base is None)
print(x.reshape(-1).base is x)
print(x.flatten().base is None)`),
      I('a.base', 'For a view, base is the array whose data it uses. For an array that owns its data, base is None.', [], 'An array or None.', `import numpy as np
x = np.arange(9)
y = x.reshape(3, 3)
z = y[[2, 1]]
print(y.base is x)
print(z.base is None)`),
    ],
    'f-strings': [
      I('Fixed-width str_ ("U")', 'Every value gets the same room for text. "U5" holds up to 5 characters; longer text is cut. Without a width, NumPy uses the longest value.', [], '', `import numpy as np
a = np.array(["hello", "world"])
print(a.dtype)
print(np.array(["hello", "worlds"], dtype="U5"))`),
      I('Fixed-width bytes_ ("S")', 'Raw bytes instead of text, with the same fixed width. Trailing zero bytes are dropped when you read a value.', [], '', `import numpy as np
b = np.array([b"abc", b"de"])
print(b.dtype, b[1])
print(np.array(["cat"], dtype="S"))`),
      I('void ("V")', 'Untyped raw bytes of a fixed size.', [], '', `import numpy as np
print(np.dtype("V4").itemsize)`),
      I('np.char: string tools for whole arrays', 'np.char.upper, lower, add, find, replace and others work on every string at once.', [], 'A new array.', `import numpy as np
a = np.array(["asha", "ben"])
print(np.char.upper(a))
print(np.char.add(a, "!"))
print(np.char.str_len(a))`),
      I('a.astype("U3")', 'Changes the width; casting to a narrower width cuts each value.', [], 'A new array.', `import numpy as np
a = np.array(["apple", "mango"])
print(a.astype("U3"))`),
      I('StringDType (NumPy 2)', 'np.dtypes.StringDType() stores text of any length in one array, with no cutting. It needs NumPy 2.0 or later. The real Python in Code Town has NumPy 1.26, so this example shows NumPy 2 output and will not run here.', [], 'An array of variable-width strings.', `import numpy as np
from numpy.dtypes import StringDType
data = ["this is a longer string", "short string"]
arr = np.array(data, dtype=StringDType())
print(arr)
print(arr.dtype)`, { np2: true }),
      I('Missing data: na_object (NumPy 2)', 'StringDType(na_object=...) marks a value as missing, for example np.nan, which sorts to the end and spreads through operations.', [], '', `import numpy as np
from numpy.dtypes import StringDType
dt = StringDType(na_object=np.nan)
arr = np.array(["hello", np.nan, "world"], dtype=dt)
print(arr)
print(np.isnan(arr))`, { np2: true }),
      I('coerce=False (NumPy 2)', 'By default StringDType turns non-strings like numbers into text. coerce=False makes that an error instead.', [], '', `import numpy as np
from numpy.dtypes import StringDType
print(np.array([1, 2.5], dtype=StringDType()))
try:
    np.array([1, "a"], dtype=StringDType(coerce=False))
except ValueError as e:
    print("ValueError")`, { np2: true }),
      I('Casting to fixed width (NumPy 2)', 'Going from StringDType to a fixed-width type needs an explicit size, like astype("U5").', [], '', `import numpy as np
from numpy.dtypes import StringDType
arr = np.array(["hello", "world"], dtype=StringDType())
print(arr.astype("U5"))`, { np2: true }),
    ],
    'f-structured': [
      I('A structured array', 'Each element is a row of named fields, like a table or a C struct. Make it with a dtype list of (name, type) pairs and rows as tuples.', [], 'A structured array.', `import numpy as np
x = np.array([("Rex", 9, 81.0), ("Fido", 3, 27.0)],
             dtype=[("name", "U10"), ("age", "i4"), ("weight", "f4")])
print(x)
print(x[1])`),
      I('Fields: x["name"]', 'Asking for a field gives a view of that column, so you can change it.', [], 'A view.', `import numpy as np
x = np.array([("Rex", 9, 81.0), ("Fido", 3, 27.0)],
             dtype=[("name", "U10"), ("age", "i4"), ("weight", "f4")])
print(x["age"])
x["age"] = 5
print(x)`),
      I('np.dtype: four ways to describe fields', 'A list of tuples, a comma string like "i8, f4, S3" (fields get names f0, f1...), a dict with names and formats, or a dict of name: (type, offset).', [], 'A dtype.', `import numpy as np
print(np.dtype([("x", "f4"), ("y", np.float32), ("z", "f4", (2, 2))]))
print(np.dtype("i8, f4, S3"))
print(np.dtype({"names": ["col1", "col2"], "formats": ["i4", "f4"]}))`),
      I('dtype.names and dtype.fields', 'names is a tuple of field names; fields is a dict of each field\'s type and byte offset. Both are None for an ordinary dtype.', [], '', `import numpy as np
d = np.dtype([("x", "i8"), ("y", "f4")])
print(d.names)
print(d.fields)
print(np.dtype("i4").names)`),
      I('Byte offsets and align=True', 'Fields are packed one after another by default. align=True adds padding the way C would.', [], '', `import numpy as np
def show(d):
    print(d.itemsize, [d.fields[n][1] for n in d.names])
show(np.dtype("u1, u1, i4, u1, i8, u2"))
show(np.dtype("u1, u1, i4, u1, i8, u2", align=True))`),
      I('Field titles', 'A field can have a second name, a title, given as ((title, name), type).', [], '', `import numpy as np
d = np.dtype([(("my title", "name"), "f4")])
print(d.fields)`),
      I('Assigning tuples, scalars and other structured arrays', 'Assign one tuple per row, a single value to fill every field, or another structured array (matched by field position, not name).', [], '', `import numpy as np
x = np.array([(1, 2, 3), (4, 5, 6)], dtype="i8, f4, f8")
x[1] = (7, 8, 9)
print(x)
x[:] = 3
print(x)`),
      I('Accessing several fields: x[["a", "c"]]', 'A list of field names gives a view with only those fields.', [], 'A view.', `import numpy as np
a = np.zeros(3, dtype=[("a", "i4"), ("b", "i4"), ("c", "f4")])
print(a[["a", "c"]])`),
      I('x[0] and .item()', 'One row is a structured scalar (np.void) you can change; .item() turns it into a Python tuple.', [], '', `import numpy as np
x = np.array([(1, 2.0), (3, 4.0)], dtype=[("foo", "i8"), ("bar", "f4")])
s = x[0]
s["bar"] = 100
print(x)
print(x[1].item())`),
      I('Comparing and sorting: ==, np.sort(order=)', '== compares row by row, field by field. np.sort(x, order="age") sorts rows by a field.', [], '', `import numpy as np
a = np.array([(1, 1), (2, 2)], dtype=[("a", "i4"), ("b", "i4")])
b = np.array([(1, 1), (2, 3)], dtype=[("a", "i4"), ("b", "i4")])
print(a == b)
p = np.array([("A", 15), ("B", 12)], dtype=[("n", "U2"), ("age", "i4")])
print(np.sort(p, order="age"))`),
      I('Record arrays: np.rec.array and .view(np.recarray)', 'A record array lets you write r.age instead of r["age"].', [], 'A recarray.', `import numpy as np
r = np.rec.array([(1, 2.0, "Hello"), (2, 3.0, "World")],
                 dtype=[("foo", "i4"), ("bar", "f4"), ("baz", "S10")])
print(r.bar)
x = np.array([(1, 2.0)], dtype=[("a", "i4"), ("b", "f4")])
print(x.view(np.recarray).a)`),
      I('numpy.lib.recfunctions: structured_to_unstructured', 'Turns a structured array into an ordinary array with one extra axis for the fields. unstructured_to_structured goes the other way.', [], 'An ordinary array.', `import numpy as np
from numpy.lib import recfunctions as rfn
a = np.array([(1, 2, 5), (4, 5, 7)], dtype=[("x", "i4"), ("y", "f4"), ("z", "f8")])
print(rfn.structured_to_unstructured(a))
b = rfn.unstructured_to_structured(np.arange(6).reshape(2, 3), np.dtype([("a", "i4"), ("b", "i4"), ("c", "i4")]))
print(b)`),
      I('recfunctions: append_fields, drop_fields, rename_fields', 'Add a new field, remove fields, or rename them. Each gives a new array.', [], 'A new structured array.', `import numpy as np
from numpy.lib import recfunctions as rfn
a = np.array([(1, 2.0), (3, 4.0)], dtype=[("a", "i4"), ("b", "f8")])
print(rfn.drop_fields(a, "b"))
print(rfn.rename_fields(a, {"a": "A"}).dtype.names)
print(rfn.append_fields(a, "c", [5, 6], usemask=False))`),
      I('recfunctions: merge_arrays, stack_arrays, join_by', 'merge_arrays puts fields of several arrays side by side; stack_arrays stacks arrays with different fields; join_by joins two arrays on a key field.', [], 'A new structured array.', `import numpy as np
from numpy.lib import recfunctions as rfn
a = np.array([(1,), (2,)], dtype=[("a", "i4")])
b = np.array([(10.0,), (20.0,)], dtype=[("b", "f8")])
print(rfn.merge_arrays((a, b), flatten=True))
k1 = np.array([(1, 10), (2, 20)], dtype=[("key", "i4"), ("x", "i4")])
k2 = np.array([(2, 200), (1, 100)], dtype=[("key", "i4"), ("y", "i4")])
print(rfn.join_by("key", k1, k2, usemask=False))`),
      I('recfunctions: repack_fields, apply_along_fields, find_duplicates, get_names', 'repack_fields removes padding; apply_along_fields applies a function across the fields of each row; find_duplicates finds repeated rows; get_names lists field names.', [], '', `import numpy as np
from numpy.lib import recfunctions as rfn
a = np.array([(1, 2, 5), (4, 5, 7)], dtype=[("x", "i4"), ("y", "f4"), ("z", "f8")])
print(rfn.apply_along_fields(np.mean, a))
print(rfn.get_names(a.dtype))
print(rfn.repack_fields(np.dtype("u1, i4", align=True)).itemsize)`),
    ],
    'f-ufuncs': [
      I('Universal functions', 'A ufunc works value by value on whole arrays, like np.add, np.multiply, np.sqrt and np.maximum. Generalized ufuncs like np.matmul work on whole rows or blocks.', [], 'A new array.', `import numpy as np
print(np.add([1, 2], [10, 20]))
print(np.matmul(np.array([[1, 2], [3, 4]]), np.array([1, 1])))`),
      I('ufunc.reduce(a, axis=0, dtype=None, out=None)', 'Applies the ufunc again and again along an axis to get one value: np.add.reduce is a sum, np.multiply.reduce a product. axis=None works on everything.', [['axis', 'which axis, default 0'], ['dtype', 'type for the working'], ['out', 'optional array to write into']], 'An array or a value.', `import numpy as np
x = np.arange(9).reshape(3, 3)
print(np.add.reduce(x, 1))
print(np.add.reduce(x, (0, 1)))
print(np.multiply.reduce([1, 2, 3, 4]))`),
      I('ufunc.accumulate(a, axis=0)', 'Like reduce, but keeps every step: np.add.accumulate gives running totals.', [['axis', 'which axis']], 'An array the same shape as a.', `import numpy as np
print(np.add.accumulate([3, 1, 4, 1, 5]))
print(np.maximum.accumulate([3, 1, 4, 1, 5]))`),
      I('ufunc.reduceat(a, indices)', 'Reduces separate pieces of a, each starting at a position in indices.', [['indices', 'start positions']], 'An array, one value per piece.', `import numpy as np
print(np.add.reduceat(np.arange(8), [0, 4, 1, 5, 2, 6, 3, 7])[::2])
print(np.add.reduceat(np.arange(8), [0, 3, 5]))`),
      I('ufunc.outer(a, b)', 'Applies the ufunc to every pair, one from a and one from b.', [], 'A 2D array.', `import numpy as np
print(np.multiply.outer([1, 2, 3], [4, 5, 6]))`),
      I('ufunc.at(a, indices, b)', 'Applies the ufunc in place at the given positions, counting repeated positions every time (unlike a[idx] += b).', [], 'Nothing; a changes.', `import numpy as np
a = np.array([1, 2, 3, 4])
np.add.at(a, [0, 1, 2, 2], 1)
print(a)`),
      I('Only for two-input ufuncs', 'These methods need a ufunc that takes two inputs and gives one output. Others raise ValueError.', [], '', `import numpy as np
try:
    np.sqrt.reduce([1, 4])
except ValueError as e:
    print(e)`),
      I('dtype= and out=', 'dtype chooses the type used for the working; out writes the result into an existing array.', [], '', `import numpy as np
x = np.arange(4)
print(np.add.reduce(x, dtype=float))
out = np.empty(4)
np.multiply(x, 2, out=out)
print(out)`),
      I('Output type', 'Array inputs give an array; a 0-dimensional result comes back as an array scalar.', [], '', `import numpy as np
print(type(np.add(np.array([1]), 1)), type(np.add(1, 2)))`),
      I('Broadcasting in ufuncs', 'Size-1 axes are stretched, as in all array maths.', [], '', `import numpy as np
print(np.add(np.array([[1], [2]]), np.array([10, 20, 30])))`),
      I('Type casting: ufunc.types and np.can_cast', '.types lists the input and output type codes a ufunc has loops for. np.can_cast says if one type can safely become another.', [], '', `import numpy as np
print(np.add.types[:4])
print(np.can_cast(np.int32, np.float64), np.can_cast(np.float64, np.int32))
print((np.array([1, 2], dtype=np.int8) * 3.0).dtype)`),
      I('Buffers: np.setbufsize, np.getbufsize', 'NumPy works through data in chunks (10,000 values by default) when it has to convert or realign it. You rarely need to change this.', [], '', `import numpy as np
print(np.getbufsize())`),
      I('Error handling: np.seterr and np.errstate', 'Choose what happens on divide by zero, overflow and invalid results: ignore, warn, raise or call a function.', [], '', `import numpy as np
with np.errstate(divide="ignore"):
    print(np.array([1.0]) / 0)
old = np.seterr(divide="raise")
try:
    np.array([1.0]) / 0
except FloatingPointError as e:
    print("FloatingPointError:", e)
np.seterr(**old)`),
      I('np.frompyfunc(func, nin, nout)', 'Turns a plain Python function into a ufunc so it works on whole arrays (but no faster).', [['nin', 'number of inputs'], ['nout', 'number of outputs']], 'A ufunc.', `import numpy as np
grade = np.frompyfunc(lambda m: "A" if m >= 90 else "B", 1, 1)
print(grade(np.array([95, 72])))`),
    ],
  };

  const api = { TEACH };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.Teach = api;
})();
