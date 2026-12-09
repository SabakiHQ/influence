const {test} = require('node:test')
const assert = require('node:assert/strict')
const influence = require('..')
const data = require('./data')

test('should return same dimensions of input data', () => {
  let result = influence.nearestNeighborMap(data.unfinished, 1)

  assert.equal(data.unfinished.length, result.length)
  assert.equal(data.unfinished[0].length, result[0].length)
})

test('only stone positions of the same color should have value 0', () => {
  let sign = -1
  let result = influence.nearestNeighborMap(data.unfinished, sign)

  for (let y = 0; y < data.unfinished.length; y++) {
    for (let x = 0; x < data.unfinished[0].length; x++) {
      if (data.unfinished[y][x] === sign) {
        assert.equal(result[y][x], 0)
      } else {
        assert.notEqual(result[y][x], 0)
      }
    }
  }
})

test('should give the Manhattan distance to the nearest stone', () => {
  let seed = 5
  let random = (n) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % n

  for (let i = 0; i < 200; i++) {
    let [width, height, density] = [1 + random(13), 1 + random(13), random(40)]
    let board = [...Array(height)].map((_) =>
      [...Array(width)].map((_) =>
        random(100) < density ? 1 - 2 * random(2) : 0,
      ),
    )

    for (let sign of [1, -1]) {
      let stones = []

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (board[y][x] === sign) stones.push([x, y])
        }
      }

      // Infinity if there is no stone of that colour.
      let expected = board.map((row, y) =>
        row.map((_, x) =>
          Math.min(
            Infinity,
            ...stones.map(([sx, sy]) => Math.abs(sx - x) + Math.abs(sy - y)),
          ),
        ),
      )

      assert.deepEqual(influence.nearestNeighborMap(board, sign), expected)
    }
  }
})
