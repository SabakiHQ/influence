const {test} = require('node:test')
const assert = require('node:assert/strict')
const influence = require('..')
const data = require('./data')

test('should radiate from stones and stop at stones of the other colour', () => {
  let board = [...Array(19)].map((_) => Array(19).fill(0))

  board[9][9] = 1
  board[9][11] = -1

  let result = influence.radianceMap(board, 1)

  assert.ok(result[9][9] > result[9][8])
  assert.equal(result[9][8], 0.75)
  assert.ok(result[9][8] > result[9][7])
  assert.ok(result[9][7] > result[9][6])
  assert.equal(result[9][11], 0)
  // Six steps and no further.
  assert.ok(result[9][3] > 0)
  assert.equal(result[9][2], 0)
  assert.equal(result[2][9], 0)
})

test('should have the dimensions of the board, whatever its size', () => {
  for (let width = 1; width <= 8; width++) {
    for (let height = 1; height <= 8; height++) {
      let board = [...Array(height)].map((_) => Array(width).fill(0))

      board[0][0] = 1
      board[height - 1][width - 1] = width * height > 1 ? -1 : 1

      for (let map of [
        influence.radianceMap(board, 1),
        influence.radianceMap(board, -1),
        influence.map(board),
        influence.map(board, {discrete: true}),
      ]) {
        assert.deepEqual(
          map.map((row) => row.length),
          Array(height).fill(width),
          `${width}x${height}`,
        )
        assert.ok(map.flat().every(Number.isFinite), `${width}x${height}`)
      }
    }
  }
})

test('should not depend on which colour is asked for', () => {
  let swapped = data.middle.map((row) => row.map((x) => -x))

  assert.deepEqual(
    influence.radianceMap(data.middle, 1),
    influence.radianceMap(swapped, -1),
  )
})
