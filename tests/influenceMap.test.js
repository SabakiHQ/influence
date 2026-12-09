const {test} = require('node:test')
const assert = require('node:assert/strict')
const influence = require('..')
const data = require('./data')

test('should return same dimensions of input data', () => {
  let result = influence.map(data.unfinished)

  assert.equal(data.unfinished.length, result.length)
  assert.equal(data.unfinished[0].length, result[0].length)
})

test('should have same sign as stones on stone vertices', () => {
  let result = influence.map(data.unfinished)

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      if (data.unfinished[y][x] === 0) continue
      assert.equal(result[y][x], data.unfinished[y][x])
    }
  }
})

test('should return a number between -1 and 1', () => {
  let result = influence.map(data.unfinished)

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      assert.ok(-1 <= result[y][x])
      assert.ok(result[y][x] <= 1)
    }
  }
})

test('should return -1, 0, 1 if discrete is set to true', () => {
  let result = influence.map(data.unfinished, {discrete: true})

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      assert.ok([-1, 0, 1].includes(result[y][x]))
    }
  }
})

test('a stone at 3 3 should control the corner', () => {
  let board = [...Array(19)].map((_) => Array(19).fill(0))
  board[2][2] = 1
  board[16][16] = -1

  let result = influence.map(board, {discrete: true})
  assert.ok(
    [
      [0, 0],
      [1, 0],
      [2, 0],
      [1, 1],
      [2, 1],
    ].every(([x, y]) => result[y][x] === 1 && result[x][y] === 1),
  )
})

test('should not have holes or single point areas', () => {
  let result = influence.map(data.middle, {discrete: true})

  for (let y = 0; y < data.middle.length; y++) {
    for (let x = 0; x < data.middle[0].length; x++) {
      if (data.middle[y][x] !== 0) continue

      let neighbors = [
        [x - 1, y],
        [x + 1, y],
        [x, y - 1],
        [x, y + 1],
      ].filter(([i, j]) => result[j] && result[j][i] != null)

      if (neighbors.length === 0) continue

      let sign =
        result[y][x] === 0 ? result[neighbors[0][1]][neighbors[0][0]] : 0

      if (result[y][x] === 0 && sign === 0) continue

      assert.notDeepEqual(
        neighbors.map(([i, j]) => result[j][i]),
        neighbors.map((_) => sign),
      )
    }
  }
})

// X: Black's, O: White's, .: nobody's
const discreteMaps = {
  finished: [
    'OOOOOOXXXXOOOOOOOXX',
    'OOOOOXXXXXOOOOOOXXX',
    'OOOOOXXXXXXOOXOXXXX',
    'OOOOOOXXXOXXXXXXXXX',
    'OOOOOOOXX.XX..XXXXX',
    'OOOOOOOX.OOXOO.XXXX',
    'OOOOOXXXXXXXXOOOXXX',
    'OOOXXXXOOX.XO.XOOOX',
    'OOOOXXX.OXOOOOOXXXX',
    'OOOXXOOOOXXXOOOOXOO',
    'OOOOXXXOOOXOOOOXXOO',
    'OXO.OOOOOOXOOOOXOOO',
    'XXXXOXXXOXXXO.OXOO.',
    'XXOXXOOXOXXXOXOXXOX',
    'X.OXX.XXOO.XOXOXOOO',
    'XXXXXXXXXOOXOOXOOOO',
    'XXXXXXXXOOOOXXXXOOO',
    'XXXXOXXOOOOXXXXXXOX',
    'XXXXOOOOOOOOXXXXXXX',
  ],
  middle: [
    'XXOOOOOOOOOOOOOOOXX',
    'XXOOOOOOOOOOOOOOOXX',
    'XXXOOOOOOOOOOOOOOXX',
    'XXOOOOOOOOOOOOOOXXX',
    'XX..OOOOOOOOOO..XXX',
    'XXXXOOOOOOOO..XXXXX',
    '..OXOO.....OOO.OXXX',
    'OOOOXXXXXXX..OOO.XX',
    'OOO.X.XXX.XXX.XOOXX',
    'OOO....X...XXXXXOOX',
    'OOO......OOOO.XOOXX',
    'OOO....XXX.O.XXXXXX',
    'OOO.....XX.OOOOX.OO',
    'OOO......XX..XXX.OO',
    'OOO......XXOO..OOOO',
    'XXXX.....XXOOOO.XXX',
    'XXXXXXX..XXOOOXXXXX',
    'XXXXXXXXXXXOOOXXXXX',
    'XXXXXXXXXXXOOOXXXXX',
  ],
  unfinished: [
    '.OO.XXXXXXX.OOOOO..',
    'XOO.XXXXXXX.OOOOO..',
    'OOOOXX.XXXX.OOOOOXX',
    'OOOOOOOX.O.OOOOOXXX',
    'OOOOXXXOOOOOOOOXXXX',
    'OOOO.X.OO.OOOOOX.XX',
    'OOXOXXXO.XXOO.XXO.X',
    '.X.O.OXO.XOX..X.O.X',
    '...O.OXXXXOOOOXXXO.',
    '..XXXOOXXXX.OOXXOOO',
    'OOOOX..XXXXOOXXXXOO',
    'OOXXXX.OXX.OOXXXXOO',
    'OO...OOOOOOOOXXXXOO',
    'OOOOOOOOOOOOOOXXOOO',
    '..XO..XOOOOOOXOOXXO',
    'XXX.XXX.OOOO.X.XXX.',
    'XXXXXXX.OOOOXXXXXXX',
    'XXXXXXX.OOOXXXXXXXX',
    'XXXXXXX.OOOXXXXXXXX',
  ],
}

for (let name in discreteMaps) {
  test(`should give the expected discrete map of the ${name} game`, () => {
    let result = influence
      .map(data[name], {discrete: true})
      .map((row) => row.map((x) => (x > 0 ? 'X' : x < 0 ? 'O' : '.')).join(''))

    assert.deepEqual(result, discreteMaps[name])
  })
}

test('should give a symmetric map for a symmetric position', () => {
  // Black above, White below, the same on the left and on the right.
  let board = [...Array(9)].map((_) => Array(9).fill(0))

  for (let [x, y, sign] of [
    [2, 2, 1],
    [6, 2, 1],
    [4, 3, 1],
    [2, 6, -1],
    [6, 6, -1],
    [4, 5, -1],
  ]) {
    board[y][x] = sign
  }

  let result = influence.map(board)
  let close = (a, b) => Math.abs(a - b) < 1e-12

  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 9; x++) {
      assert.ok(
        close(result[y][x], result[y][8 - x]),
        `left/right at ${x}, ${y}`,
      )
      assert.ok(
        close(result[y][x], -result[8 - y][x]),
        `top/bottom at ${x}, ${y}`,
      )
    }
  }
})

test('should fill the gaps between areas along the edge', () => {
  // Two black stones on the third line with a white stone peeping at the gap:
  // the points under the stones are Black's, and so are the ones under the gap.
  let board = [...Array(9)].map((_) => Array(9).fill(0))

  board[6][3] = board[6][5] = 1
  board[5][4] = -1
  board[2][2] = board[2][6] = -1

  let result = influence.map(board, {discrete: true})

  assert.deepEqual(result[8].slice(3, 6), [1, 1, 1])
  assert.deepEqual(result[7].slice(3, 6), [1, 1, 1])
})
